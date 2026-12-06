
import { createPlayers } from "./players.js";

import { rollDice } from "./dice.js";

import {
    getLegalMoves,
    movePiece,
    hasWon,
    getNextPlayerIndex
} from "./rules.js";

import {
    renderBoard,
    renderTokens
} from "./board.js";

const rollButton = document.getElementById("roll-dice-btn");
const newGameButton = document.getElementById("new-game-btn");

const diceNumber = document.getElementById("dice-number");
const diceDisplay = document.getElementById("dice-display");

const currentPlayerName = document.getElementById("current-player-name");
const currentPlayerIndicator = document.getElementById("current-player-indicator");
const gameMessage = document.getElementById("game-message");

const playersList = document.getElementById("players-list");
const board = document.getElementById("game-board");

let players = [];
let currentPlayerIndex = 0;
let currentDice = null;
let legalMoves = [];
let awaitingMove = false;
let gameOver = false;

function currentPlayer() {
    return players[currentPlayerIndex];
}

function updateMessage(message) {
    gameMessage.textContent = message;
}

function updateDice(value) {
    diceNumber.textContent = value ?? "?";

    diceDisplay.classList.remove("rolling");

    if (value === null) {
        diceDisplay.setAttribute("aria-label", "Dice not rolled");
    } else {
        diceDisplay.setAttribute("aria-label", `Dice shows ${value}`);
    }
}

function updateCurrentPlayer() {
    const player = currentPlayer();

    currentPlayerName.textContent = player.name;

    currentPlayerIndicator.className =
        `player-indicator ${player.id}`;

    renderPlayersList();
}

function renderPlayersList() {
    playersList.innerHTML = "";

    players.forEach((player, index) => {
        const finished = player.pieces.filter(
            piece => piece.finished
        ).length;

        const row = document.createElement("div");

        row.className = "player-row";

        if (index === currentPlayerIndex && !gameOver) {
            row.classList.add("active");
        }

        const left = document.createElement("div");
        left.className = "player-row-left";

        const dot = document.createElement("span");
        dot.className = `player-dot ${player.id}`;
        dot.style.background = player.color;

        const name = document.createElement("span");
        name.className = "player-row-name";
        name.textContent = player.name;

        const count = document.createElement("span");
        count.className = "player-count";
        count.textContent = `${finished}/4 finished`;

        left.append(dot, name);
        row.append(left, count);

        playersList.appendChild(row);
    });
}

function refreshBoard() {
    renderTokens(
        players,
        currentPlayer(),
        legalMoves
    );
}

function nextTurn() {
    currentPlayerIndex = getNextPlayerIndex(
        currentPlayerIndex,
        players
    );

    currentDice = null;
    legalMoves = [];
    awaitingMove = false;

    updateDice(null);
    updateCurrentPlayer();

    rollButton.disabled = false;
    rollButton.textContent = "Roll Dice";

    updateMessage(`${currentPlayer().name}'s turn. Roll the dice.`);

    refreshBoard();
}

function startNewGame() {
    players = createPlayers();

    currentPlayerIndex = 0;
    currentDice = null;
    legalMoves = [];
    awaitingMove = false;
    gameOver = false;

    renderBoard(players);

    updateDice(null);
    updateCurrentPlayer();

    rollButton.disabled = false;
    rollButton.textContent = "Roll Dice";

    updateMessage("Red Player starts. Roll the dice.");

    refreshBoard();
}

function handleRoll() {
    if (gameOver || awaitingMove) {
        return;
    }

    const player = currentPlayer();

    currentDice = rollDice();

    updateDice(currentDice);

    legalMoves = getLegalMoves(
        player,
        currentDice
    );

    if (legalMoves.length === 0) {
        if (currentDice === 6) {
            updateMessage(
                "You rolled a six, but have no legal move. Roll again!"
            );

            rollButton.disabled = false;
            rollButton.textContent = "Roll Again";

            currentDice = null;
            updateDice(6);

            refreshBoard();
            return;
        }

        updateMessage(
            `No legal moves for ${player.name}. Next player's turn.`
        );

        rollButton.disabled = true;

        refreshBoard();

        window.setTimeout(() => {
            if (!gameOver && !awaitingMove) {
                nextTurn();
            }
        }, 1100);

        return;
    }

    awaitingMove = true;
    rollButton.disabled = true;

    rollButton.textContent = "Choose a Piece";

    updateMessage(
        `${player.name} rolled ${currentDice}. Select a highlighted piece.`
    );

    refreshBoard();
}

function handlePieceClick(pieceId) {
    if (!awaitingMove || gameOver) {
        return;
    }

    const player = currentPlayer();

    const piece = player.pieces.find(
        item => item.id === pieceId
    );

    if (!piece) {
        return;
    }

    if (!legalMoves.some(item => item.id === pieceId)) {
        return;
    }

    const result = movePiece(
        players,
        player,
        piece,
        currentDice
    );

    if (!result.success) {
        return;
    }

    awaitingMove = false;
    legalMoves = [];

    if (hasWon(player)) {
        gameOver = true;

        updateMessage(
            `${player.name} wins! Congratulations!`
        );

        rollButton.disabled = true;
        rollButton.textContent = "Game Over";

        updateCurrentPlayer();
        refreshBoard();

        return;
    }

    if (result.finished) {
        updateMessage(
            `${player.name} brought a piece home!`
        );
    } else if (result.captured) {
        updateMessage(
            `${player.name} captured an opponent!`
        );
    } else if (result.enteredBoard) {
        updateMessage(
            `${player.name} brought a piece onto the board!`
        );
    } else {
        updateMessage(
            `${player.name} moved a piece.`
        );
    }

    const rolledSix = currentDice === 6;

    currentDice = null;
    updateDice(null);

    if (rolledSix || result.captured) {
        rollButton.disabled = false;
        rollButton.textContent = "Roll Again";

        updateMessage(
            rolledSix
                ? `${player.name} rolled a six. Play again!`
                : `${player.name} captured a piece. Play again!`
        );

        refreshBoard();
        return;
    }

    refreshBoard();

    rollButton.disabled = true;

    window.setTimeout(() => {
        if (!gameOver) {
            nextTurn();
        }
    }, 800);
}

// Event listeners

rollButton.addEventListener("click", handleRoll);

newGameButton.addEventListener("click", startNewGame);

board.addEventListener("click", event => {
    const button = event.target.closest("[data-piece-id]");

    if (!button) {
        return;
    }

    handlePieceClick(button.dataset.pieceId);
});

// Start the game.
startNewGame();
