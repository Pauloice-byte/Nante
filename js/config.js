
export const BOARD_SIZE = 15;
export const PIECES_PER_PLAYER = 4;
export const TRACK_LENGTH = 52;
export const FINAL_PROGRESS = 56;

// Clockwise route around the conventional Ludo cross.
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

export const PLAYERS_CONFIG = [
    {
        id: "red",
        name: "Red",
        startIndex: 0,
        homeRow: 0,
        homeCol: 0,
        lane: [[7,1], [7,2], [7,3], [7,4], [7,5], [7,6]]
    },
    {
        id: "green",
        name: "Green",
        startIndex: 13,
        homeRow: 0,
        homeCol: 9,
        lane: [[1,7], [2,7], [3,7], [4,7], [5,7], [6,7]]
    },
    {
        id: "yellow",
        name: "Yellow",
        startIndex: 26,
        homeRow: 9,
        homeCol: 9,
        lane: [[7,13], [7,12], [7,11], [7,10], [7,9], [7,8]]
    },
    {
        id: "blue",
        name: "Blue",
        startIndex: 39,
        homeRow: 9,
        homeCol: 0,
        lane: [[13,7], [12,7], [11,7], [10,7], [9,7], [8,7]]
    }
];

// Standard Ludo star/safe positions on this track.
export const SAFE_SPACES = [0, 8, 13, 21, 26, 34, 39, 47];

if (TRACK.length !== TRACK_LENGTH) {
    throw new Error(`Invalid track: expected 52 spaces, got ${TRACK.length}.`);
}

if (PLAYERS_CONFIG.length !== 4) {
    throw new Error("NANTE requires exactly four players.");
}
