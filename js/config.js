
/* =====================================================
   NANTE — GAME CONFIGURATION
   Standard four-player Ludo foundation
===================================================== */

export const CONFIG = {
    BOARD_SIZE: 15,

    PIECES_PER_PLAYER: 4,

    TRACK_LENGTH: 52,

    FINISH_LENGTH: 6,

    DICE_MIN: 1,

    DICE_MAX: 6
};


/* =====================================================
   PLAYER CONFIGURATION
===================================================== */

export const PLAYERS = [

    {
        id: "red",
        name: "Red Player",
        colour: "#e63946",

        // Starting position on the shared track
        start: 0,

        // Home area
        base: {
            row: 3,
            col: 3
        },

        // Six finishing positions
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

        base: {
            row: 3,
            col: 10
        },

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

        base: {
            row: 10,
            col: 10
        },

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

        base: {
            row: 10,
            col: 3
        },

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


/* =====================================================
   SHARED BOARD TRACK
   Exactly 52 positions
===================================================== */

export const TRACK = [

    // Top edge
    ...Array.from(
        { length: 14 },
        (_, col) => ({
            row: 0,
            col
        })
    ),

    // Right edge
    ...Array.from(
        { length: 13 },
        (_, index) => ({
            row: index + 1,
            col: 13
        })
    ),

    // Bottom edge
    ...Array.from(
        { length: 13 },
        (_, index) => ({
            row: 13,
            col: 12 - index
        })
    ),

    // Left edge
    ...Array.from(
        { length: 12 },
        (_, index) => ({
            row: 12 - index,
            col: 0
        })
    )

];


/* =====================================================
   SAFE SPACES
   These positions cannot be captured.
===================================================== */

export const SAFE_SPACES = [

    0,
    8,
    13,
    21,
    26,
    34,
    39,
    47

];


/* =====================================================
   HOME PIECE POSITIONS
   Four pieces in each player's home area.
===================================================== */

export const HOME_OFFSETS = [

    { row: 0, col: 0 },

    { row: 0, col: 1 },

    { row: 1, col: 0 },

    { row: 1, col: 1 }

];


/* =====================================================
   CONFIGURATION VALIDATION
===================================================== */

if (TRACK.length !== CONFIG.TRACK_LENGTH) {
    throw new Error(
        `NANTE ERROR: Expected 52 track spaces, found ${TRACK.length}.`
    );
}

if (PLAYERS.length !== 4) {
    throw new Error(
        "NANTE ERROR: The game must have exactly four players."
    );
}

PLAYERS.forEach(player => {

    if (player.lane.length !== CONFIG.FINISH_LENGTH) {
        throw new Error(
            `NANTE ERROR: ${player.name} has an incorrect finishing lane.`
        );
    }

});
