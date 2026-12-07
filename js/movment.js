import {
    TRACK,
    SAFE_CAPACITY,
    CAPTURE_BONUS,
    FINISH_STEPS
} from "./config.js";

import {
    getTrackIndex,
    getPiecesOnSafeSpace,
    checkCapture,
    isSafePosition
} from "./rules.js";

export function executeMovement(
    players,
    player,
    piece,
    value,
    choice = "auto"
) {

    const result = {
        moved: false,
        captured: [],
        bonus: 0,
        blocked: false
    };

    if (piece.finished) return result;

    /*
     * Leaving the base.
     */

    if (piece.progress < 0) {

        if (value !== 6) return result;

        if (
            getPiecesOnSafeSpace(players, player.start) >=
            SAFE_CAPACITY
        ) {

            result.blocked = true;
            return result;

        }

        piece.progress = 0;

        result.moved = true;

        return result;

    }

    const next = piece.progress + value;

    if (next >= TRACK.length + FINISH_STEPS) {

        result.blocked = true;
        return result;

    }

    /*
     * Finishing decision.
     *
     * The player can choose to enter the finishing lane
     * or continue around the main circuit.
     */

    let target = next;

    if (choice === "circuit") {

        target = next % TRACK.length;

    }

    if (choice === "finish") {

        const laneProgress = next % TRACK.length;

        target = TRACK.length + laneProgress;

    }

    /*
     * Safe-space capacity.
     */

    if (target < TRACK.length) {

        const destination = getTrackIndex(
            player,
            target
        );

        if (
            isSafePosition(destination) &&
            getPiecesOnSafeSpace(players, destination) >=
                SAFE_CAPACITY
        ) {

            result.blocked = true;
            return result;

        }

    }

    piece.progress = target;

    if (
        piece.progress ===
        TRACK.length + FINISH_STEPS - 1
    ) {

        piece.finished = true;

    }

    result.moved = true;

    result.captured = checkCapture(
        players,
        player,
        piece
    );

    result.bonus =
        result.captured.length * CAPTURE_BONUS;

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
        CAPTURE_BONUS,
        "auto"
    );

}
