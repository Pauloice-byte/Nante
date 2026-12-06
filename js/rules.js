
import {
    CONFIG,
    TRACK,
    SAFE_SPACES
} from "./config.js";

export function getTrackPosition(player, progress) {
    if (progress < 0 || progress > 50) {
        return null;
    }

    return (
        player.startIndex + progress
    ) % CONFIG.TRACK_LENGTH;
}

export function getPieceCoordinates(player, progress) {
    if (progress < 0) {
        return null;
    }

    if (progress <= 50) {
        const trackIndex = getTrackPosition(player, progress);
        return TRACK[trackIndex];
    }

    const laneIndex = progress - 51;

    return player.lane[laneIndex] || null;
}

export function getLegalMoves(player, diceValue) {
    return player.pieces.filter(piece => {
        if (piece.finished) {
            return false;
        }

        if (piece.progress === -1) {
            return diceValue === 6;
        }

        return (
            piece.progress + diceValue <= CONFIG.LAST_POSITION
        );
    });
}

export function movePiece(players, player, piece, diceValue) {
    if (!player || !piece || piece.finished) {
        return {
            success: false,
            captured: false
        };
    }

    if (piece.progress === -1) {
        if (diceValue !== 6) {
            return {
                success: false,
                captured: false
            };
        }

        piece.progress = 0;

        return {
            success: true,
            captured: false,
            enteredBoard: true,
            finished: false
        };
    }

    const nextPosition = piece.progress + diceValue;

    if (nextPosition > CONFIG.LAST_POSITION) {
        return {
            success: false,
            captured: false
        };
    }

    piece.progress = nextPosition;

    if (piece.progress === CONFIG.LAST_POSITION) {
        piece.finished = true;

        return {
            success: true,
            captured: false,
            finished: true
        };
    }

    let captured = false;

    // Captures are only possible on the shared track.
    if (piece.progress <= 50) {
        const landingPosition = getTrackPosition(
            player,
            piece.progress
        );

        const isSafe = SAFE_SPACES.includes(landingPosition);

        if (!isSafe) {
            players.forEach(opponent => {
                if (opponent.id === player.id) {
                    return;
                }

                opponent.pieces.forEach(opponentPiece => {
                    if (
                        opponentPiece.progress >= 0 &&
                        opponentPiece.progress <= 50 &&
                        !opponentPiece.finished
                    ) {
                        const opponentPosition = getTrackPosition(
                            opponent,
                            opponentPiece.progress
                        );

                        if (opponentPosition === landingPosition) {
                            opponentPiece.progress = -1;
                            opponentPiece.finished = false;
                            captured = true;
                        }
                    }
                });
            });
        }
    }

    return {
        success: true,
        captured,
        enteredBoard: false,
        finished: false
    };
}

export function hasWon(player) {
    return player.pieces.every(
        piece => piece.finished
    );
}

export function getNextPlayerIndex(currentIndex, players) {
    return (currentIndex + 1) % players.length;
}

