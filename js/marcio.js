// ========================================
// 🧍‍♂️ PERSONAGEM (MÁRCIO)
// ========================================

import { DEFAULT_OUTFIT_ID, getOutfitById } from './outfits.js';
import { getTreeZones, rectIntersectsAnyZone } from './zones.js';

// 🎨 Sprite do Marcio por direção
const SPRITE_PARTS = {
  down: { idle: 'Marcio.svg', walk: ['Marcio_PD.svg', 'Marcio_PE.svg'] },
  up: { idle: 'Marcio_tras.svg', walk: ['Marcio_tras_PD.svg', 'Marcio_tras_PE.svg'] },
  left: { idle: 'Marcio_LE.svg', walk: ['Marcio_LE_PD.svg', 'Marcio_LE_PE.svg'] },
  right: { idle: 'Marcio_LD.svg', walk: ['Marcio_LD_PD.svg', 'Marcio_LD_PE.svg'] }
};

// 🖼️ Função para carregar imagens
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
}

// ========================================
// 🧍‍♂️ Classe Marcio
// ========================================

export class Marcio {
  constructor(ctx, canvas) {

    this.ctx = ctx;
    this.canvas = canvas;

    this.y = 250;
    this.x = canvas.width / 2;
    this.speed = 5;
    this.active = true;
    this.loaded = false;
    this.currentDirection = 'down';
    this.walkFrameIndex = 0; // diz a imagem da perna que está a ser usada (0 ou 1)
    this.walkFrameInterval = 220; // tempo que demora a trocar de perna
    this.lastStepTime = performance.now();
    this.frames = {};
    this.keys = {};
    this.collisionResolver = null; // Função opcional para resolver colisões externas (ex.: lixo)

    // ⌨️ Captura das teclas
    window.addEventListener('keydown', (e) => this.keys[e.key] = true);
    window.addEventListener('keyup', (e) => this.keys[e.key] = false);

    // 🧥 Carrega roupa selecionada
    const storedOutfit = sessionStorage.getItem('selectedOutfit') || DEFAULT_OUTFIT_ID;
    this.loadOutfit(storedOutfit).catch(() => {
      if (storedOutfit !== DEFAULT_OUTFIT_ID) this.loadOutfit(DEFAULT_OUTFIT_ID).catch(() => {});
    });
  }

  // ⚡ Função externa para resolver colisões
  setCollisionResolver(resolverFn) {
    this.collisionResolver = typeof resolverFn === 'function' ? resolverFn : null;
  }

  // 🖼️ Carrega sprites da roupa
  async loadOutfit(outfitId) {
    const outfit = getOutfitById(outfitId) || getOutfitById(DEFAULT_OUTFIT_ID);
    if (!outfit) return;
    this.loaded = false;

    const frames = { down: {}, up: {}, left: {}, right: {} };
    const promises = Object.entries(SPRITE_PARTS).flatMap(([direction, parts]) => {
      const idleP = loadImage(`${outfit.folder}/${parts.idle}`)
        .then((img) => {
          frames[direction].idle = img;
      });
      const walkP = parts.walk.map((file, index) =>
        loadImage(`${outfit.folder}/${file}`).then((img) => {
          if (!frames[direction].walk) frames[direction].walk = [];
          frames[direction].walk[index] = img;
        })
      );
      return [idleP, ...walkP];
    });

    await Promise.all(promises);

    this.frames = frames;
    this.loaded = true;
    this.currentDirection = 'down';
    this.walkFrameIndex = 0;
    this.lastStepTime = performance.now();

    const base = this.frames.down.idle;
    this.W = base.width;
    this.frameH = base.height;
    this.x = this.canvas.width / 2 - this.W / 2;

    this.draw();
  }

  // 🖌️ Desenhar Marcio
  draw() {
    if (!this.loaded || !this.active) return;

    const now = performance.now();
    let moving = false;
    let nextX = this.x, nextY = this.y; 
    const prevX = this.x, prevY = this.y;

    // ⌨️ Movimentos
    if (this.keys['s'] || this.keys['ArrowDown']) {
      this.currentDirection = 'down';
      nextY += this.speed;
      moving = true;
    } else if (this.keys['a'] || this.keys['ArrowLeft']) {
      this.currentDirection = 'left';
      nextX -= this.speed;
      moving = true;
    } else if (this.keys['w'] || this.keys['ArrowUp']) {
      this.currentDirection = 'up';
      nextY -= this.speed;
      moving = true;
    } else if (this.keys['d'] || this.keys['ArrowRight']) {
      this.currentDirection = 'right';
      nextX += this.speed;
      moving = true;
    }

    // 🦵 Atualiza frame de caminhada
    const dirFrames = this.frames[this.currentDirection];
    const fallbackSprite = dirFrames?.idle || null;
    if (moving && now - this.lastStepTime > this.walkFrameInterval) {
      const frames = this.frames[this.currentDirection].walk || [];
      if (frames.length > 0) {
        this.walkFrameIndex = (this.walkFrameIndex + 1) % frames.length;
      }
      this.lastStepTime = now;
    } else if (!moving) {
      this.walkFrameIndex = 0;
      this.lastStepTime = now;
    }

    // ⛔ Limites do canvas
    const spriteWidth = this.W || (fallbackSprite ? fallbackSprite.width : 0);
    const spriteHeight = this.frameH || (fallbackSprite ? fallbackSprite.height : 0);
    nextX = Math.max(0, Math.min(nextX, this.canvas.width - spriteWidth));
    nextY = Math.max(0, Math.min(nextY, this.canvas.height - spriteHeight));

    // 🌳 Evitar árvores
    const treeZones = getTreeZones(this.canvas.width, this.canvas.height);
    const rect = { x: nextX, y: nextY, width: spriteWidth, height: spriteHeight };
    if (rectIntersectsAnyZone(rect, treeZones)) {
      nextX = prevX;
      nextY = prevY;
    } else if (this.collisionResolver) {
      const resolved = this.collisionResolver(rect);
      if (resolved && typeof resolved.x === 'number' && typeof resolved.y === 'number') {
        nextX = resolved.x;
        nextY = resolved.y;
      }
    }
    
    this.x = nextX; this.y = nextY;

    // 🖌️ Desenha sprite
    const walkFrames = dirFrames.walk || [];
    const sprite = moving && walkFrames.length > 0 ? walkFrames[this.walkFrameIndex] : dirFrames.idle;
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(sprite, this.x, this.y);
    this.W = sprite.width; this.frameH = sprite.height;
  }

  // 💃 Dança da vitória
  dance() {
    this.currentAction = "dance";
    let frames = ["left", "right"];
    let i = 0;

    const danceLoop = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.currentDirection = frames[i];
      this.draw();
      this.ctx.fillStyle = "white";
      this.ctx.font = "bold 60px 'Press Start 2P'";
      this.ctx.textAlign = "center";
      this.ctx.fillText("YOU SAVED THE PLANET!", this.canvas.width / 2, this.canvas.height - 200);
      i = (i + 1) % frames.length;
      this.animationId = setTimeout(danceLoop, 300);
    }
    danceLoop();
  }
  
}
