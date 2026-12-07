export function rollDice() {

    return [
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1
    ];

}

export function animateDice(elements, values) {

    return Promise.all(

        elements.map((element, index) => {

            return new Promise(resolve => {

                element.classList.remove("rolling");

                void element.offsetWidth;

                element.classList.add("rolling");

                setTimeout(() => {

                    element.querySelector(".die-face").textContent =
                        values[index];

                    element.classList.remove("rolling");

                    resolve();

                }, 500);

            });

        })

    );

}
