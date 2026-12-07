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

    $("current-player-name").textContent =
        player.name;

    $("current-player-marker").className =
        `player-marker ${player.id}`;


    $("players-list").innerHTML = players.map(

        (p, index) => `

            <div class="player-row ${
                index === currentPlayerIndex ? "active" : ""
            }">

                <span class="player-dot ${p.id}"></span>

                <span class="player-row-name">
                    ${p.name}
                </span>

                <span class="player-progress">
                    ${p.pieces.filter(x => x.finished).length}/3
                </span>

            </div>

        `

    ).join("");


    $("roll-button").disabled =
        diceValues !== null || gameOver;


    $("use-die-one").disabled =
        !diceValues || usedDice[0];

    $("use-die-two").disabled =
        !diceValues || usedDice[1];

    $("combine-dice").disabled =
        !diceValues ||
        usedDice[0] ||
        usedDice[1];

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


function showPieceChoices(pieces, callback) {

    const modal = $("choice-modal");

    const container = $("piece-choices");

    container.innerHTML = "";


    pieces.forEach(piece => {

        const button = document.createElement("button");

        button.className = "piece-choice";

        button.textContent =
            `Peça ${piece.id + 1}`;

        button.addEventListener("click", () => {

            modal.classList.add("hidden");

            callback(piece);

        });

        container.appendChild(button);

    });


    modal.classList.remove("hidden");

}


function performMove(piece, value, dieIndex) {

    const result = executeMovement(

        players,
        currentPlayer(),
        piece,
        value

    );


    if (!result.moved) {

        message("Movimento inválido.");

        return;

    }


    usedDice[dieIndex] = true;


    if (result.captured.length) {

        message(
            `Captura! Ganhas ${result.bonus} casas de bónus.`
        );

        showBonus();

    } else {

        message("Movimento realizado.");

    }


    if (hasPlayerWon(currentPlayer())) {

        gameOver = true;

        message(`${currentPlayer().name} venceu!`);

    }


    render();


    if (usedDice.every(Boolean) && !gameOver) {

        nextTurn();

    }

}


function showBonus() {

    const player = currentPlayer();

    const active = player.pieces.filter(piece =>

        piece.progress >= 0 &&
        !piece.finished

    );


    if (!active.length) return;


    showPieceChoices(active, piece => {

        const result = executeBonus(

            players,
            player,
            piece

        );

        if (result.moved) {

            message("Bónus de 20 casas aplicado.");

        }

        render();

    });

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

    const firstSix = !player.firstSixUsed &&
        diceValues.includes(6);


    if (firstSix) {

        const sixIndex = diceValues.indexOf(6);

        const basePieces = player.pieces.filter(piece =>

            piece.progress < 0 &&
            !piece.finished

        );


        if (basePieces.length) {

            player.firstSixUsed = true;

            basePieces.slice(0, 2).forEach(piece => {

                piece.progress = 0;

            });


            usedDice[sixIndex] = true;

            message("Primeiro seis! Duas peças entram em jogo.");

            render();

            return;

        }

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


    showPieceChoices(pieces, piece => {

        performMove(piece, value, index);

    });

}


function combineDice() {

    if (!diceValues) return;


    const value = diceValues[0] + diceValues[1];

    const pieces = getLegalPieces(

        currentPlayer(),

        value

    ).filter(piece => piece.progress >= 0);


    if (!pieces.length) {

        message("Nenhuma peça pode usar a soma dos dados.");

        return;

    }


    showPieceChoices(pieces, piece => {

        const result = executeMovement(

            players,

            currentPlayer(),

            piece,

            value

        );


        if (!result.moved) {

            message("Movimento inválido.");

            return;

        }


        usedDice = [true, true];

        message("Movimento combinado realizado.");

        render();

    });

}


function newGame() {

    players = createPlayers();

    currentPlayerIndex = 0;

    diceValues = null;

    usedDice = [false, false];

    gameOver = false;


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
    () => $("choice-modal").classList.add("hidden")
);


renderBoard();

newGame();
