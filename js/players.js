
import {
    PLAYERS,
    CONFIG
} from "./config.js";

export function createPlayers() {
    return PLAYERS.map(player => ({
        ...player,
        pieces: Array.from(
            { length: CONFIG.PIECES_PER_PLAYER },
            (_, index) => ({
                id: index,
                position: -1,
                finished: false
            })
        )
    }));
}

export function getPlayer(players, playerId) {
    return players.find(player => player.id === playerId);
}

export function getPiece(players, playerId, pieceId) {
    const player = getPlayer(players, playerId);

    if (!player) return null;

    return player.pieces.find(piece => piece.id === pieceId);
}

export function countFinishedPieces(player) {
    return player.pieces.filter(piece => piece.finished).length;
}

export function countPiecesOnBoard(player) {
    return player.pieces.filter(
        piece => piece.position >= 0 && !piece.finished
    ).length;
}

export function resetPlayers() {
    return createPlayers();
}
