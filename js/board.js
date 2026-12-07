import {
    GRID_SIZE,
    TRACK,
    SAFE_INDICES,
    FINISH_LANES,
    ROMAN_NUMERALS,
    PLAYERS,
    START_AREAS
} from "./config.js";

import { getPiecePosition } from "./rules.js";

const board = document.getElementById("game-board");

const cells = new Map();
const baseAreas = new Map();
const homeAreas = new Map();

const key = (row, col) => `${row},${col}`;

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

function createArea(player, type, position) {
    const [row, col] = position;

    const area = document.createElement("div");
    area.className = `${type}-area ${player.id}`;

    area.style.gridRow = `${row + 1} / span 3`;
    area.style.gridColumn = `${col + 1} / span 3`;

    const heading = document.createElement("strong");
    heading.textContent = type === "base"
        ? player.name.toUpperCase()
        : "FICHA";

    const slots = document.createElement("div");
    slots.className = "area-slots";

    for (let i = 0; i < 3; i++) {
        const slot = document.createElement("div");
        slot.className = "piece-slot";
        slots.appendChild(slot);
    }

    area.append(heading, slots);
    board.appendChild(area);

    if (type === "base") {
        baseAreas.set(player.id, slots);
    } else {
        homeAreas.set(player.id, slots);
    }
}

export function renderBoard() {
    if (!board) {
        throw new Error("NANTE: elemento #game-board não encontrado.");
    }

    board.innerHTML = "";
    cells.clear();
    baseAreas.clear();
    homeAreas.clear();

    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (isBoardPosition(row, col)) {
                createCell(row, col);
            }
        }
    }

    // Main circuit.
    TRACK.forEach((position, index) => {
        const cell = cells.get(key(...position));

        if (!cell) {
            throw new Error(`NANTE: falta a casa ${index + 1}.`);
        }

        cell.classList.add("track");
        cell.querySelector(".cell-label").textContent = index + 1;
    });

    // Safe F spaces.
    SAFE_INDICES.forEach(index => {
        const cell = cells.get(key(...TRACK[index]));

        if (!cell) return;

        cell.classList.add("safe");
        cell.querySelector(".cell-label").textContent = "F";
    });

    // Finishing lanes.
    PLAYERS.forEach(player => {
        FINISH_LANES[player.id].forEach((position, index) => {
            const cell = cells.get(key(...position));

            if (!cell) {
                throw new Error(
                    `NANTE: percurso final inválido para ${player.name}.`
                );
            }

            cell.classList.add("finish", player.id);
            cell.querySelector(".cell-label").textContent =
                ROMAN_NUMERALS[index];
        });
    });

    // Centre.
    const centre = document.createElement("div");
    centre.className = "board-center";
    centre.style.gridRow = "9 / span 5";
    centre.style.gridColumn = "9 / span 5";

    centre.innerHTML = `
        <strong>NANTE</strong>
        <small>NÃO TE ERRITES</small>
    `;

    board.appendChild(centre);

    // Separate FICHA destinations and starting areas.
    PLAYERS.forEach(player => {
        createArea(player, "home", player.home);
        createArea(player, "base", START_AREAS[player.id]);
    });
}

function createPiece(player, piece) {
    const token = document.createElement("button");

    token.type = "button";
    token.className = `piece ${player.id}`;
    token.dataset.player = player.id;
    token.dataset.piece = piece.id;

    token.title = `${player.name} · Peça ${piece.id + 1}`;

    return token;
}

export function renderTokens(players) {
    board.querySelectorAll(".piece").forEach(piece => piece.remove());

    board.querySelectorAll(".piece-slot").forEach(slot => {
        slot.innerHTML = "";
    });

    players.forEach(player => {
        player.pieces.forEach(piece => {
            const token = createPiece(player, piece);

            if (piece.finished) {
                const slots = homeAreas.get(player.id);

                if (slots?.children[piece.id]) {
                    slots.children[piece.id].appendChild(token);
                }

                return;
            }

            if (piece.progress < 0) {
                const slots = baseAreas.get(player.id);

                if (slots?.children[piece.id]) {
                    slots.children[piece.id].appendChild(token);
                }

                return;
            }

            const position = getPiecePosition(player, piece);
            if (!position) return;

            const cell = cells.get(key(...position));
            if (!cell) return;

            cell.querySelector(".piece-layer").appendChild(token);
        });
    });
}
