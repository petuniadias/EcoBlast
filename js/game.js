// ========================================
// 🎮 CONFIGURAÇÕES GERAIS
// ========================================

const trashSize = 88; // tamanho do lixo
let currentScene = "main"; // cena princiapal


// ========================================
// 🧍‍♂️ PERSONAGEM (MÁRCIO)
// ========================================

import { Marcio } from './marcio.js';
import { canvas, ctx } from './main.js';
let marcio = new Marcio(ctx, canvas); // intancia o márcio

// ========================================
// 🚀 USER INTERFACE
// ========================================

/* MENU BTN */
const menuBtn = document.querySelector('#menuBtn');
menuBtn.addEventListener('click', () => {
    window.location.href = "/"
});

// ========================================
// 🖼️ CENAS
// ========================================

// MAIN
function showMain() {
    currentScene = "main";

    exitBtn.style.display = "none";
    ecopontos.style.display = "block";
    canvas.style.backgroundImage = 'url("../assets/images/FLORESTA.svg")';
    menuBtn.style.display = "block";
}

// ECOPONTOS
function showEcopontos() {
    currentScene = "ecopontos";

    ecopontos.style.display = "none";

    exitBtn.style.display = "flex";
    menuBtn.style.display = "none";

    canvas.style.backgroundImage = "none";
    canvas.style.backgroundColor = "#222E89";

    /* EXIT BTN */
    const exitBtn = document.querySelector('#exitBtn');

    exitBtn.addEventListener('click', () => {
        showMain();
    });

    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

const ecopontos = document.getElementById('ecopontos');

ecopontos.addEventListener('click', () => {
    showEcopontos();
});

// ========================================
// 🗑️ LIXO
// ========================================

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
    },
    {   
        name: "caixa de cartão",
        x: 270,
        y: 270,
        bin: "blue",
        image: "/assets/images/lixo/CAIXA DE CARTÃO.svg"
    },
    { 
        name: "lata de refrigerante",
        x: 120, 
        y: 100,
        bin: "yellow",
        image: '../assets/images/lixo/LATA DE REFRIGERANTE.svg' 
    },
    {   
        name: "frasco de vidro",
        x: 370,
        y: 370,
        bin: "green",
        image: "/assets/images/lixo/FRASCO DE VIDRO.svg"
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
                if (!inventoryItems.includes(trash)) {
                    ctx.drawImage(trash.img, trash.x, trash.y, trash.width, trash.height);
                }
                randomTrashPos();
            }
        } else if (trash.img.complete) {
            if(!inventoryItems.includes(trash)) {
                ctx.drawImage(trash.img, trash.x, trash.y);

                if (hoverTrash === trash) {
                    ctx.strokeStyle = "red";
                    ctx.lineWidth = 3;
                    ctx.strokeRect(trash.x, trash.y, trash.width, trash.height);
                }
            }
        }
    });
}

function randomTrashPos() {
    trashes.forEach((trash, index) => {
        let overlap;
        do {
            overlap = false;
            trash.x = 100+Math.random() * (canvas.width - 200 - trash.width);
            trash.y = Math.random() * (canvas.height - 200 - trash.height);

            for (let i = 0; i < index; i++) {
                const other = trashes[i];
                if (
                trash.x < other.x + other.width &&
                trash.x + trash.width > other.x &&
                trash.y < other.y + other.height &&
                trash.y + trash.height > other.y
                ) {
                overlap = true;
                break;
                }
            }
        } while (overlap);
    });

    
}

/* COLLISION */

function checkCollision(player, trash, padding) {
    return (
        player.x + player.W > trash.x - padding &&
        player.x < trash.x + (trash.width || 50) + padding &&
        player.y + player.frameH > trash.y - padding &&
        player.y < trash.y + (trash.height || 50) + padding
    );
}

trashes.forEach(trash => {
    if (checkCollision(marcio, trash, 10)) {
        marcio.active = false;
    } else {
        marcio.active = true;
    }
});

// ========================================
// 📦 INVENTÁRIO
// ========================================

const inventory = new Image();
inventory.src = "../assets/images/INVENTORY.svg";

function drawInventory() {
    if (!inventory.complete) return;

    ctx.drawImage(inventory, canvas.width / 2-inventory.width/2, canvas.height - 200);
    
    inventoryItems.forEach((trash, index) => {
        const slot = slots[index];
        if( trash.img && trash.img.complete && slot) {
            
            // desenha o lixo dentro do slot
            ctx.drawImage(
                trash.img,
                slot.x - trashSize / 2,
                slot.y - trashSize / 2,
                trashSize,
                trashSize
            );

        }
    });
}

const inventoryItems = [];

canvas.addEventListener("click", (e) => {
    if (currentScene === "ecopontos") return;

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    inventoryItems.forEach((trash, index) => {
        const slot = slots[index];
        if (
            mouseX >= slot.x - trashSize/2 &&
            mouseX <= slot.x + trashSize/2 &&
            mouseY >= slot.y - trashSize/2 &&
            mouseY <= slot.y + trashSize/2
        ) {
            trash.x = Math.random() * (canvas.width - trash.width);
            trash.y = Math.random() * (canvas.height - trash.height);
            inventoryItems.splice(index, 1);
            console.log("Devolveu o lixo:", trash.name);
        }
    });
});

window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "e" && hoverTrash) {
        inventoryItems.push(hoverTrash);
        console.log("Apanhou o lixo:", hoverTrash.name);
        hoverTrash = null;
    }
});

let hoverTrash = null;
function updateHover() {
    hoverTrash = null

    // verifica colisão com todos os trashes
    trashes.forEach((trash, index) => {
        if (!inventoryItems.includes(trash) && checkCollision(marcio, trash, 50)) {
            hoverTrash = trash;
        }
    });

}

console.log(inventoryItems)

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

// ========================================
// 🚮 ECOPONTOS
// ========================================

const bins = [
    {
        bin: "green",
        image: "../assets/images/ecopontos/ECOPONTO VERDE.svg",
        x: - 300,
        y: canvas.height / 2,
        img: null
    },
    {
        bin: "yellow",
        image: "../assets/images/ecopontos/ECOPONTO AMARELO.svg",
        x: 0,
        y: canvas.height / 2,
        img: null
    },
    {
        bin: "blue",
        image: "../assets/images/ecopontos/ECOPONTO AZUL.svg",
        x: 300,
        y: canvas.height / 2,
        img: null
    }

];

function drawBin() {
    bins.forEach(bin => {
        if(!bin.img) {
            bin.img = new Image();
            bin.img.src = bin.image;
            bin.img.onload = () => {
                bin.width = bin.img.width;
                bin.height = bin.img.height;
                ctx.drawImage(bin.img, canvas.width / 2 + bin.x - bin.width / 2, bin.y - bin.height / 2);
            };
        } else if (bin.img.complete) {
            ctx.drawImage(bin.img, canvas.width / 2 + bin.x - bin.width / 2, bin.y - bin.height / 2);
        }
    });

}

/* DRAG & DROP */

let dragItem = null;
let draggingIndex = null;
let offsetX = 0;
let offsetY = 0;

canvas.addEventListener('mousedown', (e) => {
    if (currentScene !== "ecopontos") return;

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    // verifica se clicou num lixo do inventário
    inventoryItems.forEach((trash, index) => {
        const slot = slots[index];
        if (
            mouseX >= slot.x - trashSize / 2 &&
            mouseX <= slot.x + trashSize / 2 &&
            mouseY >= slot.y - trashSize / 2 &&
            mouseY <= slot.y + trashSize / 2
        ) {
            dragItem = trash;
            draggingIndex = index;
            offsetX = trashSize / 2;
            offsetY = trashSize / 2;

            // retira o item do inventário
            inventoryItems.splice(index, 1);
        }


    });
});


canvas.addEventListener('mousemove', (e) => {
    if (currentScene !== "ecopontos" || !dragItem) return;

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    dragItem.x = mouseX - offsetX;
    dragItem.y = mouseY - offsetY;
});

canvas.addEventListener('mouseup', (e) => {
    if (currentScene !== "ecopontos" || !dragItem) return;

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    // verificar se soltou o lixo em cima de algum ecoponto
    const bin = bins.find(b => {
        const binX = canvas.width / 2 + b.x - b.width / 2;
        const binY = b.y - b.height / 2;
        return (
            mouseX >= binX &&
            mouseX <= binX + b.width &&
            mouseY >= binY &&
            mouseY <= binY + b.height
        );
    });

    if (bin) {
        if (dragItem.bin === bin.bin) {
            console.log(`✅ Correto! ${dragItem.name} foi colocado no ecoponto ${bin.bin}`);

            const index = inventoryItems.indexOf(dragItem);
            if (index > -1) inventoryItems.splice(index, 1);

            // remove o tem do mapa
            const trashIndex = trashes.indexOf(dragItem);
            if (trashIndex > -1) trashes.splice(trashIndex, 1);

        } else {
            console.log(`❌ Errado! ${dragItem.name} não pertence ao ecoponto ${bin.bin}`);
            inventoryItems.splice(draggingIndex, 0, dragItem);
            dragItem.x = slots[draggingIndex].x - trashSize / 2;
            dragItem.y = slots[draggingIndex].y - trashSize / 2;
        }
    } else {
        inventoryItems.splice(draggingIndex, 0, dragItem);
        dragItem.x = slots[draggingIndex].x - trashSize / 2;
        dragItem.y = slots[draggingIndex].y - trashSize / 2;
    }

    dragItem = null;
    draggingIndex = null;
});

// desenha o item ao movê-lo
function drawdragItem() {
    if (dragItem && dragItem.img && dragItem.img.complete) {
        
        ctx.drawImage(
            dragItem.img,
            dragItem.x,
            dragItem.y,
            trashSize,
            trashSize
        );
        console.log("X:", dragItem.x, "Y:", dragItem.y);
    }
}

// ========================================
// 🎮 JOGOS GANHOS
// ========================================

function winGame() {
    let wins = parseInt(localStorage.getItem('wins')) || 0 ;
    localStorage.setItem('wins', ++wins);
    console.log("O Jogador ganhou! Jogos ganhos", wins);
}

// ========================================
// 👾 ESTADO DO JOGO
// ========================================


function checkGameOver() {
    if(trashes.length === 0 && inventoryItems.length === 0) {
        console.log("🎉 Parabéns, conseguiste salvar o planeta a tempo!!!");
        //victory();
        winGame();
        return true;
    }
    return false;
}

// ========================================
// 👾 VITÓRIA
// ========================================

// function victory() {
//     canvas.style.backgroundImage = "none";
//     canvas.style.backgroundColor = "#222E89";

//     marcio.draw();
// }

// ========================================
// ▶️ RENDERIZAÇÃO DO JOGO
// ========================================

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (checkGameOver()) return; 

    if(currentScene === "main") {
        drawTrash();
        marcio.draw();
        drawInventory();
        updateHover();
    } else if(currentScene === "ecopontos") {
        drawInventory();
        drawBin();
        drawdragItem(); 
    }

    requestAnimationFrame(render);
}

render();