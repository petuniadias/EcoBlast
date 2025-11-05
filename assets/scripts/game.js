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
            trash.img = new Image();
            trash.img.src = trash.image;

            trash.img.onload = () => {
                trash.width = trash.img.width;
                trash.height = trash.img.height;
                if (!inventario.includes(trash)) {
                    ctx.drawImage(trash.img, trash.x, trash.y, trash.width, trash.height);
                }
            }
        } else if (trash.img.complete) {
            if(!inventario.includes(trash)) {
                ctx.drawImage(trash.img, trash.x, trash.y);
            }
        }
    });
}

/* INVENTORY */

// const inventarioImg = document.getElementById('inventory');
const slotsBox = document.querySelectorAll('.slots');

function drawInventory() {
    const inventory = new Image();
    inventory.src = "../assets/images/INVENTORY.svg";

    inventory.onload = () => {
        ctx.drawImage(inventory, canvas.width / 2-inventory.width/2, canvas.height - 200);
        inventario.forEach((trash, index) => {
            if( trash.img && trash.img.complete && slots[index]) {
                const slot = slots[index];
                const tSize = 88
                // desenha o lixo dentro do slot
                ctx.drawImage(
                    trash.img,
                    slot.x - tSize / 2,
                    slot.y - tSize / 2,
                    tSize,
                    tSize
                );

            }
        });
    }

    if (inventory.complete) {
        inventory.onload();
    }
}

/* TESTE */

function drawDebug() {
    // desenhar limites dos trashes (lixos)
    trashes.forEach(trash => {
        if (!inventario.includes(trash) && trash.width && trash.height) {
            ctx.strokeStyle = 'red';
            ctx.lineWidth = 2;
            ctx.strokeRect(trash.x, trash.y, trash.width, trash.height);
        }
    });

    // desenhar limites dos slots
    slots.forEach((slot, index) => {
        ctx.strokeStyle = 'lime';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(slot.x - 30, slot.y);
        ctx.lineTo(slot.x + 30, slot.y);
        ctx.stroke();

        ctx.font = '14px Inter';
        ctx.fillStyle = 'white';
        ctx.fillText(`Slot ${index+1}`, slot.x - 25, slot.y - 10);
    });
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
                mouseY <= trash.y + trash.height &&
                currentScene !== "ecopontos"
            ) {
                inventario.push(trash);
                console.log("Apanhou o lixo:", trash.name);
            }
        });
    });
}


function removeItem() {
    canvas.addEventListener('click', (e) => {
        const mouseX = e.clientX;
        const mouseY = e.clientY;

        inventario.forEach((trash, index) => {
            const slot = slots[index];
            const tSize = 88;

            if (
                mouseX >= slot.x - tSize/2 &&
                mouseX <= slot.x + tSize/2 &&
                mouseY >= slot.y - tSize/2 &&
                mouseY <= slot.y + tSize/2
            ) {

                // põe lixo novamente no mapa
                trash.x = Math.random() * canvas.width;
                trash.y = Math.random() * canvas.height;
                
                inventario.splice(index, 1);
            }
        });


    });
}

addItem();
removeItem();

console.log(inventario)

/* SLOTS */
function createSlots() {
    const numSlots = 9;
    const slotSpacing = 110;
    const slotY = canvas.height - 120;

    const totalWidth = (numSlots - 1) * slotSpacing;
    const startX = (canvas.width / 2) - (totalWidth / 2);

    const slots = [];

    for (let i = 0; i < numSlots; i++) {
        slots.push({
            x: startX + i * slotSpacing,
            y: slotY
        });
    }

    return slots;
}

let slots = createSlots();

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    slots = createSlots();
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

    drawDebug();

    requestAnimationFrame(render);
}

render();