import {
    SAFE_CAPACITY,
    CAPTURE_BONUS,
    TRACK
} from "./config.js";

import {
    getTrackIndex,
    getPiecesOnSafeSpace,
    checkCapture,
    movePiece
} from "./rules.js";


export function executeMovement(
    players,
    player,
    piece,
    value
) {

    const result = {
        moved: false,
        captured: [],
        bonus: 0,
        blocked: false
    };

    const previousProgress = piece.progress;

    if (!movePiece(player, piece, value)) {
        result.blocked = true;
        return result;
    }

    if (
        piece.progress >= 0 &&
        piece.progress < TRACK.length
    ) {

        const destination = getTrackIndex(
            player,
            piece.progress
        );

        if (getPiecesOnSafeSpace(players, destination) > SAFE_CAPACITY) {

            piece.progress = previousProgress;

            result.blocked = true;

            return result;

        }

    }

    result.moved = true;

    result.captured = checkCapture(
        players,
        player,
        piece
    );

    if (result.captured.length > 0) {

        result.bonus =
            CAPTURE_BONUS * result.captured.length;

    }

    return result;

}


export function executeBonus(
    players,
    player,
    piece
) {

    return executeMovement(
        players,
        player,
        piece,
        CAPTURE_BONUS
    );

}
