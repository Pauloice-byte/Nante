
export const BOARD_SIZE = 15;
export const PIECES_PER_PLAYER = 4;

export const TRACK = [
    [6,1], [6,2], [6,3], [6,4], [6,5],
    [5,6], [4,6], [3,6], [2,6], [1,6], [0,6],
    [0,7], [0,8],
    [1,8], [2,8], [3,8], [4,8], [5,8],
    [6,9], [6,10], [6,11], [6,12], [6,13], [6,14],
    [7,14], [8,14],
    [8,13], [8,12], [8,11], [8,10], [8,9],
    [9,8], [10,8], [11,8], [12,8], [13,8], [14,8],
    [14,7], [14,6],
    [13,6], [12,6], [11,6], [10,6], [9,6],
    [8,5], [8,4], [8,3], [8,2], [8,1], [8,0],
    [7,0], [6,0]
];

export const TRACK_LENGTH = 52;

// Keep these values consistent with rules.js.
export const FINISH_PROGRESS = 59;

export const SAFE_SQUARES = [
    0, 8, 13, 21, 26, 34, 39, 47
];

export const PLAYERS_CONFIG = [
    {
        id: "red",
        name: "Vermelho",
        color: "red",
        startIndex: 0,
        lane: [
            [7,1], [7,2], [7,3],
            [7,4], [7,5], [7,6]
        ],
        homeSlots: [
            [1,1], [1,4], [4,1], [4,4]
        ]
    },

    {
        id: "green",
        name: "Verde",
        color: "green",
        startIndex: 13,
        lane: [
            [1,7], [2,7], [3,7],
            [4,7], [5,7], [6,7]
        ],
        homeSlots: [
            [1,10], [1,13], [4,10], [4,13]
        ]
    },

    {
        id: "yellow",
        name: "Amarelo",
        color: "yellow",
        startIndex: 26,
        lane: [
            [7,13], [7,12], [7,11],
            [7,10], [7,9], [7,8]
        ],
        homeSlots: [
            [10,10], [10,13], [13,10], [13,13]
        ]
    },

    {
        id: "blue",
        name: "Azul",
        color: "blue",
        startIndex: 39,
        lane: [
            [13,7], [12,7], [11,7],
            [10,7], [9,7], [8,7]
        ],
        homeSlots: [
            [10,1], [10,4], [13,1], [13,4]
        ]
    }
];

if (TRACK.length !== TRACK_LENGTH) {
    throw new Error("NANTE: The track must contain 52 squares.");
}
