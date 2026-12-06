
import {
    TRACK,
    TRACK_LENGTH,
    FINAL_PROGRESS,
    SAFE_SPACES
} from "./config.js";

export function getTrackIndex(player, progress) {
    if (progress < 0 || progress > 50) return null;
    return (player.startIndex + progress) % TRACK_LENGTH;
}

export function getCoordinates(player, progress) {
    if (progress < 0) return null;

    if (progress <= 50) {
        return TRACK[getTrackIndex(player, progress)];
    }

    return player.lane[progress - 51] || null;
}

export function getLegalMoves(player, diceValue) {
    return player.pieces.filter(piece => {
        if (piece.finished) return false;

        if (piece.progress === -1) {
            return diceValue === 6;
        }

        return piece.progress + diceValue <= FINAL_PROGRESS;
    });
}

export function movePiece(players, player, piece, diceValue) {
    if (!player || !piece || piece.finished) {
        return { success: false, captured: false, finished: false };
    }

    if (piece.progress === -1) {
        if (diceValue !== 6) {
            return { success: false, captured: false, finished: false };
        }

        piece.progress = 0;

        return {
            success: true,
            enteredBoard: true,
            captured: false,
            finished: false
        };
    }

    const destination = piece.progress + diceValue;

    if (destination > FINAL_PROGRESS) {
        return { success: false, captured: false, finished: false };
    }

    piece.progress = destination;

    if (destination === FINAL_PROGRESS) {
        piece.finished = true;

        return {
            success: true,
            captured: false,
            finished: true
        };
    }

    let captured = false;

    // Only pieces on the shared track can capture or be captured.
    if (destination <= 50) {
        const landingIndex = getTrackIndex(player, destination);
        const protectedSquare = SAFE_SPACES.includes(landingIndex);

        if (!protectedSquare) {
            for (const opponent of players) {
                if (opponent.id === player.id) continue;

                for (const enemyPiece of opponent.pieces) {
                    if (
                        enemyPiece.progress >= 0 &&
                        enemyPiece.progress <= 50 &&
                        getTrackIndex(opponent, enemyPiece.progress) === landingIndex
                    ) {
                        enemyPiece.progress = -1;
                        enemyPiece.finished = false;
                        captured = true;
                    }
                }
            }
        }
    }

    return {
        success: true,
        captured,
        finished: false
    };
}

export function hasWon(player) {
    return player.pieces.every(piece => piece.finished);
}
