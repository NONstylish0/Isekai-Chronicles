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

export function isValidSavedPosition(map, x, y, player = { width: 10, height: 12 }) {
  const halfWidth = player.width / 2;
  const halfHeight = player.height / 2;
  const corners = [
    [x - halfWidth, y - halfHeight],
    [x + halfWidth, y - halfHeight],
    [x - halfWidth, y + halfHeight],
    [x + halfWidth, y + halfHeight]
  ];

  return corners.every(([worldX, worldY]) => {
    const col = Math.floor(worldX / 16);
    const row = Math.floor(worldY / 16);
    if (row < 0 || col < 0 || row >= map.rows || col >= map.cols) return false;
    return !["tree", "rock", "building"].includes(map.world[row][col]);
  });
}