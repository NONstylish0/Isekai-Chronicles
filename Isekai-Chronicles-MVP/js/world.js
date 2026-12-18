import { maps } from "./world/maps.js";
import { canOccupy } from "./world/collision.js";
import { getCameraPosition } from "./world/camera.js";
import { shouldCheckEncounter } from "./world/encounters.js";
import { TILE_SIZE, PLAYER_SPEED, CANVAS_WIDTH, CANVAS_HEIGHT } from "./core/constants.js";

let worldState = {
  activeMapKey: "town",
  activeMap: maps.town,
  transitionCooldown: 0,
  encounterCooldown: 0,
  tallGrassDistance: 0
};

let callbacks = {
  getPlayer: null,
  getDialogueOpen: null,
  getMenuOpen: null,
  getBattleOpen: null,
  getMovementVector: null,
  getKeys: null,
  suppressKeys: null,
  clearKeys: null,
  closeDialogue: null,
  updateQuestObjectives: null,
  setSaveStatus: null,
  saveProgress: null,
  startBattle: null,
  onMapTransition: null
};

export function initWorld(cb) {
  Object.assign(callbacks, cb);
  worldState.activeMap = maps[worldState.activeMapKey];
}

export function getWorldState() {
  return { ...worldState };
}

export function getActiveMap() {
  return worldState.activeMap;
}

export function getActiveMapKey() {
  return worldState.activeMapKey;
}

export function setActiveMapKey(mapKey) {
  if (!maps[mapKey]) return false;
  worldState.activeMapKey = mapKey;
  worldState.activeMap = maps[mapKey];
  return true;
}

export function getTransitionCooldown() {
  return worldState.transitionCooldown;
}

export function getEncounterCooldown() {
  return worldState.encounterCooldown;
}

export function getTallGrassDistance() {
  return worldState.tallGrassDistance;
}

export function setTransitionCooldown(value) {
  worldState.transitionCooldown = value;
}

export function setEncounterCooldown(value) {
  worldState.encounterCooldown = value;
}

export function setTallGrassDistance(value) {
  worldState.tallGrassDistance = value;
}

export function reduceCooldowns(dt) {
  if (worldState.transitionCooldown > 0) {
    worldState.transitionCooldown = Math.max(0, worldState.transitionCooldown - dt);
  }
  if (worldState.encounterCooldown > 0) {
    worldState.encounterCooldown = Math.max(0, worldState.encounterCooldown - dt);
  }
}

export function addTallGrassDistance(distance) {
  worldState.tallGrassDistance += distance;
}

export function resetTallGrassDistance() {
  worldState.tallGrassDistance = 0;
}

export function updatePlayerPosition(dt) {
  if (callbacks.getDialogueOpen?.() || callbacks.getMenuOpen?.() || callbacks.getBattleOpen?.()) return;

  const player = callbacks.getPlayer();
  const { dx, dy } = callbacks.getMovementVector?.() || { dx: 0, dy: 0 };

  const stepX = dx * PLAYER_SPEED * dt;
  const stepY = dy * PLAYER_SPEED * dt;

  const previousX = player.x;
  const previousY = player.y;

  if (canOccupy(worldState.activeMap, TILE_SIZE, player, player.x + stepX, player.y)) {
    player.x += stepX;
  }
  if (canOccupy(worldState.activeMap, TILE_SIZE, player, player.x, player.y + stepY)) {
    player.y += stepY;
  }

  checkMapTransition();
  checkEncounters(previousX, previousY);
  
  return { moved: Math.hypot(player.x - previousX, player.y - previousY) };
}

function checkMapTransition() {
  if (callbacks.getBattleOpen?.()) return;
  if (worldState.transitionCooldown > 0) return;

  const player = callbacks.getPlayer();
  const col = Math.floor(player.x / TILE_SIZE);
  const row = Math.floor(player.y / TILE_SIZE);

  for (const exit of worldState.activeMap.exits) {
    if (row === exit.row && col >= exit.colMin && col <= exit.colMax) {
      if (callbacks.getDialogueOpen?.()) callbacks.closeDialogue?.();
      
      const targetMap = maps[exit.target];
      callbacks.suppressKeys?.(callbacks.getKeys?.());
      callbacks.clearKeys?.();
      worldState.transitionCooldown = 0.5;
      worldState.activeMapKey = exit.target;
      worldState.activeMap = targetMap;
      player.x = exit.spawn.x;
      player.y = exit.spawn.y;

      if (callbacks.onMapTransition) callbacks.onMapTransition(targetMap);
      if (callbacks.updateQuestObjectives) callbacks.updateQuestObjectives(exit.target);
      if (callbacks.saveProgress) callbacks.saveProgress();

      return;
    }
  }
}

function checkEncounters(previousX, previousY) {
  if (callbacks.getBattleOpen?.() || callbacks.getMenuOpen?.() || callbacks.getDialogueOpen?.()) return;

  const encounterTable = worldState.activeMap.encounterTable;
  if (!encounterTable) return;

  const player = callbacks.getPlayer();
  const moved = Math.hypot(player.x - previousX, player.y - previousY);
  if (moved <= 0) return;

  const col = Math.floor(player.x / TILE_SIZE);
  const row = Math.floor(player.y / TILE_SIZE);
  const tile = worldState.activeMap.world[row]?.[col];

  if (tile === "tallgrass") {
    worldState.tallGrassDistance += moved;
    if (shouldCheckEncounter(worldState.tallGrassDistance, worldState.encounterCooldown)) {
      worldState.tallGrassDistance = 0;
      callbacks.startBattle?.(encounterTable);
    }
  } else {
    worldState.tallGrassDistance = 0;
  }
}

export function getCamera() {
  const player = callbacks.getPlayer();
  return getCameraPosition(player, worldState.activeMap, TILE_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT);
}