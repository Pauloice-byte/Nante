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
    const el = document.createElement(tag);
    el.className = className;

    if (parent) parent.appendChild(el);

    return el;
}

function grid(el, row, col, rowSpan = 1, colSpan = 1) {
    el.style.gridRow = `${row + 1} / span ${rowSpan}`;
    el.style.gridColumn = `${col + 1} / span ${colSpan}`;
}

function createCell(row, col, className, rowSpan = 1, colSpan = 1) {
    const cell = make("div", `board-cell ${className}`);

    grid(cell, row, col, rowSpan, colSpan);

    const layer = make("div", "piece-layer", cell);

    cells.set(key(row, col), {
        element: cell,
        layer
    });

    return cell;
}

/* TRACK DIRECTION */

function getTrackDirection(index) {
    const current = TRACK[index];
    const next = TRACK[(index + 1) % TRACK_LENGTH];

    return {
        row: Math.sign(next[0] - current[0]),
        col: Math.sign(next[1] - current[1])
    };
}

/* CREATE THE 80-SPACE CIRCUIT */

function createTrack() {
    TRACK.forEach(([row, col], index) => {
        const sectionPosition = index % 20;
        const label = SECTION_LABELS[sectionPosition];

        const isFicha = FICHA_INDICES.includes(index);
        const isSafe = SAFE_INDICES.includes(index);

        let className = "track-cell";

        if (isSafe) className += " safe-cell";
        if (isFicha) className += " ficha-cell";

        let rowSpan = 1;
        let colSpan = 1;

        if (isFicha) {
            const direction = getTrackDirection(index);

            if (direction.row !== 0) {
                rowSpan = 3;
            } else if (direction.col !== 0) {
                colSpan = 3;
            } else {
                throw new Error(
                    `NANTE: Invalid FICHA direction at index ${index}.`
                );
            }
        }

        const cell = createCell(
            row,
            col,
            className,
            rowSpan,
            colSpan
        );

        cell.dataset.index = index;
        cell.dataset.label = label;

        const text = make("span", "track-label", cell);
        text.textContent = label;
    });
}

/* FINISHING LANES */

function createFinishLanes() {
    Object.entries(FINISH_LANES).forEach(([playerId, lane]) => {
        lane.forEach(([row, col], index) => {
            const cell = createCell(
                row,
                col,
                `finish-cell finish-${playerId}`
            );

            const numeral = make("span", "finish-label", cell);
            numeral.textContent = ROMAN_NUMERALS[index];
        });
    });
}

/* STARTING AREAS */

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
        subtitle.textContent = "BASE";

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

/* CENTRE */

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

/* VALIDATE CONFIGURATION */

function validateBoard() {
    if (TRACK.length !== 80 || TRACK_LENGTH !== 80) {
        throw new Error("NANTE: The track must have exactly 80 positions.");
    }

    if (SECTION_LABELS.length !== 20) {
        throw new Error("NANTE: Each section must have 20 labels.");
    }

    const uniquePositions = new Set(
        TRACK.map(([row, col]) => key(row, col))
    );

    if (uniquePositions.size !== TRACK_LENGTH) {
        throw new Error("NANTE: Duplicate track coordinates detected.");
    }

    if (FICHA_INDICES.length !== 4) {
        throw new Error("NANTE: There must be four FICHA spaces.");
    }

    if (SAFE_INDICES.length !== 8) {
        throw new Error("NANTE: There must be eight safe spaces.");
    }

    TRACK.forEach(([row, col], index) => {
        if (
            !Number.isInteger(row) ||
            !Number.isInteger(col) ||
            row < 0 || row >= 23 ||
            col < 0 || col >= 23
        ) {
            throw new Error(
                `NANTE: Track position ${index} is outside the 23x23 grid.`
            );
        }
    });
}

/* RENDER BOARD */

export function renderBoard() {
    if (!board) {
        throw new Error("NANTE: #game-board was not found.");
    }

    validateBoard();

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

/* CREATE PLAYER PIECE */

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

/* RENDER PLAYER PIECES */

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

                destination = cells.get(
                    key(position[0], position[1])
                );
            }

            destination?.layer.appendChild(token);
        });
    });
}
