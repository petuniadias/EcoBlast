// ========================================
// 🧍‍♂️ PERSONAGEM (MÁRCIO)
// ========================================

export class Marcio {
  constructor(ctx, canvas) {
    this.ctx = ctx;
    this.canvas = canvas;
    this.image = new Image();
    this.image.src = "../assets/images/MÁRCIO A FAZER OS MOVES.svg";
    this.y = 250;

    this.active = true;
    this.animationId = null;

    // inicialmente fica parado
    this.currentAction = "idle";

    this.speed = 3;

    this.loaded = false;

    this.frameCount = 6;
    this.currentFrame = 0;

    this.keys = {};

    window.addEventListener("keydown", (e) => {
      this.keys[e.key] = true;
    });
    
    window.addEventListener("keyup", (e) => {
      this.keys[e.key] = false;
    });

    this.image.onload = () => {
      this.W = this.image.width - 20;
      this.H = this.image.height + 10;
      this.x = canvas.width / 2 - this.W / 2;
      this.frameH = this.H / this.frameCount;

      this.loaded = true;
      this.draw();
    };
  }

  draw() {
    if (!this.loaded || !this.active) return;

    // recortar imagem
    const sx = 0;
    const sy = Math.floor(this.currentFrame * this.frameH);
    const sw = this.W;
    const sh = this.frameH;

    if (!this.loaded) return; // garante que a imagem está carregada
    this.ctx.drawImage(
      this.image,
      sx,
      sy,
      sw,
      sh,
      this.x,
      this.y,
      this.W,
      this.frameH
    ); // desenha no canvas

    // impede que saia da tela
    this.x = Math.max(0, Math.min(this.x, this.canvas.width - this.W));
    this.y = Math.max(0, Math.min(this.y, this.canvas.height - this.frameH));

    let moving = false;
    
    if (!moving) {
      this.currentAction = "idle";
      this.currentFrame = 0;
    }

    // else if para nao mover diagonalmente
    if (this.keys["s"] || this.keys["ArrowDown"]) {
      this.currentAction = "walk";
      this.currentFrame = 0;
      this.y += this.speed;
      moving = true;
    } else if (this.keys["a"] || this.keys["ArrowLeft"]) {
      this.currentAction = "walk";
      this.currentFrame = 3;
      this.x -= this.speed;
      moving = true;
    } else if (this.keys["w"] || this.keys["ArrowUp"]) {
      this.currentAction = "walk";
      this.currentFrame = 4;
      this.y -= this.speed;
      moving = true;
    } else if (this.keys["d"] || this.keys["ArrowRight"]) {
      this.currentAction = "walk";
      this.currentFrame = 5;
      this.x += this.speed;
      moving = true;
    }

  }

  dance() {
    this.currentAction = "dance";
    let frames = [3, 5];
    let i = 0;

    const danceLoop = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      this.currentFrame = frames[i];
      this.draw();

      i = (i + 1) % frames.length;
      this.animationId = setTimeout(danceLoop, 300);
    }

    danceLoop();
  }
}
