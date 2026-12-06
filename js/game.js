import { createPlayers } from "./players.js";
import { rollDice } from "./dice.js";

import {
    getLegalMoves,
    movePiece,
    hasWon
} from "./rules.js";

import {
    renderBoard,
    renderTokens,
    highlightLegalPieces,
    clearHighlights
} from "./board.js";

const rollButton = document.getElementById("roll-button");
const rollLabel = document.getElementById("roll-label");
const diceFace = document.getElementById("dice-face");

const currentPlayerName = document.getElementById("current-player-name");
const currentPlayerMarker = document.getElementById("current-player-marker");
const turnMessage = document.getElementById("turn-message");
const gameMessage = document.getElementById("game-message");

const playersList = document.getElementById("players-list");

const winnerOverlay = document.getElementById("winner-overlay");
const winnerTitle = document.getElementById("winner-title");
const winnerMessage = document.getElementById("winner-message");

const newGameButton = document.getElementById("new-game-button");
const playAgainButton = document.getElementById("play-again-button");

const diceFaces = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

let players = [];
let currentPlayerIndex = 0;

let diceValue = null;
let legalPieces = [];

let consecutiveSixes = 0;
let gameOver = false;
let waitingForMove = false;

let turnTimer = null;

function currentPlayer() {
    return players[currentPlayerIndex];
}

function setMessage(message) {
    gameMessage.textContent = message;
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

        row.innerHTML = `
            <span class="player-dot ${player.id}"></span>
            <span class="player-row-name">${player.name}</span>
            <span class="player-progress">${finished}/4 em casa</span>
        `;

        playersList.appendChild(row);
    });
}

function renderTurn() {
    const player = currentPlayer();

    currentPlayerName.textContent = player.name;

    currentPlayerMarker.className =
        `player-marker ${player.id}`;

    if (waitingForMove) {
        turnMessage.textContent = "Escolhe uma peça";
    } else if (diceValue !== null) {
        turnMessage.textContent = "Dado lançado";
    } else {
        turnMessage.textContent = "Lança o dado!";
    }

    rollButton.disabled =
        gameOver ||
        waitingForMove ||
        diceValue !== null;

    rollLabel.textContent =
        waitingForMove ? "ESCOLHE UMA PEÇA" : "LANÇAR DADO";

    renderPlayersList();
}

function render() {
    renderTokens(players);
    renderTurn();
}

function advanceTurn() {
    clearTimeout(turnTimer);

    currentPlayerIndex =
        (currentPlayerIndex + 1) % players.length;

    diceValue = null;
    legalPieces = [];
    consecutiveSixes = 0;
    waitingForMove = false;

    clearHighlights();

    diceFace.textContent = "⚄";

    setMessage(
        `É a vez de ${currentPlayer().name}. Lança o dado!`
    );

    render();
}

function prepareBonusTurn(message) {
    diceValue = null;
    legalPieces = [];
    waitingForMove = false;

    clearHighlights();

    setMessage(message);

    render();
}

function finishGame(player) {
    gameOver = true;
    waitingForMove = false;
    diceValue = null;

    clearHighlights();

    winnerTitle.textContent = `${player.name} venceu!`;

    winnerMessage.textContent =
        "Conseguiste levar as quatro peças até ao centro. Grande jogo!";

    winnerOverlay.classList.remove("hidden");

    setMessage(`${player.name} ganhou o jogo!`);

    render();
}

function handleRoll() {
    if (gameOver || waitingForMove || diceValue !== null) {
        return;
    }

    const value = rollDice();

    diceValue = value;

    diceFace.textContent = diceFaces[value];

    if (value === 6) {
        consecutiveSixes++;
    } else {
        consecutiveSixes = 0;
    }

    // Three consecutive sixes: lose the turn.
    if (consecutiveSixes === 3) {
        diceValue = null;
        consecutiveSixes = 0;

        setMessage(
            "Três seis consecutivos! Perdes a vez."
        );

        renderTurn();

        turnTimer = setTimeout(() => {
            advanceTurn();
        }, 1200);

        return;
    }

    legalPieces = getLegalMoves(
        currentPlayer(),
        value
    );

    if (legalPieces.length === 0) {
        if (value === 6) {
            // A six still grants another roll.
            setMessage(
                "Não tens movimentos possíveis. Podes lançar novamente!"
            );

            diceValue = null;

            renderTurn();
            return;
        }

        setMessage(
            "Não tens movimentos possíveis. A vez passa ao próximo jogador."
        );

        diceValue = null;

        renderTurn();

        turnTimer = setTimeout(() => {
            advanceTurn();
        }, 1000);

        return;
    }

    waitingForMove = true;

    highlightLegalPieces(
        currentPlayer(),
        legalPieces
    );

    if (value === 6) {
        setMessage(
            "Saiu um 6! Escolhe uma peça para mover."
        );
    } else {
        setMessage(
            `Saiu ${value}. Escolhe uma peça destacada.`
        );
    }

    renderTurn();
}

function handlePieceSelection(event) {
    const pieceElement = event.target.closest(".piece");

    if (!pieceElement || !waitingForMove || gameOver) {
        return;
    }

    const playerId = pieceElement.dataset.player;
    const pieceId = Number(pieceElement.dataset.piece);

    const player = currentPlayer();

    if (playerId !== player.id) {
        return;
    }

    const piece = player.pieces.find(
        item => item.id === pieceId
    );

    if (!piece || !legalPieces.includes(piece)) {
        return;
    }

    const result = movePiece(
        players,
        player,
        piece,
        diceValue
    );

    if (!result.moved) {
        return;
    }

    const rolledSix = diceValue === 6;
    const captured = result.captured.length > 0;
    const finishedPiece = result.finished;

    waitingForMove = false;
    legalPieces = [];

    clearHighlights();

    if (hasWon(player)) {
        finishGame(player);
        return;
    }

    let message = `${player.name} moveu uma peça.`;

    if (captured) {
        message += " Capturou uma peça adversária!";
    }

    if (finishedPiece) {
        message += " Uma peça chegou ao centro!";
    }

    // A six, a capture or reaching home grants another roll.
    const bonusTurn =
        rolledSix || captured || finishedPiece;

    if (bonusTurn) {
        let bonusMessage = `${message} Podes jogar novamente!`;

        if (rolledSix) {
            bonusMessage = `${message} Saiu um 6: lança novamente!`;
        }

        if (captured) {
            bonusMessage = `${message} Captura realizada: lança novamente!`;
        }

        if (finishedPiece) {
            bonusMessage = `${message} Chegaste a casa: lança novamente!`;
        }

        prepareBonusTurn(bonusMessage);
        return;
    }

    setMessage(message);

    render();

    turnTimer = setTimeout(() => {
        advanceTurn();
    }, 850);
}

function startNewGame() {
    clearTimeout(turnTimer);

    players = createPlayers();

    currentPlayerIndex = 0;
    diceValue = null;
    legalPieces = [];

    consecutiveSixes = 0;
    gameOver = false;
    waitingForMove = false;

    winnerOverlay.classList.add("hidden");

    diceFace.textContent = "⚄";

    renderBoard();

    setMessage(
        "Precisas de um 6 para sair da base."
    );

    render();
}

rollButton.addEventListener("click", handleRoll);

document.getElementById("game-board").addEventListener(
    "click",
    handlePieceSelection
);

newGameButton.addEventListener("click", startNewGame);
playAgainButton.addEventListener("click", startNewGame);

startNewGame();
