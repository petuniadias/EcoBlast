import { DEFAULT_OUTFIT_ID, getOutfitById } from './outfits.js';
import { getTreeZones, rectIntersectsAnyZone } from './zones.js';
import { playSound } from './sound.js';

// objeto para definir posições
const SPRITE_PARTS = {
  down: {
    idle: 'Marcio.svg',
    walk: ['Marcio_PD.svg', 'Marcio_PE.svg']
  },
  up: {
    idle: 'Marcio_tras.svg',
    walk: ['Marcio_tras_PD.svg', 'Marcio_tras_PE.svg']
  },
  left: {
    idle: 'Marcio_LE.svg',
    walk: ['Marcio_LE_PD.svg', 'Marcio_LE_PE.svg']
  },
  right: {
    idle: 'Marcio_LD.svg',
    walk: ['Marcio_LD_PD.svg', 'Marcio_LD_PE.svg']
  }
};

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
}

// ========================================
// 🧍‍♂️ PERSONAGEM (MÁRCIO)
// ========================================

export class Marcio {
  constructor(ctx, canvas) {

    this.ctx = ctx;
    this.canvas = canvas;

    // posições que dizem onde o márcio 
    // vai aparecer no início do jogo
    this.y = 250;
    this.x = canvas.width / 2;

    this.active = true;

    // armazena o valor se
    // as imagens  ou não
    this.loaded = false;

    // velocidade
    this.speed = 5;

    // direção que está a ir
    this.currentDirection = 'down';


    this.walkFrameIndex = 0; // diz a imagem da perna que está a ser usada (0 ou 1)
    this.walkFrameInterval = 220; // tempo que demora a trocar de perna
    this.lastStepTime = performance.now();

  this.frames = {};
    this.keys = {};
  // Função opcional para resolver colisões externas (ex.: lixo)
  this.collisionResolver = null;

    // saber se o utilizador está a carregar 
    // nas teclas ou não e manter o movimento
    window.addEventListener('keydown', (e) => {
      this.keys[e.key] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key] = false;
    });

  const storedOutfit = sessionStorage.getItem('selectedOutfit') || DEFAULT_OUTFIT_ID;
    this.loadOutfit(storedOutfit).catch(() => {
      if (storedOutfit !== DEFAULT_OUTFIT_ID) {
        this.loadOutfit(DEFAULT_OUTFIT_ID).catch(() => {});
      }
    });
  }

  setCollisionResolver(resolverFn) {
    // resolverFn: ({x,y,width,height}) => {x,y}
    this.collisionResolver = typeof resolverFn === 'function' ? resolverFn : null;
  }

  async loadOutfit(outfitId) {
    const outfit = getOutfitById(outfitId) || getOutfitById(DEFAULT_OUTFIT_ID);
    if (!outfit) return;
    this.loaded = false;

    const frames = { down: {}, up: {}, left: {}, right: {} };

    const promises = Object.entries(SPRITE_PARTS).flatMap(([direction, parts]) => {
      const idlePromise = loadImage(`${outfit.folder}/${parts.idle}`).then((img) => {
        frames[direction].idle = img;
      });

      const walkPromises = parts.walk.map((file, index) =>
        loadImage(`${outfit.folder}/${file}`).then((img) => {
          if (!frames[direction].walk) frames[direction].walk = [];
          frames[direction].walk[index] = img;
        })
      );

      return [idlePromise, ...walkPromises];
    });

    await Promise.all(promises);

    this.frames = frames;
    this.loaded = true;
    this.currentDirection = 'down';
    this.walkFrameIndex = 0;
    this.lastStepTime = performance.now();

    const baseFrame = this.frames.down.idle;
    this.W = baseFrame.width;
    this.frameH = baseFrame.height;
    this.x = this.canvas.width / 2 - this.W / 2;

    this.draw();
  }

  draw() {
    if (!this.loaded || !this.active) return;

    const now = performance.now();
    let moving = false;

    const prevX = this.x;
    const prevY = this.y;
    let nextX = this.x;
    let nextY = this.y;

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

    const directionFrames = this.frames[this.currentDirection];
    const fallbackSprite = directionFrames?.idle || null;
    const spriteWidth = this.W || (fallbackSprite ? fallbackSprite.width : 0);
    const spriteHeight = this.frameH || (fallbackSprite ? fallbackSprite.height : 0);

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

    nextX = Math.max(0, Math.min(nextX, this.canvas.width - spriteWidth));
    nextY = Math.max(0, Math.min(nextY, this.canvas.height - spriteHeight));

    const treeZones = getTreeZones(this.canvas.width, this.canvas.height);
    const marcioRect = { x: nextX, y: nextY, width: spriteWidth, height: spriteHeight };

    // Primeiro, evita entrar nas árvores
    if (rectIntersectsAnyZone(marcioRect, treeZones)) {
      nextX = prevX;
      nextY = prevY;
    } else if (this.collisionResolver) {
      // Depois, permite que o jogo resolva colisões com outros objetos (ex.: lixo)
      const resolved = this.collisionResolver(marcioRect);
      if (resolved && typeof resolved.x === 'number' && typeof resolved.y === 'number') {
        nextX = resolved.x;
        nextY = resolved.y;
      }
    }
    
    this.x = nextX;
    this.y = nextY;

    const walkFrames = directionFrames.walk || [];
    const sprite = moving && walkFrames.length > 0 ? walkFrames[this.walkFrameIndex] : directionFrames.idle;

    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(sprite, this.x, this.y);

    this.W = sprite.width;
    this.frameH = sprite.height;
  }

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
