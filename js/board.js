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

    if (parent) {
        parent.appendChild(el);
    }

    return el;
}

function grid(el, row, col, rowSpan = 1, colSpan = 1) {
    el.style.gridRow = `${row + 1} / span ${rowSpan}`;
    el.style.gridColumn = `${col + 1} / span ${colSpan}`;
}

/* CREATE AND REGISTER BOARD CELLS */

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

        if (isSafe) {
            className += " safe-cell";
        }

        if (isFicha) {
            className += " ficha-cell";
        }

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
                    `NANTE: Cannot determine direction of FICHA at index ${index}.`
                );
            }
