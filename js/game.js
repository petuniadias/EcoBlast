// ========================================
// 📦 IMPORTS
// ========================================

import { initML5, turnCamOn, turnCamOff } from './ml5.js';
import { Marcio } from './marcio.js';
import { canvas, ctx, playSound } from './main.js';
import { getOutfitsReadyToUnlock, markOutfitUnlocked } from './outfits.js';
import { getTreeZones, rectIntersectsAnyZone } from './zones.js';
import { fadeOut } from './main.js';
import { planetHealth, drawHealth, removeHealth } from './planet.js';

window.addEventListener('load', initML5);

// ========================================
// 🎮 CONFIGURAÇÕES GERAIS
// ========================================

const TRASH_SIZE = 88; // tamanho do lixo
const INVENTORY_RESERVED_HEIGHT = 220; // reserva zona inferior para o inventário
let currentScene = "main"; // cena princiapal

const notifications = [];

// carregar as imagens

function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Falha ao carregar imagem: ${src}`));
        img.src = src;
    })
}

// ========================================
// 🧍‍♂️ PERSONAGEM (MÁRCIO)
// ========================================

let marcio = new Marcio(ctx, canvas); // intancia o márcio

// Define resolução de colisão do Márcio contra o lixo
marcio.setCollisionResolver(resolveMarcioCollision);

// ========================================
// 📊 ESTATÍSTICAS DO JOGADOR
// ========================================

const STATS_KEY = 'ecoDashStats';
const defaultStats = {
    trashCollected: 0,
    trashSortedCorrect: 0,
    trashSortedWrong: 0,
    gamesWon: parseInt(sessionStorage.getItem('wins')) || 0
};

const TRASH_SPAWN_MARGIN = 80;
const MAX_POSITION_ATTEMPTS = 150;

const playerStats = loadPlayerStats();
savePlayerStats();

// ========================================
// 🖥️ INTERFACE DO UTILIZADOR
// ========================================

setupMenuButtons();
camToggle();

// ========================================
// ✨ FUNÇÕES — PERSONAGEM / COLISÕES
// ========================================

function resolveMarcioCollision(nextRect) {
    if (currentScene !== 'main') return nextRect; // colisão apenas na floresta

    // Movimento proposto
    const prevX = marcio.x;
    const prevY = marcio.y;
    const dx = nextRect.x - prevX;
    const dy = nextRect.y - prevY;

    // Retângulo candidato mutável
    let rx = nextRect.x;
    let ry = nextRect.y;
    const rw = nextRect.width;
    const rh = nextRect.height;

    // Apenas os "pés" do Márcio colidem: uma caixa menor na parte de baixo do sprite
    const feetH = Math.max(8, Math.floor(rh * 0.35));
    const feetW = Math.max(10, Math.floor(rw * 0.55));
    const feetOffsetX = Math.floor((rw - feetW) / 2);
    const feetOffsetY = Math.floor(rh - feetH);

    const makeFeetRect = (px, py) => ({ x: px + feetOffsetX, y: py + feetOffsetY, width: feetW, height: feetH });

    // Constrói AABBs dos lixos no mapa (exclui itens no inventário ou ainda sem tamanho)
    const obstacles = trashes
        .filter(t => !inventoryItems.includes(t))
        .map(t => ({
            x: t.x,
            y: t.y,
            width: t.width || TRASH_SIZE,
            height: t.height || TRASH_SIZE
        }))
        .filter(b => Number.isFinite(b.x) && Number.isFinite(b.y));

    // Funções auxiliares
    const overlaps = (a, b) => (
        a.x < b.x + b.width && a.x + a.width > b.x &&
        a.y < b.y + b.height && a.y + a.height > b.y
    );

    // Itera algumas vezes para resolver com múltiplos obstáculos se necessário
    for (let pass = 0; pass < 2; pass++) {
        for (const b of obstacles) {
            const aFeet = makeFeetRect(rx, ry);
            if (!overlaps(aFeet, b)) continue;

            // Resolve no eixo dominante com base no vetor de movimento, ajustando a posição pelos "pés"
            if (Math.abs(dx) > Math.abs(dy)) {
                // Resolver pelo eixo X
                if (dx > 0) {
                    // encosta à esquerda do obstáculo
                    const newFeetX = b.x - feetW;
                    rx = newFeetX - feetOffsetX;
                } else if (dx < 0) {
                    // encosta à direita do obstáculo
                    const newFeetX = b.x + b.width;
                    rx = newFeetX - feetOffsetX;
                }
            } else if (Math.abs(dy) > 0) {
                // Resolver pelo eixo Y
                if (dy > 0) {
                    // vindo de cima para baixo: encosta acima do obstáculo
                    const newFeetY = b.y - feetH;
                    ry = newFeetY - (rh - feetH);
                } else if (dy < 0) {
                    // vindo de baixo para cima: encosta abaixo do obstáculo
                    const newFeetY = b.y + b.height;
                    ry = newFeetY - (rh - feetH);
                }
            }
        }
    }

    return { x: rx, y: ry, width: rw, height: rh };
}

// ========================================
// 🔔 NOTIFICAÇÕES
// ========================================

function addNotification(message) {
    notifications.push({
        message,
        createdAt: performance.now(),
        duration: 4000
    });
}

function drawNotifications() {
    const now = performance.now();
    while (notifications.length && now - notifications[0].createdAt > notifications[0].duration) {
        notifications.shift();
    }

    if (!notifications.length) return;

    ctx.save();
    ctx.font = '18px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    notifications.forEach((notification, index) => {
        const elapsed = now - notification.createdAt;
        const fade = elapsed > notification.duration - 600 ? (notification.duration - elapsed) / 600 : 1;
        const alpha = Math.max(0, Math.min(1, fade));

        const y = 24 + index * 60;
        const paddingX = 24;
        const paddingY = 12;

        const textWidth = ctx.measureText(notification.message).width;
        const boxWidth = textWidth + paddingX * 2;
        const boxHeight = 44;
        const x = canvas.width / 2 - boxWidth / 2;

        ctx.globalAlpha = 0.75 * alpha;
        ctx.fillStyle = '#1c2455';
        ctx.fillRect(x, y, boxWidth, boxHeight);

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#4f7bff';
        ctx.lineWidth = 4;
        ctx.strokeRect(x, y, boxWidth, boxHeight);

        ctx.fillStyle = '#ffffff';
        ctx.fillText(notification.message, canvas.width / 2, y + paddingY);
    });

    ctx.restore();
}

// ========================================
// 🎽 ROUPAS (OUTFITS)
// ========================================

function checkForNewOutfits() {
    const ready = getOutfitsReadyToUnlock(playerStats);
    ready.forEach(outfit => {
        const unlockedNow = markOutfitUnlocked(outfit.id, { queueAnimation: true });
        if (unlockedNow) {
            addNotification('Nova roupa desbloqueada!');
        }
    });
}

// ========================================
// 💾 ESTATÍSTICAS
// ========================================

function loadPlayerStats() {
    try {
        const stored = sessionStorage.getItem(STATS_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            return { ...defaultStats, ...parsed };
        }
    } catch (error) {
        console.warn('Falha ao carregar estatísticas do jogador:', error);
    }
    return { ...defaultStats };
}

function savePlayerStats() {
    try {
        sessionStorage.setItem(STATS_KEY, JSON.stringify(playerStats));
    } catch (error) {
        console.warn('Falha ao guardar estatísticas do jogador:', error);
    }
}

function incrementStat(key, amount = 1) {
    playerStats[key] = (playerStats[key] || 0) + amount;
    savePlayerStats();
    checkForNewOutfits();
}

// ========================================
// 🔘 MENU
// ========================================

function setupMenuButtons() {
    const menuBtn = document.querySelector('#menuBtn');
    const exitBtn = document.querySelector('#exitBtn');
    const ecopontos = document.getElementById('ecopontos');

    menuBtn?.addEventListener('click', () => {
        if (exitPrompt) return;
        openExitPrompt({
            target: 'menu',
            title: 'Sair para o menu?',
            confirmLabel: 'Sim, sair',
            cancelLabel: 'Ficar'
        });
    });

    exitBtn?.addEventListener('click', () => {
        if (exitPrompt || currentScene !== "ecopontos") return;
        showMain();
    });
}



// ========================================
// 📸 CÂMARA
// ========================================

//camara

function camToggle() {
    const camDisabled = new Image();
    camDisabled.src = "../assets/images/NO CAMARA.svg";
    // camDisabled.style.display = "none";

    const camActive = new Image();
    camActive.src = "../assets/images/CAMARA.svg";
    camDisabled.style.display = "block";
    camActive.classList.add("camara");
    camDisabled.classList.add("camara");

    document.body.appendChild(camActive);
    document.body.appendChild(camDisabled);

    camActive.addEventListener("click", () => {
        camActive.style.display = "none";
        camDisabled.style.display = "block";
        turnCamOff();
    });

    camDisabled.addEventListener("click", () => {
        camDisabled.style.display = "none";
        camActive.style.display = "block";
        turnCamOn();
    });
}

// ========================================
// 📸 CENAS
// ========================================

function showMain() {
    currentScene = "main";
    exitBtn.style.display = "none";
    ecopontos.style.display = "block";
    canvas.style.backgroundImage = 'url("/assets/images/FLORESTA.svg")';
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

function showGameOver() {
    fadeOut();
    playSound("../assets/sound/gameOverSound.wav");
    
    canvas.style.backgroundColor = "#222E89";
    currentScene = "gameOver";
    exitBtn.style.display = "none";
    menuBtn.style.display = "none";
    ecopontos.style.display = "none";

    drawGameOver();

    setTimeout(() => window.location.href = "/", 10000);
}

const planetImg = new Image();
planetImg.src = "../assets/images/PLANET.svg";

const deadPlanet = new Image();
deadPlanet.src = "../assets/images/PLANET_dead.svg";

let animationId;
let planetX, planetY;
let targetX, targetY;

function drawGameOver() {
    planetX = canvas.width - planetImg.width;
    planetY = 0;

    targetX = canvas.width / 2 - planetImg.width / 2;
    targetY = canvas.height / 2 - planetImg.height / 2 - 50;

    function animPlanet() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "bold 20px 'Press Start 2P'";
        ctx.textAlign = "center";
        ctx.fillText("YOU DIDN'T SAVE THE PLANET IN TIME...", canvas.width / 2, canvas.height / 2 + 100);

        ctx.save();
        ctx.translate(planetX, planetY);
        ctx.drawImage(planetImg, 0, 0, planetImg.width, planetImg.height);
        ctx.restore();

        const speed = 0.02;
        planetX += (targetX - planetX) * speed;
        planetY += (targetY - planetY) * speed;

        animationId = requestAnimationFrame(animPlanet);
    }

    if (planetImg.complete) {
        animPlanet();
    }

    setTimeout(() => {
        cancelAnimationFrame(animationId);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(deadPlanet, canvas.width / 2 - deadPlanet.width / 2, canvas.height / 2 - deadPlanet.height / 2 - 50, deadPlanet.width, deadPlanet.height);
        ctx.fillStyle = "red";
        ctx.font = "bold 60px 'Press Start 2P'";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 + 160);
    }, 5000);
}

// Event listeners
ecopontos.addEventListener('click', showEcopontos);

// ========================================
// 🗑️ LIXO
// ========================================

const trashes = [
    { name: "saco plástico", x: 200, y: 100, bin: "yellow", image: "/assets/images/lixo/SACO PLÁSTICO.svg" },
    { name: "garrafa de vinho", x: 500, y: 100, bin: "green", image: '/assets/images/lixo/GARRAFA DE VINHO.svg' },
    { name: "caixa de cartão", x: 270, y: 270, bin: "blue", image: "/assets/images/lixo/CAIXA DE CARTÃO.svg" },
    { name: "lata de refrigerante", x: 120, y: 100, bin: "yellow", image: '/assets/images/lixo/LATA DE REFRIGERANTE.svg' },
    { name: "frasco de vidro", x: 370, y: 370, bin: "green", image: "/assets/images/lixo/FRASCO DE VIDRO.svg" }
];

function drawTrash() {
    trashes.forEach(trash => {
        if(!inventoryItems.includes(trash) && trash.img) {
            ctx.drawImage(trash.img, trash.x, trash.y, trash.width, trash.height);
            if (hoverTrash === trash) drawTrashHover(trash);
        }   
    });
}

function drawTrashHover(trash) {
    ctx.strokeStyle = "red";
    ctx.lineWidth = 3;
    ctx.strokeRect(trash.x, trash.y, trash.width, trash.height);
}

function randomTrashPos() {
    // Usa posicionamento seguro evitando árvores e sobreposição
    trashes.forEach(trash => {
        if (inventoryItems.includes(trash) || !trash.width || !trash.height) return;
        const pos = findSafeTrashPosition(trash);
        trash.x = pos.x;
        trash.y = pos.y;
    });
}

// ========================================
// 📐 POSICIONAMENTO SEGURO
// ========================================

function getTreeZonesForCanvas() {
    return getTreeZones(canvas.width, canvas.height);
}

function getMl5ReservedRect() {
    try {
        const container = document.getElementById('ml5-video-container');
        if (!container) return null;
        const cRect = canvas.getBoundingClientRect();
        const vRect = container.getBoundingClientRect();
        return {
            x: Math.max(0, Math.floor(vRect.left - cRect.left)),
            y: Math.max(0, Math.floor(vRect.top - cRect.top)),
            width: Math.floor(vRect.width || 240),
            height: Math.floor(vRect.height || 180)
        };
    } catch {
        return null;
    }
}

function getReservedRects() {
    const reserved = [];

    // Inventário
    reserved.push({
        x: 0,
        y: Math.max(0, canvas.height - INVENTORY_RESERVED_HEIGHT),
        width: canvas.width,
        height: INVENTORY_RESERVED_HEIGHT
    });

    // Câmara ML5
    const ml5Rect = getMl5ReservedRect();
    if (ml5Rect) reserved.push(ml5Rect);

    // Márcio inicial
    try {
        const mw = Math.max(40, marcio?.W || 0);
        const mh = Math.max(60, marcio?.frameH || 0);
        const mx = Math.max(0, Math.floor(marcio?.x ?? (canvas.width / 2 - mw / 2)));
        const my = Math.max(0, Math.floor(marcio?.y ?? 250));
        reserved.push({ x: mx, y: my, width: mw, height: mh });
    } catch {}

    return reserved;
}

function rectanglesOverlap(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function generateCandidateRect(width, height, zones, reservedRects) {
    const usableWidth = Math.max(0, canvas.width - TRASH_SPAWN_MARGIN * 2 - width);
    const usableHeight = Math.max(0, canvas.height - TRASH_SPAWN_MARGIN * 2 - height);
    const candidate = {
        x: TRASH_SPAWN_MARGIN + (usableWidth > 0 ? Math.random() * usableWidth : 0),
        y: TRASH_SPAWN_MARGIN + (usableHeight > 0 ? Math.random() * usableHeight : 0),
        width, height
    };

    if (rectIntersectsAnyZone(candidate, zones)) return null;

    // evitar zonas reservadas (inventário, câmara ML5)
    if (reservedRects?.some(r => rectanglesOverlap(candidate, r))) return null;

    return candidate;
}

function findSafeTrashPosition(trash) {
    const width = trash.width || trash.img?.width || TRASH_SIZE;
    const height = trash.height || trash.img?.height || TRASH_SIZE;
    const zones = getTreeZonesForCanvas();
    const reservedRects = getReservedRects();

    for (let attempt = 0; attempt < MAX_POSITION_ATTEMPTS; attempt++) {
        const candidate = generateCandidateRect(width, height, zones, reservedRects);
        if (!candidate) continue;

        const overlaps = trashes.some(other => {
            if (other === trash || inventoryItems.includes(other)) return false;
            if (!other.width || !other.height) return false;
            if (typeof other.x !== 'number' || typeof other.y !== 'number') return false;
            return rectanglesOverlap(candidate, other);
        });

        if (!overlaps) return { x: candidate.x, y: candidate.y };
    }

    // fallback
    const minY = zones.reduce((acc, zone) => Math.max(acc, zone.y + zone.height + TRASH_SPAWN_MARGIN), TRASH_SPAWN_MARGIN);
    return { x: TRASH_SPAWN_MARGIN, y: Math.min(canvas.height / 2, canvas.height - height - TRASH_SPAWN_MARGIN, minY) };
}

/* COLLISION */

function checkCollision(player, trash, padding) {
    return player.x + player.W > trash.x - padding &&
           player.x < trash.x + trash.width + padding &&
           player.y + player.frameH > trash.y - padding &&
           player.y < trash.y + trash.height + padding;
}

// ========================================
// 📦 INVENTÁRIO
// ========================================

export const inventoryItems = [];
export let hoverTrash = null;

// 📦 IMAGEM INVENTÁRIO
const inventory = new Image();
inventory.src = "../assets/images/INVENTORY.svg";

// 📌 SLOTS
let slots = createSlots();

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

// 🖌️ DESENHAR INVENTÁRIO

function drawInventory() {
    if (!inventory.complete) return;

    ctx.drawImage(inventory, canvas.width / 2-inventory.width/2, canvas.height - 200);
    
    inventoryItems.forEach((trash, index) => {
        const slot = slots[index];
        if( trash.img && trash.img.complete && slot) {
            
            // desenha o lixo dentro do slot
            ctx.drawImage(
                trash.img,
                slot.x - TRASH_SIZE / 2,
                slot.y - TRASH_SIZE / 2,
                TRASH_SIZE,
                TRASH_SIZE
            );

        }
    });
}

// 🖱️ CLICK NOS ITENS DO INVENTÁRIO
canvas.addEventListener("click", (e) => {
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    if (exitPrompt) return handleExitPromptClick(mouseX, mouseY);
    if (currentScene === "ecopontos") return;

    inventoryItems.forEach((trash, index) => {
        const slot = slots[index];

        const clicked = mouseX >= slot.x - TRASH_SIZE/2 &&
                        mouseX <= slot.x + TRASH_SIZE/2 &&
                        mouseY >= slot.y - TRASH_SIZE/2 &&
                        mouseY <= slot.y + TRASH_SIZE/2
        if (clicked) {
            returnTrashToMap(trash, index);
        }
    });
});

function returnTrashToMap(trash, index) {
    const pos = findSafeTrashPosition(trash);
    trash.x = pos.x;
    trash.y = pos.y;
    inventoryItems.splice(index, 1);
    console.log("Devolveu o lixo:", trash.name);
}

// ⬆️ RECOLHER LIXO COM TECLA "E"
window.addEventListener("keydown", (e) => {
    if (exitPrompt) {
        
    }
    if (e.key.toLowerCase() === "e" && hoverTrash) pickUpTrash();
});

export function pickUpTrash() {
    if (!hoverTrash) return false;

    playSound("../assets/sound/pickUpTrash.mp3");
    inventoryItems.push(hoverTrash);
    incrementStat('trashCollected');
    console.log("Apanhou o lixo:", hoverTrash.name);
    hoverTrash = null;
    return true;
}

// 🔎 HOVER LIXO
function updateHover() {
    hoverTrash = null

    // verifica colisão com todos os trashes
    trashes.forEach(trash => {
        if (!inventoryItems.includes(trash) && checkCollision(marcio, trash, 50)) {
            hoverTrash = trash;
        }
    });

}

// ❌ EXIT PROMPT
let exitPrompt = null;

function handleExitPromptKey(e) {
    if (e.key === "Escape") return closeExitPrompt();
    if (e.key.toLowerCase() === "enter") return handleExitPromptConfirm();
}

function openExitPrompt({ target, title, message, confirmLabel, cancelLabel }) {
    exitPrompt = {
        target,
        title,
        message,
        confirmLabel,
        cancelLabel,
        buttons: {}
    };
}

function closeExitPrompt() { exitPrompt = null; }

function handleExitPromptClick(x, y) {
    if (!exitPrompt) return;

    const { confirm, cancel } = exitPrompt.buttons || {};

    if (confirm && isPointInsideRect(x, y, confirm)) return handleExitPromptConfirm();

    if (cancel && isPointInsideRect(x, y, cancel)) return closeExitPrompt();
}

function handleExitPromptConfirm() {
    if (!exitPrompt) return;

    if (exitPrompt.target === 'menu') {
        closeExitPrompt();
        window.location.href = "/";
        return;
    }

    closeExitPrompt();
}

function isPointInsideRect(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.w &&
           y >= rect.y && y <= rect.y + rect.h
}

// REDIMENSIONAMENTO
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    slots = createSlots();

    if (currentScene === "victory") {
        marcio.x = canvas.width / 2 - marcio.W / 2;
        marcio.y = canvas.height / 2 - marcio.frameH / 2;
        // limpar canvas e redesenhar só o Márcio
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        marcio.draw();
    }
});

// ========================================
// 🚮 ECOPONTOS
// ========================================

const bins = [
    { bin: "green", image: "../assets/images/ecopontos/ECOPONTO VERDE.svg", x: - 300, y: canvas.height / 2, img: null },
    { bin: "yellow", image: "../assets/images/ecopontos/ECOPONTO AMARELO.svg", x: 0, y: canvas.height / 2, img: null },
    { bin: "blue", image: "../assets/images/ecopontos/ECOPONTO AZUL.svg", x: 300, y: canvas.height / 2, img: null }
];

// ========================================
// 🖼️ DESENHAR ECOPONTOS
// ========================================

function drawBin() {
    bins.forEach(bin => {
        if (bin.img && bin.width && bin.height) {
            ctx.drawImage(
                bin.img, 
                canvas.width / 2 + bin.x - bin.width / 2, 
                bin.y - bin.height / 2,
                bin.width,
                bin.height
            );
        }
    });
}

// ========================================
// 🖱️ DRAG & DROP
// ========================================
let dragItem = null;
let dragIndex = null;
let offsetX = 0;
let offsetY = 0;

canvas.addEventListener('mousedown', (e) => {
    if (exitPrompt || currentScene !== "ecopontos") return;
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    // verifica se clicou num lixo do inventário
    inventoryItems.forEach((trash, index) => {
        const slot = slots[index];
        if (
            mouseX >= slot.x - TRASH_SIZE / 2 &&
            mouseX <= slot.x + TRASH_SIZE / 2 &&
            mouseY >= slot.y - TRASH_SIZE / 2 &&
            mouseY <= slot.y + TRASH_SIZE / 2
        ) {
            dragItem = trash;
            dragIndex = index;
            dragItem.x = slot.x - TRASH_SIZE / 2;
            dragItem.y = slot.y - TRASH_SIZE / 2;
            offsetX = TRASH_SIZE / 2;
            offsetY = TRASH_SIZE / 2;
            inventoryItems.splice(index, 1);
        }
    });
});

canvas.addEventListener('mousemove', (e) => {
    if (currentScene !== "ecopontos" || !dragItem) return;
    dragItem.x = e.clientX - offsetX;
    dragItem.y = e.clientY - offsetY;
});

canvas.addEventListener('mouseup', (e) => {
    if (exitPrompt || currentScene !== "ecopontos" || !dragItem) return;

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    // verificar se soltou no ecoponto correto
    const bin = bins.find(b => {
        const binX = canvas.width / 2 + b.x - b.width / 2;
        const binY = b.y - b.height / 2;
        return mouseX >= binX && mouseX <= binX + b.width && mouseY >= binY && mouseY <= binY + b.height;
    });

    if (bin) {
        if (dragItem.bin === bin.bin) {
            playSound("../assets/sound/correct.wav");
            incrementStat('trashSortedCorrect');
            // Remove do mapa totalmente
            const trashIndex = trashes.indexOf(dragItem);
            if (trashIndex > -1) trashes.splice(trashIndex, 1);
        } else {
            playSound("../assets/sound/incorrect.wav");
            incrementStat('trashSortedWrong');
            removeHealth(10);
            // devolve ao inventário na posição original
            inventoryItems.splice(dragIndex, 0, dragItem);
            dragItem.x = slots[dragIndex].x - TRASH_SIZE / 2;
            dragItem.y = slots[dragIndex].y - TRASH_SIZE / 2;
        }
    } else {
        // não largou em ecoponto, volta ao inventário
        inventoryItems.splice(dragIndex, 0, dragItem);
    }

    dragItem = null;
    dragIndex = null;
});

// ========================================
// 🖼️ DESENHAR ITEM ARRASTADO
// ========================================

function drawdragItem() {
    if (dragItem && dragItem.img && dragItem.img.complete) {
        ctx.drawImage( dragItem.img, dragItem.x, dragItem.y, TRASH_SIZE, TRASH_SIZE );
    }
}

// ========================================
// ❌ EXIT PROMPT
// ========================================
function drawExitPrompt() {
    if (!exitPrompt) return;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const panelWidth = Math.min(520, canvas.width - 120);
    const panelHeight = 260;
    const panelX = (canvas.width - panelWidth) / 2;
    const panelY = (canvas.height - panelHeight) / 2;
    const centerX = panelX + panelWidth / 2;

    ctx.fillStyle = '#0f1324';
    ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
    ctx.strokeStyle = '#2b3fff';
    ctx.lineWidth = 6;
    ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

    ctx.fillStyle = '#ffffff';
    ctx.font = '24px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(exitPrompt.title, centerX, panelY + 70);

    if (exitPrompt.message) {
        const lines = wrapText(ctx, exitPrompt.message, planelWidth - 100);
        ctx.font = '16px "Press Start 2P", monospace';
        lines.forEach((line, index) => ctx.fillText(line, centerX, panelY + 120 + index * 26));
    }

    const buttonWidth = 200;
    const buttonHeight = 56;
    const buttonY = panelY + panelHeight - buttonHeight - 48;
    const spacing = 40;

    drawPromptButton(centerX - buttonWidth - spacing / 2, buttonY, buttonWidth, buttonHeight, exitPrompt.confirmLabel, true);
    drawPromptButton(centerX + spacing / 2, buttonY, buttonWidth, buttonHeight, exitPrompt.cancelLabel, false);

    exitPrompt.buttons = {
        confirm: { x: centerX - buttonWidth - spacing / 2, y: buttonY, w: buttonWidth, h: buttonHeight },
        cancel: { x: centerX + spacing / 2, y: buttonY, w: buttonWidth, h: buttonHeight }
    };

    ctx.restore();
}

function drawPromptButton(x, y, width, height, label, primary) {
    ctx.save();
    ctx.fillStyle = primary ? '#ff2e2e' : '#6b8dfdff';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + width / 2, y + height / 2);
    ctx.restore();
}

// ========================================
// 📝 QUEBRA DE LINHA
// ========================================

function wrapText(ctx, text, maxWidth) {
    if (!text) return [];
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    words.forEach((word) => {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        if (ctx.measureText(testLine).width <= maxWidth) currentLine = testLine;
        else {
            if (currentLine) lines.push(currentLine);
            currentLine = word;
        }
    });

    if (currentLine) lines.push(currentLine);
    return lines;
}

// ========================================
// 🎮 JOGOS GANHOS
// ========================================

function winGame() {
    let wins = parseInt(sessionStorage.getItem('wins')) || 0 ;
    sessionStorage.setItem('wins', ++wins);
    incrementStat('gamesWon');
}

// ========================================
// 👾 ESTADO DO JOGO
// ========================================
export function startGame() {
    trashes.forEach(trash => {
        trash.width = trash.height = TRASH_SIZE; // define tamanho fixo
        if (!trash.img) {
            loadImage(trash.image)
                .then(img => {
                    trash.img = img;
                    trash.width = img.width;
                    trash.height = img.height;
                })
                .catch(error => console.error("Erro a caregar a imagem do lixo:", trash.image, error));
        }
    });

    bins.forEach(bin => {
        if(!bin.img) {
            loadImage(bin.image)
                .then(img => {
                    bin.img = img;
                    bin.width = img.width;
                    bin.height = img.height;
                })
                .catch(error => console.error("Erro ao carregar ecoponto:", bin.image, error));
        }
    });

    randomTrashPos();
    render();
}

export function checkGameFinished() {
    if (planetHealth === 0) {
        showGameOver();
        return true;
    }
    
    if (trashes.length === 0 && inventoryItems.length === 0) {
        winGame();
        victory();
        return true;
    } 
    return false;
}

function victory() {
    playSound("../assets/sound/winGame.mp3");
    currentScene = "victory";

    exitBtn.style.display = "none";
    menuBtn.style.display = "none";
    ecopontos.style.display = "none";

    marcio.x = canvas.width / 2 - marcio.W / 2;
    marcio.y = canvas.height / 2 - marcio.frameH / 2;
    marcio.dance();

    setTimeout(() => window.location.href = "/", 10000);
}

// ========================================
// ▶️ RENDERIZAÇÃO DO JOGO
// ========================================

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (checkGameFinished()) return;

    if (currentScene === "main") {
        drawTrash();
        updateHover();
        marcio.draw();
        drawInventory();
        drawHealth();
    } else if (currentScene === "ecopontos") {
        drawBin();
        drawInventory();
        drawdragItem();
        drawHealth();
    }

    drawNotifications();
    drawExitPrompt();
    
    requestAnimationFrame(render);
}