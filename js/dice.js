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

    const shadow = document.createElement("div");
    shadow.className = "die-flight-shadow";

    const cube = createCube(value);

    flight.appendChild(shadow);
    flight.appendChild(cube);

    flight.style.left = "0px";
    flight.style.top = "0px";

    const startX =
        startRect.left + startRect.width / 2 - 24;

    const startY =
        startRect.top + startRect.height / 2 - 24;

    flight.style.transform =
        `translate3d(${startX}px, ${startY}px, 0)`;

    return {
        flight,
        cube,
        shadow,
        startX,
        startY
    };
}

function randomLandingPosition(boardRect, index) {

    const centerX = boardRect.left + boardRect.width / 2;
    const centerY = boardRect.top + boardRect.height / 2;

    // Keep both dice around the central playing area.
    const spreadX = boardRect.width * 0.13;
    const spreadY = boardRect.height * 0.10;

    const direction = index === 0 ? -1 : 1;

    const x = centerX +
        direction * spreadX +
        (secureRandomInt(41) - 20);

    const y = centerY +
        (secureRandomInt(61) - 30);

    return {
        x: x - 24,
        y: y - 24
    };
}
function animateOneDie(flightDie, value, boardRect, index) {

    const {
        flight,
        cube,
        shadow,
        startX,
        startY
    } = flightDie;

    const landing = randomLandingPosition(boardRect, index);

    const horizontalArc = secureRandomInt(121) - 60;

    const direction = index === 0 ? -1 : 1;

    const spinX = 720 + secureRandomInt(4) * 360;
    const spinY = 720 + secureRandomInt(4) * 360;
    const spinZ = 360 + secureRandomInt(4) * 360;

    const baseAngles = {
        1: [90, 0, 0],
        2: [0, 0, 0],
        3: [0, 0, -90],
        4: [0, 0, 90],
        5: [180, 0, 0],
        6: [-90, 0, 0]
    };

    const [baseX, baseY, baseZ] = baseAngles[value];

    const finalOrientation =
        `rotateX(${baseX + spinX}deg) ` +
        `rotateY(${baseY + spinY}deg) ` +
        `rotateZ(${baseZ + spinZ}deg)`;

    const start = {
        x: startX,
        y: startY
    };

    const middle = {
        x: (startX + landing.x) / 2 +
            horizontalArc * direction,

        y: Math.min(startY, landing.y) - 150
    };

    const impact = {
        x: landing.x,
        y: landing.y - 12
    };

    const firstBounce = {
        x: landing.x + direction * 12,
        y: landing.y - 58
    };

    const secondImpact = {
        x: landing.x + direction * 7,
        y: landing.y - 5
    };

    const secondBounce = {
        x: landing.x + direction * 4,
        y: landing.y - 20
    };

    const position = (point, scale) =>
        `translate3d(${point.x}px, ${point.y}px, 0) scale(${scale})`;

    const duration = 1900 + secureRandomInt(250);

    const flightAnimation = flight.animate(
        [
            {
                transform: position(start, .75),
                offset: 0
            },
            {
                transform: position(middle, 1.25),
                offset: .40
            },
            {
                transform: position(impact, 1),
                offset: .70
            },
            {
                transform: position(firstBounce, 1.05),
                offset: .79
            },
            {
                transform: position(secondImpact, .98),
                offset: .87
            },
            {
                transform: position(secondBounce, 1),
                offset: .93
            },
            {
                transform: position(landing, 1),
                offset: 1
            }
        ],
        {
            duration,
            easing: "cubic-bezier(.22,.65,.25,1)",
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
                transform: finalOrientation
            }
        ],
        {
            duration,
            easing: "cubic-bezier(.15,.65,.2,1)",
            fill: "forwards"
        }
    );

    const shadowAnimation = shadow.animate(
        [
            {
                transform: "scale(.55)",
                opacity: .25
            },
            {
                transform: "scale(1.35)",
                opacity: .12,
                offset: .4
            },
            {
                transform: "scale(.9)",
                opacity: .45,
                offset: .7
            },
            {
                transform: "scale(1.1)",
                opacity: .2,
                offset: .79
            },
            {
                transform: "scale(.95)",
                opacity: .4,
                offset: .87
            },
            {
                transform: "scale(1)",
                opacity: .3
            }
        ],
        {
            duration,
            easing: "ease-out",
            fill: "forwards"
        }
    );

    return Promise.all([
        flightAnimation.finished,
        spinAnimation.finished,
        shadowAnimation.finished
    ]).then(() => {

        cube.style.transform = orientationFor(value);

        flight.style.transform =
            position(landing, 1);

        shadow.style.transform = "scale(1)";
        shadow.style.opacity = ".3";

    });
}

export async function animateDice(elements, values, boardElement) {

    if (!Array.isArray(values) || values.length !== 2) {
        throw new Error("NANTE: Two dice results are required.");
    }

    const animations = elements.map((element, index) => {

        if (!element) return Promise.resolve();

        const cube = element.querySelector(".die-cube");

        if (!cube) return Promise.resolve();

        const value = values[index];

        const spinX = 720 + secureRandomInt(4) * 360;
        const spinY = 720 + secureRandomInt(4) * 360;
        const spinZ = 360 + secureRandomInt(4) * 360;

        const baseAngles = {
            1: [90, 0, 0],
            2: [0, 0, 0],
            3: [0, 0, -90],
            4: [0, 0, 90],
            5: [180, 0, 0],
            6: [-90, 0, 0]
        };

        const [baseX, baseY, baseZ] = baseAngles[value];

        const finalOrientation =
            `rotateX(${baseX + spinX}deg) ` +
            `rotateY(${baseY + spinY}deg) ` +
            `rotateZ(${baseZ + spinZ}deg)`;

        const duration = 1300 + secureRandomInt(350);

        const cubeAnimation = cube.animate(
            [
                {
                    transform: "rotateX(0deg) rotateY(0deg) rotateZ(0deg)"
                },
                {
                    transform:
                        `rotateX(${spinX * .45}deg) ` +
                        `rotateY(${spinY * .45}deg) ` +
                        `rotateZ(${spinZ * .45}deg)`,
                    offset: .55
                },
                {
                    transform: finalOrientation
                }
            ],
            {
                duration,
                easing: "cubic-bezier(.15,.65,.2,1)",
                fill: "forwards"
            }
        );

        const bounceAnimation = element.animate(
            [
                { transform: "translateY(0) scale(1)" },
                { transform: "translateY(-18px) scale(1.08)", offset: .35 },
                { transform: "translateY(2px) scale(.96)", offset: .68 },
                { transform: "translateY(-5px) scale(1.02)", offset: .84 },
                { transform: "translateY(0) scale(1)" }
            ],
            {
                duration,
                easing: "ease-out"
            }
        );

        return Promise.all([
            cubeAnimation.finished,
            bounceAnimation.finished
        ]).then(() => {
            cube.style.transform = orientationFor(value);
        });

    });

    await Promise.all(animations);
}

export function resetDiceAnimation() {
    animationId++;
    removePreviousOverlay();
}
