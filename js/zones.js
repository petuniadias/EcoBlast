export function getTreeZones(canvasWidth, canvasHeight) {
  const maxZoneWidth = Math.max(240, canvasWidth * 0.22);
  const allowedWidth = Math.max(0, canvasWidth / 2 - 60);
  const zoneWidth = Math.min(maxZoneWidth, allowedWidth);

  const maxZoneHeight = Math.max(360, canvasHeight * 0.42);
  const allowedHeight = Math.max(0, canvasHeight - 120);
  const zoneHeight = Math.min(maxZoneHeight, allowedHeight);

  const adjustedWidth = Math.max(0, zoneWidth / 2);
  const adjustedHeight = Math.max(0, zoneHeight);

  if (adjustedWidth <= 0 || adjustedHeight <= 0) {
    return [];
  }

  return [
    { x: 0, y: 0, width: adjustedWidth, height: adjustedHeight },
    { x: canvasWidth - adjustedWidth, y: 0, width: adjustedWidth, height: adjustedHeight }
  ];
}

export function rectIntersectsZone(rect, zone) {
  return (
    rect.x < zone.x + zone.width &&
    rect.x + rect.width > zone.x &&
    rect.y < zone.y + zone.height &&
    rect.y + rect.height > zone.y
  );
}

export function rectIntersectsAnyZone(rect, zones) {
  return zones.some(zone => rectIntersectsZone(rect, zone));
}
