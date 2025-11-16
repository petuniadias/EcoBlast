// ========================================
// 🤚 ML5 HAND POSE
// ========================================

import { pickUpTrash, startGame } from "./game.js";

let video,
  handPose,
  hands = [];
let camOn = false;
let gameStarted = false;
let wasHandOpen = false;

// 👋 Recebe as mãos detectadas
function gotHands(results) {
  hands = results;
}

// 🔛 Liga a câmara
export function turnCamOn() {
  navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
    video.elt.srcObject = stream;
    handPose.detectStart(video.elt, gotHands);
    camOn = true;
  });
}

// 🔴 Desliga a câmara
export function turnCamOff() {
  if (handPose) handPose.detectStop();
  if (video.elt.srcObject)
    video.elt.srcObject.getTracks().forEach((track) => track.stop());
  camOn = false;
}

// ========================================
// 🎥 ML5 + P5
// ========================================

const ml5Sketch = (p) => {
  // 📦 Carrega o modelo HandPose
  p.preload = () => {
    handPose = ml5.handPose({ flipped: false }, p.VIDEO);
  };

  // ⚙️ Configuração inicial
  p.setup = () => {
    let ml5Canvas = p.createCanvas(240, 180);
    ml5Canvas.parent("ml5-video-container");

    video = p.createCapture(
      p.VIDEO,
      { video: true, audio: false, flipped: true },
      videoLoaded
    );
    video.size(240, 180);
    video.hide();
  };

  function waitForVideoReady(videoElement) {
    return new Promise((resolve) => {
      if (
        videoElement.readyState >= 2 &&
        videoElement.videoWidth > 0 &&
        videoElement.videoHeight > 0
      ) {
        resolve();
      } else {
        videoElement.onloadedmetadata = () => {
          resolve();
        };
      }
    });
  }
  
  // ✅ Quando o vídeo estiver pronto
  async function videoLoaded() {
    await waitForVideoReady(video.elt);
    handPose.detectStart(video.elt, gotHands);
    if (!gameStarted) {
      startGame();
      gameStarted = true;
    }
  }

  // 🎨 Loop principal
  p.draw = () => {
    if (!camOn) {
      p.clear(0);
      return;
    }
    p.background(0);
    p.image(video, 0, 0, p.width, p.height);

    if (hands.length > 0) {
      let hand = hands[0];
      let index = hand.index_finger_tip;
      let thumb = hand.thumb_tip;

      p.noStroke();

      // ✋ Distância entre dedo e polegar
      let d = p.dist(index.x, index.y, thumb.x, thumb.y);
      const isHandOpen = d > 10;

      // 🗑️ Pega no lixo se mão aberta
      if (isHandOpen && !wasHandOpen) pickUpTrash();
      wasHandOpen = isHandOpen;

      // 🔴 Indicador visual
      if (isHandOpen) p.fill(255, 255, 0);
      else p.fill(255, 0, 255);
      p.circle(index.x, index.y, 10);
      p.circle(thumb.x, thumb.y, 10);
    } else {
      wasHandOpen = false;
    }
  };
};

// 🔑 Inicializa ML5 + P5
export function initML5() {
  new p5(ml5Sketch);
}
