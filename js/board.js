import {
    TRACK,
    TRACK_LENGTH,
    FINISH_LANES,
    PLAYERS,
    SAFE_INDICES,
    FICHA_INDICES,
    SECTION_LABELS,
    BASE_POSITIONS,
    ROMAN_NUMERALS
} from "./config.js";

import { getPiecePosition } from "./rules.js";

const board = document.getElementById("game-board");
const cells = new Map();

function key(row, col) {
    return `${row},${col}`;
}

function make(tag, className, parent = board) {
    const element = document.createElement(tag);
    element.className = className;

    if (parent) parent.appendChild(element);

    return element;
}

function grid(element, row, col, rowSpan = 1, colSpan = 1) {
    element.style.gridRow = `${row + 1} / span ${rowSpan}`;
    element.style.gridColumn = `${col + 1} / span ${colSpan}`;
}

function createCell(row, col, className) {
    const cell = make("div", `board-cell ${className}`);

    grid(cell, row, col);

    const layer = make("div", "piece-layer", cell);

    cells.set(key(row, col), {
        element: cell,
        layer
    });

    return cell;
}

function createTrack() {
    TRACK.forEach(([row, col], index) => {
        const position = index % 20;
        const label = SECTION_LABELS[position];

        let className = "track-cell";

        if (SAFE_INDICES.includes(index)) {
            className += " safe-cell";
        }

        if (FICHA_INDICES.includes(index)) {
            className += " ficha-cell";
        }

        const cell = createCell(row, col, className);

        cell.dataset.index = index;
        cell.dataset.label = label;

        const text = make("span", "track-label", cell);
        text.textContent = label;
    });
}

function createFinishLanes() {
    Object.entries(FINISH_LANES).forEach(([playerId, lane]) => {
        lane.forEach(([row, col], index) => {
            const cell = createCell(
                row,
                col,
                `finish-cell finish-${playerId}`
            );

            const label = make("span", "finish-label", cell);
            label.textContent = ROMAN_NUMERALS[index];
        });
    });
}

function createHomes() {
    PLAYERS.forEach(player => {
        const home = make(
            "section",
            `home-area home-${player.id}`
        );

        const [row, col] = player.home;

        grid(home, row, col, 5, 5);

        const heading = make("div", "home-heading", home);
        heading.textContent = player.name.toUpperCase();

        const subtitle = make("div", "home-subtitle", home);
        subtitle.textContent = "FICHA";

        const slots = make("div", "home-slots", home);

        BASE_POSITIONS[player.id].forEach((position, index) => {
            const slot = make("div", "home-slot", slots);

            slot.dataset.player = player.id;
            slot.dataset.piece = index;

            const layer = make("div", "piece-layer", slot);

            cells.set(`base-${player.id}-${index}`, {
                element: slot,
                layer
            });
        });
    });
}

function createCentre() {
    const centre = make("div", "board-centre");

    grid(centre, 9, 9, 3, 3);

    const emblem = make("div", "centre-emblem", centre);
    emblem.textContent = "N";

    const title = make("div", "centre-title", centre);
    title.textContent = "NANTE";

    const subtitle = make("div", "centre-subtitle", centre);
    subtitle.textContent = "NÃO TE ERRITES";

    make("div", "centre-pieces", centre);
}

export function renderBoard() {
    if (!board) {
        throw new Error("NANTE: #game-board was not found.");
    }

    if (TRACK.length !== TRACK_LENGTH) {
        throw new Error(
            `NANTE: Expected ${TRACK_LENGTH} track spaces, found ${TRACK.length}.`
        );
    }

    const unique = new Set(
        TRACK.map(([row, col]) => key(row, col))
    );

    if (unique.size !== TRACK_LENGTH) {
        throw new Error("NANTE: Duplicate track coordinates.");
    }

    board.innerHTML = "";
    board.className = "game-board";

    cells.clear();

    createTrack();
    createFinishLanes();
    createHomes();
    createCentre();

    board.dataset.ready = "true";
    board.setAttribute("aria-label", "NANTE board game");
}

function createPiece(player, piece) {
    const token = document.createElement("button");

    token.type = "button";
    token.className = `piece ${player.id}`;

    token.dataset.player = player.id;
    token.dataset.piece = piece.id;

    token.title = `${player.name} - Peça ${piece.id + 1}`;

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

    if (centre) centre.innerHTML = "";

    players.forEach(player => {
        player.pieces.forEach(piece => {
            const token = createPiece(player, piece);

            if (piece.finished) {
                centre?.appendChild(token);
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

            destination?.layer.appendChild(token);
        });
    });
}
