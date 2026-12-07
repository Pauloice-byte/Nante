import {
    TRACK,
    SAFE_INDICES,
    SAFE_CAPACITY,
    CAPTURE_BONUS,
    FINISH_STEPS
} from "./config.js";

import { getTrackIndex } from "./rules.js";

function countOnSafeSquare(players, index) {
    let count = 0;

    players.forEach(player => {
        player.pieces.forEach(piece => {
            if (
                piece.progress >= 0 &&
                piece.progress < TRACK.length &&
                getTrackIndex(player, piece.progress) === index
            ) {
                count++;
            }
        });
    });

    return count;
}

function capturePieces(players, player, piece) {
    const captured = [];

    if (
        piece.progress < 0 ||
        piece.progress >= TRACK.length
    ) {
        return captured;
    }

    const destination = getTrackIndex(player, piece.progress);

    if (SAFE_INDICES.includes(destination)) {
        return captured;
    }

    players.forEach(opponent => {
        if (opponent.id === player.id) return;

        opponent.pieces.forEach(enemy => {
            if (
                enemy.progress >= 0 &&
                enemy.progress < TRACK.length &&
                getTrackIndex(opponent, enemy.progress) === destination
            ) {
                enemy.progress = -1;
                enemy.finished = false;
                captured.push(enemy);
            }
        });
    });

    return captured;
}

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

    const oldProgress = piece.progress;

    // Enter the board from the starting area.
    if (oldProgress < 0) {
        if (value !== 6) {
            result.blocked = true;
            return result;
        }

        const startIndex = player.start;

        if (
            countOnSafeSquare(players, startIndex) >= SAFE_CAPACITY
        ) {
            result.blocked = true;
            return result;
        }

        piece.progress = 0;
        result.moved = true;
        return result;
    }

    // A piece already inside its finishing lane.
    if (oldProgress >= TRACK.length) {
        const next = oldProgress + value;

        if (next > TRACK.length + FINISH_STEPS - 1) {
            result.blocked = true;
            return result;
        }

        piece.progress = next;

        if (next === TRACK.length + FINISH_STEPS - 1) {
            piece.finished = true;
        }

        result.moved = true;
        return result;
    }

    const total = oldProgress + value;

    // Enter the finishing lane only when the player chooses it.
    if (total >= TRACK.length && route === "finish") {
        const laneProgress = total;

        if (laneProgress > TRACK.length + FINISH_STEPS - 1) {
            result.blocked = true;
            return result;
        }

        piece.progress = laneProgress;

        if (laneProgress === TRACK.length + FINISH_STEPS - 1) {
            piece.finished = true;
        }

        result.moved = true;
        return result;
    }

    // Otherwise continue around the main circuit.
    const nextProgress = total % TRACK.length;
    const destination = (player.start + nextProgress) % TRACK.length;

    if (
        SAFE_INDICES.includes(destination) &&
        countOnSafeSquare(players, destination) >= SAFE_CAPACITY
    ) {
        result.blocked = true;
        return result;
    }

    piece.progress = nextProgress;
    result.moved = true;

    result.captured = capturePieces(players, player, piece);
    result.bonus = result.captured.length * CAPTURE_BONUS;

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
