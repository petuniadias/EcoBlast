// ========================================
// 👗 SELEÇÃO DOS OUTFITS
// ========================================

import { canvas, ctx } from "./main.js";
import {
  OUTFITS,
  DEFAULT_OUTFIT_ID,
  getMissionState,
  consumeUnlockAnimationQueue,
} from "./outfits.js";

// 🌟 Constantes e imagens
const STATS_KEY = "ecoDashStats";
const MENU_URL = "../index.html";
canvas.style.backgroundImage = 'url("../assets/images/FLORESTA.svg")';

const outfitImages = new Map();
const arrowLeftImg = new Image();
arrowLeftImg.src = "../assets/images/setas/seta_E.svg";
const arrowRightImg = new Image();
arrowRightImg.src = "../assets/images/setas/seta_D.svg";
const lockImages = {
  locked: new Image(),
  unlocked: new Image(),
};
lockImages.locked.src = "../assets/images/cadeado/LOCKED.svg";
lockImages.unlocked.src = "../assets/images/cadeado/UNLOCKED.svg";

// 🧍 Estado do outfit
let equippedOutfitId =
  sessionStorage.getItem("selectedOutfit") || DEFAULT_OUTFIT_ID;
let currentIndex = Math.max(
  0,
  OUTFITS.findIndex((outfit) => outfit.id === equippedOutfitId)
);
if (currentIndex === -1) currentIndex = 0;

// 📸 Pré-carrega imagens dos outfits
OUTFITS.forEach((outfit) => {
  const img = new Image();
  img.src = outfit.preview;
  img.onload = markSceneDirty;
  img.onerror = markSceneDirty;
  outfitImages.set(outfit.id, img);
});

// 📊 Estatísticas e layout
let stats = loadStats();
let layout = null;
let needsLayout = true;
let feedback = null;
const pendingUnlockIds = new Set(consumeUnlockAnimationQueue());
const lockAnimations = new Map();

// ========================================
// 🔹 FUNÇÕES UTILITÁRIAS
// ========================================

function loadStats() {
  try {
    const stored = sessionStorage.getItem(STATS_KEY);
    return stored ? JSON.parse(stored) || {} : {};
  } catch (error) {
    console.warn("Falha ao ler estatísticas do jogador:", error);
    return {};
  }
}

// Marca para reconstruir layout
function markSceneDirty() {
  needsLayout = true;
}

// Constroi layout de painéis e botões
function buildLayout() {
  const panelWidth = Math.min(420, Math.max(320, canvas.width * 0.38));
  const panelHeight = Math.min(300, Math.max(240, canvas.height * 0.48));
  const missionWidth = Math.min(320, Math.max(240, panelWidth * 0.75));
  const spacing = 48;
  let panelX = (canvas.width - panelWidth) / 2;
  let missionX = panelX + panelWidth + spacing;
  if (missionX + missionWidth > canvas.width - 24) {
    const overflow = missionX + missionWidth - (canvas.width - 24);
    panelX = Math.max(24, panelX - overflow);
    missionX = panelX + panelWidth + spacing;
  }
  const panelY = Math.max(72, canvas.height / 2 - panelHeight / 2 - 12);
  const missionY = panelY;
  const arrowPadding = Math.min(32, panelWidth * 0.08);
  const arrowAreaWidth = Math.max(42, Math.min(60, panelWidth * 0.14));
  const innerWidth = Math.max(160, panelWidth - arrowAreaWidth * 2);
  const previewSize = Math.min(innerWidth - 24, 220);
  const previewX = panelX + arrowAreaWidth + (innerWidth - previewSize) / 2;
  const previewY = panelY + (panelHeight - previewSize) / 2;
  const buttonWidth = 180;
  const buttonHeight = 58;
  const buttonSpacing = 36;
  const groupCenter = panelX + panelWidth / 2;
  let buttonY = panelY + panelHeight + 48;
  if (buttonY + buttonHeight + 32 > canvas.height) {
    buttonY = canvas.height - buttonHeight - 32;
  }
  const confirmX = groupCenter - buttonSpacing / 2 - buttonWidth;
  const cancelX = groupCenter + buttonSpacing / 2;
  return {
    panel: { x: panelX, y: panelY, w: panelWidth, h: panelHeight },
    missionBox: { x: missionX, y: missionY, w: missionWidth, h: panelHeight },
    preview: { x: previewX, y: previewY, size: previewSize },
    menu: { x: 40, y: 32, w: 120, h: 40 },
    arrows: {
      left: {
        x: panelX + arrowPadding,
        y: panelY + arrowPadding,
        w: arrowAreaWidth,
        h: panelHeight - arrowPadding * 2,
      },
      right: {
        x: panelX + panelWidth - arrowPadding - arrowAreaWidth,
        y: panelY + arrowPadding,
        w: arrowAreaWidth,
        h: panelHeight - arrowPadding * 2,
      },
    },
    buttons: {
      confirm: {
        x: confirmX,
        y: buttonY,
        w: buttonWidth,
        h: buttonHeight,
        disabled: false,
      },
      cancel: { x: cancelX, y: buttonY, w: buttonWidth, h: buttonHeight },
    },
  };
}

// ========================================
// 🔒 ANIMAÇÕES DO CADEADO
// ========================================

function startLockAnimation(outfitId, previewSize) {
  lockAnimations.set(outfitId, {
    phase: "unlock",
    timer: 0,
    offsetY: 0,
    velocity: -0.6,
    opacity: 1,
    gravity: 0.0018 * (previewSize / 220),
    fallLimit: previewSize + 160,
  });
  pendingUnlockIds.delete(outfitId);
}

function updateLockAnimations(delta) {
  const removals = [];
  lockAnimations.forEach((anim, id) => {
    if (anim.phase === "unlock") {
      anim.timer += delta;
      if (anim.timer >= 280) {
        anim.phase = "jump";
        anim.timer = 0;
        anim.offsetY = 0;
        anim.velocity = -0.7 * (anim.fallLimit / 300);
      }
      return;
    }

    if (anim.phase === "jump") {
      anim.offsetY += anim.velocity * delta;
      anim.velocity += anim.gravity * delta;
      if (anim.velocity >= 0) {
        anim.phase = "fall";
      }
      return;
    }

    if (anim.phase === "fall") {
      anim.offsetY += anim.velocity * delta;
      anim.velocity += anim.gravity * delta;
      if (anim.offsetY > anim.fallLimit) {
        anim.phase = "gone";
        anim.timer = 0;
      }
      return;
    }

    if (anim.phase === "gone") {
      anim.timer += delta;
      anim.opacity = Math.max(0, 1 - anim.timer / 280);
      anim.offsetY += anim.velocity * delta;
      anim.velocity += anim.gravity * delta;
      if (anim.opacity <= 0 || anim.offsetY > anim.fallLimit + 220) {
        removals.push(id);
      }
    }
  });

  removals.forEach((id) => lockAnimations.delete(id));
}

// ========================================
// 🎨 RENDERIZAÇÃO
// ========================================

function renderScene(now) {
  if (needsLayout) {
    layout = buildLayout();
    needsLayout = false;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;

  drawMenuLink();

  const outfit = OUTFITS[currentIndex];
  const missionState = getMissionState(outfit, stats);
  layout.buttons.confirm.disabled = missionState.locked;

  if (!missionState.locked && pendingUnlockIds.has(outfit.id))
    startLockAnimation(outfit.id, layout.preview.size);

  drawPanel(outfit, missionState);
  drawMissionBox(outfit, missionState);
  drawButtons(missionState);
  drawFeedback(now);
}

// Desenha botão MENU
function drawMenuLink() {
  ctx.save();
  ctx.font = "24px 'Press Start 2P'";
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "top";
  ctx.fillText("MENU", layout.menu.x, layout.menu.y);
  ctx.restore();
}

// Desenha painel de outfit e preview
function drawPanel(outfit, missionState) {
  const { panel, preview } = layout;

  ctx.save();
  ctx.fillStyle = "#3b3b3b";
  ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#8d8d8d";
  ctx.strokeRect(panel.x, panel.y, panel.w, panel.h);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#5f5f5f";
  ctx.strokeRect(panel.x + 8, panel.y + 8, panel.w - 16, panel.h - 16);

  const img = outfitImages.get(outfit.id);
  if (img && img.complete) {
    const scale = preview.size / Math.max(img.width, img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const drawX = preview.x + (preview.size - drawW) / 2;
    const drawY = preview.y + (preview.size - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    ctx.fillStyle = "#1f1f1f";
    ctx.fillRect(preview.x, preview.y, preview.size, preview.size);
  }
  drawArrowImage(layout.arrows.left, arrowLeftImg);
  drawArrowImage(layout.arrows.right, arrowRightImg);
  if (missionState.locked || lockAnimations.has(outfit.id))
    drawLockState(preview, outfit, missionState);
  else if (outfit.id === equippedOutfitId) {
    drawEquippedBadge(preview);
  }

  ctx.restore();
}

function drawArrowImage(area, image) {
  if (!image.complete) return;
  const centerX = area.x + area.w / 2;
  const centerY = area.y + area.h / 2;
  const maxSize = Math.min(area.h * 0.7, 88);
  const scale = maxSize / Math.max(image.width, image.height);
  const drawW = image.width * scale;
  const drawH = image.height * scale;

  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.drawImage(image, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
  ctx.restore();
}

function drawLockState(preview, outfit, missionState) {
  const centerX = preview.x + preview.size / 2;
  const centerY = preview.y + preview.size / 2;
  const lockSize = Math.min(96, preview.size * 0.5);
  const animation = lockAnimations.get(outfit.id);

  if (missionState.locked && !animation) {
    drawLockOverlay(preview, centerX, centerY, lockSize, 0.55, 1, 0);
    return;
  }

  if (!animation) {
    return;
  }

  if (animation.phase === "unlock") {
    const progress = Math.min(1, animation.timer / 280);
    drawLockOverlay(
      preview,
      centerX,
      centerY,
      lockSize,
      0.55 * (1 - progress),
      1 - progress,
      progress
    );
    return;
  }

  const overlayAlpha = Math.max(
    0,
    0.45 * Math.max(0, 1 - (animation.timer || 0) / 240)
  );
  drawLockOverlay(
    preview,
    centerX,
    centerY,
    lockSize,
    overlayAlpha,
    0,
    0,
    animation
  );
}

function drawLockOverlay(
  preview,
  centerX,
  centerY,
  size,
  shadeAlpha,
  lockedAlpha = 0,
  unlockedAlpha = 0,
  animation = null
) {
  ctx.save();
  if (shadeAlpha > 0) {
    ctx.fillStyle = `rgba(0, 0, 0, ${shadeAlpha})`;
    ctx.fillRect(preview.x, preview.y, preview.size, preview.size);
  }

  if (lockedAlpha > 0 && lockImages.locked.complete) {
    drawLockImage(lockImages.locked, centerX, centerY, size, lockedAlpha);
  }

  if (animation) {
    const alpha = animation.opacity ?? 1;
    if (lockImages.unlocked.complete && alpha > 0) {
      drawLockImage(
        lockImages.unlocked,
        centerX,
        centerY + animation.offsetY,
        size,
        alpha
      );
    }
  } else if (unlockedAlpha > 0 && lockImages.unlocked.complete) {
    drawLockImage(lockImages.unlocked, centerX, centerY, size, unlockedAlpha);
  }

  ctx.restore();
}

function drawLockImage(image, centerX, centerY, size, alpha = 1) {
  const scale = size / Math.max(image.width, image.height);
  const drawW = image.width * scale;
  const drawH = image.height * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(image, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
  ctx.restore();
}

function drawEquippedBadge(preview) {
  ctx.save();
  ctx.fillStyle = "#1d7d46";
  ctx.fillRect(preview.x, preview.y - 44, preview.size, 36);
  ctx.strokeStyle = "#53d98a";
  ctx.lineWidth = 4;
  ctx.strokeRect(preview.x, preview.y - 44, preview.size, 36);
  ctx.fillStyle = "#ffffff";
  ctx.font = "16px 'Press Start 2P'";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("EQUIPPED", preview.x + preview.size / 2, preview.y - 26);
  ctx.restore();
}

function drawMissionBox(outfit, missionState) {
  const { missionBox } = layout;

  ctx.save();
  ctx.fillStyle = "#2c2c2c";
  ctx.fillRect(missionBox.x, missionBox.y, missionBox.w, missionBox.h);
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#8d8d8d";
  ctx.strokeRect(missionBox.x, missionBox.y, missionBox.w, missionBox.h);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#5f5f5f";
  ctx.strokeRect(
    missionBox.x + 8,
    missionBox.y + 8,
    missionBox.w - 16,
    missionBox.h - 16
  );

  const innerX = missionBox.x + 24;
  let cursorY = missionBox.y + 32;

  ctx.font = "18px 'Press Start 2P'";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.fillText("MISSION", innerX, cursorY);
  cursorY += 40;

  ctx.font = "14px 'Press Start 2P'";

  if (!outfit.mission) {
    wrapText("Available from the start.", missionBox.w - 48).forEach((line) => {
      ctx.fillText(line, innerX, cursorY);
      cursorY += 28;
    });
    ctx.restore();
    return;
  }

  wrapText(outfit.mission.description, missionBox.w - 48).forEach((line) => {
    ctx.fillText(line, innerX, cursorY);
    cursorY += 28;
  });

  cursorY += 12;

  if (missionState.locked) {
    ctx.fillStyle = "#ff9b4a";
    ctx.fillText(
      `Progress: ${missionState.progress}/${missionState.required}`,
      innerX,
      cursorY
    );
  } else {
    ctx.fillStyle = "#53d98a";
    ctx.fillText("Mission completed!", innerX, cursorY);
  }

  ctx.restore();
}

function wrapText(text, maxWidth) {
  if (!text) return [];
  ctx.save();
  ctx.font = "14px 'Press Start 2P'";
  const words = text.split(" ");
  const lines = [];
  let currentLine = "";

  words.forEach((word) => {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  });

  if (currentLine) lines.push(currentLine);
  ctx.restore();
  return lines;
}

function drawButtons(missionState) {
  const { confirm, cancel } = layout.buttons;

  ctx.save();
  ctx.fillStyle = confirm.disabled ? "#4f5f9d" : "#4f7bff";
  ctx.fillRect(confirm.x, confirm.y, confirm.w, confirm.h);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.strokeRect(confirm.x, confirm.y, confirm.w, confirm.h);
  ctx.fillStyle = "#ffffff";
  ctx.font = "18px 'Press Start 2P'";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CONFIRM", confirm.x + confirm.w / 2, confirm.y + confirm.h / 2);

  ctx.fillStyle = "#b13a2b";
  ctx.fillRect(cancel.x, cancel.y, cancel.w, cancel.h);
  ctx.strokeStyle = "#ffffff";
  ctx.strokeRect(cancel.x, cancel.y, cancel.w, cancel.h);
  ctx.fillStyle = "#ffffff";
  ctx.fillText("CANCEL", cancel.x + cancel.w / 2, cancel.y + cancel.h / 2);
  ctx.restore();

  if (missionState.locked) {
    ctx.save();
    ctx.font = "14px 'Press Start 2P'";
    ctx.fillStyle = "#ffdf6b";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tipY = confirm.y - 20;
    const groupLeft = Math.min(confirm.x, cancel.x);
    const groupRight = Math.max(confirm.x + confirm.w, cancel.x + cancel.w);
    const tipX = (groupLeft + groupRight) / 2;
    ctx.fillText("Complete mission to unlock!", tipX, tipY);
    ctx.restore();
  }
}

function setFeedback(message, type = "info") {
  feedback = {
    message,
    type,
    createdAt: performance.now(),
    duration: 2200,
  };
}

function drawFeedback(now) {
  if (!feedback) return;
  const elapsed = now - feedback.createdAt;
  if (elapsed > feedback.duration) {
    feedback = null;
    return;
  }

  const alpha =
    elapsed > feedback.duration - 400 ? (feedback.duration - elapsed) / 400 : 1;
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = "16px 'Press Start 2P'";
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = feedback.type === "error" ? "#ff9b4a" : "#53d98a";
  ctx.fillText(feedback.message, canvas.width / 2, canvas.height - 32);
  ctx.restore();
}

function pointInRect(rect, x, y) {
  return (
    x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h
  );
}

function handleClick(e) {
  if (!layout) return;

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;

  if (
    pointInRect(layout.menu, x, y) ||
    pointInRect(layout.buttons.cancel, x, y)
  ) {
    window.location.href = MENU_URL;
    return;
  }

  if (pointInRect(layout.arrows.left, x, y)) {
    currentIndex = (currentIndex - 1 + OUTFITS.length) % OUTFITS.length;
    markSceneDirty();
    return;
  }

  if (pointInRect(layout.arrows.right, x, y)) {
    currentIndex = (currentIndex + 1) % OUTFITS.length;
    markSceneDirty();
    return;
  }

  if (layout.buttons.confirm.disabled) return;

  if (pointInRect(layout.buttons.confirm, x, y)) {
    const outfit = OUTFITS[currentIndex];
    const missionState = getMissionState(outfit, stats);
    if (missionState.locked) {
      setFeedback("Mission not completed yet!", "error");
      return;
    }
    equippedOutfitId = outfit.id;
    sessionStorage.setItem("selectedOutfit", equippedOutfitId);
    setFeedback("Outfit equipped!", "success");
  }
}

function handleMouseMove(e) {
  if (!layout) return;

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;

  const hoverable = [
    layout.menu,
    layout.arrows.left,
    layout.arrows.right,
    layout.buttons.cancel,
  ];
  if (!layout.buttons.confirm.disabled) {
    hoverable.push(layout.buttons.confirm);
  }

  const hovering = hoverable.some((area) => pointInRect(area, x, y));
  canvas.style.cursor = hovering ? "pointer" : "default";
}

function handleKeyDown(e) {
  if (e.key === "ArrowLeft") {
    currentIndex = (currentIndex - 1 + OUTFITS.length) % OUTFITS.length;
    markSceneDirty();
  } else if (e.key === "ArrowRight") {
    currentIndex = (currentIndex + 1) % OUTFITS.length;
    markSceneDirty();
  } else if (e.key === "Enter") {
    const outfit = OUTFITS[currentIndex];
    const missionState = getMissionState(outfit, stats);
    if (missionState.locked) {
      setFeedback("Mission not completed yet!", "error");
      return;
    }
    equippedOutfitId = outfit.id;
    sessionStorage.setItem("selectedOutfit", equippedOutfitId);
    setFeedback("Outfit equipped!", "success");
  } else if (e.key === "Escape") {
    window.location.href = MENU_URL;
  }
}

canvas.addEventListener("click", handleClick);
canvas.addEventListener("mousemove", handleMouseMove);
window.addEventListener("keydown", handleKeyDown);
window.addEventListener("resize", () => {
  needsLayout = true;
  markSceneDirty();
});

// ========================================
// ⏱ LOOP PRINCIPAL
// ========================================

let lastTimestamp = performance.now();
let statsTimer = 0;

function loop(timestamp) {
  const delta = timestamp - lastTimestamp;
  lastTimestamp = timestamp;

  statsTimer += delta;
  if (statsTimer >= 500) {
    stats = loadStats();
    statsTimer = 0;
  }

  updateLockAnimations(delta);
  renderScene(timestamp);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
