import {
    TRACK,
    FINISH_LANES,
    PLAYERS
} from "./config.js";

import { getPiecePosition } from "./rules.js";

const board = document.getElementById("game-board");
const cells = new Map();

function key(row, col) {
    return `${row},${col}`;
}

function createPosition(row, col) {
    const cell = document.createElement("div");

    cell.className = "board-cell";
    cell.style.gridRow = String(row + 1);
    cell.style.gridColumn = String(col + 1);

    const layer = document.createElement("div");
    layer.className = "piece-layer";

    cell.appendChild(layer);
    board.appendChild(cell);

    cells.set(key(row, col), cell);
    return cell;
}

export function renderBoard() {
    if (!board) {
        throw new Error("NANTE: #game-board was not found.");
    }

    board.innerHTML = "";
    cells.clear();

    // Create invisible positioning cells across the image.
    for (let row = 0; row < 21; row++) {
        for (let col = 0; col < 21; col++) {
            createPosition(row, col);
        }
    }

    // The image already contains the track and finishing lanes.
    // These checks ensure the movement coordinates exist.
    TRACK.forEach(([row, col]) => {
        if (!cells.has(key(row, col))) {
            throw new Error(`NANTE: Invalid track position ${row},${col}`);
        }
    });

    Object.values(FINISH_LANES).flat().forEach(([row, col]) => {
        if (!cells.has(key(row, col))) {
            throw new Error(`NANTE: Invalid finishing position ${row},${col}`);
        }
    });

    board.setAttribute("aria-label", "NANTE game board");
}

export function renderTokens(players) {
    board.querySelectorAll(".piece").forEach(piece => piece.remove());

    const centre = document.querySelector(".centre-pieces");

    if (centre) centre.innerHTML = "";

    players.forEach(player => {
        player.pieces.forEach(piece => {
            const token = document.createElement("button");

            token.type = "button";
            token.className = `piece ${player.id}`;
            token.dataset.player = player.id;
            token.dataset.piece = piece.id;

            token.title = `${player.name} - Peça ${piece.id + 1}`;

            if (piece.finished) {
                if (centre) centre.appendChild(token);
                return;
            }

            let position;

            if (piece.progress < 0) {
                position = player.base?.[piece.id];
            } else {
                position = getPiecePosition(player, piece);
            }

            if (!position) return;

            const cell = cells.get(key(...position));

            if (cell) {
                cell.querySelector(".piece-layer").appendChild(token);
            }
        });
    });
}
