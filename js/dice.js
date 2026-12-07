export function rollDice() {

    const first = Math.floor(Math.random() * 6) + 1;

    const second = Math.floor(Math.random() * 6) + 1;

    return [
        first,
        second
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

                }, 700);

            });

        })

    );

}
