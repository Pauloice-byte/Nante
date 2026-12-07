import {
    TRACK,
    SAFE_INDICES,
    SAFE_CAPACITY,
    CAPTURE_BONUS,
    FINISH_STEPS
} from "./config.js";

import {
    getTrackIndex,
    getPiecesOnSafeSpace,
    checkCapture
} from "./rules.js";

export function executeMovement(
    players,
    player,
    piece,
    value,
    route = "circuit"
) {
    const result = {
        moved: false,
        captured: [],
        bonus: 0,
        blocked: false
    };

    if (!piece || piece.finished || value <= 0) {
        result.blocked = true;
        return result;
    }

    const length = TRACK.length;

    // Leave starting area.
    if (piece.progress < 0) {
        if (value !== 6) {
            result.blocked = true;
            return result;
        }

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

    // Move inside finishing lane.
    if (piece.progress >= length) {
        const next = piece.progress + value;

        if (next > length + FINISH_STEPS - 1) {
            result.blocked = true;
            return result;
        }

        piece.progress = next;

        if (next === length + FINISH_STEPS - 1) {
            piece.finished = true;
        }

        result.moved = true;
        return result;
    }

    const total = piece.progress + value;

    // Enter finishing lane when chosen.
    if (route === "finish" && total >= length) {
        if (total > length + FINISH_STEPS - 1) {
            result.blocked = true;
            return result;
        }

        piece.progress = total;

        if (total === length + FINISH_STEPS - 1) {
            piece.finished = true;
        }

        result.moved = true;
        return result;
    }

    // Continue around the circuit.
    const nextProgress = total % length;
    const destination =
        (player.start + nextProgress) % length;

    if (
        SAFE_INDICES.includes(destination) &&
        getPiecesOnSafeSpace(players, destination) >=
        SAFE_CAPACITY
    ) {
        result.blocked = true;
        return result;
    }

    piece.progress = nextProgress;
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

export function executeBonus(players, player, piece) {
    return executeMovement(
        players,
        player,
        piece,
        CAPTURE_BONUS,
        "circuit"
    );
}
