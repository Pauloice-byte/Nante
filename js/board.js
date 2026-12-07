import {
    TRACK,
    FINISH_LANES,
    PLAYERS,
    START_AREAS,
    SAFE_INDICES,
    ROMAN_NUMERALS
} from "./config.js";

import { getPiecePosition } from "./rules.js";

const board = document.getElementById("game-board");

const cells = new Map();

const BASE_POSITIONS = {
    blue: [
        [3, 3],
        [3, 5],
        [5, 4]
    ],
    green: [
        [3, 15],
        [3, 17],
        [5, 16]
    ],
    yellow: [
        [15, 15],
        [15, 17],
        [17, 16]
    ],
    red: [
        [15, 3],
        [15, 5],
        [17, 4]
    ]
};

const PLAYER_NAMES = {
    blue: "AZUL",
    green: "VERDE",
    yellow: "AMARELO",
    red: "VERMELHO"
};

function key(row, col) {
    return `${row},${col}`;
}

function createElement(tag, className, parent = board) {
    const element = document.createElement(tag);
    element.className = className;

    if (parent) parent.appendChild(element);

    return element;
}

function placeOnGrid(element, row, col, rowSpan = 1, colSpan = 1) {
    element.style.gridRow = `${row + 1} / span ${rowSpan}`;
    element.style.gridColumn = `${col + 1} / span ${colSpan}`;
}

function createTrackCell(index, position) {
    const [row, col] = position;

    const cell = createElement("div", "board-cell track-cell");

    placeOnGrid(cell, row, col);

    cell.dataset.index = index;

    const owner = PLAYERS.find(player => {
        const relative = (index - player.start + TRACK.length) % TRACK.length;
        return relative === 0;
    });

    if (owner) {
        cell.classList.add(`start-${owner.id}`);
    }

    if (SAFE_INDICES.includes(index)) {
        cell.classList.add("safe-cell");
    }

    const number = createElement("span", "track-number", cell);
    number.textContent = index + 1;

    const layer = createElement("div", "piece-layer", cell);

    cells.set(key(row, col), {
        element: cell,
        layer,
        type: "track",
        index
    });
}

function createFinishCell(playerId, position, index) {
    const [row, col] = position;

    const cell = createElement(
        "div",
        `board-cell finish-cell finish-${playerId}`
    );

    placeOnGrid(cell, row, col);

    const numeral = createElement("span", "finish-number", cell);
    numeral.textContent = ROMAN_NUMERALS[index];

    const layer = createElement("div", "piece-layer", cell);

    cells.set(key(row, col), {
        element: cell,
        layer,
        type: "finish",
        playerId,
        index
    });
}

function createHome(player) {
    const home = createElement(
        "section",
        `home-area home-${player.id}`
    );

    const [row, col] = START_AREAS[player.id];

    placeOnGrid(home, row - 3, col - 3, 7, 7);

    const heading = createElement("div", "home-heading", home);
    heading.textContent = PLAYER_NAMES[player.id];

    const subtitle = createElement("div", "home-subtitle", home);
    subtitle.textContent = "BASE";

    const slots = createElement("div", "home-slots", home);

    BASE_POSITIONS[player.id].forEach((position, index) => {
        const slot = createElement("div", "home-slot", slots);

        slot.dataset.player = player.id;
        slot.dataset.piece = index;

        const layer = createElement("div", "piece-layer", slot);

        cells.set(`base-${player.id}-${index}`, {
            element: slot,
            layer,
            type: "base",
            playerId: player.id,
            pieceId: index
        });
    });

    return home;
}

function createCentre() {
    const centre = createElement("div", "board-centre");

    placeOnGrid(centre, 9, 9, 3, 3);

    const title = createElement("div", "centre-title", centre);
    title.textContent = "NANTE";

    const subtitle = createElement("div", "centre-subtitle", centre);
    subtitle.textContent = "NÃO TE ERRITES";

    const pieces = createElement("div", "centre-pieces", centre);

    return pieces;
}

function createDecorations() {
    const centre = createCentre();

    const badge = createElement("div", "board-badge");
    badge.textContent = "N";

    placeOnGrid(badge, 10, 10);

    return centre;
}

export function renderBoard() {
    if (!board) {
        throw new Error("NANTE: #game-board was not found.");
    }

    if (TRACK.length !== 80) {
        throw new Error(
            `NANTE: Expected 80 track positions, found ${TRACK.length}.`
        );
    }

    board.innerHTML = "";
    cells.clear();

    board.className = "game-board";

    // Four player home areas.
    PLAYERS.forEach(createHome);

    // Main circuit.
    TRACK.forEach((position, index) => {
        createTrackCell(index, position);
    });

    // Four finishing lanes.
    Object.entries(FINISH_LANES).forEach(([playerId, lane]) => {
        lane.forEach((position, index) => {
            createFinishCell(playerId, position, index);
        });
    });

    // Centre of the board.
    createDecorations();

    board.setAttribute("aria-label", "NANTE board game");

    board.dataset.ready = "true";
}

function createPiece(player, piece) {
    const token = document.createElement("button");

    token.type = "button";
    token.className = `piece ${player.id}`;

    token.dataset.player = player.id;
    token.dataset.piece = piece.id;

    token.title = `${player.name} - Peça ${piece.id + 1}`;

    token.setAttribute(
        "aria-label",
        `${player.name}, peça ${piece.id + 1}`
    );

    const shine = document.createElement("span");
    shine.className = "piece-shine";

    token.appendChild(shine);

    return token;
}

export function renderTokens(players) {
    if (!board) return;

    board.querySelectorAll(".piece").forEach(piece => {
        piece.remove();
    });

    const centre = board.querySelector(".centre-pieces");

    if (centre) {
        centre.innerHTML = "";
    }

    players.forEach(player => {
        player.pieces.forEach(piece => {
            const token = createPiece(player, piece);

            if (piece.finished) {
                if (centre) {
                    centre.appendChild(token);
                }
                return;
            }

            let destination;

            if (piece.progress < 0) {
                destination = cells.get(
                    `base-${player.id}-${piece.id}`
                );
            } else {
                const position = getPiecePosition(player, piece);

                if (!position) return;

                destination = cells.get(key(...position));
            }

            if (destination) {
                destination.layer.appendChild(token);
            }
        });
    });
}
