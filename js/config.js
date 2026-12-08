export const GRID_SIZE = 23;
export const PIECES_PER_PLAYER = 3;

export const TRACK_LENGTH = 80;
export const SAFE_CAPACITY = 2;
export const CAPTURE_BONUS = 20;
export const FINISH_STEPS = 9;

export const ROMAN_NUMERALS = [
    "I", "II", "III", "IV", "V",
    "VI", "VII", "VIII", "IX"
];

// One 20-position section, repeated four times around the board.
// FICHA replaces 15. The two small F spaces replace 10 and 20.
export const SECTION_LABELS = [
    "FICHA",
    "16", "17", "18", "19",
    "F",
    "1", "2", "3", "4", "5",
    "6", "7", "8", "9",
    "F",
    "11", "12", "13", "14"
];

export const PLAYERS = [
    { id: "blue", name: "Azul", start: 5, home: [3, 3] },
    { id: "green", name: "Verde", start: 25, home: [3, 15] },
    { id: "yellow", name: "Amarelo", start: 45, home: [15, 15] },
    { id: "red", name: "Vermelho", start: 65, home: [15, 3] }
];

/*
 * EXACT CROSSWORD.xlsx TRACK GEOMETRY
 *
 * The coordinates below are the 80 non-Roman-number cells from the Excel
 * board, translated onto the 23x23 CSS grid. Every FICHA is one logical
 * and one physical cell. No FICHA expansion or coordinate shifting occurs.
 *
 * The order starts at the top FICHA and follows the circuit clockwise.
 */
export const TRACK = [
    [1, 11], [1, 12], [2, 12], [3, 12], [4, 12],
    [5, 12], [6, 12], [7, 12], [8, 12], [9, 12],
    [10, 12], [10, 13], [10, 14], [10, 15], [10, 16],
    [10, 17], [10, 18], [10, 19], [10, 20], [10, 21],

    [11, 21], [12, 21], [12, 20], [12, 19], [12, 18],
    [12, 17], [12, 16], [12, 15], [12, 14], [12, 13],
    [12, 12], [13, 12], [14, 12], [15, 12], [16, 12],
    [17, 12], [18, 12], [19, 12], [20, 12], [21, 12],

    [21, 11], [21, 10], [20, 10], [19, 10], [18, 10],
    [17, 10], [16, 10], [15, 10], [14, 10], [13, 10],
    [12, 10], [12, 9], [12, 8], [12, 7], [12, 6],
    [12, 5], [12, 4], [12, 3], [12, 2], [12, 1],

    [11, 1], [10, 1], [10, 2], [10, 3], [10, 4],
    [10, 5], [10, 6], [10, 7], [10, 8], [10, 9],
    [10, 10], [9, 10], [8, 10], [7, 10], [6, 10],
    [5, 10], [4, 10], [3, 10], [2, 10], [1, 10]
];

export const SAFE_INDICES = [
    5, 15,
    25, 35,
    45, 55,
    65, 75
];

export const FICHA_INDICES = [
    0, 20, 40, 60
];

export const FINISH_ENTRANCES = {
    blue: 5,
    green: 25,
    yellow: 45,
    red: 65
};

// Nine Roman-numeral squares on each inner lane, exactly as in Excel.
export const FINISH_LANES = {
    blue: [
        [2, 11], [3, 11], [4, 11],
        [5, 11], [6, 11], [7, 11],
        [8, 11], [9, 11], [10, 11]
    ],
    green: [
        [11, 12], [11, 13], [11, 14],
        [11, 15], [11, 16], [11, 17],
        [11, 18], [11, 19], [11, 20]
    ],
    yellow: [
        [12, 11], [13, 11], [14, 11],
        [15, 11], [16, 11], [17, 11],
        [18, 11], [19, 11], [20, 11]
    ],
    red: [
        [11, 2], [11, 3], [11, 4],
        [11, 5], [11, 6], [11, 7],
        [11, 8], [11, 9], [11, 10]
    ]
};

export const START_AREAS = {
    blue: [4, 4],
    green: [4, 16],
    yellow: [16, 16],
    red: [16, 4]
};

export const BASE_POSITIONS = {
    blue: [[3, 3], [3, 5], [5, 4]],
    green: [[3, 15], [3, 17], [5, 16]],
    yellow: [[15, 15], [15, 17], [17, 16]],
    red: [[15, 3], [15, 5], [17, 4]]
};

// Fail early if the board geometry is accidentally changed or duplicated.
if (TRACK.length !== TRACK_LENGTH) {
    throw new Error(`NANTE: Expected ${TRACK_LENGTH} track cells, found ${TRACK.length}.`);
}

if (new Set(TRACK.map(([row, col]) => `${row},${col}`)).size !== TRACK_LENGTH) {
    throw new Error("NANTE: Duplicate track coordinates detected.");
}
