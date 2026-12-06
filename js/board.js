
import {
    BOARD_SIZE,
    TRACK,
    SAFE_SPACES
} from "./config.js";

import { getCoordinates, getTrackIndex } from "./rules.js";

const board = document.getElementById("game-board");
const cellElements = new Map();
const homeElements = new Map();

const trackLookup = new Map(
    TRACK.map(([row, col], index) => [`${row}-${col}`, index])
);

const laneLookup = new Map();

export function renderBoard(players) {
    if (!board) throw new Error("Cannot find #game-board.");

    board.innerHTML = "";
    cellElements.clear();
    homeElements.clear();
    laneLookup.clear();

    for (const player of players) {
        for (const [row, col] of player.lane) {
            laneLookup.set(`${row}-${col}`, player.id);
        }
    }

    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const cell = document.createElement("div");
            const key = `${row}-${col}`;

            cell.className = `cell ${getCellClass(row, col)}`;
            cell.dataset.cell = key;

            const trackIndex = trackLookup.get(key);

            if (trackIndex !== undefined && SAFE_SPACES.includes(trackIndex)) {
                cell.classList.add("safe");
            }

            const startPlayer = players.find(player => {
                const start = TRACK[player.startIndex];
                return start[0] === row && start[1] === col;
            });

            if (startPlayer) {
                cell.classList.add(`start-${startPlayer.id}`);
            }

            if (row === 7 && col === 7) {
                const label = document.createElement("span");
                label.className = "centre-label";
                label.textContent = "N";
                cell.appendChild(label);
            }

            board.appendChild(cell);
            cellElements.set(key, cell);
        }
    }

    // Each base occupies the central 4 x 4 area of its 6 x 6 quadrant.
    for (const player of players) {
        const base = document.createElement("div");
        base.className = `home-base ${player.id}`;
        base.style.gridRow = `${player.homeRow + 2} / span 4`;
        base.style.gridColumn = `${player.homeCol + 2} / span 4`;
        base.dataset.home = player.id;

        for (let i = 0; i < 4; i++) {
            const slot = document.createElement("div");
            slot.className = "home-slot";
            slot.dataset.homeSlot = `${player.id}-${i}`;
            base.appendChild(slot);
        }

        board.appendChild(base);
        homeElements.set(player.id, base);
    }
}

function getCellClass(row, col) {
    const key = `${row}-${col}`;

    if (row >= 6 && row <= 8 && col >= 6 && col <= 8) {
        return row === 7 && col === 7 ? "centre centre-middle" : "centre";
    }

    const laneOwner = laneLookup.get(key);
    if (laneOwner) return `lane-${laneOwner}`;

    if (trackLookup.has(key)) return "track";

    if (row <= 5 && col <= 5) return "home-red";
    if (row <= 5 && col >= 9) return "home-green";
    if (row >= 9 && col >= 9) return "home-yellow";
    if (row >= 9 && col <= 5) return "home-blue";

    return "blank";
}

function makeTokenButton(player, piece, legalIds) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "token-button";
    button.dataset.pieceId = piece.id;
    button.setAttribute("aria-label", `${player.name} piece ${piece.index + 1}`);

    const token = document.createElement("span");
    token.className = `token ${player.id}`;
    button.appendChild(token);

    if (legalIds.has(piece.id)) {
        button.classList.add("legal");
        button.title = "Move this piece";
    } else {
        button.disabled = true;
    }

    return button;
}

export function renderTokens(players, legalMoves = []) {
    board.querySelectorAll(".token-stack").forEach(stack => stack.remove());

    const legalIds = new Set(legalMoves.map(piece => piece.id));

    for (const player of players) {
        for (const piece of player.pieces) {
            const button = makeTokenButton(player, piece, legalIds);

            if (piece.progress === -1) {
                const slot = board.querySelector(
                    `[data-home-slot="${player.id}-${piece.index}"]`
                );

                if (slot) slot.appendChild(button);
                continue;
            }

            const coordinates = getCoordinates(player, piece.progress);
            if (!coordinates) continue;

            const cell = cellElements.get(`${coordinates[0]}-${coordinates[1]}`);
            if (!cell) continue;

            let stack = cell.querySelector(".token-stack");

            if (!stack) {
                stack = document.createElement("div");
                stack.className = "token-stack";
                cell.appendChild(stack);
            }

            stack.appendChild(button);
        }
    }
                    }
