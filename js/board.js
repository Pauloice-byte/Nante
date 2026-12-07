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

    const label = document.createElement("span");

    label.className = "cell-label";

    cell.appendChild(label);

    const layer = document.createElement("div");

    layer.className = "piece-layer";

    cell.appendChild(layer);

    board.appendChild(cell);

    cells.set(key(row, column), cell);

    return cell;

}

function isBoardPosition(row, column) {

    return (
        (column >= 8 && column <= 12) ||
        (row >= 8 && row <= 12)
    );

}

export function renderBoard() {

    board.innerHTML = "";

    cells.clear();

    /*
     * Board surface.
     */

    for (let row = 0; row < GRID_SIZE; row++) {

        for (let column = 0; column < GRID_SIZE; column++) {

            if (isBoardPosition(row, column)) {

                createCell(row, column);

            }

        }

    }

    /*
     * Main circuit.
     */

    TRACK.forEach((position, index) => {

        const cell = cells.get(key(...position));

        if (!cell) return;

        cell.classList.add("track");

        cell.querySelector(".cell-label").textContent =
            index + 1;

    });

    /*
     * Safe spaces.
     */

    SAFE_INDICES.forEach(index => {

        const position = TRACK[index];

        const cell = cells.get(key(...position));

        if (!cell) return;

        cell.classList.add("safe");

        cell.querySelector(".cell-label").textContent = "F";

    });

    /*
     * Finishing lanes.
     */

    PLAYERS.forEach(player => {

        FINISH_LANES[player.id].forEach((position, index) => {

            const cell = cells.get(key(...position));

            if (!cell) return;

            cell.classList.add("finish", player.id);

            cell.querySelector(".cell-label").textContent =
                ROMAN_NUMERALS[index];

        });

    });

    /*
     * Centre.
     */

    const centre = document.createElement("div");

    centre.className = "board-center";

    centre.style.gridRow = "9 / span 5";

    centre.style.gridColumn = "9 / span 5";

    centre.innerHTML = `
        <strong>NANTE</strong>
        <small>NÃO TE ERRITES</small>
    `;

    board.appendChild(centre);

    /*
     * FICHA destinations.
     */

    PLAYERS.forEach(player => {

        const home = document.createElement("div");

        home.className = `home-area ${player.id}`;

        home.style.gridRow =
            `${player.home[0] + 1} / span 3`;

        home.style.gridColumn =
            `${player.home[1] + 1} / span 3`;

        home.innerHTML = `
            <strong>FICHA</strong>
            <small>${player.name.toUpperCase()}</small>
        `;

        board.appendChild(home);

    });

}

export function renderTokens(players) {

    board.querySelectorAll(".piece").forEach(token => {
        token.remove();
    });

    players.forEach(player => {

        player.pieces.forEach(piece => {

            const position = piece.progress < 0
                ? player.base[piece.id]
                : getPiecePosition(player, piece);

            if (!position) return;

            const cell = cells.get(key(...position));

            if (!cell) return;

            const token = document.createElement("button");

            token.type = "button";

            token.className =
                `piece ${player.id}`;

            token.dataset.player = player.id;

            token.dataset.piece = piece.id;

            token.title =
                `${player.name} · Peça ${piece.id + 1}`;

            cell.querySelector(".piece-layer").appendChild(token);

        });

    });

}
