import { createPlayers } from "./players.js";

import {
    rollDice,
    animateDice,
    initializeDice,
    setDiceValue,
    resetDiceAnimation
} from "./dice.js";

import {
    getLegalPieces,
    hasPlayerWon
} from "./rules.js";

import {
    executeMovement,
    executeBonus
} from "./movement.js";

import {
    renderBoard,
    renderTokens
} from "./board.js";

import {
    TRACK_LENGTH
} from "./config.js";

const $ = id => document.getElementById(id);

let players = [];
let currentPlayerIndex = 0;
let diceValues = null;
let usedDice = [false, false];
let gameOver = false;
let bonusQueue = 0;
let pendingBonus = false;
let isRolling = false;

const playerDice = {
    blue: [
        $("die-blue-one"),
        $("die-blue-two")
    ],

    green: [
        $("die-green-one"),
        $("die-green-two")
    ],

    red: [
        $("die-red-one"),
        $("die-red-two")
    ],

    yellow: [
        $("die-yellow-one"),
        $("die-yellow-two")
    ]
};

let diceElements = playerDice.blue;

const boardElement = $("game-board");

function currentPlayer() {
    return players[currentPlayerIndex];
}

function message(text) {
    $("game-message").textContent = text;
    $("turn-message").textContent = text;
}

function updateInterface() {
    const player = currentPlayer();

    diceElements = playerDice[player.id];

document.querySelectorAll(".player-station").forEach(station => {
    station.classList.toggle(
        "active",
        station.dataset.player === player.id
    );

    station.querySelectorAll(".die").forEach(die => {
        die.disabled = station.dataset.player !== player.id;
    });
});

    $("current-player-name").textContent = player.name;

    $("current-player-marker").className =
        `player-marker ${player.id}`;

    $("players-list").innerHTML = players.map((p, index) => `
        <div class="player-row ${index === currentPlayerIndex ? "active" : ""}">
            <span class="player-dot ${p.id}"></span>
            <span>${p.name}</span>
            <b>${p.pieces.filter(piece => piece.finished).length}/3</b>
        </div>
    `).join("");

    $("roll-button").disabled =
        diceValues !== null ||
        gameOver ||
        pendingBonus ||
        isRolling;

    $("use-die-one").disabled =
        !diceValues ||
        usedDice[0] ||
        pendingBonus ||
        gameOver ||
        isRolling;

    $("use-die-two").disabled =
        !diceValues ||
        usedDice[1] ||
        pendingBonus ||
        gameOver ||
        isRolling;

    $("combine-dice").disabled =
        !diceValues ||
        usedDice.some(Boolean) ||
        pendingBonus ||
        gameOver ||
        isRolling;

    $("new-game-button").disabled = isRolling;
}

function render() {
    renderTokens(players);
    updateInterface();
}

function nextTurn() {
    diceValues = null;
    usedDice = [false, false];

    currentPlayerIndex =
        (currentPlayerIndex + 1) % players.length;

    message(`É a vez de ${currentPlayer().name}.`);
    render();
}

function showChoices(title, items, callback) {
    $("choice-title").textContent = title;

    const container = $("piece-choices");
    container.innerHTML = "";

    items.forEach(item => {
        const button = document.createElement("button");

        button.className = "piece-choice";
        button.textContent = item.label;

        button.addEventListener("click", () => {
            $("choice-modal").classList.add("hidden");
            callback(item.value);
        });

        container.appendChild(button);
    });

    $("choice-modal").classList.remove("hidden");
}

function pieceOptions(pieces) {
    return pieces.map(piece => ({
        label: `Peça ${piece.id + 1}`,
        value: piece
    }));
}

function askRoute(callback) {
    showChoices(
        "Escolhe o percurso",
        [
            { label: "Continuar a volta", value: "circuit" },
            { label: "Entrar no percurso final", value: "finish" }
        ],
        callback
    );
}

function finishPendingTurn() {
    pendingBonus = false;

    if (hasPlayerWon(currentPlayer())) {
        gameOver = true;
        message(`${currentPlayer().name} venceu!`);
        render();
        return;
    }

    if (usedDice.every(Boolean)) {
        nextTurn();
    } else {
        render();
    }
}

function showBonus() {
    const player = currentPlayer();

    const active = player.pieces.filter(piece =>
        piece.progress >= 0 && !piece.finished
    );

    if (!active.length) {
        bonusQueue = 0;
        finishPendingTurn();
        return;
    }

    pendingBonus = true;

    showChoices(
        "Escolhe uma peça para o bónus de 20",
        pieceOptions(active),
        piece => {
            bonusQueue--;

            const result = executeBonus(
                players,
                player,
                piece
            );

            if (result.captured.length) {
                bonusQueue += result.captured.length;
                message("Nova captura! Ganhas outro bónus.");
            } else {
                message("Bónus de 20 aplicado.");
            }

            render();

            if (bonusQueue > 0) {
                showBonus();
            } else {
                finishPendingTurn();
            }
        }
    );
}

function performMove(piece, value, dieIndex, combined, route) {
    const result = executeMovement(
        players,
        currentPlayer(),
        piece,
        value,
        route
    );

    if (!result.moved) {
        message("Movimento inválido ou bloqueado.");
        return;
    }

    if (combined) {
        usedDice = [true, true];
    } else {
        usedDice[dieIndex] = true;
    }

    if (result.captured.length) {
        bonusQueue += result.captured.length;

        message(
            `Captura! ${result.captured.length} peça(s).`
        );

        render();
        showBonus();
        return;
    }

    if (piece.finished) {
        message("Peça chegou à FICHA!");
    } else {
        message("Movimento realizado.");
    }

    render();

    if (hasPlayerWon(currentPlayer())) {
        gameOver = true;
        message(`${currentPlayer().name} venceu!`);
        render();
        return;
    }

    if (usedDice.every(Boolean)) {
        nextTurn();
    }
}

async function launchDice() {
    if (
        diceValues !== null ||
        gameOver ||
        pendingBonus ||
        isRolling
    ) {
        return;
    }

    isRolling = true;
    message("Os dados estão a ser lançados...");

    render();

    /* Decide the result before the animation begins. */
    let result;

    try {
        result = rollDice();

        await animateDice(
            diceElements,
            result,
            boardElement
        );
    } catch (error) {
        console.error("NANTE dice error:", error);

        isRolling = false;
        message("Não foi possível lançar os dados. Tenta novamente.");
        render();
        return;
    }

    diceValues = result;
    isRolling = false;

    setDiceValue(diceElements[0], diceValues[0]);
    setDiceValue(diceElements[1], diceValues[1]);

    const player = currentPlayer();

    // First six for each player: two pieces enter.
    if (!player.firstSixUsed && diceValues.includes(6)) {
        player.firstSixUsed = true;

        const basePieces = player.pieces.filter(piece =>
            piece.progress < 0 && !piece.finished
        );

        const available = basePieces.slice(0, 2);

        available.forEach(piece => {
            executeMovement(players, player, piece, 6);
        });

        usedDice[diceValues.indexOf(6)] = true;

        message(
            "Primeiro seis! Duas peças entram em jogo. Usa o outro dado."
        );

        render();

        if (usedDice.every(Boolean)) nextTurn();

        return;
    }

    message(`Dados: ${diceValues[0]} e ${diceValues[1]}.`);
    render();
}

function useDie(index) {
    if (
        !diceValues ||
        usedDice[index] ||
        gameOver ||
        isRolling
    ) {
        return;
    }

    const value = diceValues[index];

    const pieces = getLegalPieces(
        players,
        currentPlayer(),
        value
    );

    if (!pieces.length) {
        usedDice[index] = true;
        message("Não existe movimento possível com este dado.");

        if (usedDice.every(Boolean)) {
            nextTurn();
        } else {
            render();
        }

        return;
    }

    showChoices(
        "Que peça queres mover?",
        pieceOptions(pieces),
        piece => {
            const entersFinish =
                piece.progress >= 0 &&
                piece.progress < TRACK_LENGTH &&
                piece.progress + value >= TRACK_LENGTH;

            if (entersFinish) {
                askRoute(route => {
                    performMove(piece, value, index, false, route);
                });
            } else {
                performMove(piece, value, index, false, "circuit");
            }
        }
    );
}

function combineDice() {
    if (
        !diceValues ||
        usedDice.some(Boolean) ||
        gameOver ||
        isRolling
    ) {
        return;
    }

    const value = diceValues[0] + diceValues[1];

    const pieces = getLegalPieces(
        players,
        currentPlayer(),
        value
    ).filter(piece => piece.progress >= 0);

    if (!pieces.length) {
        message("Nenhuma peça pode usar a soma dos dados.");
        return;
    }

    showChoices(
        "Que peça vai usar os dois dados?",
        pieceOptions(pieces),
        piece => {
            if (
                piece.progress < TRACK_LENGTH &&
                piece.progress + value >= TRACK_LENGTH
            ) {
                askRoute(route => {
                    performMove(piece, value, 0, true, route);
                });
            } else {
                performMove(piece, value, 0, true, "circuit");
            }
        }
    );
}

function newGame() {
    if (isRolling) return;

    resetDiceAnimation();

    players = createPlayers();

    currentPlayerIndex = 0;
    diceValues = null;
    usedDice = [false, false];

    gameOver = false;
    pendingBonus = false;
    bonusQueue = 0;

   Object.values(playerDice).forEach(dice => {
    dice.forEach(element => {
        setDiceValue(element, null);
    });
});

    message(
        "O primeiro seis de cada jogador coloca duas peças em jogo."
    );

    render();
}

/* Controls */
$("roll-button").addEventListener("click", launchDice);
$("use-die-one").addEventListener("click", () => useDie(0));
$("use-die-two").addEventListener("click", () => useDie(1));
$("combine-dice").addEventListener("click", combineDice);
$("new-game-button").addEventListener("click", newGame);

$("cancel-choice").addEventListener("click", () => {
    $("choice-modal").classList.add("hidden");
});

Object.values(playerDice).forEach(dice => {
    initializeDice(dice);
});

renderBoard();
newGame();
