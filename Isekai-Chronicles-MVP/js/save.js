import { SAVE_VERSION, SAVE_STORAGE_KEY, MAP_SCENERY_BUFFER } from "./core/constants.js";

export function createSaveData(player, inventory, questStates, activeMapKey, maps, itemDatabase, lastHealthCenter = null) {
  const savedInventory = {};
  for (const itemId of Object.keys(itemDatabase)) {
    savedInventory[itemId] = inventory[itemId] || 0;
  }

  const savedQuests = {};
  for (const [questId, state] of Object.entries(questStates)) {
    savedQuests[questId] = { ...state };
  }

  return {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    player: {
      level: player.level,
      xp: player.xp,
      hp: player.hp,
      maxHp: player.maxHp,
      gold: player.gold,
      attackDamage: player.attackDamage
    },
    inventory: savedInventory,
    quests: savedQuests,
    world: {
      mapKey: activeMapKey,
      x: player.x,
      y: player.y,
      buffer: MAP_SCENERY_BUFFER
    },
    lastHealthCenter: lastHealthCenter
      ? { mapKey: lastHealthCenter.mapKey, col: lastHealthCenter.col, row: lastHealthCenter.row }
      : null
  };
}

export function saveProgress(saveData, setSaveStatus) {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(saveData));
    setSaveStatus("Saved");
    return true;
  } catch (error) {
    console.error("Could not save game progress.", error);
    setSaveStatus("Storage unavailable");
    return false;
  }
}

export function loadProgress(setSaveStatus) {
  let serialized;
  try {
    serialized = window.localStorage.getItem(SAVE_STORAGE_KEY);
  } catch (error) {
    console.error("Could not read saved game progress.", error);
    setSaveStatus("Storage unavailable");
    return null;
  }

  if (serialized === null) {
    setSaveStatus("New game");
    return null;
  }

  let parsedData;
  try {
    parsedData = JSON.parse(serialized);
  } catch (error) {
    console.error("Saved game data is not valid JSON.", error);
    setSaveStatus("Invalid save — new game");
    return null;
  }

  return parsedData;
}

export function startNewGame(setSaveStatus) {
  if (!window.confirm("Start a new game and delete the saved progress? This cannot be undone.")) {
    setSaveStatus("Reset cancelled");
    return false;
  }

  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch (error) {
    console.error("Could not clear the saved game.", error);
    setSaveStatus("Storage unavailable");
    return false;
  }
  return true;
}