const FACE_VALUES = {
    top: 2, bottom: 5, front: 1, back: 6, right: 3, left: 4
};

const PIP_LAYOUTS = {
    1: [5],
    2: [1, 9],
    3: [1, 5, 9],
    4: [1, 3, 7, 9],
    5: [1, 3, 5, 7, 9],
    6: [1, 3, 4, 6, 7, 9]
};

function secureRandomInt(max) {
    const range = 0x100000000;
    const limit = Math.floor(range / max) * max;
    const buffer = new Uint32Array(1);
    do crypto.getRandomValues(buffer); while (buffer[0] >= limit);
    return buffer[0] % max;
}

export function rollDice() {
    return [secureRandomInt(6) + 1, secureRandomInt(6) + 1];
}

function orientationFor(value) {
    return {
        1: "rotateX(90deg) rotateY(0deg) rotateZ(0deg)",
        2: "rotateX(0deg) rotateY(0deg) rotateZ(0deg)",
        3: "rotateX(0deg) rotateY(0deg) rotateZ(-90deg)",
        4: "rotateX(0deg) rotateY(0deg) rotateZ(90deg)",
        5: "rotateX(180deg) rotateY(0deg) rotateZ(0deg)",
        6: "rotateX(-90deg) rotateY(0deg) rotateZ(0deg)"
    }[value];
}

function createFace(name, value) {
    const face = document.createElement("div");
    face.className = `cube-face cube-${name}`;
    face.dataset.value = value;
    PIP_LAYOUTS[value].forEach(position => {
        const pip = document.createElement("span");
        pip.className = `pip pip-${position}`;
        face.appendChild(pip);
    });
    return face;
}

function createCube(value = 1) {
    const cube = document.createElement("div");
    cube.className = "die-cube";
    ["front", "back", "right", "left", "top", "bottom"].forEach(name => {
        cube.appendChild(createFace(name, FACE_VALUES[name]));
    });
    cube.style.transform = orientationFor(value);
    return cube;
}

export function initializeDice(elements) {
    elements.forEach(element => {
        if (!element) return;
        element.innerHTML = "";
        element.type = "button";
        element.classList.add("die");
        element.appendChild(createCube(1));
        element.setAttribute("aria-label", "Clica para lançar os dados");
    });
}

export function setDiceValue(element, value) {
    if (!element) return;
    let cube = element.querySelector(".die-cube");
    if (!cube) {
        cube = createCube(value || 1);
        element.appendChild(cube);
    }
    const shown = value || 1;
    cube.style.transform = orientationFor(shown);
    element.dataset.value = value ?? "";
    element.setAttribute("aria-label", value ? `Dado: ${value}` : "Dado por lançar");
}

export async function animateDice(elements, values) {
    const jobs = elements.map((element, index) => {
        if (!element) return Promise.resolve();
        const cube = element.querySelector(".die-cube");
        if (!cube) return Promise.resolve();

        const value = values[index];
        const turnsX = 720 + secureRandomInt(4) * 360;
        const turnsY = 720 + secureRandomInt(4) * 360;
        const turnsZ = 360 + secureRandomInt(4) * 360;
        const duration = 1050 + secureRandomInt(350);

        const spin = cube.animate([
            { transform: "rotateX(0deg) rotateY(0deg) rotateZ(0deg)" },
            { transform: `rotateX(${turnsX}deg) rotateY(${turnsY}deg) rotateZ(${turnsZ}deg)`, offset: .72 },
            { transform: orientationFor(value) }
        ], { duration, easing: "cubic-bezier(.16,.72,.22,1)", fill: "forwards" });

        const bounce = element.animate([
            { transform: "translateY(0) scale(1)" },
            { transform: "translateY(-15px) scale(1.08)", offset: .38 },
            { transform: "translateY(2px) scale(.96)", offset: .72 },
            { transform: "translateY(0) scale(1)" }
        ], { duration, easing: "ease-out" });

        return Promise.all([spin.finished, bounce.finished]).then(() => {
            cube.style.transform = orientationFor(value);
            element.style.transform = "";
        });
    });
    await Promise.all(jobs);
}

export function resetDiceAnimation() {
    document.querySelectorAll(".die").forEach(element => {
        element.getAnimations().forEach(animation => animation.cancel());
    });
}
