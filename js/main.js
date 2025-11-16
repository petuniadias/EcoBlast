export const canvas = document.getElementById('myCanvas');
export const ctx = canvas.getContext('2d');

//fadeOut
export function fadeOut() {
  const overlay = document.createElement("div");
  overlay.classList.add("fadeOut");
  document.body.appendChild(overlay);

  overlay.addEventListener("animationend", () => {
    overlay.remove();
  });
}

// Fazer com que o tamanho do canvas seja igual ao da janela
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();

window.addEventListener('resize', resize);

// sound

export function playSound(src) {
    const audio = new Audio(src);
    audio.play();
}
