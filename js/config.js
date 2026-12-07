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

/*
 * Board geometry:
 * Four arms arranged around the central opening.
 *
 * IMPORTANT:
 * This coordinate map must be followed by the movement
 * engine. Do not replace it with a square perimeter.
 */

export const TRACK = [
    // BLUE SECTION
    [0, 8], [1, 8], [2, 8], [3, 8], [4, 8],
    [5, 8], [6, 8], [7, 8], [8, 8], [8, 9],
    [8, 10], [8, 11], [8, 12], [7, 12], [6, 12],
    [5, 12], [4, 12], [3, 12], [2, 12], [1, 12],

    // GREEN SECTION
    [8, 13], [8, 14], [8, 15], [8, 16], [8, 17],
    [8, 18], [8, 19], [8, 20], [9, 20], [10, 20],
    [11, 20], [12, 20], [12, 19], [12, 18], [12, 17],
    [12, 16], [12, 15], [12, 14], [12, 13], [12, 12],

    // YELLOW SECTION
    [13, 12], [14, 12], [15, 12], [16, 12], [17, 12],
    [18, 12], [19, 12], [20, 12], [20, 11], [20, 10],
    [20, 9], [20, 8], [19, 8], [18, 8], [17, 8],
    [16, 8], [15, 8], [14, 8], [13, 8], [12, 8],

    // RED SECTION
    [12, 7], [12, 6], [12, 5], [12, 4], [12, 3],
    [12, 2], [12, 1], [12, 0], [11, 0], [10, 0],
    [9, 0], [8, 0], [8, 1], [8, 2], [8, 3],
    [8, 4], [8, 5], [8, 6], [8, 7], [8, 8]
];

export const SAFE_INDICES = [
    9, 19, 29, 39,
    49, 59, 69, 79
];

export const FICHA_INDICES = [
    14, 34, 54, 74
];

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
