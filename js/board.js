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
const bases = new Map();
const destinations = new Map();

function key(row, column) {
    return `${row},${column}`;
}

function createCell(row, column) {
    const cell = document.createElement("div");

    cell.className = "board-cell";
    cell.style.gridRow = row + 1;
    cell.style.gridColumn = column + 1;

    const label = document.createElement("span");
    label.className = "cell-label";

    const layer = document.createElement("div");
    layer.className = "piece-layer";

    cell.append(label, layer);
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

function createArea(player, type, row, column) {
    const area = document.createElement("div");

    area.className = `${type}-area ${player.id}`;
    area.style.gridRow = `${row + 1} / span 3`;
    area.style.gridColumn = `${column + 1} / span 3`;

    const title = document.createElement("strong");
    title.textContent = type === "home"
        ? "FICHA"
        : player.name.toUpperCase();

    const slots = document.createElement("div");
    slots.className = "area-slots";

    for (let i = 0; i < 3; i++) {
        const slot = document.createElement("div");
        slot.className = "piece-slot";
        slots.appendChild(slot);
    }

    area.append(title, slots);
    board.appendChild(area);

    if (type === "base") {
        bases.set(player.id, slots);
    } else {
        destinations.set(player.id, slots);
    }
}

export function renderBoard() {
    if (!board) {
        console.error("NANTE: #game-board não encontrado.");
        return;
    }

    board.innerHTML = "";

    cells.clear();
    bases.clear();
    destinations.clear();

    // Main cross-shaped board.
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let column = 0; column < GRID_SIZE; column++) {
            if (isBoardPosition(row, column)) {
                createCell(row, column);
            }
        }
    }

    // Numbered main circuit.
    TRACK.forEach((position, index) => {
        const cell = cells.get(key(...position));

        if (!cell) {
            console.warn("NANTE: posição do percurso inválida:", position);
            return;
        }

        cell.classList.add("track");
        cell.querySelector(".cell-label").textContent = index + 1;
    });

    // Safe F squares.
    SAFE_INDICES.forEach(index => {
        const position = TRACK[index];
        const cell = cells.get(key(...position));

        if (!cell) return;

        cell.classList.add("safe");
        cell.querySelector(".cell-label").textContent = "F";
    });

    // Finishing lanes.
    PLAYERS.forEach(player => {
        FINISH_LANES[player.id].forEach((position, index) => {
            const cell = cells.get(key(...position));

            if (!cell) return;

            cell.classList.add("finish", player.id);
            cell.querySelector(".cell-label").textContent =
                ROMAN_NUMERALS[index];
        });
    });

    // Central area.
    const centre = document.createElement("div");

    centre.className = "board-center";
    centre.style.gridRow = "9 / span 5";
    centre.style.gridColumn = "9 / span 5";

    centre.innerHTML = `
        <strong>NANTE</strong>
        <small>NÃO TE ERRITES</small>
    `;

    board.appendChild(centre);

    // FICHA destination areas and separate starting areas.
    const areas = {
        blue:   { home: [0, 0],   base: [4, 3] },
        green:  { home: [0, 18],  base: [4, 15] },
        yellow: { home: [18, 18], base: [14, 15] },
        red:    { home: [18, 0],  base: [14, 3] }
    };

    PLAYERS.forEach(player => {
        const positions = areas[player.id];

        createArea(
            player,
            "home",
            positions.home[0],
            positions.home[1]
        );

        createArea(
            player,
            "base",
            positions.base[0],
            positions.base[1]
        );
    });
}

function makePiece(player, piece) {
    const token = document.createElement("button");

    token.type = "button";
    token.className = `piece ${player.id}`;
    token.dataset.player = player.id;
    token.dataset.piece = piece.id;

    token.title = `${player.name} · Peça ${piece.id + 1}`;

    return token;
}

export function renderTokens(players) {
    board.querySelectorAll(".piece").forEach(token => token.remove());

    // Clear the starting and destination slots.
    board.querySelectorAll(".piece-slot").forEach(slot => {
        slot.innerHTML = "";
    });

    players.forEach(player => {
        player.pieces.forEach(piece => {
            const token = makePiece(player, piece);

            // Piece still in its starting area.
            if (piece.progress < 0 && !piece.finished) {
                const slots = bases.get(player.id);

                if (slots && slots.children[piece.id]) {
                    slots.children[piece.id].appendChild(token);
                }

                return;
            }

            // Piece has completed its finishing lane.
            if (piece.finished) {
                const slots = destinations.get(player.id);

                if (slots && slots.children[piece.id]) {
                    slots.children[piece.id].appendChild(token);
                }

                return;
            }

            // Piece is on the main circuit or finishing lane.
            const position = getPiecePosition(player, piece);

            if (!position) return;

            const cell = cells.get(key(...position));

            if (!cell) return;

            cell.querySelector(".piece-layer").appendChild(token);
        });
    });
}
