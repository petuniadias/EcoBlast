import { canvas, ctx } from './main.js';

// ========================================
// 🌎 SPRITE DO PLANETA
// ========================================

const sprite = new Image();
sprite.src = './assets/images/PLANET_mov.svg';

const planetW = 150, planetH = 150, // altura / largura do planeta
STEP = 160, X = 16, Y = 20;
let frames = 1, currentFrame = 0;

const FPS = 3;

const items = ["PLAY", "WARDROBE", "HELP"];
const menuItems = items.map((text, i) => ({
  text,
  x: 0,   // vai calcular depois
  y: 0,
  width: 0,
  height: 40,
  hovered: false
}));


// ========================================
// 🚀 RENDERIZAÇÃO DO MENU
// ========================================

function drawMenu() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  // espaçamento entre o planeta e os títulos
  const spacing = 30;
  
  let maxTextWidth = 0;
  const totalWidth = planetW + spacing + maxTextWidth;
  const startX = (canvas.width - totalWidth - planetW) / 2;

  const planetX = startX;
  const planetY = centerY - planetH / 2;

  if (sprite.complete && sprite.naturalHeight) {
    const sx = X, sy = Y + currentFrame * STEP;
    ctx.drawImage(sprite, sx, sy, planetW, planetH, planetX, planetY, planetW, planetH);
  } else if (planet.complete) {
    ctx.drawImage(planet, canvas.width / 2 - planet.width / 2, canvas.height / 2 - planet.height / 2);
  }

// ========================================
// 🖌️ ESTILOS DOS BOTÕES
// ========================================

  const lineHeight = 50;
  
  const menuX = centerX + spacing;
  const menuY = centerY - 50;

  ctx.font = "24px 'Press Start 2P'";
  ctx.fillStyle = "white";
  ctx.textBaseline = "middle";

  menuItems.forEach((item, i) => {
    item.x = menuX;
    item.y = menuY + i * lineHeight - lineHeight/2;
    item.width = ctx.measureText(item.text).width;

    ctx.font = item.hovered ? "36px 'Press Start 2P'" : "24px 'Press Start 2P'";
    ctx.fillText(item.text, item.x, item.y + lineHeight/2);
  });

}

sprite.onload = () => {
  frames = Math.max(1, Math.floor((sprite.naturalHeight - Y) / STEP));

  setInterval(() => {
    currentFrame = (currentFrame + 1) % frames;
    drawMenu();
  }, 1000 / FPS);

  drawMenu();
};

canvas.addEventListener('mousemove', e => {
  const mouseX = e.clientX;
  const mouseY = e.clientY;

  let hovering = false;

  menuItems.forEach(item => {
    if (mouseX >= item.x && mouseX <= item.x + item.width &&
        mouseY >= item.y && mouseY <= item.y + item.height) {
      item.hovered = true;
      hovering = true;
    } else {
      item.hovered = false;
    }
  });

  // Muda o cursor do canvas
  canvas.style.cursor = hovering ? 'pointer' : 'default';
  
  drawMenu();
});

// ========================================
// 🖱️ REDIRECIONAMENTO PARA PÁGINAS
// ========================================

canvas.addEventListener('click', e => {
  const mouseX = e.clientX;
  const mouseY = e.clientY;

  menuItems.forEach(item => {
    
    if (mouseX >= item.x && mouseX <= item.x + item.width &&
        mouseY >= item.y && mouseY <= item.y + item.height) {
      window.location.href = "./html/" + item.text.toLowerCase() + ".html";
    }
    
  });

});