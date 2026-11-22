const SOLID_TILES = new Set(["tree", "rock", "building"]);

export function isSolidAt(map, tileSize, worldX, worldY) {
  const col = Math.floor(worldX / tileSize);
  const row = Math.floor(worldY / tileSize);
  if (row < 0 || col < 0 || row >= map.rows || col >= map.cols) return true;
  return SOLID_TILES.has(map.world[row][col]);
}

export function canOccupy(map, tileSize, player, x, y) {
  const halfWidth = player.width / 2;
  const halfHeight = player.height / 2;
  return !(
    isSolidAt(map, tileSize, x - halfWidth, y - halfHeight) ||
    isSolidAt(map, tileSize, x + halfWidth, y - halfHeight) ||
    isSolidAt(map, tileSize, x - halfWidth, y + halfHeight) ||
    isSolidAt(map, tileSize, x + halfWidth, y + halfHeight)
  );
}

export function isPassablePosition(map, tileSize, player, x, y) {
  return canOccupy(map, tileSize, player, x, y);
}
