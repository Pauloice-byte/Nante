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

export const PLAYERS = [
    {
        id: "blue",
        name: "Azul",
        start: 0,
        base: [[2, 2], [3, 3], [4, 2]],
        home: [0, 0]
    },
    {
        id: "green",
        name: "Verde",
        start: 20,
        base: [[2, 18], [3, 17], [4, 18]],
        home: [0, 16]
    },
    {
        id: "yellow",
        name: "Amarelo",
        start: 40,
        base: [[16, 18], [17, 17], [18, 18]],
        home: [16, 16]
    },
    {
        id: "red",
        name: "Vermelho",
        start: 60,
        base: [[16, 2], [17, 3], [18, 2]],
        home: [16, 0]
    }
];

/*
 * Main circuit: 80 positions.
 * Each player's starting position is separated by 20 spaces.
 *
 * The renderer and movement engine both use this array.
 */

export const TRACK = [];

function add(row, col) {
    TRACK.push([row, col]);
}

/*
 * Top arm
 */

for (let c = 8; c <= 12; c++) add(0, c);
for (let r = 1; r <= 7; r++) add(r, 12);

/*
 * Right arm
 */

for (let c = 13; c <= 20; c++) add(8, c);
for (let r = 9; r <= 12; r++) add(r, 20);

/*
 * Lower-right turn
 */

for (let c = 19; c >= 13; c--) add(12, c);

/*
 * Bottom arm
 */

for (let r = 13; r <= 20; r++) add(r, 12);
for (let c = 11; c >= 8; c--) add(20, c);

/*
 * Lower-left turn
 */

for (let r = 19; r >= 13; r--) add(r, 8);

/*
 * Left arm
 */

for (let c = 7; c >= 0; c--) add(12, c);
for (let r = 11; r >= 9; r--) add(r, 0);

/*
 * Upper-left turn
 */

for (let c = 1; c <= 7; c++) add(8, c);
for (let r = 7; r >= 1; r--) add(r, 8);

/*
 * Safety positions.
 */

export const SAFE_INDICES = [
    0, 20, 40, 60
];

/*
 * Finishing lanes.
 */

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

export const FINISH_ENTRANCES = {
    blue: 0,
    green: 20,
    yellow: 40,
    red: 60
};
