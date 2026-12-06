import {
    TRACK,
    PLAYERS_CONFIG,
    SAFE_SQUARES
} from "./config.js";

const board = document.getElementById("game-board");

const cellMap = new Map();

function key(row, column) {
    return `${row}-${column}`;
}

function getHomeColor(row, column) {
    if (row <= 5 && column <= 5) return "red";
    if (row <= 5 && column >= 9) return "green";
    if (row >= 9 && column >= 9) return "yellow";
    if (row >= 9 && column <= 5) return "blue";

    return null;
}

function getLaneColor(row, column) {
    for (const player of PLAYERS_CONFIG) {
        if (
            player.lane.some(
                ([r, c]) => r === row && c === column
            )
        ) {
            return player.id;
        }
    }

    return null;
}

function getStartColor(row, column) {
    const startPositions = [
        { row: 6, column: 1, color: "red" },
        { row: 1, column: 8, color: "green" },
        { row: 8, column: 13, color: "yellow" },
        { row: 13, column: 6, color: "blue" }
    ];

    return startPositions.find(
        position =>
            position.row === row &&
            position.column === column
    )?.color || null;
}

function isTrackCell(row, column) {
    return TRACK.some(
        ([r, c]) => r === row && c === column
    );
}

function createCell(row, column) {
    const cell = document.createElement("div");

    cell.className = "cell";
    cell.dataset.cell = key(row, column);

    const homeColor = getHomeColor(row, column);
    const laneColor = getLaneColor(row, column);
    const startColor = getStartColor(row, column);

    if (homeColor) {
        cell.classList.add(`home-${homeColor}`);
    }

    if (laneColor) {
        cell.classList.add(`lane-${laneColor}`);
    }

    if (isTrackCell(row, column)) {
        cell.classList.add("track");
    }

    if (row >= 6 && row <= 8 && column >= 6 && column <= 8) {
        cell.classList.add("centre");
    }

    if (row === 7 && column === 7) {
        cell.classList.add("centre-core");
    }

    if (startColor) {
        cell.classList.add(`start-${startColor}`);
    }

    const trackIndex = TRACK.findIndex(
        ([r, c]) => r === row && c === column
    );

    if (SAFE_SQUARES.includes(trackIndex)) {
        cell.classList.add("safe");
    }

    const tokenLayer = document.createElement("div");
    tokenLayer.className = "token-layer";

    cell.appendChild(tokenLayer);

    cellMap.set(key(row, column), cell);

    return cell;
}

function createHomeSlots() {
    PLAYERS_CONFIG.forEach(player => {
        player.homeSlots.forEach(([row, column], index) => {
            const cell = cellMap.get(key(row, column));

            if (!cell) return;

            const slot = document.createElement("div");

            slot.className = "home-slot";
            slot.dataset.homeSlot = `${player.id}-${index}`;

            cell.appendChild(slot);
        });
    });
}

export function renderBoard() {
    board.innerHTML = "";
    cellMap.clear();

    for (let row = 0; row < 15; row++) {
        for (let column = 0; column < 15; column++) {
            board.appendChild(
                createCell(row, column)
            );
        }
    }

    createHomeSlots();
}

export function renderTokens(players) {
    // Clear previous pieces, including pieces in their home slots.
    board.querySelectorAll(".piece").forEach(piece => {
        piece.remove();
    });

    const trackStacks = new Map();

    players.forEach(player => {
        player.pieces.forEach(piece => {
            let coordinates;

            if (piece.finished) {
                coordinates = [7, 7];
            } else if (piece.progress === -1) {
                const slot = board.querySelector(
                    `[data-home-slot="${player.id}-${piece.id}"]`
                );

                if (!slot) return;

                slot.appendChild(
                    createPieceElement(player, piece, false)
                );

                return;
            } else if (piece.progress <= 52) {
                const trackIndex =
                    (player.startIndex + piece.progress) % TRACK.length;

                coordinates = TRACK[trackIndex];
            } else if (piece.progress >= 53 && piece.progress <= 58) {
                coordinates = player.lane[piece.progress - 53];
            }

            if (!coordinates) return;

            const [row, column] = coordinates;
            const cell = cellMap.get(key(row, column));

            if (!cell) return;

            const stackKey = key(row, column);

            if (!trackStacks.has(stackKey)) {
                trackStacks.set(stackKey, []);
            }

            const stack = trackStacks.get(stackKey);

            const pieceElement = createPieceElement(
                player,
                piece,
                false
            );

            stack.push(pieceElement);
            cell.querySelector(".token-layer").appendChild(pieceElement);
        });
    });
}

function createPieceElement(player, piece, selectable) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = `piece ${player.id}`;

    button.dataset.player = player.id;
    button.dataset.piece = piece.id;

    button.setAttribute(
        "aria-label",
        `${player.name}, peça ${piece.id + 1}`
    );

    if (selectable) {
        button.classList.add("selectable");
    }

    return button;
}

export function highlightLegalPieces(player, legalPieces) {
    board.querySelectorAll(".piece").forEach(element => {
        element.classList.remove("selectable");
    });

    legalPieces.forEach(piece => {
        const element = board.querySelector(
            `.piece[data-player="${player.id}"][data-piece="${piece.id}"]`
        );

        if (element) {
            element.classList.add("selectable");
        }
    });
}

export function clearHighlights() {
    board.querySelectorAll(".piece").forEach(element => {
        element.classList.remove("selectable");
    });
    }
