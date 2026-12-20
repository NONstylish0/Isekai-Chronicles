// How far the camera sits higher than the hero, in screen pixels, so the
// view shows a bit more of the map above the hero.
export const VIEW_OFFSET = 24;

// The Settings slider sets the view size (fov).
// 100% is the normal view. Smaller zooms in (less of the map, bigger
// sprites). Bigger zooms out (more of the map, smaller sprites).
export const VIEW_MIN_SCALE = 0.8;
export const VIEW_MAX_SCALE = 1.6;
export const VIEW_STEP = 0.05;
export const VIEW_DEFAULT_SCALE = 1;

let currentViewScale = VIEW_DEFAULT_SCALE;

export function setViewScale(scale) {
  const value = Number(scale);
  if (!Number.isFinite(value)) return;
  // Keep the value inside the slider range.
  currentViewScale = Math.min(VIEW_MAX_SCALE, Math.max(VIEW_MIN_SCALE, value));
}

export function getViewScale() {
  return currentViewScale;
}

// How many screen pixels one world pixel takes. 1 = normal size,
// bigger = zoomed in (sprites look bigger), smaller = zoomed out.
export function getZoom() {
  return 1 / currentViewScale;
}

// The camera works in world pixels. A bigger view scale shows a bigger part
// of the map, and the renderer scales that part to fill the screen, so the
// whole map zooms instead of only moving the camera.
export function getCameraPosition(player, map, tileSize, viewportWidth, viewportHeight) {
  const scale = currentViewScale;
  const viewWidth = viewportWidth * scale;
  const viewHeight = viewportHeight * scale;
  const offset = VIEW_OFFSET * scale;
  const maxX = Math.max(0, map.cols * tileSize - viewWidth);
  const maxY = Math.max(0, map.rows * tileSize - viewHeight);
  return {
    x: Math.max(0, Math.min(player.x - viewWidth / 2 - offset, maxX)),
    y: Math.max(0, Math.min(player.y - viewHeight / 2 - offset, maxY)),
    width: viewWidth,
    height: viewHeight
  };
}
