import {
    TRACK,
    SAFE_SQUARES,
    FINISH_PROGRESS
} from "./config.js";

export function getTrackIndex(player, progress) {
    if (progress < 0 || progress > 52) {
        return null;
    }

    return (player.startIndex + progress) % TRACK.length;
}

export function getCoordinates(player, progress) {
    if (progress >= 0 && progress <= 52) {
        return TRACK[getTrackIndex(player, progress)];
    }

    if (progress >= 53 && progress <= 58) {
        return player.lane[progress - 53];
    }

    if (progress === FINISH_PROGRESS) {
        return [7, 7];
    }

    return null;
}

export function isSafeSquare(trackIndex) {
    return SAFE_SQUARES.includes(trackIndex);
}

export function getLegalMoves(player, diceValue) {
    return player.pieces.filter(piece => {
        if (piece.finished) return false;

        if (piece.progress === -1) {
            return diceValue === 6;
        }

        return piece.progress + diceValue <= FINISH_PROGRESS;
    });
}

export function movePiece(players, player, piece, diceValue) {
    const result = {
        captured: [],
        finished: false,
        moved: false
    };

    if (!piece || piece.finished) return result;

    if (piece.progress === -1) {
        if (diceValue !== 6) return result;
        piece.progress = 0;
    } else {
        const nextProgress = piece.progress + diceValue;

        if (nextProgress > FINISH_PROGRESS) {
            return result;
        }

        piece.progress = nextProgress;
    }

    result.moved = true;

    if (piece.progress === FINISH_PROGRESS) {
        piece.finished = true;
        result.finished = true;
        return result;
    }

    if (piece.progress <= 52) {
        const landingIndex = getTrackIndex(
            player,
            piece.progress
        );

        if (!isSafeSquare(landingIndex)) {
            players.forEach(opponent => {
                if (opponent.id === player.id) return;

                opponent.pieces.forEach(opponentPiece => {
                    if (
                        opponentPiece.progress < 0 ||
                        opponentPiece.progress > 52
                    ) {
                        return;
                    }

                    const opponentIndex = getTrackIndex(
                        opponent,
                        opponentPiece.progress
                    );

                    if (opponentIndex === landingIndex) {
                        opponentPiece.progress = -1;
                        opponentPiece.finished = false;

                        result.captured.push({
                            player: opponent,
                            piece: opponentPiece
                        });
                    }
                });
            });
        }
    }

    return result;
}

export function hasWon(player) {
    return player.pieces.every(piece => piece.finished);
}
