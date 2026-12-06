
export const CONFIG = {
    BOARD_SIZE: 15,
    PIECES_PER_PLAYER: 4,
    TRACK_LENGTH: 52,
    FINISH_LENGTH: 6,
    DICE_MIN: 1,
    DICE_MAX: 6
};

export const PLAYERS = [
    {
        id: "red",
        name: "Red Player",
        colour: "#e63946",
        start: 0,
        base: { row: 1, col: 1 },
        lane: [
            { row: 7, col: 1 },
            { row: 7, col: 2 },
            { row: 7, col: 3 },
            { row: 7, col: 4 },
            { row: 7, col: 5 },
            { row: 7, col: 6 }
        ]
    },
    {
        id: "green",
        name: "Green Player",
        colour: "#2a9d62",
        start: 13,
        base: { row: 1, col: 9 },
        lane: [
            { row: 1, col: 7 },
            { row: 2, col: 7 },
            { row: 3, col: 7 },
            { row: 4, col: 7 },
            { row: 5, col: 7 },
            { row: 6, col: 7 }
        ]
    },
    {
        id: "yellow",
        name: "Yellow Player",
        colour: "#f2c230",
        start: 26,
        base: { row: 9, col: 9 },
        lane: [
            { row: 7, col: 13 },
            { row: 7, col: 12 },
            { row: 7, col: 11 },
            { row: 7, col: 10 },
            { row: 7, col: 9 },
            { row: 7, col: 8 }
        ]
    },
    {
        id: "blue",
        name: "Blue Player",
        colour: "#2878d0",
        start: 39,
        base: { row: 9, col: 1 },
        lane: [
            { row: 13, col: 7 },
            { row: 12, col: 7 },
            { row: 11, col: 7 },
            { row: 10, col: 7 },
            { row: 9, col: 7 },
            { row: 8, col: 7 }
        ]
    }
];

/*
    The 52 shared track spaces are arranged around the
    outside of the board. Each player has a separate
    coloured finish lane.
*/

export const TRACK = [];

for (let col = 1; col <= 13; col++) {
    TRACK.push({ row: 1, col });
}

for (let row = 2; row <= 13; row++) {
    TRACK.push({ row, col: 13 });
}

for (let col = 12; col >= 1; col--) {
    TRACK.push({ row: 13, col });
}

for (let row = 12; row >= 2; row--) {
    TRACK.push({ row, col: 1 });
}

export const SAFE_SPACES = [0, 8, 13, 21, 26, 34, 39, 47];

export const HOME_OFFSETS = [
    { row: 0, col: 0 },
    { row: 0, col: 1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 }
];
