
import {
    TRACK,
    TRACK_LENGTH,
    FINISH_LANES,
    PLAYERS,
    SAFE_INDICES,
    FICHA_INDICES,
    SECTION_LABELS,
    BASE_POSITIONS,
    ROMAN_NUMERALS,
    GRID_SIZE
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

/* TRACK VALIDATION */

function validateBoard() {
    if (TRACK.length !== 80 || TRACK_LENGTH !== 80) {
        throw new Error("NANTE: Track must have exactly 80 positions.");
    }

    if (SECTION_LABELS.length !== 20) {
        throw new Error("NANTE: Each player section needs 20 labels.");
    }

    if (FICHA_INDICES.length !== 4) {
        throw new Error("NANTE: Four FICHA positions are required.");
    }

    if (SAFE_INDICES.length !== 8) {
        throw new Error("NANTE: Eight safe positions are required.");
    }

    const uniquePositions = new Set(
        TRACK.map(([row, col]) => key(row, col))
    );

    if (uniquePositions.size !== TRACK_LENGTH) {
        throw new Error("NANTE: Duplicate track coordinates detected.");
    }

    TRACK.forEach(([row, col], index) => {
        if (
            !Number.isInteger(row) ||
            !Number.isInteger(col) ||
            row < 0 || row >= GRID_SIZE ||
            col < 0 || col >= GRID_SIZE
        ) {
            throw new Error(
                `NANTE: Track position ${index} is outside the board.`
            );
        }
    });

    Object.entries(FINISH_LANES).forEach(([playerId, lane]) => {
        if (lane.length !== 9) {
            throw new Error(
                `NANTE: ${playerId} must have nine finishing positions.`
            );
        }

        lane.forEach(([row, col]) => {
            if (
                row < 0 || row >= GRID_SIZE ||
                col < 0 || col >= GRID_SIZE
            ) {
                throw new Error(
                    `NANTE: Invalid finishing position for ${playerId}.`
                );
            }
        });
    });
}

/* 80-SPACE OUTER CIRCUIT */

function createTrack() {
    TRACK.forEach(([row, col], index) => {
        const sectionPosition = index % 20;
        const label = SECTION_LABELS[sectionPosition];

        const isFicha = FICHA_INDICES.includes(index);
        const isSafe = SAFE_INDICES.includes(index);

        const direction = getTrackDirection(index);

        let className = "track-cell";

        if (isSafe) className += " safe-cell";
        if (isFicha) className += " ficha-cell";

        // Horizontal track sections have rotated labels.
        if (direction.col !== 0) {
            className += " label-rotated";
        }

        // FICHA is one logical position spanning three physical cells.
        const rowSpan = isFicha && direction.row !== 0 ? 3 : 1;
        const colSpan = isFicha && direction.col !== 0 ? 3 : 1;

        if (isFicha && rowSpan === 1 && colSpan === 1) {
            throw new Error(
                `NANTE: Invalid FICHA direction at position ${index}.`
            );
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

/* ROMAN NUMERAL LANES */

function createFinishLanes() {
    Object.entries(FINISH_LANES).forEach(([playerId, lane]) => {
        lane.forEach(([row, col], index) => {
            const rotated =
                playerId === "green" ||
                playerId === "red";

            const className = rotated
                ? `finish-cell finish-${playerId} label-rotated`
                : `finish-cell finish-${playerId}`;

            const cell = createCell(
                row,
                col,
                className
            );

            cell.dataset.player = playerId;
            cell.dataset.finishIndex = index;

            const numeral = make("span", "finish-label", cell);
            numeral.textContent = ROMAN_NUMERALS[index];
        });
    });
}

/* PLAYER HOME AREAS */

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

/* CENTRAL AREA */

function createCentre() {
    const centre = make("div", "board-centre");

    // The centre is separate from all four Roman numeral lanes.
    grid(centre, 10, 10, 3, 3);

    const emblem = make("div", "centre-emblem", centre);
    emblem.textContent = "N";

    const title = make("div", "centre-title", centre);
    title.textContent = "NANTE";

    const subtitle = make("div", "centre-subtitle", centre);
    subtitle.textContent = "NÃO TE ERRITES";

    make("div", "centre-pieces", centre);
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
