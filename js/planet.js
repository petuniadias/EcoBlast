import { canvas, ctx } from "./main.js";
import { checkGameFinished } from "./game.js";

// ========================================
// 🌏 ESTADO DO PLANETA
// ========================================

export let planetHealth = 100;
const maxHealth = 100;

const healthBar = { width: 220, height: 25 };
const planetImg = new Image();
planetImg.src = "/assets/images/PLANET_life.svg";

export function drawHealth() {
    const x = canvas.width - healthBar.width - planetImg.width - 40;
    const y = 25;

    // fundo da barra
    ctx.fillStyle = "#00a6ffff";
    ctx.fillRect(x, y, healthBar.width, healthBar.height);

    // barra de vida atual
    const healthStatus = (planetHealth / maxHealth) * healthBar.width;
    ctx.fillStyle = "red";
    ctx.fillRect(x, y, healthStatus, healthBar.height);

    // borda da barra
    ctx.strokeStyle = "#2b3fff";
    ctx.lineWidth = 5;
    ctx.strokeRect(x, y, healthBar.width, healthBar.height);

    // imagem do planeta
    ctx.drawImage(planetImg, canvas.width - planetImg.width - 20, y, planetImg.width, planetImg.height);

    // para não passar de zero
    planetHealth = Math.max(0, planetHealth - 0.05);
}

export function removeHealth(amount)  {
    if (!checkGameFinished()) {
        planetHealth = Math.max(0, planetHealth - amount);
    }
}