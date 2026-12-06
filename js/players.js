
import {
    PIECES_PER_PLAYER,
    PLAYERS_CONFIG
} from "./config.js";

export function createPlayers() {
    return PLAYERS_CONFIG.map(config => ({
        ...config,
        pieces: Array.from({ length: PIECES_PER_PLAYER }, (_, index) => ({
            id: `${config.id}-${index}`,
            index,
            progress: -1,
            finished: false
        }))
    }));
}

export function getPlayerPiecesFinished(player) {
    return player.pieces.filter(piece => piece.finished).length;
}
