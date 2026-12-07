import {
    GRID_SIZE,
    TRACK,
    SAFE_INDICES,
    FINISH_LANES,
    ROMAN_NUMERALS,
    PLAYERS
} from "./config.js";

import {
    getPiecePosition
} from "./rules.js";


const board = document.getElementById("game-board");

const cells = new Map();


function key(row, column) {

    return `${row},${column}`;

}


function createCell(row, column, className = "") {

    const cell = document.createElement("div");

    cell.className = `board-cell ${className}`;

    cell.style.gridRow = row + 1;

    cell.style.gridColumn = column + 1;

    const layer = document.createElement("div");

    layer.className = "piece-layer";

    cell.appendChild(layer);

    board.appendChild(cell);

    cells.set(key(row, column), cell);

    return cell;

}


function isBoardPosition(row, column) {

    const verticalArm =
        column >= 9 &&
        column <= 11;

    const horizontalArm =
        row >= 9 &&
        row <= 11;

    return verticalArm || horizontalArm;

}


export function renderBoard() {

    board.innerHTML = "";

    cells.clear();


    for (let row = 0; row < GRID_SIZE; row++) {

        for (let column = 0; column < GRID_SIZE; column++) {

            if (isBoardPosition(row, column)) {

                createCell(row, column);

            }

        }

    }


    // Main circuit

    TRACK.forEach((position, index) => {

        const cell = cells.get(key(...position));

        if (!cell) return;

        cell.classList.add("track");

        cell.textContent = index + 1;

    });


    // Safe spaces

    SAFE_INDICES.forEach(index => {

        const position = TRACK[index];

        const cell = cells.get(key(...position));

        if (!cell) return;

        cell.classList.add("safe");

        cell.textContent = "F";

    });


    // Finishing lanes

    PLAYERS.forEach(player => {

        FINISH_LANES[player.id].forEach((position, index) => {

            const cell = cells.get(key(...position));

            if (!cell) return;

            cell.classList.add(
                "finish",
                player.id
            );

            cell.textContent = ROMAN_NUMERALS[index];

        });

    });


    // Centre

    const centre = document.createElement("div");

    centre.className = "board-center";

    centre.style.gridRow = "10 / span 3";

    centre.style.gridColumn = "10 / span 3";

    centre.innerHTML = `
        <strong>NANTE</strong>
        <small>NÃO TE ERRITES</small>
    `;

    board.appendChild(centre);

}


export function renderTokens(players) {

    board.querySelectorAll(".piece").forEach(token => {

        token.remove();

    });


    players.forEach(player => {

        player.pieces.forEach(piece => {

            let position = getPiecePosition(
                player,
                piece
            );


            if (piece.progress < 0) {

                position = player.base[piece.id];

            }


            if (!position) return;


            const cell = cells.get(key(...position));

            if (!cell) return;


            const token = document.createElement("button");

            token.type = "button";

            token.className = `piece ${player.id}`;

            token.dataset.player = player.id;

            token.dataset.piece = piece.id;

            token.title =
                `${player.name} · Peça ${piece.id + 1}`;


            cell.querySelector(".piece-layer").appendChild(token);

        });

    });

}
