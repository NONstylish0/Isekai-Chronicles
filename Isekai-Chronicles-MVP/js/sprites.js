// Isekai Chronicles - picks the tile to draw for each thing in the game.
//
// All art lives in tileset.js. This file only says which tile name belongs to
// each map tile, hero facing, townsperson and monster. To add a new tile type,
// add its grid to TILES in tileset.js, then add its name here.

import { drawTile, getTileUrl, TILES } from "./tileset.js";

// Map tile type -> list of tile names in the tile set.
// When a type has more than one tile, the game picks one for each map cell.
const TILE_VARIANTS = {
  grass: ["grass_1", "grass_2", "grass_3", "grass_4"],
  darkgrass: ["darkgrass_1", "darkgrass_2"],
  tallgrass: ["tallgrass_1", "tallgrass_2"],
  path: ["path_1", "path_2"],
  flower: ["flower_1", "flower_2", "flower_3"],
  tree: ["tree_1", "tree_2"],
  bush: ["bush_1", "bush_2"],
  rock: ["rock_1"],
  cliff: ["cliff_1"],
  shore: ["shore_1"],
  water: ["water_1", "water_2"],
  river: ["river_1", "river_2"],
  bridge: ["bridge_1"],
  stonewall: ["stonewall_1"],
  fence: ["fence_1"],
  fenceV: ["fence_v"],
  sign_health: ["sign_health"],
  sign_shop: ["sign_shop"],
  sign_guild: ["sign_guild"],
  roof: ["roof_1"],
  wall: ["wall_1"],
  window: ["window_1"],
  door: ["door_1"],
  // Service buildings with their own look.
  roof_health: ["roof_health"],
  wall_health: ["wall_health"],
  window_health: ["window_health"],
  door_health: ["door_health"],
  roof_guild: ["roof_guild"],
  wall_guild: ["wall_guild"],
  window_guild: ["window_guild"],
  door_guild: ["door_guild"],
  roof_shop: ["roof_shop"],
  wall_shop: ["wall_shop"],
  window_shop: ["window_shop"],
  door_shop: ["door_shop"]
};

// Tile types with frames that play in order over time (like the water frames).
const ANIMATED_TILES = new Set(["water", "river", "tallgrass"]);

// Pick a tile variant for a map cell. The hash mixes the column and the row,
// so variants look scattered and no zebra pattern shows on the map.
function pickVariant(list, col, row) {
  if (list.length === 1) return list[0];
  const hash = Math.imul(col + 1, 73856093) ^ Math.imul(row + 1, 19349663);
  return list[Math.abs(hash) % list.length];
}

// Draw one map tile (16x16) at screen pixel (px, py). Returns false for unknown types.
export function drawTileSprite(ctx, type, px, py, col = 0, row = 0, frame = 0) {
  const list = TILE_VARIANTS[type];
  if (!list) return false;
  const name = ANIMATED_TILES.has(type)
    ? list[frame % list.length]
    : pickVariant(list, col, row);
  return drawTile(ctx, name, px, py);
}

// ---------- Hero ----------

// Two frames for each facing: [neutral frame, walk step frame].
const HERO_TILES = {
  down: ["hero_down", "hero_down_2"],
  up: ["hero_up", "hero_up_2"],
  left: ["hero_left", "hero_left_2"],
  right: ["hero_right", "hero_right_2"]
};

// Draw the hero. (px, py) is the player's center on the screen.
// step is 0 for the neutral frame and 1 for the walk step frame.
export function drawPlayerSprite(ctx, px, py, facing = "down", step = 0) {
  const frames = HERO_TILES[facing] || HERO_TILES.down;
  const name = frames[step % frames.length];
  drawTile(ctx, name, Math.round(px) - 8, Math.round(py) - 12);
}

// A PNG data URL of a hero tile, used for the HUD and battle avatars.
export function getPlayerSpriteUrl(facing = "down", step = 0) {
  const frames = HERO_TILES[facing] || HERO_TILES.down;
  return getTileUrl(frames[step % frames.length]);
}

// ---------- Townsfolk ----------

// Each townsperson has a tunic color in data/npc-data.js. That color picks their tile.
const NPC_TILES_BY_COLOR = {
  "#c88bd1": "npc_mira",
  "#83b9d8": "npc_rowan",
  "#d6b06d": "npc_elian",
  "#c9a36b": "npc_tomas",
  "#8fc79a": "npc_lena"
};

export function drawNpcSprite(ctx, px, py, tunicColor) {
  const color = String(tunicColor || "").toLowerCase();
  const name = NPC_TILES_BY_COLOR[color] || "npc_elian";
  drawTile(ctx, name, Math.round(px) - 8, Math.round(py) - 12);
}

// ---------- Monsters ----------

// The "visual" name in data/monster-data.js -> tile name in the tile set.
const MONSTER_TILES = {
  "monster-slime": "monster_slime",
  "monster-goblin": "monster_goblin",
  "monster-wolf": "monster_wolf",
  "monster-direwolf": "monster_direwolf",
  "monster-wisp": "monster_wisp",
  "monster-troll": "monster_troll",
  "monster-boar": "monster_boar",
  "monster-spider": "monster_spider",
  "monster-treant": "monster_treant"
};

// A PNG data URL of a monster tile, used for the battle screen avatar.
export function getMonsterSpriteUrl(visual) {
  const name = MONSTER_TILES[visual];
  return name ? getTileUrl(name) : "";
}

// Exposed for tests and tools.
export const SPRITE_DATA = {
  tiles: TILE_VARIANTS,
  hero: HERO_TILES,
  npcs: NPC_TILES_BY_COLOR,
  monsters: MONSTER_TILES,
  tileSet: TILES
};
