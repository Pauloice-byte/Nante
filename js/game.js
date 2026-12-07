import { createPlayers } from "./players.js";

import {
    rollDice,
    animateDice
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

const $ = id => document.getElementById(id);

let players = [];

let currentPlayerIndex = 0;

let diceValues = null;

let usedDice = [false, false];

let gameOver = false;

let bonusQueue = 0;

let pendingBonus = false;

const diceElements = [
    $("die-one"),
    $("die-two")
];

function currentPlayer() {
    return players[currentPlayerIndex];
}

function message(text) {
    $("game-message").textContent = text;
}

function updateInterface() {

    const player = currentPlayer();

    $("current-player-name").textContent = player.name;

    $("current-player-marker").className =
        `player-marker ${player.id}`;

    $("players-list").innerHTML = players.map(
        (p, index) => `
            <div class="player-row ${
                index === currentPlayerIndex ? "active" : ""
            }">
                <span class="player-dot ${p.id}"></span>
                <span>${p.name}</span>
                <b>${p.pieces.filter(x => x.finished).length}/3</b>
            </div>
        `
    ).join("");

    $("roll-button").disabled =
        diceValues !== null ||
        gameOver ||
        pendingBonus;

    $("use-die-one").disabled =
        !diceValues || usedDice[0] || pendingBonus;

    $("use-die-two").disabled =
        !diceValues || usedDice[1] || pendingBonus;

    $("combine-dice").disabled =
        !diceValues ||
        usedDice.some(Boolean) ||
        pendingBonus;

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
            {
                label: "Continuar a volta",
                value: "circuit"
            },
            {
                label: "Entrar no percurso final",
                value: "finish"
            }
        ],
        callback
    );

}

function showBonus() {

    const player = currentPlayer();

    const active = player.pieces.filter(piece =>
        piece.progress >= 0 &&
        !piece.finished
    );

    if (!active.length) {

        bonusQueue = 0;

        pendingBonus = false;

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

                pendingBonus = false;

                finishPendingTurn();

            }

        }
    );

}

function finishPendingTurn() {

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

    message("Movimento realizado.");

    if (hasPlayerWon(currentPlayer())) {

        gameOver = true;

        message(`${currentPlayer().name} venceu!`);

    }

    render();

    if (usedDice.every(Boolean) && !gameOver) {

        nextTurn();

    }

}

async function launchDice() {

    if (diceValues || gameOver) return;

    diceValues = rollDice();

    render();

    await animateDice(
        diceElements,
        diceValues
    );

    const player = currentPlayer();

    /*
     * First six for each player.
     */

    if (
        !player.firstSixUsed &&
        diceValues.includes(6)
    ) {

        player.firstSixUsed = true;

        const basePieces = player.pieces.filter(piece =>
            piece.progress < 0 &&
            !piece.finished
        );

        const available = basePieces.slice(0, 2);

        available.forEach(piece => {

            executeMovement(
                players,
                player,
                piece,
                6
            );

        });

        usedDice[diceValues.indexOf(6)] = true;

        message(
            "Primeiro seis! Duas peças entram em jogo. Usa o outro dado."
        );

        render();

        return;

    }

    message(
        `Dados: ${diceValues[0]} e ${diceValues[1]}.`
    );

    render();

}

function useDie(index) {

    if (!diceValues || usedDice[index]) return;

    const value = diceValues[index];

    const pieces = getLegalPieces(
        players,
        currentPlayer(),
        value
    );

    if (!pieces.length) {

        usedDice[index] = true;

        message("Não existe movimento possível com este dado.");

        render();

        if (usedDice.every(Boolean)) nextTurn();

        return;

    }

    showChoices(
        "Que peça queres mover?",
        pieceOptions(pieces),
        piece => {

            const player = currentPlayer();

            const entersFinish =
                piece.progress >= 0 &&
                piece.progress + value >= 80;

            if (entersFinish) {

                askRoute(route => {

                    performMove(
                        piece,
                        value,
                        index,
                        false,
                        route
                    );

                });

            } else {

                performMove(
                    piece,
                    value,
                    index,
                    false,
                    "auto"
                );

            }

        }
    );

}

function combineDice() {

    if (!diceValues || usedDice.some(Boolean)) return;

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

            if (piece.progress + value >= 80) {

                askRoute(route => {

                    performMove(
                        piece,
                        value,
                        0,
                        true,
                        route
                    );

                });

            } else {

                performMove(
                    piece,
                    value,
                    0,
                    true,
                    "auto"
                );

            }

        }
    );

}

function newGame() {

    players = createPlayers();

    currentPlayerIndex = 0;

    diceValues = null;

    usedDice = [false, false];

    gameOver = false;

    pendingBonus = false;

    bonusQueue = 0;

    diceElements.forEach(element => {

        element.querySelector(".die-face").textContent = "?";

    });

    message(
        "O primeiro seis de cada jogador coloca duas peças em jogo."
    );

    render();

}

$("roll-button").addEventListener(
    "click",
    launchDice
);

$("use-die-one").addEventListener(
    "click",
    () => useDie(0)
);

$("use-die-two").addEventListener(
    "click",
    () => useDie(1)
);

$("combine-dice").addEventListener(
    "click",
    combineDice
);

$("new-game-button").addEventListener(
    "click",
    newGame
);

$("cancel-choice").addEventListener(
    "click",
    () => {
        $("choice-modal").classList.add("hidden");
    }
);

renderBoard();

newGame();
