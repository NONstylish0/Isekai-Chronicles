import { SAVE_VERSION, TILE_SIZE, MAP_SCENERY_BUFFER } from "./core/constants.js";
import { isValidSavedPosition } from "./world/collision.js";
import { xpRequiredForNextLevel } from "./player.js";
import { questDefinitions } from "./data/quest-data.js";

export function normalizeSaveData(data, player, maps, itemDatabase, questStates) {
  if (!isRecord(data) || data.version !== SAVE_VERSION) return null;

  const playerData = data.player === undefined ? {} : data.player;
  const inventoryData = data.inventory === undefined ? {} : data.inventory;
  const questsData = data.quests === undefined ? {} : data.quests;
  const worldData = data.world === undefined ? {} : data.world;
  if (![playerData, inventoryData, questsData, worldData].every(isRecord)) return null;

  const level = savedInteger(playerData, "level", player.level, 1, 10000);
  const xp = savedInteger(playerData, "xp", player.xp, 0, 1000000000);
  const gold = savedInteger(playerData, "gold", player.gold, 0, 1000000000);
  const maxHp = savedInteger(playerData, "maxHp", player.maxHp, 1, 100000);
  const hp = savedInteger(playerData, "hp", Math.min(player.hp, maxHp === null ? player.maxHp : maxHp), 0, 100000);
  const attackDamage = savedInteger(playerData, "attackDamage", player.attackDamage, 1, 100000);
  if ([level, xp, gold, maxHp, hp, attackDamage].some((value) => value === null)) return null;
  if (xp >= xpRequiredForNextLevel(level) || hp > maxHp) return null;
  // A hero cannot walk around with 0 HP. Treat such a save as "woke up at full health".
  const loadedHp = hp === 0 ? maxHp : hp;

  const mapKey = hasOwn(worldData, "mapKey") ? worldData.mapKey : "town";
  if (typeof mapKey !== "string" || !hasOwn(maps, mapKey)) return null;
  const map = maps[mapKey];
  // Saves made before the scenery buffer have no "buffer" value. Their positions
  // are in the old core coordinates, so move them inward by the buffer size.
  const savedBuffer = hasOwn(worldData, "buffer") ? worldData.buffer : 0;
  if (savedBuffer !== 0 && savedBuffer !== MAP_SCENERY_BUFFER) return null;
  const shiftPixels = (MAP_SCENERY_BUFFER - savedBuffer) * TILE_SIZE;
  const savedX = savedCoordinate(worldData, "x", map.spawn.x - shiftPixels);
  const savedY = savedCoordinate(worldData, "y", map.spawn.y - shiftPixels);
  if (savedX === null || savedY === null) return null;
  let x = savedX + shiftPixels;
  let y = savedY + shiftPixels;
  if (!isValidSavedPosition(map, TILE_SIZE, x, y)) {
    if (savedBuffer === MAP_SCENERY_BUFFER) return null;
    // An old save may now stand on new border scenery. Start it at the map spawn.
    x = map.spawn.x;
    y = map.spawn.y;
  }

  const loadedInventory = {};
  for (const itemId of Object.keys(itemDatabase)) {
    const quantity = savedInteger(inventoryData, itemId, 0, 0, 1000000);
    if (quantity === null) return null;
    loadedInventory[itemId] = quantity;
  }

  const loadedQuests = {};
  for (const [questId, currentState] of Object.entries(questStates)) {
    if (!hasOwn(questsData, questId)) {
      loadedQuests[questId] = { ...currentState };
      continue;
    }

    const savedState = questsData[questId];
    if (!isRecord(savedState)) return null;
    const stageFallback = savedState.status === "completed" ? 2 : 0;
    const questDef = questDefinitions[questId];
    const maxStage = (questDef?.objectives?.length || 3) - 1;
    const stage = savedInteger(savedState, "stage", stageFallback, 0, maxStage);
    if (stage === null) return null;

    const claimedFallback = savedState.status === "completed";
    const rewardsClaimed = hasOwn(savedState, "rewardsClaimed")
      ? savedState.rewardsClaimed
      : claimedFallback;
    const statusFallback = stage > 0
      ? (rewardsClaimed ? "completed" : "active")
      : "available";
    const status = hasOwn(savedState, "status") ? savedState.status : statusFallback;
    if (typeof rewardsClaimed !== "boolean") return null;
    if (!["available", "active", "completed"].includes(status)) return null;
    if (status === "available" && (stage !== 0 || rewardsClaimed)) return null;
    if (status === "active" && rewardsClaimed) return null;
    if (status === "completed" && (stage !== 2 || !rewardsClaimed)) return null;
    loadedQuests[questId] = { status, stage, rewardsClaimed };
  }

  // Optional: the last health center the hero used. A bad or missing value is
  // ignored, so old saves still load.
  let lastHealthCenter = null;
  if (isRecord(data.lastHealthCenter) && typeof data.lastHealthCenter.mapKey === "string" &&
      hasOwn(maps, data.lastHealthCenter.mapKey)) {
    const centerMap = maps[data.lastHealthCenter.mapKey];
    const centerCol = savedInteger(data.lastHealthCenter, "col", -1, 0, centerMap.cols - 1);
    const centerRow = savedInteger(data.lastHealthCenter, "row", -1, 0, centerMap.rows - 1);
    if (centerCol !== null && centerCol >= 0 && centerRow !== null && centerRow >= 0) {
      lastHealthCenter = { mapKey: data.lastHealthCenter.mapKey, col: centerCol, row: centerRow };
    }
  }

  return {
    player: { level, xp, gold, hp: loadedHp, maxHp, attackDamage },
    inventory: loadedInventory,
    quests: loadedQuests,
    world: { mapKey, x, y },
    lastHealthCenter
  };
}

export function applySaveData(player, inventory, questStates, normalized, maps) {
  Object.assign(player, normalized.player);
  player.x = normalized.world.x;
  player.y = normalized.world.y;
  for (const [itemId, quantity] of Object.entries(normalized.inventory)) {
    inventory[itemId] = quantity;
  }
  for (const [questId, state] of Object.entries(normalized.quests)) {
    Object.assign(questStates[questId], state);
  }
  return { mapKey: normalized.world.mapKey, map: maps[normalized.world.mapKey] };
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function savedInteger(source, key, fallback, min, max) {
  if (!hasOwn(source, key)) return fallback;
  const value = source[key];
  if (!Number.isSafeInteger(value) || value < min || value > max) return null;
  return value;
}

function savedCoordinate(source, key, fallback) {
  if (!hasOwn(source, key)) return fallback;
  const value = source[key];
  if (!Number.isFinite(value)) return null;
  return value;
}