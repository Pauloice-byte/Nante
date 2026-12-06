
const board = document.getElementById("game-board");

const TRACK = [
    [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
    [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
    [0, 7], [0, 8],
    [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
    [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
    [7, 14], [8, 14],
    [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
    [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
    [14, 7], [14, 6],
    [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
    [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
    [7, 0], [6, 0]
];

const PLAYERS = [
    {
        name: "red",
        homeRow: 0,
        homeCol: 0,
        start: [6, 1],
        lane: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]]
    },
    {
        name: "green",
        homeRow: 0,
        homeCol: 9,
        start: [1, 8],
        lane: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]]
    },
    {
        name: "yellow",
        homeRow: 9,
        homeCol: 9,
        start: [8, 13],
        lane: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]]
    },
    {
        name: "blue",
        homeRow: 9,
        homeCol: 0,
        start: [13, 6],
        lane: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]]
    }
];

const trackMap = new Map();
const laneMap = new Map();

TRACK.forEach(([row, col], index) => {
    trackMap.set(`${row}-${col}`, index);
});

PLAYERS.forEach(player => {
    player.lane.forEach(([row, col]) => {
        laneMap.set(`${row}-${col}`, player.name);
    });
});

function getCellType(row, col) {
    const key = `${row}-${col}`;

    if (row >= 6 && row <= 8 && col >= 6 && col <= 8) {
        return "centre";
    }

    if (laneMap.has(key)) {
        return `lane-${laneMap.get(key)}`;
    }

    if (trackMap.has(key)) {
        return "track";
    }

    if (row <= 5 && col <= 5) return "home-red";
    if (row <= 5 && col >= 9) return "home-green";
    if (row >= 9 && col >= 9) return "home-yellow";
    if (row >= 9 && col <= 5) return "home-blue";

    return "empty";
}

function createCell(row, col) {
    const cell = document.createElement("div");
    const type = getCellType(row, col);

    cell.className = `cell ${type}`;

    const player = PLAYERS.find(p =>
        p.start[0] === row && p.start[1] === col
    );

    if (player) {
        cell.classList.add(`start-${player.name}`);
    }

    if (row === 7 && col === 7) {
        const label = document.createElement("span");
        label.textContent = "N";
        cell.appendChild(label);
    }

    return cell;
}

function createHomeBases() {
    PLAYERS.forEach(player => {
        const base = document.createElement("div");
        base.className = `home-base base-${player.name}`;

        // Position each home base over its four-by-four area.
        base.style.gridRow =
            `${player.homeRow + 2} / span 4`;

        base.style.gridColumn =
            `${player.homeCol + 2} / span 4`;

        for (let i = 0; i < 4; i++) {
            const piece = document.createElement("div");
            piece.className = `piece ${player.name}`;
            piece.title = `${player.name} piece ${i + 1}`;
            base.appendChild(piece);
        }

        board.appendChild(base);
    });
}

function renderBoard() {
    if (!board) {
        console.error("NANTE: #game-board was not found.");
        return;
    }

    board.innerHTML = "";

    for (let row = 0; row < 15; row++) {
        for (let col = 0; col < 15; col++) {
            board.appendChild(createCell(row, col));
        }
    }

    createHomeBases();

    console.log(
        `NANTE board ready: ${TRACK.length} track squares, ` +
        `${PLAYERS.length} home bases, 16 pieces.`
    );
}

renderBoard();
