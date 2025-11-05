import { Marcio } from './marcio.js';
import { canvas, ctx } from './main.js';

/* MENU BTN */
const menuBtn = document.querySelector('#menuBtn');

menuBtn.addEventListener('click', () => {
    window.location.href = "/"
});

/* EXIT BTN */
const exitBtn = document.querySelector('#exitBtn');

exitBtn.addEventListener('click', () => {
    showMain();
});

/* CENAS */
let currentScene = "main";

/* CREATE MARCIO */
let marcio = new Marcio(ctx, canvas);

function showMain() {
    currentScene = "main";

    exitBtn.style.display = "none";
    ecopontos.style.display = "block";
    canvas.style.backgroundImage = 'url("../assets/images/FLORESTA.svg")';
    menuBtn.style.display = "block";

}

function showEcopontos() {
    currentScene = "ecopontos";

    ecopontos.style.display = "none";

    exitBtn.style.display = "flex";
    menuBtn.style.display = "none";

    canvas.style.backgroundImage = "none";
    canvas.style.backgroundColor = "#222E89";

    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

/* ECOPONTOS */
const ecopontos = document.getElementById('ecopontos');

ecopontos.addEventListener('click', () => {
    showEcopontos();
});

/* LIXOS */
const trashes = [
    {   
        name: "saco plástico",
        x: 200,
        y: 100,
        bin: "yellow",
        image: "/assets/images/lixo/SACO PLÁSTICO.svg"
    },
    { 
        name: "garrafa de vinho",
        x: 500, 
        y: 100,
        bin: "green",
        image: '../assets/images/lixo/GARRAFA DE VINHO.svg' 
    }
];

function drawTrash() {
    trashes.forEach(trash => {
        if (!trash.img) {
            const inInventory = inventario.includes(trash);
            if (inInventory) return;
            
            trash.img = new Image();
            trash.img.src = trash.image;

            trash.img.onload = () => {
                trash.width = trash.img.width;
                trash.height = trash.img.height;
                ctx.drawImage(trash.img, trash.x, trash.y, trash.width, trash.height);
            }
        } else if (trash.img.complete) {
            ctx.drawImage(trash.img, trash.x, trash.y);
        }
    });
}

/* INVENTORY */

// const inventarioImg = document.getElementById('inventory');
const slotsBox = document.querySelectorAll('.slots');

function drawInventory() {
    const inventory = new Image();
    inventory.src = "../assets/images/INVENTORY.svg";

    if (inventory.complete) {
        ctx.drawImage(inventory, canvas.width / 2-inventory.width/2, canvas.height - 200);
    }

}

const inventario = [];

function addItem() {
    canvas.addEventListener('click', (e) => {
        const mouseX = e.clientX;
        const mouseY = e.clientY;

        trashes.forEach((trash, index) => {

            if (
                mouseX >= trash.x &&
                mouseX <= trash.x + trash.width &&
                mouseY >= trash.y &&
                mouseY <= trash.y + trash.height
            ) {
                inventario.push(trash);
                console.log("Apanhou o lixo:", trash.name);
                // trash.display = "none";
            }
        });
    });
}

addItem();

function removeItem() {
    trashes.forEach((trash, index) => {
        trash.addEventListener('click', () => {
            if(index > -1) {
                inventario.splice(index, 1);
            }
        });
    });
}

console.log(inventario)

/* SLOTS */

let startX = 9;
const offsetX = 110;

slotsBox.forEach((slot, index) => {
    slot.style.left = startX + offsetX * index + 'px';
});

/* TRASH BINS */

function drawBin() {
    /* GREEN RECYCLING BIN */
    const greenBin = new Image();
    greenBin.src = "../assets/images/ecopontos/ECOPONTO VERDE.svg";

    if (greenBin.complete) {
        ctx.drawImage(greenBin, canvas.width / 2 - greenBin.width / 2 - 300, canvas.height / 2 - greenBin.height / 2);
    }

    /* YELLOW RECYCLING BIN */

    const yellowBin = new Image();
    yellowBin.src = "../assets/images/ecopontos/ECOPONTO AMARELO.svg";

    if (yellowBin.complete) {
        ctx.drawImage(yellowBin, canvas.width / 2 - yellowBin.width / 2, canvas.height / 2 - yellowBin.height / 2);
    }

    /* BLUE RECYCLING BIN */
    const blueBin = new Image();
    blueBin.src = "../assets/images/ecopontos/ECOPONTO AZUL.svg";

    if (blueBin.complete) {
        ctx.drawImage(blueBin, canvas.width / 2 - blueBin.width / 2 + 300, canvas.height / 2 - blueBin.height / 2);
    }
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if(currentScene === "main") {
        drawTrash();
        marcio.draw();
        drawInventory();
    } else {
        drawInventory();
        drawBin();
    }

    requestAnimationFrame(render);
}

render();