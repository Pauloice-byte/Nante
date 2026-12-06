
import {
    PLAYERS
} from "./config.js";

import {
    createPlayers,
    countFinishedPieces
} from "./players.js";

import {
    rollDice
} from "./dice.js";

import {
    getLegalMoves,
    movePiece,
    hasWon,
    getNextPlayerIndex
} from "./rules.js";

import {
    createBoard,
    renderTokens
} from "./board.js";

const playerListElement =
    document.getElementById("player-list");

const currentPlayerElement =
    document.getElementById("current-player");

const diceDisplay =
    document.getElementById("dice-display");

const rollButton =
    document.getElementById("roll-btn");

const messageElement =
    document.getElementById("game-message");

const newGameButton =
    document.getElementById("new-game-btn");

let players = [];
let currentPlayerIndex = 0;
let currentDice = null;
let legalMoves = [];
let gameOver = false;
let waitingForMove = false;

function currentPlayer() {
    return players[currentPlayerIndex];
}

function showMessage(message) {
    messageElement.textContent = message;
}

function updatePlayerList() {
    playerListElement.innerHTML = "";

    players.forEach((player, index) => {
        const card = document.createElement("div");

        card.className = "player-card";

        if (index === currentPlayerIndex && !gameOver) {
            card.classList.add("active");
        }

        const colour = document.createElement("div");
        colour.className = "player-colour";
        colour.style.background = player.colour;

        const name = document.createElement("span");
        name.className = "player-name";
        name.textContent = player.name;

        const progress = document.createElement("span");
        progress.className = "player-progress";

        progress.textContent =
            `${countFinishedPieces(player)}/4`;

        card.append(colour, name, progress);

        playerListElement.appendChild(card);
    });
}

function updateTurnDisplay() {
    const player = currentPlayer();

    currentPlayerElement.textContent = player.name;
    currentPlayerElement.style.color = player.colour;

    updatePlayerList();
}

function updateBoard() {
    renderTokens(
        players,
        currentPlayer().id,
        waitingForMove ? legalMoves : [],
        handlePieceSelection
    );
}

function setRollButton(enabled) {
    rollButton.disabled = !enabled;
}

function nextTurn() {
    currentPlayerIndex = getNextPlayerIndex(
        currentPlayerIndex,
        players
    );

    currentDice = null;
    legalMoves = [];
    waitingForMove = false;

    diceDisplay.textContent = "–";

    updateTurnDisplay();
    updateBoard();

    setRollButton(true);

    showMessage(
        `${currentPlayer().name}'s turn. Roll the dice.`
    );
}

function handleDiceRoll() {
    if (gameOver || waitingForMove) return;

    currentDice = rollDice();

    diceDisplay.textContent = currentDice;

    legalMoves = getLegalMoves(
        currentPlayer(),
        currentDice
    );

    if (legalMoves.length === 0) {
        showMessage(
            `${currentPlayer().name} has no possible moves.`
        );

        setRollButton(false);

        window.setTimeout(() => {
            if (!gameOver) {
                nextTurn();
            }
        }, 1000);

        return;
    }

    waitingForMove = true;
    setRollButton(false);

    updateBoard();

    showMessage(
        currentDice === 6
            ? "You rolled a six! Select a piece to move."
            : "Select one of the highlighted pieces."
    );
}

function handlePieceSelection(pieceId) {
    if (!waitingForMove || gameOver) return;

    const player = currentPlayer();

    if (!legalMoves.includes(pieceId)) return;

    const result = movePiece(
        players,
        player.id,
        pieceId,
        currentDice
    );

    if (!result.success) {
        showMessage(result.message);
        return;
    }

    waitingForMove = false;
    legalMoves = [];

    updateBoard();
    updatePlayerList();

    if (hasWon(player)) {
        gameOver = true;

        setRollButton(false);

        showMessage(
            `${player.name} wins the game! Congratulations!`
        );

        currentPlayerElement.textContent =
            `${player.name} WINS!`;

        updateBoard();

        return;
    }

    if (result.captured.length > 0) {
        showMessage(result.message);
    } else {
        showMessage(result.message);
    }

    // A six gives the player another turn.
    if (currentDice === 6) {
        currentDice = null;
        diceDisplay.textContent = "–";

        updateTurnDisplay();
        updateBoard();

        setRollButton(true);

        showMessage(
            `${player.name} rolled a six. Roll again!`
        );

        return;
    }

    nextTurn();
}

function startGame() {
    players = createPlayers();

    currentPlayerIndex = 0;
    currentDice = null;
    legalMoves = [];

    gameOver = false;
    waitingForMove = false;

    diceDisplay.textContent = "–";

    createBoard();

    updateTurnDisplay();
    updateBoard();

    setRollButton(true);

    showMessage(
        "Red Player starts. Roll the dice!"
    );
}

rollButton.addEventListener("click", handleDiceRoll);

newGameButton.addEventListener("click", () => {
    startGame();
});

startGame();
      
