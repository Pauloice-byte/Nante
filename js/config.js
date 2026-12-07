export const GRID_SIZE = 21;
export const PIECES_PER_PLAYER = 3;

export const TRACK_LENGTH = 80;
export const SAFE_CAPACITY = 2;
export const CAPTURE_BONUS = 20;
export const FINISH_STEPS = 9;

export const ROMAN_NUMERALS = [
    "I", "II", "III", "IV", "V",
    "VI", "VII", "VIII", "IX"
];

export const SECTION_LABELS = [
    "1", "2", "3", "4", "5",
    "6", "7", "8", "9", "F",
    "11", "12", "13", "14", "FICHA",
    "16", "17", "18", "19", "F"
];

export const PLAYERS = [
    { id: "blue", name: "Azul", start: 0, home: [3, 3] },
    { id: "green", name: "Verde", start: 20, home: [3, 15] },
    { id: "yellow", name: "Amarelo", start: 40, home: [15, 15] },
    { id: "red", name: "Vermelho", start: 60, home: [15, 3] }
];

// 80 unique positions, arranged clockwise.
// Each side contains exactly 20 spaces.
export const TRACK = [];

for (let c = 0; c < 20; c++) TRACK.push([0, c]);
for (let r = 0; r < 20; r++) TRACK.push([r, 20]);
for (let c = 20; c > 0; c--) TRACK.push([20, c]);
for (let r = 20; r > 0; r--) TRACK.push([r, 0]);

if (TRACK.length !== TRACK_LENGTH) {
    throw new Error(`NANTE: Expected 80 spaces, found ${TRACK.length}.`);
}

if (new Set(TRACK.map(([r, c]) => `${r},${c}`)).size !== 80) {
    throw new Error("NANTE: Duplicate track positions.");
}

// F spaces are the safe spaces.
// The FICHA spaces are at position 15 in each section.
export const SAFE_INDICES = [
    9, 19,
    29, 39,
    49, 59,
    69, 79
];

export const FICHA_INDICES = [14, 34, 54, 74];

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
