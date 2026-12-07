import {
    GRID_SIZE,
    TRACK,
    FINISH_LANES,
    PLAYERS,
    START_AREAS
} from "./config.js";

import { getPiecePosition } from "./rules.js";

const board = document.getElementById("game-board");
const cells = new Map();

function key(row, column) {
    return `${row},${column}`;
}

function createCell(row, column) {
    const cell = document.createElement("div");

    cell.className = "board-cell";
    cell.style.gridRow = `${row + 1}`;
    cell.style.gridColumn = `${column + 1}`;

    const layer = document.createElement("div");
    layer.className = "piece-layer";

    cell.appendChild(layer);
    board.appendChild(cell);

    cells.set(key(row, column), cell);

    return cell;
}

export function renderBoard() {
    board.innerHTML = "";
    cells.clear();

    // Main circuit positions
    TRACK.forEach(([row, column]) => {
        createCell(row, column);
    });

    // Finishing lanes
    PLAYERS.forEach(player => {
        const lane = FINISH_LANES[player.id] || [];

        lane.forEach(([row, column]) => {
            if (!cells.has(key(row, column))) {
                createCell(row, column);
            }
        });
    });

    // Starting areas
    PLAYERS.forEach(player => {
        const position = START_AREAS[player.id];

        if (position && !cells.has(key(...position))) {
            createCell(...position);
        }
    });

    board.setAttribute("aria-label", "Tabuleiro NANTE");
}

export function renderTokens(players) {
    // Remove previous pieces
    board.querySelectorAll(".piece").forEach(token => {
        token.remove();
    });

    players.forEach(player => {
        player.pieces.forEach(piece => {

            let position;

            if (piece.finished) {
                // Finished pieces stay in the central destination.
                position = null;
            } else if (piece.progress < 0) {
                // Pieces still in their starting area.
                position = START_AREAS[player.id];
            } else {
                // Pieces currently moving around the board.
                position = getPiecePosition(player, piece);
            }

            if (!position) return;

            const cell = cells.get(key(...position));
            if (!cell) return;

            const token = document.createElement("button");

            token.type = "button";
            token.className = `piece ${player.id}`;

            token.dataset.player = player.id;
            token.dataset.piece = piece.id;

            token.title = `${player.name} · Peça ${piece.id + 1}`;
            token.setAttribute(
                "aria-label",
                `${player.name}, peça ${piece.id + 1}`
            );

            cell.querySelector(".piece-layer").appendChild(token);
        });
    });
}
