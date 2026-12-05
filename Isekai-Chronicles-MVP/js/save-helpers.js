import { SAVE_VERSION, TILE_SIZE } from "./core/constants.js";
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

  const mapKey = hasOwn(worldData, "mapKey") ? worldData.mapKey : "meadow";
  if (typeof mapKey !== "string" || !hasOwn(maps, mapKey)) return null;
  const map = maps[mapKey];
  const x = savedCoordinate(worldData, "x", map.spawn.x);
  const y = savedCoordinate(worldData, "y", map.spawn.y);
  if (x === null || y === null || !isValidSavedPosition(map, TILE_SIZE, x, y)) return null;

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

  return {
    player: { level, xp, gold, hp, maxHp, attackDamage },
    inventory: loadedInventory,
    quests: loadedQuests,
    world: { mapKey, x, y }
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