export function animatePiece(element) {

    if (!element) return;

    element.animate(

        [
            {
                transform: "scale(.7)"
            },
            {
                transform: "scale(1.25)"
            },
            {
                transform: "scale(1)"
            }
        ],

        {
            duration: 300,
            easing: "ease-out"
        }

    );

}


export function animateCapture(element) {

    if (!element) return;

    element.animate(

        [
            {
                transform: "scale(1)",
                opacity: 1
            },
            {
                transform: "scale(1.5)",
                opacity: .5
            },
            {
                transform: "scale(0)",
                opacity: 0
            }
        ],

        {
            duration: 400
        }

    );

}
