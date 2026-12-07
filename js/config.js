export const GRID_SIZE = 21;

export const PIECES_PER_PLAYER = 3;
export const TRACK_LENGTH = 52;
export const SAFE_CAPACITY = 2;
export const CAPTURE_BONUS = 20;
export const FINISH_STEPS = 11;

export const ROMAN_NUMERALS = [
    "I", "II", "III", "IV", "V",
    "VI", "VII", "VIII", "IX", "X", "XI"
];

export const PLAYERS = [
    {
        id: "blue",
        name: "Azul",
        start: 0,
        base: [[2, 2], [3, 3], [4, 2]]
    },
    {
        id: "green",
        name: "Verde",
        start: 13,
        base: [[2, 18], [3, 17], [4, 18]]
    },
    {
        id: "yellow",
        name: "Amarelo",
        start: 26,
        base: [[16, 18], [17, 17], [18, 18]]
    },
    {
        id: "red",
        name: "Vermelho",
        start: 39,
        base: [[16, 2], [17, 3], [18, 2]]
    }
];

// Main circuit.
// These are provisional coordinates and must be calibrated
// against every numbered square in the official board drawing.

export const TRACK = [
    [9,0],[9,1],[9,2],[9,3],[9,4],[9,5],[9,6],[9,7],[9,8],
    [8,8],[7,8],[6,8],[5,8],[4,8],[3,8],[2,8],[1,8],
    [0,8],[0,9],[0,10],[0,11],[0,12],[0,13],[0,14],[0,15],
    [0,16],[0,17],[0,18],[1,18],[2,18],[3,18],[4,18],
    [5,18],[6,18],[7,18],[8,18],[9,18],[9,19],[9,20],
    [10,20],[11,20],[12,20],[12,19],[12,18],[12,17],
    [12,16],[12,15],[12,14],[12,13],[12,12],[13,12],[14,12]
];

export const SAFE_INDICES = [0, 13, 26, 39];

export const FINISH_LANES = {
    blue: [
        [10,1],[10,2],[10,3],[10,4],[10,5],
        [10,6],[10,7],[10,8],[10,9],[10,10],[10,11]
    ],
    green: [
        [1,10],[2,10],[3,10],[4,10],[5,10],
        [6,10],[7,10],[8,10],[9,10],[10,10],[11,10]
    ],
    yellow: [
        [10,19],[10,18],[10,17],[10,16],[10,15],
        [10,14],[10,13],[10,12],[10,11],[10,10],[9,10]
    ],
    red: [
        [19,10],[18,10],[17,10],[16,10],[15,10],
        [14,10],[13,10],[12,10],[11,10],[10,10],[9,10]
    ]
};
