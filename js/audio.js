const sounds = {

    roll: "assets/sounds/dice-roll.mp3",

    capture: "assets/sounds/capture.mp3"

};


export function playSound(name) {

    const source = sounds[name];

    if (!source) return;

    const audio = new Audio(source);

    audio.volume = 0.4;

    audio.play().catch(() => {});

}
