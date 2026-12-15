import {
    GRID_SIZE,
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

function place(element, row, col, rowSpan = 1, colSpan = 1) {
    element.style.gridRow = `${row + 1} / span ${rowSpan}`;
    element.style.gridColumn = `${col + 1} / span ${colSpan}`;
}

function createCell(row, col, className) {
    const cell = make("div", `board-cell ${className}`);
    place(cell, row, col);

    const layer = make("div", "piece-layer", cell);
    cells.set(key(row, col), { element: cell, layer });
    return cell;
}

function validateBoard() {
    if (TRACK.length !== TRACK_LENGTH || TRACK_LENGTH !== 80) {
        throw new Error("NANTE: The outer circuit must contain exactly 80 cells.");
    }

    if (SECTION_LABELS.length !== 20) {
        throw new Error("NANTE: Each side must have 20 labels.");
    }

    if (FICHA_INDICES.length !== 4 || SAFE_INDICES.length !== 8) {
        throw new Error("NANTE: The board requires four FICHA cells and eight F cells.");
    }

    const trackCoordinates = new Set();
    TRACK.forEach(([row, col], index) => {
        if (
            !Number.isInteger(row) || !Number.isInteger(col) ||
            row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE
        ) {
            throw new Error(`NANTE: Track cell ${index} is outside the board.`);
        }

        const coordinate = key(row, col);
        if (trackCoordinates.has(coordinate)) {
            throw new Error(`NANTE: Duplicate track cell at ${coordinate}.`);
        }
        trackCoordinates.add(coordinate);
    });

    Object.entries(FINISH_LANES).forEach(([playerId, lane]) => {
        if (lane.length !== 9) {
            throw new Error(`NANTE: ${playerId} must have nine Roman-numeral cells.`);
        }

        lane.forEach(([row, col]) => {
            if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) {
                throw new Error(`NANTE: Invalid finish cell for ${playerId}.`);
            }
            if (trackCoordinates.has(key(row, col))) {
                throw new Error(`NANTE: Finish lane overlaps the outer track at ${row},${col}.`);
            }
        });
    });
}

/* THE 80 OUTER CELLS — DIRECTLY MAPPED FROM CROSSWORD.xlsx */
function createTrack() {
    TRACK.forEach(([row, col], index) => {
        const sectionPosition = index % 20;
        const label = SECTION_LABELS[sectionPosition];
        const isFicha = FICHA_INDICES.includes(index);
        const isSafe = SAFE_INDICES.includes(index);

        let className = "track-cell";
        if (isFicha) className += " ficha-cell";
        if (isSafe) className += " safe-cell";

        // In the Excel design, labels on the left/right arms are vertical.
        const rotateLabel = row === 10 || row === 12 ||
            (isFicha && row === 11 && (col === 1 || col === 21));
        if (rotateLabel) className += " label-rotated";

        const cell = createCell(row, col, className);
        cell.dataset.index = index;
        cell.dataset.label = label;

        const text = make("span", "track-label", cell);
        text.textContent = label;
    });
}

/* THE FOUR INNER LANES — NINE ROMAN NUMERALS EACH */
function createFinishLanes() {
    Object.entries(FINISH_LANES).forEach(([playerId, lane]) => {
        lane.forEach(([row, col], index) => {
            const rotateLabel = playerId === "green" || playerId === "red";
            const className = `finish-cell finish-${playerId}${rotateLabel ? " label-rotated" : ""}`;
            const cell = createCell(row, col, className);

            cell.dataset.player = playerId;
            cell.dataset.finishIndex = index;

            const numeral = make("span", "finish-label", cell);
            numeral.textContent = ROMAN_NUMERALS[index];
        });
    });
}

/* PLAYER BASES IN THE FOUR EMPTY CORNERS */
function createHomes() {
    PLAYERS.forEach(player => {
        const home = make("section", `home-area home-${player.id}`);
        const [row, col] = player.home;
        place(home, row, col, 5, 5);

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
            cells.set(`base-${player.id}-${index}`, { element: slot, layer });
        });
    });
}

/* THE SINGLE CENTRAL CELL IN THE EXCEL LAYOUT */
function createCentre() {
    const centre = make("div", "board-centre");
    place(centre, 11, 11);

    const emblem = make("div", "centre-emblem", centre);
    emblem.textContent = "N";

    const title = make("div", "centre-title", centre);
    title.textContent = "NANTE";

    const subtitle = make("div", "centre-subtitle", centre);
    subtitle.textContent = "NÃO TE ERRITES";

    make("div", "centre-pieces", centre);
}

export function renderBoard() {
    if (!board) throw new Error("NANTE: #game-board was not found.");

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

    board.querySelectorAll(".piece").forEach(piece => piece.remove());

    const centrePieces = board.querySelector(".centre-pieces");
    if (centrePieces) centrePieces.innerHTML = "";

    players.forEach(player => {
        player.pieces.forEach(piece => {
            const token = createPiece(player, piece);

            if (piece.finished) {
                centrePieces?.appendChild(token);
                return;
            }

            let destination;
            if (piece.progress < 0) {
                destination = cells.get(`base-${player.id}-${piece.id}`);
            } else {
                const position = getPiecePosition(player, piece);
                if (!position) return;
                destination = cells.get(key(position[0], position[1]));
            }

                       destination?.layer.appendChild(token);
        });
    });

    // Automatically arrange multiple pieces occupying one square.
    board.querySelectorAll(".piece-layer").forEach(layer => {

        const pieceCount = layer.querySelectorAll(".piece").length;

        layer.classList.toggle(
            "has-multiple",
            pieceCount > 1
        );

    });
}
