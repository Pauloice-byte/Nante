
import {
    CONFIG,
    PLAYERS_CONFIG
} from "./config.js";

export function createPlayers() {
    return PLAYERS_CONFIG.map(config => ({
        ...config,

        pieces: Array.from(
            { length: CONFIG.PIECES_PER_PLAYER },
            (_, index) => ({
                id: `${config.id}-${index}`,
                index,
                progress: -1,
                finished: false
            })
        )
    }));
}

export function getPlayer(players, playerId) {
    return players.find(player => player.id === playerId);
}

export function getPiece(players, pieceId) {
    for (const player of players) {
        const piece = player.pieces.find(
            item => item.id === pieceId
        );

        if (piece) {
            return {
                player,
                piece
            };
        }
    }

    return null;
}

export function countFinishedPieces(player) {
    return player.pieces.filter(
        piece => piece.finished
    ).length;
}

export function countPiecesOnBoard(player) {
    return player.pieces.filter(
        piece => piece.progress >= 0 && !piece.finished
    ).length;
}

export function resetPlayers(players) {
    players.forEach(player => {
        player.pieces.forEach(piece => {
            piece.progress = -1;
            piece.finished = false;
        });
    });
}
