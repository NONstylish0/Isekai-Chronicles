const SOLID_TILES = new Set([
  "tree", "rock", "building", "water", "roof", "wall", "window",
  "roof_health", "wall_health", "window_health",
  "roof_guild", "wall_guild", "window_guild",
  "roof_shop", "wall_shop", "window_shop",
  "stonewall", "fence", "fenceV", "cliff", "river", "bridge", "bush",
  "sign_health", "sign_shop", "sign_guild"
]);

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

export function isValidSavedPosition(map, tileSize, x, y, player = { width: 10, height: 12 }) {
  const halfWidth = player.width / 2;
  const halfHeight = player.height / 2;
  const corners = [
    [x - halfWidth, y - halfHeight],
    [x + halfWidth, y - halfHeight],
    [x - halfWidth, y + halfHeight],
    [x + halfWidth, y + halfHeight]
  ];

  return corners.every(([worldX, worldY]) => {
    const col = Math.floor(worldX / tileSize);
    const row = Math.floor(worldY / tileSize);
    if (row < 0 || col < 0 || row >= map.rows || col >= map.cols) return false;
    return !SOLID_TILES.has(map.world[row][col]);
  });
}
