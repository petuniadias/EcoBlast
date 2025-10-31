/* MÁRCIO */

export class Marcio {
    constructor(ctx, canvas) {
        this.ctx = ctx;
        this.canvas = canvas;
        this.image = new Image()
        this.image.src = '../assets/images/MÁRCIO A FAZER OS MOVES.svg';
        this.x = canvas.width / 2 - this.image.width / 2;
        this.y = 250;
        this.W = this.image.width;
        this.H = this.image.height;

        this.loaded = false;
        
        this.frameCount = 6;
        this.currentFrame = 0;

        this.image.onload = () => {
            
            this.loaded = true;
            this.draw();
        }
    }

    draw() {

        const frameH = this.H / this.frameCount;

        // recortar imagem
        const sx = 0;
        const sy = this.currentFrame * frameH;
        const sw = this.W;
        const sh = this.H / this.frameCount;

        if (!this.loaded) return; // garante que a imagem está carregada
        this.ctx.drawImage(this.image, sx, sy, sw, sh, this.x, this.y, this.W, frameH); // desenha no canvas
    }

    animate() {

    }

}