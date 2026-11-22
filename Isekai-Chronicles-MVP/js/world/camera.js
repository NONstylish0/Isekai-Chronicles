export function getCameraPosition(player, map, tileSize, viewportWidth, viewportHeight) {
  return {
    x: Math.max(0, Math.min(player.x - viewportWidth / 2, map.cols * tileSize - viewportWidth)),
    y: Math.max(0, Math.min(player.y - viewportHeight / 2, map.rows * tileSize - viewportHeight))
  };
}
