export const GRID_SIZE = 21;
export const PIECES_PER_PLAYER = 3;

export const SAFE_CAPACITY = 2;
export const CAPTURE_BONUS = 20;
export const FINISH_STEPS = 9;

export const ROMAN_NUMERALS = [
    "I", "II", "III", "IV", "V",
    "VI", "VII", "VIII", "IX"
];

export const PLAYERS = [
    {
        id: "blue",
        name: "Azul",
        start: 0,
        home: [0, 0]
    },
    {
        id: "green",
        name: "Verde",
        start: 20,
        home: [0, 18]
    },
    {
        id: "yellow",
        name: "Amarelo",
        start: 40,
        home: [18, 18]
    },
    {
        id: "red",
        name: "Vermelho",
        start: 60,
        home: [18, 0]
    }
];

export const TRACK = [];

function add(row, col) {
    TRACK.push([row, col]);
}

// Top arm
for (let c = 8; c <= 12; c++) add(0, c);
for (let r = 1; r <= 7; r++) add(r, 12);

// Right arm
for (let c = 13; c <= 20; c++) add(8, c);
for (let r = 9; r <= 12; r++) add(r, 20);

// Lower-right turn
for (let c = 19; c >= 13; c--) add(12, c);

// Bottom arm
for (let r = 13; r <= 20; r++) add(r, 12);
for (let c = 11; c >= 8; c--) add(20, c);

// Lower-left turn
for (let r = 19; r >= 13; r--) add(r, 8);

// Left arm
for (let c = 7; c >= 0; c--) add(12, c);
for (let r = 11; r >= 9; r--) add(r, 0);

// Upper-left turn
for (let c = 1; c <= 7; c++) add(8, c);
for (let r = 7; r >= 1; r--) add(r, 8);

export const TRACK_LENGTH = TRACK.length;

export const SAFE_INDICES = [0, 20, 40, 60];

export const FINISH_ENTRANCES = {
    blue: 0,
    green: 20,
    yellow: 40,
    red: 60
};

export const FINISH_LANES = {
    blue: [
        [1, 10], [2, 10], [3, 10],
        [4, 10], [5, 10], [6, 10],
        [7, 10], [8, 10], [9, 10]
    ],

    green: [
        [10, 19], [10, 18], [10, 17],
        [10, 16], [10, 15], [10, 14],
        [10, 13], [10, 12], [10, 11]
    ],

    yellow: [
        [19, 10], [18, 10], [17, 10],
        [16, 10], [15, 10], [14, 10],
        [13, 10], [12, 10], [11, 10]
    ],

    red: [
        [10, 1], [10, 2], [10, 3],
        [10, 4], [10, 5], [10, 6],
        [10, 7], [10, 8], [10, 9]
    ]
};

// The four starting areas are separate from the FICHA destinations.
export const START_AREAS = {
    blue: [4, 4],
    green: [4, 14],
    yellow: [14, 14],
    red: [14, 4]
};

// Fail early if the board configuration is accidentally changed.
if (TRACK_LENGTH !== 75) {
    throw new Error(`NANTE: circuito inválido (${TRACK_LENGTH} casas).`);
}

if (new Set(TRACK.map(([r, c]) => `${r},${c}`)).size !== TRACK_LENGTH) {
    throw new Error("NANTE: existem posições repetidas no circuito.");
}
if (TRACK.length !== 80) {
    throw new Error(
        `NANTE ERROR: The board must have 80 positions. Found ${TRACK.length}.`
    );
}
