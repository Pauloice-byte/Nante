
import {
    CONFIG,
    TRACK,
    SAFE_SPACES
} from "./config.js";

import {
    getPieceCoordinates,
    getTrackPosition
} from "./rules.js";

const board = document.getElementById("game-board");

const trackMap = new Map();
const laneMap = new Map();

TRACK.forEach(([row, col], index) => {
    trackMap.set(`${row}-${col}`, index);
});

export function renderBoard(players) {
    if (!board) {
        throw new Error("NANTE: game board element not found.");
    }

    board.innerHTML = "";
    laneMap.clear();

    players.forEach(player => {
        player.lane.forEach(([row, col]) => {
            laneMap.set(`${row}-${col}`, player.id);
        });
    });

    // Build the 15 x 15 board.
    for (let row = 0; row < CONFIG.BOARD_SIZE; row++) {
        for (let col = 0; col < CONFIG.BOARD_SIZE; col++) {
            board.appendChild(createCell(row, col));
        }
    }

    // Add the four home bases.
    players.forEach(player => {
        const base = document.createElement("div");

        base.className = `home-base base-${player.id}`;

        base.style.gridRow =
            `${player.homeRow + 2} / span 4`;

        base.style.gridColumn =
            `${player.homeCol + 2} / span 4`;

        base.dataset.home = player.id;

        board.appendChild(base);
    });

    renderTokens(players, null, []);
}

function createCell(row, col) {
    const cell = document.createElement("div");

    const key = `${row}-${col}`;
    const laneOwner = laneMap.get(key);
    const trackIndex = trackMap.get(key);

    let type = "empty";

    if (laneOwner) {
        type = `lane-${laneOwner}`;
    } else if (trackIndex !== undefined) {
        type = "track";
    } else if (row <= 5 && col <= 5) {
        type = "home-red";
    } else if (row <= 5 && col >= 9) {
        type = "home-green";
    } else if (row >= 9 && col >= 9) {
        type = "home-yellow";
    } else if (row >= 9 && col <= 5) {
        type = "home-blue";
    } else if (row >= 6 && row <= 8 && col >= 6 && col <= 8) {
        type = "centre";
    }

    cell.className = `cell ${type}`;
    cell.dataset.cell = key;

    if (trackIndex !== undefined && SAFE_SPACES.includes(trackIndex)) {
        cell.classList.add("safe-space");
    }

    if (row === 7 && col === 7) {
        cell.classList.add("centre-middle");

        const label = document.createElement("span");
        label.textContent = "N";
        cell.appendChild(label);
    }

    return cell;
}

function createPieceButton(player, piece, legalIds) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "piece-button";

    button.dataset.pieceId = piece.id;
    button.setAttribute(
        "aria-label",
        `${player.name}, piece ${piece.index + 1}`
    );

    const pieceElement = document.createElement("span");

    pieceElement.className = `piece ${player.id}`;

    button.appendChild(pieceElement);

    const isLegal = legalIds.includes(piece.id);

    if (isLegal) {
        button.classList.add("legal");
        button.title = "Click to move this piece";
    } else {
        button.disabled = true;
    }

    return button;
}

function getCell(row, col) {
    return board.querySelector(
        `[data-cell="${row}-${col}"]`
    );
}

function addTokenToContainer(container, player, piece, legalIds) {
    let stack = container.querySelector(".token-stack");

    if (!stack) {
        stack = document.createElement("div");
        stack.className = "token-stack";
        container.appendChild(stack);
    }

    stack.appendChild(
        createPieceButton(player, piece, legalIds)
    );
}

export function renderTokens(players, currentPlayer, legalMoves) {
    // Remove previously rendered tokens.
    board.querySelectorAll(".token-stack").forEach(stack => {
        stack.remove();
    });

    const legalIds = legalMoves.map(piece => piece.id);

    players.forEach(player => {
        const base = board.querySelector(
            `[data-home="${player.id}"]`
        );

        player.pieces.forEach(piece => {
            let container = null;

            if (piece.progress === -1) {
                container = base;
            } else {
                const coordinates = getPieceCoordinates(
                    player,
                    piece.progress
                );

                if (coordinates) {
                    container = getCell(
                        coordinates[0],
                        coordinates[1]
                    );
                }
            }

            if (!container) {
                return;
            }

            addTokenToContainer(
                container,
                player,
                piece,
                legalIds
            );
        });
    });
    }
