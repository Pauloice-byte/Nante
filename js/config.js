export const GRID_SIZE = 21;

export const PIECES_PER_PLAYER = 3;

export const TRACK_LENGTH = 52;

export const SAFE_CAPACITY = 2;

export const CAPTURE_BONUS = 20;

export const FINISH_STEPS = 11;


export const PLAYERS = [

    {
        id: "blue",
        name: "Azul",
        start: 0,

        base: [
            [2, 2],
            [3, 3],
            [4, 2]
        ],

        finishDirection: "right"
    },


    {
        id: "green",
        name: "Verde",
        start: 13,

        base: [
            [2, 18],
            [3, 17],
            [4, 18]
        ],

        finishDirection: "down"
    },


    {
        id: "yellow",
        name: "Amarelo",
        start: 26,

        base: [
            [16, 18],
            [17, 17],
            [18, 18]
        ],

        finishDirection: "left"
    },


    {
        id: "red",
        name: "Vermelho",
        start: 39,

        base: [
            [16, 2],
            [17, 3],
            [18, 2]
        ],

        finishDirection: "up"
    }

];


// Four safe starting positions.

export const SAFE_INDICES = [
    0,
    13,
    26,
    39
];


// The finishing lanes are separate for each player.

export const FINISH_LANES = {

    blue: [
        [10, 1],
        [10, 2],
        [10, 3],
        [10, 4],
        [10, 5],
        [10, 6],
        [10, 7],
        [10, 8],
        [10, 9],
        [10, 10],
        [10, 11]
    ],


    green: [
        [1, 10],
        [2, 10],
        [3, 10],
        [4, 10],
        [5, 10],
        [6, 10],
        [7, 10],
        [8, 10],
        [9, 10],
        [10, 10],
        [11, 10]
    ],


    yellow: [
        [10, 19],
        [10, 18],
        [10, 17],
        [10, 16],
        [10, 15],
        [10, 14],
        [10, 13],
        [10, 12],
        [10, 11],
        [10, 10],
        [9, 10]
    ],


    red: [
        [19, 10],
        [18, 10],
        [17, 10],
        [16, 10],
        [15, 10],
        [14, 10],
        [13, 10],
        [12, 10],
        [11, 10],
        [10, 10],
        [9, 10]
    ]

};
