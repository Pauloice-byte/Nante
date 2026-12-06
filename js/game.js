
import { createPlayers, getPlayerPiecesFinished } from "./players.js";
import { rollDice } from "./dice.js";

import {
    getLegalMoves,
    movePiece,
    hasWon
} from "./rules.js";

import {
    renderBoard,
    renderTokens
} from "./board.js";

const $ = id => document.getElementById(id);

const rollButton = $("roll-dice-btn");
const newGameButton = $("new-game-btn");
const playAgainButton = $("play-again-btn");

const diceDisplay = $("dice-display");
const diceNumber = $("dice-number");
const diceHint = $("dice-hint");

const currentName = $("current-player-name");
const currentIndicator = $("current-player-indicator");
const message = $("game-message");

const playersList = $("players-list");
const board = $("game-board");

const winnerOverlay = $("winner-overlay");
const winnerName = $("winner-name");

let players = [];
let currentIndex = 0;
let diceValue = null;
let legalMoves = [];
let waitingForPiece = false;
let gameFinished = false;
let turnId = 0;

function currentPlayer() {
    return players[currentIndex];
}

function setMessage(text) {
    message.textContent = text;
}

function updateDice(value, animate = false) {
    diceNumber.textContent = value === null ? "–" : String(value);

    if (animate) {
        diceDisplay.classList.remove("rolling");
        void diceDisplay.offsetWidth;
        diceDisplay.classList.add("rolling");
    }
}

function updatePlayers() {
    playersList.innerHTML = "";

    for (let index = 0; index < players.length; index++) {
        const player = players[index];
        const row = document.createElement("div");

        row.className = "player-row";
        if (index === currentIndex && !gameFinished) {
            row.classList.add("active");
        }

        const left = document.createElement("div");
        left.className = "player-left";

        const dot = document.createElement("span");
        dot.className = `player-dot ${player.id}`;

        const name = document.createElement("span");
        name.className = "player-name";
        name.textContent = player.name;

        const progress = document.createElement("span");
        progress.className = "player-progress";
        progress.textContent = `${getPlayerPiecesFinished(player)}/4`;

        left.append(dot, name);
        row.append(left, progress);
        playersList.appendChild(row);
    }
}

function updateTurnDisplay() {
    const player = currentPlayer();

    currentName.textContent = player.name;
    currentIndicator.className = `player-indicator ${player.id}`;

    updatePlayers();
}

function render() {
    renderTokens(players, legalMoves);
    updatePlayers();
}

function advanceTurn() {
    currentIndex = (currentIndex + 1) % players.length;

    diceValue = null;
    legalMoves = [];
    waitingForPiece = false;

    rollButton.disabled = false;
    rollButton.textContent = "Roll dice";

    updateDice(null);
    updateTurnDisplay();

    diceHint.textContent = "Roll a six to bring a piece out.";
    setMessage(`${currentPlayer().name}'s turn. Roll the dice.`);
    render();
}

function startGame() {
    turnId++;

    players = createPlayers();
    currentIndex = 0;
    diceValue = null;
    legalMoves = [];
    waitingForPiece = false;
    gameFinished = false;

    winnerOverlay.classList.add("hidden");

    renderBoard(players);
    updateDice(null);
    updateTurnDisplay();

    rollButton.disabled = false;
    rollButton.textContent = "Roll dice";

    diceHint.textContent = "Roll a six to bring a piece out.";
    setMessage("Red starts. Roll the dice.");

    render();
}

function handleRoll() {
    if (gameFinished || waitingForPiece || rollButton.disabled) return;

    const player = currentPlayer();

    diceValue = rollDice();
    updateDice(diceValue, true);

    legalMoves = getLegalMoves(player, diceValue);

    if (legalMoves.length === 0) {
        if (diceValue === 6) {
            setMessage(`${player.name} rolled a six, but has no available move. Roll again.`);
            diceHint.textContent = "You keep your turn after rolling a six.";
            diceValue = null;
            legalMoves = [];
            updateDice(6);
            rollButton.disabled = false;
            rollButton.textContent = "Roll again";
            render();
            return;
        }

        setMessage(`${player.name} has no legal move. Turn passes.`);
        diceHint.textContent = "No piece can move with this roll.";
        rollButton.disabled = true;

        const thisTurn = turnId;
        window.setTimeout(() => {
            if (!gameFinished && turnId === thisTurn) advanceTurn();
        }, 900);

        return;
    }

    waitingForPiece = true;
    rollButton.disabled = true;
    rollButton.textContent = "Select a piece";

    diceHint.textContent = "Select one of your highlighted pieces.";
    setMessage(`${player.name} rolled ${diceValue}. Choose a piece.`);
    render();
}

function handlePieceSelection(pieceId) {
    if (!waitingForPiece || gameFinished) return;

    const player = currentPlayer();
    const piece = player.pieces.find(item => item.id === pieceId);

    if (!piece || !legalMoves.some(item => item.id === pieceId)) return;

    const result = movePiece(players, player, piece, diceValue);

    if (!result.success) return;

    waitingForPiece = false;
    legalMoves = [];

    if (hasWon(player)) {
        gameFinished = true;
        rollButton.disabled = true;
        rollButton.textContent = "Game finished";

        setMessage(`${player.name} has won NANTE!`);
        winnerName.textContent = `${player.name} wins!`;
        winnerOverlay.classList.remove("hidden");

        updateTurnDisplay();
        render();
        return;
    }

    let eventMessage = `${player.name} moved a piece.`;

    if (result.enteredBoard) {
        eventMessage = `${player.name} brought a piece onto the track.`;
    } else if (result.captured) {
        eventMessage = `${player.name} captured an opponent!`;
    } else if (result.finished) {
        eventMessage = `${player.name} reached the centre!`;
    }

    const earnedExtraTurn = diceValue === 6 || result.captured;

    diceValue = null;
    updateDice(null);
    render();

    if (earnedExtraTurn) {
        rollButton.disabled = false;
        rollButton.textContent = "Roll again";
        diceHint.textContent = "You earned another turn.";
        setMessage(`${eventMessage} ${player.name} plays again.`);
        return;
    }

    setMessage(eventMessage);
    rollButton.disabled = true;

    const thisTurn = turnId;

    window.setTimeout(() => {
        if (!gameFinished && turnId === thisTurn) advanceTurn();
    }, 750);
}

rollButton.addEventListener("click", handleRoll);
newGameButton.addEventListener("click", startGame);
playAgainButton.addEventListener("click", startGame);

board.addEventListener("click", event => {
    const button = event.target.closest("[data-piece-id]");
    if (!button || button.disabled) return;

    handlePieceSelection(button.dataset.pieceId);
});

startGame();
            
