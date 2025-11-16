// ========================================
// 🌳 ZONAS DAS ÁRVORES
// ========================================

// Retorna zonas das árvores no canvas
export function getTreeZones(canvasWidth, canvasHeight) {
  // Largura máxima permitida da zona (relativa ao canvas)
  const maxZoneWidth = Math.max(240, canvasWidth * 0.22);
  const allowedWidth = Math.max(0, canvasWidth / 2 - 60);
  const zoneWidth = Math.min(maxZoneWidth, allowedWidth);

  // Altura máxima permitida da zona
  const maxZoneHeight = Math.max(360, canvasHeight * 0.42);
  const allowedHeight = Math.max(0, canvasHeight - 120);
  const zoneHeight = Math.min(maxZoneHeight, allowedHeight);

  const adjustedWidth = Math.max(0, zoneWidth / 2);
  const adjustedHeight = Math.max(0, zoneHeight);

  if (adjustedWidth <= 0 || adjustedHeight <= 0) {
    return [];
  }

  // Retorna duas zonas: esquerda e direita
  return [
    { x: 0, y: 0, width: adjustedWidth, height: adjustedHeight },
    { x: canvasWidth - adjustedWidth, y: 0, width: adjustedWidth, height: adjustedHeight }
  ];
}

// Verifica se um rectângulo intersecta uma zona específica
export function rectIntersectsZone(rect, zone) {
  return (
    rect.x < zone.x + zone.width &&
    rect.x + rect.width > zone.x &&
    rect.y < zone.y + zone.height &&
    rect.y + rect.height > zone.y
  );
}

// Verifica se um rectângulo intersecta qualquer zona de uma list
export function rectIntersectsAnyZone(rect, zones) {
  return zones.some(zone => rectIntersectsZone(rect, zone));
}
