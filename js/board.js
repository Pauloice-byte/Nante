
const board = document.getElementById("game-board");

const TRACK = [
    [6,1],[6,2],[6,3],[6,4],[6,5],
    [5,6],[4,6],[3,6],[2,6],[1,6],[0,6],
    [0,7],[0,8],
    [1,8],[2,8],[3,8],[4,8],[5,8],
    [6,9],[6,10],[6,11],[6,12],[6,13],[6,14],
    [7,14],[8,14],
    [8,13],[8,12],[8,11],[8,10],[8,9],
    [9,8],[10,8],[11,8],[12,8],[13,8],[14,8],
    [14,7],[14,6],
    [13,6],[12,6],[11,6],[10,6],[9,6],
    [8,5],[8,4],[8,3],[8,2],[8,1],[8,0],
    [7,0],[6,0]
];

const PLAYERS = [
    {
        name: "red",
        home: [0, 0],
        lane: [[7,1],[7,2],[7,3],[7,4],[7,5]],
        start: [6,1]
    },
    {
        name: "green",
        home: [0, 9],
        lane: [[1,7],[2,7],[3,7],[4,7],[5,7]],
        start: [1,8]
    },
    {
        name: "yellow",
        home: [9, 9],
        lane: [[7,13],[7,12],[7,11],[7,10],[7,9]],
        start: [8,13]
    },
    {
        name: "blue",
        home: [9, 0],
        lane: [[13,7],[12,7],[11,7],[10,7],[9,7]],
        start: [13,6]
    }
];

function key(row, col) {
    return `${row}-${col}`;
}

const trackMap = new Map();

TRACK.forEach(([row, col], index) => {
    trackMap.set(key(row, col), index);
});

const laneMap = new Map();

PLAYERS.forEach(player => {
    player.lane.forEach(([row, col]) => {
        laneMap.set(key(row, col), player.name);
    });
});

function getHomePlayer(row, col) {
    if (row <= 5 && col <= 5) return "red";
    if (row <= 5 && col >= 9) return "green";
    if (row >= 9 && col >= 9) return "yellow";
    if (row >= 9 && col <= 5) return "blue";
    return null;
}

function isHomeBase(row, col) {
    return PLAYERS.some(player => {
        const [homeRow, homeCol] = player.home;

        return row >= homeRow + 1 &&
               row <= homeRow + 4 &&
               col >= homeCol + 1 &&
               col <= homeCol + 4 &&
               row % 3 !== 0 &&
               col % 3 !== 0;
    });
}

function createCell(row, col) {
    const cell = document.createElement("div");
    cell.className = "cell empty";

    const cellKey = key(row, col);
    const homePlayer = getHomePlayer(row, col);

    if (homePlayer) {
        cell.className = `cell home-${homePlayer}`;
    }

    if (trackMap.has(cellKey)) {
        cell.className = "cell track";
    }

    if (laneMap.has(cellKey)) {
        cell.className = `cell lane-${laneMap.get(cellKey)}`;
    }

    PLAYERS.forEach(player => {
        const [startRow, startCol] = player.start;

        if (row === startRow && col === startCol) {
            cell.className = `cell track start-${player.name}`;
        }
    });

    if (row >= 6 && row <= 8 && col >= 6 && col <= 8) {
        cell.className = "cell centre";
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
        const [homeRow, homeCol] = player.home;

        const base = document.createElement("div");
        base.className = "home-base";

        for (let i = 0; i < 4; i++) {
            const piece = document.createElement("div");
            piece.className = `piece ${player.name}`;
            base.appendChild(piece);
        }

        const targetRow = homeRow + 1;
        const targetCol = homeCol + 1;

        const cell = board.children[targetRow * 15 + targetCol];

        if (cell) {
            cell.appendChild(base);
        }
    });
}

function renderBoard() {
    if (!board) {
        console.error("NANTE: game-board element not found.");
        return;
    }

    board.innerHTML = "";

    for (let row = 0; row < 15; row++) {
        for (let col = 0; col < 15; col++) {
            board.appendChild(createCell(row, col));
        }
    }

    createHomeBases();

    console.log("NANTE board created successfully.");
}

renderBoard();
