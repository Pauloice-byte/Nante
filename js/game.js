import { createPlayers } from "./players.js";
import {
    rollDice, animateDice, initializeDice, setDiceValue, resetDiceAnimation
} from "./dice.js";
import { getLegalPieces, hasPlayerWon } from "./rules.js";
import { executeMovement, executeBonus } from "./movement.js";
import { renderBoard, renderTokens } from "./board.js";
import { TRACK_LENGTH } from "./config.js";

const $ = id => document.getElementById(id);

const playerDice = {
    blue: [$("die-blue-one"), $("die-blue-two")],
    green: [$("die-green-one"), $("die-green-two")],
    red: [$("die-red-one"), $("die-red-two")],
    yellow: [$("die-yellow-one"), $("die-yellow-two")]
};

const boardElement = $("game-board");
let players = [];
let currentPlayerIndex = 0;
let diceValues = null;
let usedDice = [false, false];
let selectedDie = null;
let combinedSelected = false;
let isRolling = false;
let gameOver = false;
let pendingBonus = 0;
let pendingRoute = null;

const currentPlayer = () => players[currentPlayerIndex];
const message = text => {
    const msg = $("game-message");
    const turn = $("turn-message");
    if (msg) msg.textContent = text;
    if (turn) turn.textContent = text;
};

function activeDice() {
    return playerDice[currentPlayer().id];
}

function render() {
    renderTokens(players);
    updateInterface();
}

function updateInterface() {
    const player = currentPlayer();
    document.querySelectorAll(".player-station").forEach(station => {
        const active = station.dataset.player === player.id;
        station.classList.toggle("active", active);
        station.querySelectorAll(".die").forEach(die => {
            die.disabled = !active || isRolling || gameOver;
            die.classList.toggle("selected", active && (
                (selectedDie === 0 && die === playerDice[player.id][0]) ||
                (selectedDie === 1 && die === playerDice[player.id][1])
            ));
        });
    });

    const name = $("current-player-name");
    if (name) name.textContent = player.name;
    const marker = $("current-player-marker");
    if (marker) marker.className = `player-marker ${player.id}`;

    const status = $("turn-status");
    if (status) status.textContent = gameOver ? "PARTIDA TERMINADA" : "PARTIDA LOCAL";

    const combine = $("combine-dice");
    if (combine) combine.disabled = !diceValues || usedDice.some(Boolean) || isRolling || gameOver;

    const roll = $("roll-button");
    if (roll) roll.disabled = !!diceValues || isRolling || gameOver;

    const list = $("players-list");
    if (list) {
        list.innerHTML = players.map((p, i) => `
            <div class="player-row ${i === currentPlayerIndex ? "active" : ""}">
                <span class="player-dot ${p.id}"></span>
                <span>${p.name}</span>
                <b>${p.pieces.filter(x => x.finished).length}/3</b>
            </div>
        `).join("");
    }
}

function setDieResult(playerId, values) {
    const pair = playerDice[playerId];
    setDiceValue(pair[0], values ? values[0] : null);
    setDiceValue(pair[1], values ? values[1] : null);
}

function nextTurn() {
    diceValues = null;
    usedDice = [false, false];
    selectedDie = null;
    combinedSelected = false;
    currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
    message(`É a vez de ${currentPlayer().name}. Clica num dos dados para lançar.`);
    render();
}

function finishTurnIfNeeded() {
    if (hasPlayerWon(currentPlayer())) {
        gameOver = true;
        message(`${currentPlayer().name} venceu a partida!`);
        render();
        return;
    }
    if (usedDice.every(Boolean)) nextTurn();
    else {
        selectedDie = null;
        combinedSelected = false;
        message("Escolhe o outro dado ou termina a jogada.");
        render();
    }
}

async function launchDice() {
    if (diceValues || isRolling || gameOver || pendingBonus) return;

    isRolling = true;
    message("A lançar os dados...");
    render();

    const player = currentPlayer();
    const result = rollDice();

    try {
        await animateDice(activeDice(), result);
    } catch (error) {
        console.error("NANTE dice animation:", error);
    }

    diceValues = result;
    isRolling = false;
    setDieResult(player.id, result);

    // First six of the match for this player: two pieces leave the base.
    if (!player.firstSixUsed && result.includes(6)) {
        player.firstSixUsed = true;
        const basePieces = player.pieces.filter(piece => piece.progress < 0 && !piece.finished);
        let entered = 0;

        for (const piece of basePieces.slice(0, 2)) {
            const movement = executeMovement(players, player, piece, 6, "circuit");
            if (movement.moved) entered++;
        }

        usedDice[result.indexOf(6)] = true;
        message(entered
            ? `Primeiro seis! ${entered} peça(s) entraram em jogo. Usa o outro dado.`
            : "O primeiro seis foi utilizado, mas não havia espaço para entrar.");
        render();
        finishTurnIfNeeded();
        return;
    }

    selectedDie = null;
    message(`Saiu ${result[0]} e ${result[1]}. Clica num dado para o escolher e depois numa peça.`);
    render();
}

function selectDie(index) {
    if (!diceValues || isRolling || gameOver || usedDice[index]) return;
    selectedDie = index;
    combinedSelected = false;

    const legal = getLegalPieces(players, currentPlayer(), diceValues[index]);
    message(legal.length
        ? `Dado ${index + 1}: ${diceValues[index]}. Agora selecciona uma das tuas peças iluminadas.`
        : `Não há movimentos possíveis com o dado ${index + 1}. Clica novamente no dado para o passar.`);

    if (!legal.length) {
        usedDice[index] = true;
        selectedDie = null;
        finishTurnIfNeeded();
        return;
    }
    highlightLegalPieces(legal);
    render();
}

function highlightLegalPieces(pieces) {
    document.querySelectorAll(".piece").forEach(token => {
        const legal = token.dataset.player === currentPlayer().id &&
            pieces.some(piece => String(piece.id) === token.dataset.piece);
        token.classList.toggle("legal-piece", legal);
    });
}

function clearHighlights() {
    document.querySelectorAll(".piece").forEach(token => {
        token.classList.remove("legal-piece", "selected-piece");
    });
}

function showRouteChoice(callback) {
    const container = $("piece-choices");
    const title = $("choice-title");
    if (!container || !$("choice-modal")) {
        callback("circuit");
        return;
    }

    title.textContent = "Escolhe o percurso";
    container.innerHTML = "";

    [
        ["Continuar a volta", "circuit"],
        ["Entrar no percurso final", "finish"]
    ].forEach(([label, route]) => {
        const button = document.createElement("button");
        button.className = "piece-choice";
        button.textContent = label;
        button.addEventListener("click", () => {
            $("choice-modal").classList.add("hidden");
            callback(route);
        });
        container.appendChild(button);
    });

    $("choice-modal").classList.remove("hidden");
}

function performSelectedMove(piece, value, dieIndex, combined, route = "circuit", isBonus = false) {
    const result = isBonus
        ? executeBonus(players, currentPlayer(), piece)
        : executeMovement(players, currentPlayer(), piece, value, route);

    if (!result.moved) {
        message("Esse movimento não é possível. Escolhe outra peça ou outro dado.");
        clearHighlights();
        render();
        return;
    }

    if (!isBonus) {
        if (combined) usedDice = [true, true];
        else usedDice[dieIndex] = true;
    }

    clearHighlights();

    if (result.captured.length) {
        pendingBonus += result.captured.length;
        message(`Captura! ${result.captured.length} peça(s) regressaram à base. Bónus de 20 casas.`);
        render();
        chooseBonusPiece();
        return;
    }

    if (piece.finished) message("A peça chegou à FICHA!");
    else message("Movimento realizado.");
    render();

    if (isBonus) {
        pendingBonus = 0;
        finishTurnIfNeeded();
    } else {
        finishTurnIfNeeded();
    }
}

function chooseBonusPiece() {
    const available = currentPlayer().pieces.filter(piece =>
        piece.progress >= 0 && !piece.finished
    );
    if (!pendingBonus || !available.length) {
        pendingBonus = 0;
        finishTurnIfNeeded();
        return;
    }

    const container = $("piece-choices");
    if (!container || !$("choice-modal")) {
        pendingBonus = 0;
        finishTurnIfNeeded();
        return;
    }

    $("choice-title").textContent = `Bónus de 20 casas (${pendingBonus} captura(s)): escolhe uma peça`;
    container.innerHTML = "";
    available.forEach(piece => {
        const button = document.createElement("button");
        button.className = "piece-choice";
        button.textContent = `Mover peça ${piece.id + 1}`;
        button.addEventListener("click", () => {
            $("choice-modal").classList.add("hidden");
            pendingBonus--;
            const result = executeBonus(players, currentPlayer(), piece);
            if (!result.moved) {
                message("O bónus não pode ser aplicado a essa peça.");
            } else if (result.captured.length) {
                pendingBonus += result.captured.length;
                message("Nova captura! Ganhas outro bónus.");
            }
            render();
            if (pendingBonus > 0) chooseBonusPiece();
            else finishTurnIfNeeded();
        });
        container.appendChild(button);
    });
    $("choice-modal").classList.remove("hidden");
}

function handlePieceClick(token) {
    if (token.dataset.player !== currentPlayer().id || gameOver || isRolling || pendingBonus) return;

    const piece = currentPlayer().pieces.find(p => String(p.id) === token.dataset.piece);
    if (!piece) return;

    if (combinedSelected) {
        const value = diceValues[0] + diceValues[1];
        const entersFinish = piece.progress >= 0 &&
            piece.progress < TRACK_LENGTH &&
            piece.progress + value >= TRACK_LENGTH;

        const move = route => performSelectedMove(piece, value, 0, true, route);
        if (entersFinish) showRouteChoice(move);
        else move("circuit");
        return;
    }

    if (selectedDie === null || !diceValues) {
        message("Primeiro lança os dados e escolhe um deles.");
        return;
    }

    const value = diceValues[selectedDie];
    const legal = getLegalPieces(players, currentPlayer(), value);
    if (!legal.some(p => p.id === piece.id)) {
        message("Essa peça não pode usar este dado.");
        return;
    }

    const entersFinish = piece.progress >= 0 &&
        piece.progress < TRACK_LENGTH &&
        piece.progress + value >= TRACK_LENGTH;

    const index = selectedDie;
    const move = route => performSelectedMove(piece, value, index, false, route);

    if (entersFinish) showRouteChoice(move);
    else move("circuit");
}

function selectCombinedMove() {
    if (!diceValues || usedDice.some(Boolean) || isRolling || gameOver) return;
    combinedSelected = true;
    selectedDie = null;

    const total = diceValues[0] + diceValues[1];
    const legal = getLegalPieces(players, currentPlayer(), total)
        .filter(piece => piece.progress >= 0);

    if (!legal.length) {
        combinedSelected = false;
        message("Nenhuma peça pode avançar a soma dos dois dados.");
        return;
    }

    highlightLegalPieces(legal);
    message(`Soma dos dados: ${total}. Selecciona uma peça iluminada.`);
}

function newGame() {
    if (isRolling) return;

    resetDiceAnimation();
    players = createPlayers();

    // Red is always the user's fixed seat and starts each new match.
    currentPlayerIndex = players.findIndex(player => player.id === "red");
    if (currentPlayerIndex < 0) currentPlayerIndex = 0;

    diceValues = null;
    usedDice = [false, false];
    selectedDie = null;
    combinedSelected = false;
    pendingBonus = 0;
    gameOver = false;

    Object.entries(playerDice).forEach(([id, pair]) => {
        setDieResult(id, null);
    });

    clearHighlights();
    message("É a tua vez, Vermelho. Clica num dos teus dados para lançar.");
    render();
}

// A click on either active corner die rolls both dice; after rolling it selects that die.
Object.entries(playerDice).forEach(([playerId, pair]) => {
    pair.forEach((die, index) => {
        if (!die) return;
        die.addEventListener("click", () => {
            if (currentPlayer().id !== playerId) return;
            if (!diceValues) launchDice();
            else selectDie(index);
        });
    });
});

// Directly select pieces on the board; no piece-selection popup.
boardElement.addEventListener("click", event => {
    const token = event.target.closest(".piece");
    if (token) handlePieceClick(token);
});

$("roll-button")?.addEventListener("click", launchDice);
$("combine-dice")?.addEventListener("click", selectCombinedMove);
$("new-game-button")?.addEventListener("click", newGame);
$("cancel-choice")?.addEventListener("click", () => {
    $("choice-modal")?.classList.add("hidden");
    pendingBonus = 0;
    clearHighlights();
    render();
});

Object.values(playerDice).forEach(initializeDice);
renderBoard();
newGame();
