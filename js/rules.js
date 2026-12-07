import {
    TRACK,
    SAFE_INDICES,
    SAFE_CAPACITY,
    FINISH_STEPS,
    FINISH_LANES
} from "./config.js";


export function getTrackIndex(player, progress) {

    return (player.start + progress) % TRACK.length;

}


export function getPiecePosition(player, piece) {

    if (piece.progress < 0 || piece.finished) {
        return null;
    }

    if (piece.progress >= TRACK.length) {

        const laneIndex = piece.progress - TRACK.length;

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
                piece.progress < TRACK.length &&
                getTrackIndex(player, piece.progress) === index
            ) {
                count++;
            }

        });

    });

    return count;

}


export function getLegalPieces(player, value) {

    return player.pieces.filter(piece => {

        if (piece.finished) {
            return false;
        }

        if (piece.progress < 0) {
            return value === 6;
        }

        const next = piece.progress + value;

        return next < TRACK.length + FINISH_STEPS;

    });

}


export function checkCapture(players, player, piece) {

    const captured = [];

    if (
        piece.progress < 0 ||
        piece.progress >= TRACK.length
    ) {
        return captured;
    }

    const destination = getTrackIndex(player, piece.progress);

    if (isSafePosition(destination)) {
        return captured;
    }

    players.forEach(opponent => {

        if (opponent.id === player.id) {
            return;
        }

        opponent.pieces.forEach(enemy => {

            if (
                enemy.progress >= 0 &&
                enemy.progress < TRACK.length &&
                getTrackIndex(opponent, enemy.progress) === destination
            ) {

                enemy.progress = -1;

                captured.push(enemy);

            }

        });

    });

    return captured;

}


export function movePiece(player, piece, value) {

    if (piece.finished) {
        return false;
    }

    if (piece.progress < 0) {

        if (value !== 6) {
            return false;
        }

        piece.progress = 0;

        return true;

    }

    const next = piece.progress + value;

    if (next >= TRACK.length + FINISH_STEPS) {
        return false;
    }

    piece.progress = next;

    if (piece.progress === TRACK.length + FINISH_STEPS - 1) {
        piece.finished = true;
    }

    return true;

}


export function hasPlayerWon(player) {

    return player.pieces.every(piece => piece.finished);

}s
