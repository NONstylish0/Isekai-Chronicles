// How far the camera sits higher than the hero, so the view shows a bit
// more of the map above the hero.
export const VIEW_OFFSET = 24;

// View options: the user picks how much of the map the camera shows (fov).
export const VIEW_OPTIONS = {
  tight: { label: "Tight", scale: 0.9 },
  normal: { label: "Normal", scale: 1 },
  wide: { label: "Wide", scale: 1.2 }
};

let currentViewScale = VIEW_OPTIONS.normal.scale;

export function setViewScale(scale) {
  currentViewScale = scale;
}

export function getViewScale() {
  return currentViewScale;
}

export function getCameraPosition(player, map, tileSize, viewportWidth, viewportHeight) {
  const scale = currentViewScale;
  const viewWidth = viewportWidth * scale;
  const viewHeight = viewportHeight * scale;
  const maxX = Math.max(0, map.cols * tileSize - viewWidth);
  const maxY = Math.max(0, map.rows * tileSize - viewHeight);
  return {
    x: Math.max(0, Math.min(player.x - viewWidth / 2 - VIEW_OFFSET, maxX)),
    y: Math.max(0, Math.min(player.y - viewHeight / 2 - VIEW_OFFSET, maxY))
  };
}
