import { PLAYERS_CONFIG, PIECES_PER_PLAYER } from "./config.js";

export function createPlayers() {
    return PLAYERS_CONFIG.map(config => ({
        ...config,

        pieces: Array.from(
            { length: PIECES_PER_PLAYER },
            (_, index) => ({
                id: index,
                progress: -1,
                finished: false
            })
        )
    }));
}

export function getFinishedPieces(player) {
    return player.pieces.filter(
        piece => piece.finished
    ).length;
}

export function getRemainingPieces(player) {
    return PIECES_PER_PLAYER - getFinishedPieces(player);
}
