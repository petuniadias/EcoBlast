import { canvas, ctx } from "./main.js";
import { checkGameFinished } from "./game.js";

// ========================================
// 🌏 ESTADO DO PLANETA
// ========================================

export let planetHealth = 100;
const maxHealth = 100;

const healthW = 220;
const healthH = 25;

const planetImg = new Image();
planetImg.src = "/assets/images/PLANET_life.svg";

export function drawHealth() {
    // posições da barra de vida
    const x = canvas.width - healthW - planetImg.width - 40;
    const y = 25;

    ctx.fillStyle = "#00a6ffff";
    ctx.fillRect(x, y, healthW, healthH);

    const healthStatus = (planetHealth / maxHealth) * healthW;
    ctx.fillStyle = "red";
    ctx.fillRect(x, y, healthStatus, healthH);

    ctx.strokeStyle = "#2b3fff";
    ctx.lineWidth = 5;
    ctx.strokeRect(x, y, healthW, healthH);

    ctx.drawImage(planetImg, canvas.width - planetImg.width - 20, y, planetImg.width, planetImg.height);

    planetHealth -= 50 / 1000;
    // para não passar de zero
    planetHealth = Math.max(0, planetHealth);
}

export function removeHealth(amount)  {
    if (!checkGameFinished()) {
        planetHealth -= amount;
    }
}