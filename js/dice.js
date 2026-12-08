const FACE_VALUES = {
    top: 2,
    bottom: 5,
    front: 1,
    back: 6,
    right: 3,
    left: 4
};

const PIP_LAYOUTS = {
    1: [5],
    2: [1, 9],
    3: [1, 5, 9],
    4: [1, 3, 7, 9],
    5: [1, 3, 5, 7, 9],
    6: [1, 3, 4, 6, 7, 9]
};

let activeOverlay = null;
let animationId = 0;

/* Cryptographically secure, unbiased integer generation. */
function secureRandomInt(max) {
    if (!Number.isInteger(max) || max < 1 || max > 0x100000000) {
        throw new Error("NANTE: Invalid random-number range.");
    }

    const range = 0x100000000;
    const limit = Math.floor(range / max) * max;
    const buffer = new Uint32Array(1);

    do {
        crypto.getRandomValues(buffer);
    } while (buffer[0] >= limit);

    return buffer[0] % max;
}

export function rollDice() {
    return [
        secureRandomInt(6) + 1,
        secureRandomInt(6) + 1
    ];
}

function orientationFor(value) {
    const orientations = {
        1: "rotateX(90deg) rotateY(0deg) rotateZ(0deg)",
        2: "rotateX(0deg) rotateY(0deg) rotateZ(0deg)",
        3: "rotateX(0deg) rotateY(0deg) rotateZ(-90deg)",
        4: "rotateX(0deg) rotateY(0deg) rotateZ(90deg)",
        5: "rotateX(180deg) rotateY(0deg) rotateZ(0deg)",
        6: "rotateX(-90deg) rotateY(0deg) rotateZ(0deg)"
    };

    return orientations[value];
}

function createFace(name, value) {
    const face = document.createElement("div");
    face.className = `cube-face cube-${name}`;
    face.dataset.value = value;
    face.setAttribute("aria-hidden", "true");

    PIP_LAYOUTS[value].forEach(position => {
        const pip = document.createElement("span");
        pip.className = `pip pip-${position}`;
        face.appendChild(pip);
    });

    return face;
}

function createCube(value = 2) {
    const cube = document.createElement("div");
    cube.className = "die-cube";

    cube.appendChild(createFace("front", FACE_VALUES.front));
    cube.appendChild(createFace("back", FACE_VALUES.back));
    cube.appendChild(createFace("right", FACE_VALUES.right));
    cube.appendChild(createFace("left", FACE_VALUES.left));
    cube.appendChild(createFace("top", FACE_VALUES.top));
    cube.appendChild(createFace("bottom", FACE_VALUES.bottom));

    cube.style.transform = orientationFor(value);

    return cube;
}

export function initializeDice(elements) {
    elements.forEach(element => {
        if (!element) return;

        element.innerHTML = "";
        element.classList.add("die");
        element.setAttribute("aria-label", "Dado");

        const cube = createCube(2);
        element.appendChild(cube);
    });
}

export function setDiceValue(element, value) {
    if (!element) return;

    const cube = element.querySelector(".die-cube");
    if (!cube) return;

    if (value === null || value === undefined) {
        cube.style.transform = "rotateX(0deg) rotateY(0deg) rotateZ(0deg)";
        element.setAttribute("aria-label", "Dado por lançar");
        return;
    }

    cube.style.transform = orientationFor(value);
    element.setAttribute("aria-label", `Dado: ${value}`);
}

/* Remove the previous throw's visual dice before starting another. */
function removePreviousOverlay() {
    if (activeOverlay) {
        activeOverlay.remove();
        activeOverlay = null;
    }
}

function createFlightDie(value, startRect) {
    const flight = document.createElement("div");
    flight.className = "die-flight";

    const cube = createCube(value);
    flight.appendChild(cube);

    flight.style.left = "0px";
    flight.style.top = "0px";

    const startX = startRect.left + startRect.width / 2 - 24;
    const startY = startRect.top + startRect.height / 2 - 24;

    flight.style.transform =
        `translate3d(${startX}px, ${startY}px, 0)`;

    return { flight, cube, startX, startY };
}

function randomLandingPosition(boardRect) {
    const margin = Math.min(55, boardRect.width * 0.09);

    const availableWidth = Math.max(1, boardRect.width - margin * 2);
    const availableHeight = Math.max(1, boardRect.height - margin * 2);

    const x = boardRect.left + margin +
        secureRandomInt(Math.max(1, Math.floor(availableWidth)));

    const y = boardRect.top + margin +
        secureRandomInt(Math.max(1, Math.floor(availableHeight)));

    return {
        x: x - 24,
        y: y - 24
    };
}

function animateOneDie(flightDie, value, boardRect, index) {
    const { flight, cube, startX, startY } = flightDie;

    const landing = randomLandingPosition(boardRect);

    const endOrientation = orientationFor(value);

    const spinX = 720 + secureRandomInt(5) * 360;
    const spinY = 720 + secureRandomInt(5) * 360;
    const spinZ = 360 + secureRandomInt(5) * 360;

    const horizontalArc = secureRandomInt(181) - 90;
    const verticalArc = 90 + secureRandomInt(100);

    const direction = index === 0 ? -1 : 1;

    const startTransform =
        `translate3d(${startX}px, ${startY}px, 0) scale(.75)`;

    const middleTransform =
        `translate3d(${(startX + landing.x) / 2 + horizontalArc * direction}px, ` +
        `${Math.min(startY, landing.y) - verticalArc}px, 0) scale(1.2)`;

    const landingTransform =
        `translate3d(${landing.x}px, ${landing.y}px, 0) scale(1)`;

    const flightAnimation = flight.animate(
        [
            { transform: startTransform, offset: 0 },
            { transform: middleTransform, offset: 0.48 },
            {
                transform:
                    `translate3d(${landing.x}px, ${landing.y - 13}px, 0) scale(1.08)`,
                offset: 0.82
            },
            { transform: landingTransform, offset: 1 }
        ],
        {
            duration: 1450 + secureRandomInt(350),
            easing: "cubic-bezier(.16,.72,.25,1)",
            fill: "forwards"
        }
    );

    const spinAnimation = cube.animate(
        [
            {
                transform:
                    "rotateX(0deg) rotateY(0deg) rotateZ(0deg)"
            },
            {
                transform:
                    `rotateX(${spinX * .45}deg) ` +
                    `rotateY(${spinY * .45}deg) ` +
                    `rotateZ(${spinZ * .45}deg)`
            },
            {
                transform:
                    `rotateX(${spinX}deg) ` +
                    `rotateY(${spinY}deg) ` +
                    `rotateZ(${spinZ}deg)`
            },
            {
                transform: endOrientation
            }
        ],
        {
            duration: 1450 + secureRandomInt(350),
            easing: "cubic-bezier(.2,.65,.25,1)",
            fill: "forwards"
        }
    );

    return Promise.all([
        flightAnimation.finished,
        spinAnimation.finished
    ]).then(() => {
        cube.style.transform = endOrientation;
        flight.style.transform = landingTransform;
    });
}

export async function animateDice(elements, values, boardElement) {
    const thisAnimation = ++animationId;

    if (!boardElement || !boardElement.isConnected) {
        throw new Error("NANTE: The game board is unavailable.");
    }

    if (!Array.isArray(values) || values.length !== 2) {
        throw new Error("NANTE: Two dice results are required.");
    }

    removePreviousOverlay();

    const boardRect = boardElement.getBoundingClientRect();

    const overlay = document.createElement("div");
    overlay.className = "dice-flight-layer";
    document.body.appendChild(overlay);

    activeOverlay = overlay;

    const flights = [];

    elements.forEach((element, index) => {
        if (!element) return;

        const startRect = element.getBoundingClientRect();
        const flightDie = createFlightDie(values[index], startRect);

        overlay.appendChild(flightDie.flight);
        flights.push({ ...flightDie, value: values[index], index });
    });

    await Promise.all(
        flights.map(item =>
            animateOneDie(item, item.value, boardRect, item.index)
        )
    );

    if (thisAnimation !== animationId) return;

    /* Short pause to make the landing visible. */
    await new Promise(resolve => setTimeout(resolve, 700));

    if (thisAnimation !== animationId) return;

    overlay.classList.add("dice-flight-fade");

    await new Promise(resolve => setTimeout(resolve, 350));

    if (thisAnimation === animationId) {
        overlay.remove();
        if (activeOverlay === overlay) activeOverlay = null;
    }
}

export function resetDiceAnimation() {
    animationId++;
    removePreviousOverlay();
}
