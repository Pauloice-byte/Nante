import {
    GRID_SIZE,
    TRACK,
    SAFE_INDICES,
    FINISH_LANES,
    ROMAN_NUMERALS,
    PLAYERS
} from "./config.js";

import { getPiecePosition } from "./rules.js";

const board = document.getElementById("game-board");

const cells = new Map();

function key(row, col) {
    return `${row},${col}`;
}

function createCell(row, col) {
    const cell = document.createElement("div");

    cell.className = "board-cell";
    cell.style.gridRow = row + 1;
    cell.style.gridColumn = col + 1;

    const label = document.createElement("span");
    label.className = "cell-label";

    const layer = document.createElement("div");
    layer.className = "piece-layer";

    cell.append(label, layer);
    board.appendChild(cell);

    cells.set(key(row, col), cell);

    return cell;
}

function isBoardPosition(row, col) {
    return (
        (col >= 8 && col <= 12) ||
        (row >= 8 && row <= 12)
    );
}

export function renderBoard() {
    board.innerHTML = "";
    cells.clear();

    // Create the cross-shaped board.
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (isBoardPosition(row, col)) {
                createCell(row, col);
            }
        }
    }

    // Number the circuit from 1 to 19.
    // Each player's entrance F starts a new sequence.
   TRACK.forEach((position, index) => {
    const cell = cells.get(key(...position));

    if (!cell) return;

    cell.classList.add("track");

    const positionInSection = (index % 20) + 1;
    const label = cell.querySelector(".cell-label");

    if (positionInSection === 10 || positionInSection === 20) {
        cell.classList.add("safe");
        label.textContent = "F";
    } else if (positionInSection === 15) {
        cell.classList.add("ficha-square");
        label.textContent = "FICHA";
    } else {
        label.textContent = positionInSection;
    }
});

    // Roman numerals on all four finishing lanes.
    PLAYERS.forEach(player => {
        FINISH_LANES[player.id].forEach((position, index) => {
            const cell = cells.get(key(...position));
            if (!cell) return;

            cell.classList.add("finish", player.id);

            cell.querySelector(".cell-label").textContent =
                ROMAN_NUMERALS[index];
        });
    });

    // One central FICHA destination.
    const centre = document.createElement("div");

    centre.className = "board-center";
    centre.style.gridRow = "9 / span 5";
    centre.style.gridColumn = "9 / span 5";

    centre.innerHTML = `
        <strong>FICHA</strong>
        <div class="centre-pieces"></div>
    `;

    board.appendChild(centre);
}

export function renderTokens(players) {
    board.querySelectorAll(".piece").forEach(token => {
        token.remove();
    });

    const centrePieces = board.querySelector(".centre-pieces");

    if (centrePieces) {
        centrePieces.innerHTML = "";
    }

    players.forEach(player => {
        player.pieces.forEach(piece => {
            const token = document.createElement("button");

            token.type = "button";
            token.className = `piece ${player.id}`;

            token.dataset.player = player.id;
            token.dataset.piece = piece.id;

            token.title =
                `${player.name} · Peça ${piece.id + 1}`;

            // Finished pieces go to the single central FICHA.
            if (piece.finished) {
                centrePieces?.appendChild(token);
                return;
            }

            // Pieces still in their starting areas.
            if (piece.progress < 0) {
                const basePosition = player.base[piece.id];

                if (!basePosition) return;

                const baseCell = cells.get(key(...basePosition));

                if (baseCell) {
                    baseCell.querySelector(".piece-layer")
                        .appendChild(token);
                }

                return;
            }

            // Active pieces.
            const position = getPiecePosition(player, piece);

            if (!position) return;

            const cell = cells.get(key(...position));

            if (cell) {
                cell.querySelector(".piece-layer")
                    .appendChild(token);
            }
        });
    });
}
