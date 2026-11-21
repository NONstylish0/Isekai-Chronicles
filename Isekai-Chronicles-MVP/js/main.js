// Isekai Chronicles - Prototype 0.1
// This first build focuses on the world, player movement and solid-object collision.

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const locationLabel = document.querySelector("#location");
const coordinatesLabel = document.querySelector("#coordinates");

const TILE = 16;
const WORLD_COLS = 40;
const WORLD_ROWS = 28;
const PLAYER_SPEED = 90; // world pixels per second

const player = {
  x: 10 * TILE + TILE / 2,
  y: 10 * TILE + TILE / 2,
  width: 10,
  height: 12,
  color: "#e8d7a4"
};

const keys = new Set();

// A simple hand-authored meadow. Later this will move into map data files.
const world = Array.from({ length: WORLD_ROWS }, (_, y) =>
  Array.from({ length: WORLD_COLS }, (_, x) => {
    if (x === 0 || y === 0 || x === WORLD_COLS - 1 || y === WORLD_ROWS - 1) return "tree";
    return "grass";
  })
);

// Scatter deterministic patches and obstacles.
for (let y = 3; y < WORLD_ROWS - 3; y++) {
  for (let x = 3; x < WORLD_COLS - 3; x++) {
    if ((x * 13 + y * 7) % 31 === 0) world[y][x] = "flower";
    if ((x * 5 + y * 11) % 47 === 0) world[y][x] = "tree";
    if ((x * 17 + y * 3) % 89 === 0) world[y][x] = "rock";
  }
}

// Keep a clear starting area around the player.
for (let y = 8; y <= 12; y++) {
  for (let x = 8; x <= 12; x++) world[y][x] = "grass";
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    event.preventDefault();
    keys.add(key);
  }
});
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());

function isSolidAt(worldX, worldY) {
  const col = Math.floor(worldX / TILE);
  const row = Math.floor(worldY / TILE);
  if (row < 0 || col < 0 || row >= WORLD_ROWS || col >= WORLD_COLS) return true;
  return ["tree", "rock"].includes(world[row][col]);
}

function canOccupy(x, y) {
  const halfW = player.width / 2;
  const halfH = player.height / 2;
  return !(
    isSolidAt(x - halfW, y - halfH) ||
    isSolidAt(x + halfW, y - halfH) ||
    isSolidAt(x - halfW, y + halfH) ||
    isSolidAt(x + halfW, y + halfH)
  );
}

function update(dt) {
  let dx = 0;
  let dy = 0;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;

  // Normalize diagonal movement so it isn't faster.
  if (dx !== 0 && dy !== 0) {
    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;
  }

  const stepX = dx * PLAYER_SPEED * dt;
  const stepY = dy * PLAYER_SPEED * dt;

  // Separate axis checks allow sliding along walls and trees.
  if (canOccupy(player.x + stepX, player.y)) player.x += stepX;
  if (canOccupy(player.x, player.y + stepY)) player.y += stepY;

  coordinatesLabel.textContent = `${Math.floor(player.x / TILE)}, ${Math.floor(player.y / TILE)}`;
}

function drawTile(type, x, y) {
  if (type === "grass") {
    ctx.fillStyle = "#79a85a"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#86b665"; ctx.fillRect(x + 3, y + 4, 2, 2);
    ctx.fillRect(x + 11, y + 10, 2, 2);
  } else if (type === "flower") {
    ctx.fillStyle = "#79a85a"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#e8d88a"; ctx.fillRect(x + 7, y + 6, 3, 3);
    ctx.fillStyle = "#fff0c2"; ctx.fillRect(x + 6, y + 5, 2, 2);
  } else if (type === "tree") {
    ctx.fillStyle = "#557d43"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#315b38"; ctx.fillRect(x + 2, y + 1, 12, 11);
    ctx.fillStyle = "#24452f"; ctx.fillRect(x + 5, y + 4, 7, 8);
    ctx.fillStyle = "#795638"; ctx.fillRect(x + 7, y + 11, 3, 5);
  } else if (type === "rock") {
    ctx.fillStyle = "#79a85a"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#858b7b"; ctx.fillRect(x + 3, y + 7, 10, 7);
    ctx.fillStyle = "#aeb4a0"; ctx.fillRect(x + 5, y + 6, 5, 3);
  }
}

function render() {
  const viewW = canvas.width;
  const viewH = canvas.height;
  const cameraX = Math.max(0, Math.min(player.x - viewW / 2, WORLD_COLS * TILE - viewW));
  const cameraY = Math.max(0, Math.min(player.y - viewH / 2, WORLD_ROWS * TILE - viewH));

  ctx.clearRect(0, 0, viewW, viewH);
  const startCol = Math.floor(cameraX / TILE);
  const endCol = Math.ceil((cameraX + viewW) / TILE);
  const startRow = Math.floor(cameraY / TILE);
  const endRow = Math.ceil((cameraY + viewH) / TILE);

  for (let row = startRow; row < endRow; row++) {
    for (let col = startCol; col < endCol; col++) {
      if (world[row] && world[row][col]) {
        drawTile(world[row][col], Math.floor(col * TILE - cameraX), Math.floor(row * TILE - cameraY));
      }
    }
  }

  // Player shadow and simple placeholder adventurer sprite.
  const px = Math.round(player.x - cameraX);
  const py = Math.round(player.y - cameraY);
  ctx.fillStyle = "#263a2a";
  ctx.fillRect(px - 5, py + 4, 10, 3);
  ctx.fillStyle = "#604b3d";
  ctx.fillRect(px - 4, py - 6, 8, 10);
  ctx.fillStyle = "#d9b88b";
  ctx.fillRect(px - 3, py - 10, 6, 5);
  ctx.fillStyle = "#49372e";
  ctx.fillRect(px - 4, py - 11, 8, 3);
  ctx.fillStyle = "#e8d7a4";
  ctx.fillRect(px - 3, py + 1, 6, 4);
}

let previousTime = 0;
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - previousTime) / 1000 || 0, 0.05);
  previousTime = timestamp;
  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}

locationLabel.textContent = "Starting Meadow";
requestAnimationFrame(gameLoop);
