const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const planet = new Image();
planet.src = './assets/images/PLANET.svg';

const sprite = new Image();
sprite.src = './assets/images/PLANET_mov.svg';

<<<<<<< HEAD
const FW = 150, FH = 150, STEP = 160, OX = 16, OY = 20;
let frames = 1, cur = 0;

const FPS = 3;

// Função que redesenha o canvas: limpa e desenha o frame atual do sprite
function drawFrame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const dw = FW, dh = FH;
  const dx = canvas.width / 2 - dw / 2; // top-left x para centrar o sprite
  const dy = canvas.height / 2 - dh / 2; // top-left y para centrar o sprite

  // Se o sprite já estiver carregado, recorta a frame correta do sprite sheet e desenha
  if (sprite.complete && sprite.naturalHeight) {
    const sx = OX, sy = OY + cur * STEP;
    ctx.drawImage(sprite, sx, sy, FW, FH, dx, dy, dw, dh);
  } else if (planet.complete) {
    // fallback: se o sprite não estiver pronto, desenha a imagem estática centrada
    ctx.drawImage(planet, canvas.width / 2 - planet.width / 2, canvas.height / 2 - planet.height / 2);
  }
}

// Depois que o sprite carrega, computamos o número de frames e começamos o loop de animação
sprite.onload = () => {
  // calcula quantos frames cabem verticalmente no sprite sheet, com base no OY e STEP
  frames = Math.max(1, Math.floor((sprite.naturalHeight - OY) / STEP));

  // setInterval para alternar frames e redesenhar a cada (1000 / FPS) ms
  setInterval(() => {
    cur = (cur + 1) % frames;
    drawFrame();
  }, 1000 / FPS);
  drawFrame();
};
=======
planet.onload = () => {
  ctx.drawImage(planet,     canvas.width / 2 - planet.width / 2,
    canvas.height / 2 - planet.height / 2);
};

document.fonts.ready.then(() => {
    ctx.font = "24px 'Press Start 2P'";
    ctx.fillStyle = "white";
    ctx.fillText("PLAY", canvas.width / 2, canvas.height / 2 - 35);
    ctx.fillText("WARDROBE", canvas.width / 2, canvas.height / 2);
    ctx.fillText("HELP", canvas.width / 2, canvas.height / 2 + 35);
});
>>>>>>> f5f5e1b (feat: adicionar titulos do menu)
