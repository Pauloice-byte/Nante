import {
    TRACK,
    TRACK_LENGTH,
    SAFE_INDICES,
    FINISH_LANES,
    FINISH_STEPS,
    SAFE_CAPACITY
} from "./config.js";

export function getTrackIndex(player, progress) {
    return (player.start + progress) % TRACK_LENGTH;
}

export function getPiecePosition(player, piece) {
    if (piece.progress < 0) return null;

    if (piece.finished) return player.home;

    if (piece.progress >= TRACK_LENGTH) {
        const laneIndex = piece.progress - TRACK_LENGTH;
        return FINISH_LANES[player.id][laneIndex] || null;
    }

    return TRACK[getTrackIndex(player, piece.progress)];
}

export function isSafePosition(index) {
    return SAFE_INDICES.includes(index);
}

export function getPiecesOnSafeSpace(players, index) {
    let count = 0;

    players.forEach(player => {
        player.pieces.forEach(piece => {
            if (
                piece.progress >= 0 &&
                piece.progress < TRACK_LENGTH &&
                getTrackIndex(player, piece.progress) === index
            ) {
                count++;
            }
        });
    });

    return count;
}

export function getLegalPieces(players, player, value) {
    return player.pieces.filter(piece => {
        if (piece.finished) return false;

        if (piece.progress < 0) {
            return (
                value === 6 &&
                getPiecesOnSafeSpace(players, player.start) < SAFE_CAPACITY
            );
        }

        if (piece.progress >= TRACK_LENGTH) {
            return piece.progress + value <=
                TRACK_LENGTH + FINISH_STEPS - 1;
        }

        // A piece may continue around the circuit indefinitely.
        return true;
    });
}

export function checkCapture(players, player, piece) {
    const captured = [];

    if (
        piece.progress < 0 ||
        piece.progress >= TRACK_LENGTH
    ) {
        return captured;
    }

    const destination = getTrackIndex(player, piece.progress);

    if (isSafePosition(destination)) return captured;

    players.forEach(opponent => {
        if (opponent.id === player.id) return;

        opponent.pieces.forEach(enemy => {
            if (
                enemy.progress >= 0 &&
                enemy.progress < TRACK_LENGTH &&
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

export function hasPlayerWon(player) {
    return player.pieces.every(piece => piece.finished);
}
