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

// Each section follows the corrected sequence:
// FICHA, 16, 17, 18, 19, F, 1-9, F, 11-14.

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
 * NANTE TRACK
 * 80 unique connected positions.
 */

export const TRACK = [];

function add(row, col) {
    TRACK.push([row, col]);
}

// BLUE SECTION
for (let c = 8; c <= 12; c++) add(0, c);
for (let r = 1; r <= 7; r++) add(r, 12);
add(8, 12);

// GREEN SECTION
for (let c = 13; c <= 20; c++) add(8, c);
for (let r = 9; r <= 12; r++) add(r, 20);
for (let c = 19; c >= 12; c--) add(12, c);

// YELLOW SECTION
for (let r = 13; r <= 20; r++) add(r, 12);
for (let c = 11; c >= 8; c--) add(20, c);
for (let r = 19; r >= 12; r--) add(r, 8);

// RED SECTION
for (let c = 7; c >= 0; c--) add(12, c);
for (let r = 11; r >= 8; r--) add(r, 0);
for (let c = 1; c <= 8; c++) add(8, c);
for (let r = 7; r >= 1; r--) add(r, 8);

// ROTATE THE ENTIRE TRACK 3 SPACES CLOCKWISE
const originalTrack = TRACK.splice(0, TRACK.length);

TRACK.push(
    ...originalTrack.slice(3),
    ...originalTrack.slice(0, 3)
);
// TRACK VALIDATION
if (TRACK.length !== TRACK_LENGTH) {
    throw new Error(
        `NANTE: Expected ${TRACK_LENGTH} positions, found ${TRACK.length}.`
    );
}

const uniqueTrackPositions = new Set(
    TRACK.map(([row, col]) => `${row},${col}`)
);

if (uniqueTrackPositions.size !== TRACK_LENGTH) {
    throw new Error("NANTE: Duplicate track coordinates.");
}

// SAFE SPACES
export const SAFE_INDICES = [
    5, 15,
    25, 35,
    45, 55,
    65, 75
];

// FICHA SPACES
export const FICHA_INDICES = [
    0, 20, 40, 60
];

// FINISH ENTRANCES
export const FINISH_ENTRANCES = {
    blue: 5,
    green: 25,
    yellow: 45,
    red: 65
};
// EXPAND EACH FICHA TO THREE PHYSICAL GRID CELLS
// Each FICHA remains ONE logical movement position.

const originalTrack = TRACK.map(([row, col]) => [row, col]);

const fichaDirections = FICHA_INDICES.map(index => {
    const current = originalTrack[index];
    const next = originalTrack[(index + 1) % TRACK_LENGTH];

    return {
        index,
        row: Math.sign(next[0] - current[0]),
        col: Math.sign(next[1] - current[1])
    };
});

const expandedTrack = originalTrack.map(([row, col], index) => {
    let rowOffset = 0;
    let colOffset = 0;

    fichaDirections.forEach(direction => {
        if (index > direction.index) {
            rowOffset += direction.row * 2;
            colOffset += direction.col * 2;
        }
    });

    return [
        row + rowOffset,
        col + colOffset
    ];
});

TRACK.splice(0, TRACK.length, ...expandedTrack);
// FINISHING LANES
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

// STARTING AREAS
export const START_AREAS = {
    blue: [4, 4],
    green: [4, 16],
    yellow: [16, 16],
    red: [16, 4]
};

// THREE STARTING POSITIONS PER PLAYER
export const BASE_POSITIONS = {
    blue: [
        [3, 3],
        [3, 5],
        [5, 4]
    ],

    green: [
        [3, 15],
        [3, 17],
        [5, 16]
    ],

    yellow: [
        [15, 15],
        [15, 17],
        [17, 16]
    ],

    red: [
        [15, 3],
        [15, 5],
        [17, 4]
    ]
};
