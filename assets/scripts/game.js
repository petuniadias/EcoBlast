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

    if(marcio) {
        marcio.stop();
    }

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
        x: 500,
        y: 100,
        bin: "yellow",
        image: "/assets/images/lixo/SACO PLÁSTICO.svg"
    },
    { 
        name: "garrafa de vinho",
        x: 500, 
        y: 300,
        bin: "green",
        image: '../assets/images/lixo/GARRAFA DE VINHO.svg' 
    }
];

function drawTrash() {
    trashes.forEach(trash => {
        if (!trash.img) {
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

const inventarioImg = document.getElementById('inventory');
const slotsBox = document.querySelectorAll('.slots');

const inventario = [];

function addItem() {
    canvas.addEventListener('click', (e) => {
        const mouseX = e.clientX;
        const mouseY = e.clientY;

        trashes.forEach((trash, index) => {
            const trashW = 50;
            const trashH = 50;

            if (
                mouseX >= trash.x &&
                mouseX <= trash.x + trash.width &&
                mouseY >= trash.y &&
                mouseY <= trash.y + trash.height
            ) {
                inventario.push(trash);
                console.log("Apanhou o lixo:", trash.name);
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

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if(currentScene === "main") {
        drawTrash();
        marcio.draw();
    }

    requestAnimationFrame(render);
}

render();