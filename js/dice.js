
import { CONFIG } from "./config.js";

export function rollDice() {
    return Math.floor(
        Math.random() *
        (CONFIG.DICE_MAX - CONFIG.DICE_MIN + 1)
    ) + CONFIG.DICE_MIN;
}
