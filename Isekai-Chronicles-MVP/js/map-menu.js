// Isekai Chronicles - the Town Map menu.
//
// The map is drawn in an old-school handheld style: a small pixel canvas
// (240x160, the size of a classic handheld screen). Sea, land, paths, forests,
// mountains and town icons are painted once, then a blinking cursor shows the
// area the hero is in now.

import { uiElements, callbacks } from "./ui.js";
import { maps } from "./world/maps.js";

const CELL = 4;
const COLS = 60;
const ROWS = 40;
const MAP_WIDTH = COLS * CELL;   // 240 pixels
const MAP_HEIGHT = ROWS * CELL;  // 160 pixels
const BLINK_MS = 450;

// Where each area sits on the map, in grid cells. North is up.
// The layout follows the exits in world/maps.js.
const LOCATIONS = {
  whisperWoods: { x: 12, y: 13, r: 6.8, biome: "forest", marker: "tree", seed: 1.3 },
  meadow: { x: 13, y: 22, r: 7.2, biome: "grass", marker: "flower", seed: 2.1 },
  town: { x: 14, y: 30, r: 8.2, biome: "grass", marker: "house", roof: "#cc5c48", seed: 0.4 },
  elderwood: { x: 28, y: 30, r: 7.6, biome: "forest", marker: "tree", seed: 3.2 },
  willowVillage: { x: 33, y: 24, r: 6.2, biome: "grass", marker: "house", roof: "#5fa8d8", seed: 4.0 },
  briarRoute: { x: 29, y: 20, r: 5.8, biome: "grass", marker: "flag", seed: 5.1 },
  amberCity: { x: 36, y: 17, r: 8.0, biome: "grass", marker: "house", roof: "#f2c14e", seed: 6.3 },
  gloomGrove: { x: 31, y: 12, r: 7.4, biome: "forest", marker: "tree", seed: 7.2 },
  ironpeakCity: { x: 37, y: 8, r: 7.2, biome: "mountain", marker: "house", roof: "#b0bac6", seed: 8.4 }
};

// The routes that link two areas. Each entry is [from, to].
const ROUTES = [
  ["whisperWoods", "meadow"],
  ["meadow", "town"],
  ["town", "elderwood"],
  ["elderwood", "willowVillage"],
  ["willowVillage", "briarRoute"],
  ["briarRoute", "amberCity"],
  ["amberCity", "gloomGrove"],
  ["gloomGrove", "ironpeakCity"]
];

const COLORS = {
  deepWater: "#164a74",
  deepWaterShade: "#123f65",
  water: "#216497",
  shallow: "#3f93c4",
  foam: "#bfe6f7",
  sand: "#e0c07e",
  sandDark: "#c9a25c",
  grass: "#56a149",
  grassLight: "#6fbe5b",
  grassDark: "#3f8a3c",
  path: "#ead68f",
  pathEdge: "#bf9a55",
  forest: "#2a6335",
  forestLight: "#3d8048",
  forestDark: "#1c4027",
  mountain: "#7c8694",
  mountainLight: "#b6c0cb",
  mountainDark: "#4e5560",
  snow: "#eef3f7",
  flower: "#f2c84b"
};

// Small pixel icons, drawn with letters that map to ICON_COLORS.
const ICONS = {
  house: [
    "....rrrr...",
    "...rRRRRr..",
    "..rRRRRRRr.",
    ".rRRRRRRRRr",
    "rrrrrrrrrrr",
    "rwwwwwwwwwr",
    "rwkkwwwkkwr",
    "rwkkwwwkkwr",
    "rwwwwdwwwwr",
    "rwwwwdwwwwr",
    "rrrrrrrrrrr"
  ],
  tree: [
    "....rrrr...",
    "...rLLFFr..",
    "..rLLFFFFr.",
    ".rLLFFFFFFr",
    ".rFFFFFFFFr",
    ".rFFFFFFFFr",
    "..rFFFFFFr.",
    "...rFFFFr..",
    "....rFFr...",
    ".....tt....",
    "....tttt..."
  ],
  flower: [
    ".....rr....",
    "....rYYr...",
    "...rYyYYr..",
    "....rYYr...",
    ".....r.....",
    ".....g.....",
    "..gg.g.gg..",
    ".gGGgGgGGg.",
    "..gg.g.gg..",
    ".....g.....",
    "....ggg...."
  ],
  flag: [
    "....rrrr...",
    "....rRRr...",
    "....rRRr...",
    "....rrrr...",
    ".....ss....",
    ".....ss....",
    ".....ss....",
    ".....ss....",
    ".....ss....",
    "....ssss...",
    "...ssssss.."
  ]
};

const ICON_COLORS = {
  r: "#2c231b",
  R: "#cc5c48",
  w: "#f4ead0",
  k: "#3c7aab",
  d: "#54371f",
  L: "#7cc56e",
  F: "#3d8048",
  t: "#6b4a2e",
  Y: "#ffe08a",
  y: "#f2c84b",
  g: "#3f8a3c",
  G: "#8ad672",
  s: "#a67a48"
};

// The blinking "you are here" cursor: a small arrow that points down.
const CURSOR = [
  "WWWWWWW",
  "WRRRRRW",
  "WRRRRRW",
  ".WRRRW.",
  "..WRW..",
  "...W..."
];

const CURSOR_BRIGHT = { R: "#ff5648", W: "#ffffff" };
const CURSOR_DIM = { R: "#9c332c", W: "#d8d2c8" };

function hash2(x, y) {
  let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

const SEGMENTS = ROUTES.map(([from, to]) => {
  const a = LOCATIONS[from];
  const b = LOCATIONS[to];
  return { ax: a.x, ay: a.y, bx: b.x, by: b.y };
});

// Signed distance to the land: negative is land, positive is sea.
// Each area is a round blob with a wavy coast. Routes add land bridges.
function landDepth(x, y) {
  let best = Infinity;
  for (const key of Object.keys(LOCATIONS)) {
    const loc = LOCATIONS[key];
    const dx = x - loc.x;
    const dy = y - loc.y;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const edge = loc.r * (1 + 0.14 * Math.sin(angle * 3 + loc.seed) + 0.07 * Math.sin(angle * 5 + loc.seed * 2));
    best = Math.min(best, dist - edge);
  }
  for (const seg of SEGMENTS) {
    const dist = distToSegment(x, y, seg.ax, seg.ay, seg.bx, seg.by);
    const wiggle = 0.35 * Math.sin((x + y) * 0.8);
    best = Math.min(best, dist - (2.3 + wiggle));
  }
  return best;
}

function routeDistance(x, y) {
  let best = Infinity;
  for (const seg of SEGMENTS) {
    best = Math.min(best, distToSegment(x, y, seg.ax, seg.ay, seg.bx, seg.by));
  }
  return best;
}

function nearestLocation(x, y) {
  let best = LOCATIONS.town;
  let bestScore = Infinity;
  for (const key of Object.keys(LOCATIONS)) {
    const loc = LOCATIONS[key];
    const score = Math.hypot(x - loc.x, y - loc.y) / loc.r;
    if (score < bestScore) {
      bestScore = score;
      best = loc;
    }
  }
  return best;
}

let terrainCanvas = null;

// Paint the land, sea, roads, forests and mountains once into a small canvas.
function buildTerrain() {
  const canvas = document.createElement("canvas");
  canvas.width = MAP_WIDTH;
  canvas.height = MAP_HEIGHT;
  const g = canvas.getContext("2d");

  for (let cy = 0; cy < ROWS; cy++) {
    for (let cx = 0; cx < COLS; cx++) {
      const px = cx * CELL;
      const py = cy * CELL;
      const x = cx + 0.5;
      const y = cy + 0.5;
      const depth = landDepth(x, y);
      const noise = hash2(cx, cy);

      if (depth > 0) {
        // Sea: light near the coast, dark farther out, with small waves.
        let color = COLORS.deepWaterShade;
        if (depth < 1.4) color = COLORS.shallow;
        else if (depth < 2.6) color = COLORS.water;
        else if (noise > 0.72) color = COLORS.deepWater;
        g.fillStyle = color;
        g.fillRect(px, py, CELL, CELL);
        if (depth > 2.6 && noise > 0.9) {
          g.fillStyle = COLORS.foam;
          g.fillRect(px + 1, py + 2, 2, 1);
        }
        continue;
      }

      const road = routeDistance(x, y);
      if (road < 0.95 && depth < -0.4) {
        // The road itself, with a darker speck here and there.
        g.fillStyle = noise > 0.8 ? COLORS.pathEdge : COLORS.path;
        g.fillRect(px, py, CELL, CELL);
        continue;
      }
      if (road < 1.5) {
        g.fillStyle = COLORS.pathEdge;
        g.fillRect(px, py, CELL, CELL);
        continue;
      }
      if (depth > -1.0) {
        // Beach around the coast.
        g.fillStyle = noise > 0.5 ? COLORS.sand : COLORS.sandDark;
        g.fillRect(px, py, CELL, CELL);
        continue;
      }

      const loc = nearestLocation(x, y);
      if (loc.biome === "forest") {
        g.fillStyle = noise > 0.6 ? COLORS.forest : COLORS.forestDark;
        g.fillRect(px, py, CELL, CELL);
        if (noise > 0.55) {
          // A small tree top.
          g.fillStyle = COLORS.forestDark;
          g.fillRect(px + 1, py + 2, 2, 2);
          g.fillStyle = COLORS.forestLight;
          g.fillRect(px + 1, py, 2, 2);
        }
      } else if (loc.biome === "mountain") {
        g.fillStyle = noise > 0.5 ? COLORS.mountain : COLORS.mountainDark;
        g.fillRect(px, py, CELL, CELL);
        if (noise > 0.62) {
          g.fillStyle = COLORS.mountainLight;
          g.fillRect(px + 1, py + 1, 2, 2);
          if (noise > 0.86) {
            g.fillStyle = COLORS.snow;
            g.fillRect(px + 1, py, 1, 1);
          }
        }
      } else {
        g.fillStyle = noise > 0.66 ? COLORS.grassLight : noise > 0.3 ? COLORS.grass : COLORS.grassDark;
        g.fillRect(px, py, CELL, CELL);
        if (noise > 0.94) {
          g.fillStyle = COLORS.flower;
          g.fillRect(px + 2, py + 1, 1, 1);
        }
      }
    }
  }
  return canvas;
}

function drawIcon(g, icon, left, top, overrides) {
  for (let y = 0; y < icon.length; y++) {
    const row = icon[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === ".") continue;
      g.fillStyle = (overrides && overrides[ch]) || ICON_COLORS[ch] || "#ff00ff";
      g.fillRect(left + x, top + y, 1, 1);
    }
  }
}

// Draw the whole region map. frame 0, 1, 2... makes the cursor blink.
export function drawRegionMap(ctx, activeKey, frame = 0) {
  if (!terrainCanvas) terrainCanvas = buildTerrain();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
  ctx.drawImage(terrainCanvas, 0, 0);

  for (const key of Object.keys(LOCATIONS)) {
    const loc = LOCATIONS[key];
    const px = Math.round(loc.x * CELL);
    const py = Math.round(loc.y * CELL);
    // A small shadow under the icon so it stands out on any ground.
    ctx.fillStyle = "rgba(20, 28, 20, 0.35)";
    ctx.fillRect(px - 5, py + 5, 11, 2);
    drawIcon(ctx, ICONS[loc.marker], px - 5, py - 5, loc.roof ? { R: loc.roof } : null);
  }

  const active = LOCATIONS[activeKey] || LOCATIONS.town;
  const ax = Math.round(active.x * CELL);
  const ay = Math.round(active.y * CELL);
  const bright = frame % 2 === 0;
  const bob = bright ? 0 : -1;
  drawIcon(ctx, CURSOR, ax - 3, ay - 13 + bob, bright ? CURSOR_BRIGHT : CURSOR_DIM);
}

let blinkTimer = null;

// The Map menu: show the region and the area the hero is in now.
export function renderMapMenu() {
  const activeKey = callbacks.getActiveMapKey?.() || "town";
  const areaName = maps[activeKey]?.name || "Unknown";
  const content = "<strong>Town Map</strong>" +
    `<div class="region-map-frame">` +
    `<canvas id="region-map" class="region-map" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" aria-label="Map of the region"></canvas>` +
    `</div>` +
    `<div class="region-map-area"><span class="eyebrow">YOU ARE HERE</span><strong>${areaName}</strong></div>` +
    `<p class="region-map-legend">House: town or city. Tree: forest. Flower: meadow. Flag: route.</p>`;
  if (!uiElements.menuStatus) return;

  uiElements.menuStatus.innerHTML = content;
  const canvas = uiElements.menuStatus.querySelector("#region-map");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let frame = 0;
  const draw = () => {
    // Stop the blink when the menu closes or another menu opens.
    if (!canvas.isConnected || uiElements.mainMenu?.hidden) {
      window.clearInterval(blinkTimer);
      blinkTimer = null;
      return;
    }
    drawRegionMap(ctx, activeKey, frame);
    frame += 1;
  };

  window.clearInterval(blinkTimer);
  draw();
  blinkTimer = window.setInterval(draw, BLINK_MS);
}
