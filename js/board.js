
import { 
    CONFIG,
    PLAYERS,
    TRACK,
    SAFE_SPACES,
    HOME_OFFSETS
} from "./config.js";

import {
    getTrackPosition
} from "./rules.js";

const boardElement = document.getElementById("game-board");

function cell(row, col) {
    return document.querySelector(
        `[data-row="${row}"][data-col="${col}"]`
    );
}

function addClass(row, col, className) {
    const element = cell(row, col);

    if (element) {
        element.classList.add(className);
    }
}

function createCells() {
    boardElement.innerHTML = "";

    for (let row = 0; row < CONFIG.BOARD_SIZE; row++) {
        for (let col = 0; col < CONFIG.BOARD_SIZE; col++) {
            const element = document.createElement("div");

            element.className = "board-cell";
            element.dataset.row = row;
            element.dataset.col = col;

            boardElement.appendChild(element);
        }
    }
}

function drawTrack() {
    TRACK.forEach((position, index) => {
        addClass(position.row, position.col, "track");

        if (SAFE_SPACES.includes(index)) {
            addClass(position.row, position.col, "safe");
        }
    });
}

function drawHomes() {
    const homes = [
        {
            id: "red",
            startRow: 2,
            startCol: 2,
            colour: "red-home"
        },
        {
            id: "green",
            startRow: 2,
            startCol: 9,
            colour: "green-home"
        },
        {
            id: "blue",
            startRow: 9,
            startCol: 2,
            colour: "blue-home"
        },
        {
            id: "yellow",
            startRow: 9,
            startCol: 9,
            colour: "yellow-home"
        }
    ];

    homes.forEach(home => {
        for (let row = home.startRow; row < home.startRow + 4; row++) {
            for (let col = home.startCol; col < home.startCol + 4; col++) {
                addClass(row, col, home.colour);
            }
        }

        const base = document.createElement("div");

        base.className = "base-inner";

        for (let i = 0; i < 4; i++) {
            const slot = document.createElement("div");
            slot.className = "base-slot";
            base.appendChild(slot);
        }

        const baseCell = cell(
            home.startRow + 1,
            home.startCol + 1
        );

        if (baseCell) {
            baseCell.classList.add("home-base");
            baseCell.appendChild(base);
        }
    });
}

function drawFinishLanes() {
    PLAYERS.forEach(player => {
        const className = `home-lane-${player.id}`;

        player.lane.forEach(position => {
            addClass(position.row, position.col, className);
        });
    });
}

function drawCentre() {
    const centre = cell(7, 7);

    if (centre) {
        centre.classList.add("center");
        centre.textContent = "N";
    }
}

export function createBoard() {
    createCells();
    drawTrack();
    drawHomes();
    drawFinishLanes();
    drawCentre();
}

export function getPieceCoordinates(player, piece) {
    if (piece.position === -1) {
        const baseOffsets = HOME_OFFSETS[piece.id];

        return {
            row: player.base.row + baseOffsets.row,
            col: player.base.col + baseOffsets.col
        };
    }

    if (piece.position < CONFIG.TRACK_LENGTH) {
        const trackIndex = getTrackPosition(player, piece);

        return TRACK[trackIndex];
    }

    const laneIndex =
        piece.position - CONFIG.TRACK_LENGTH;

    return player.lane[laneIndex] || player.lane[player.lane.length - 1];
}

export function renderTokens(players, currentPlayerId, legalMoves = [], onTokenClick = null) {
    document.querySelectorAll(".token").forEach(token => {
        token.remove();
    });

    players.forEach(player => {
        player.pieces.forEach(piece => {
            const position = getPieceCoordinates(player, piece);

            const targetCell = cell(position.row, position.col);

            if (!targetCell) return;

            const token = document.createElement("button");

            token.className = `token ${player.id}`;
            token.textContent = piece.id + 1;
            token.type = "button";

            const isSelectable =
                player.id === currentPlayerId &&
                legalMoves.includes(piece.id);

            token.disabled = !isSelectable;

            token.title =
                `${player.name} - Piece ${piece.id + 1}`;

            if (isSelectable) {
                token.style.outline = "3px solid #17212b";
                token.style.outlineOffset = "2px";
                token.addEventListener("click", () => {
                    onTokenClick?.(piece.id);
                });
            }

            targetCell.appendChild(token);
        });
    });
  }
