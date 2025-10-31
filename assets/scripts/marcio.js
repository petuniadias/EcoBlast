/* MÁRCIO */

export class Marcio {
    constructor(ctx, canvas) {
        this.ctx = ctx;
        this.canvas = canvas;
        this.image = new Image()
        this.image.src = '../assets/images/MÁRCIO A FAZER OS MOVES.svg';
        this.y = 250;

        // inicialmente fica parado
        this.currentAction = "idle";

        this.speed = 3;

        this.loaded = false;
        
        this.frameCount = 6;
        this.currentFrame = 0;

        this.keys = {};

        window.addEventListener("keydown", (e) => { this.keys[e.key] = true; });
        window.addEventListener("keyup", (e) => { this.keys[e.key] = false; });

        this.image.onload = () => {

            this.W = this.image.width;
            this.H = this.image.height;
            this.x = canvas.width / 2 - this.image.width / 2;
            this.frameH = this.H / this.frameCount;
            
            this.loaded = true;
            this.draw();

            this.animate();
        }

    }

    draw() {
        if (!this.image.complete) return;

        // recortar imagem
        const sx = 0;
        const sy = Math.floor(this.currentFrame * this.frameH);
        const sw = this.W;
        const sh = this.H / this.frameCount;

        if (!this.loaded) return; // garante que a imagem está carregada
        this.ctx.drawImage(this.image, sx, sy, sw, sh, this.x, this.y, this.W, this.frameH); // desenha no canvas
    }

    animate() {
        if (!this.image.complete) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        let moving = false;

        if (this.keys["s"]) {
            this.currentAction = "walk";
            this.currentFrame = 0;
            this.y += this.speed;
            moving = true;
        }

        if (this.keys["a"]) {
            this.currentAction = "walk";
            this.currentFrame = 3;
            this.x -= this.speed;
            moving = true;
        }

        if (this.keys["w"]) {
            this.currentAction = "walk";
            this.currentFrame = 4;
            this.y -= this.speed;
            moving = true;
        }

        if (this.keys["d"]) {
            this.currentAction = "walk";
            this.currentFrame = 5;
            this.x += this.speed;
            moving = true;
        }

        if (!moving) {
            this.currentAction = "idle";
            this.currentFrame = 0;
        }

        this.draw();

        requestAnimationFrame(() => this.animate());
    }

}