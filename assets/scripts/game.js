import { Marcio } from './marcio.js';
import { canvas, ctx } from './main.js';

/* CENAS */
let currentScene = "main";

function showMain() {
    currentScene = "main";
}

function showEcopontos() {
    currentScene = "ecopontos";

    ecopontos.style.display = "none";

    canvas.style.backgroundImage = "none";
    canvas.style.backgroundColor = "#222E89";

    marcio.stop();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

/* CREATE MARCIO */
const marcio = new Marcio(ctx, canvas);

/* INVENTORY */
const inventario = document.getElementById('inventory');
const slotsBox = document.querySelectorAll('.slots');

/* SLOTS */
let startX = 9;
const offsetX = 110;

slotsBox.forEach((slot, index) => {
    slot.style.left = startX + offsetX * index + 'px';
});

/* ECOPONTOS */
const ecopontos = document.getElementById('ecopontos');

ecopontos.addEventListener('click', (e) => {
    showEcopontos();
});

