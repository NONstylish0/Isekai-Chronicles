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
//
// The camera stays on the hero, so the hero is always in the middle of the
// screen (a little below the middle, because VIEW_OFFSET shows more of the
// map above the hero). Near the edge of a map the view goes past the map
// edge. The renderer paints that empty space with a dark color.
export function getCameraPosition(player, map, tileSize, viewportWidth, viewportHeight) {
  const scale = currentViewScale;
  const viewWidth = viewportWidth * scale;
  const viewHeight = viewportHeight * scale;
  const offset = VIEW_OFFSET * scale;
  return {
    x: player.x - viewWidth / 2,
    y: player.y - viewHeight / 2 - offset,
    width: viewWidth,
    height: viewHeight
  };
}
