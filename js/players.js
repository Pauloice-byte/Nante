import {
    PLAYERS,
    PIECES_PER_PLAYER
} from "./config.js";


export function createPlayers() {

    return PLAYERS.map(player => ({

        ...player,

        firstSixUsed: false,

        pieces: Array.from(
            { length: PIECES_PER_PLAYER },

            (_, index) => ({

                id: index,

                progress: -1,

                finished: false,

                skin: "standard"

            })

        )

    }));

}


export function getActivePieces(player) {

    return player.pieces.filter(piece =>

        piece.progress >= 0 &&
        !piece.finished

    );

}


export function getPiecesInBase(player) {

    return player.pieces.filter(piece =>

        piece.progress < 0 &&
        !piece.finished

    );

}


export function getFinishedPieces(player) {

    return player.pieces.filter(piece =>

        piece.finished

    );

}
