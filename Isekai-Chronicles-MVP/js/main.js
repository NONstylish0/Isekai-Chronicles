// Isekai Chronicles - Prototype 0.1
// main.js connects the game modules, draws the world and runs the game loop.

import { TILE_SIZE as TILE, ENCOUNTER_COOLDOWN_SECONDS, MAP_SCENERY_BUFFER } from "./core/constants.js";
import { itemDatabase } from "./data/item-data.js";
import { monsterDatabase } from "./data/monster-data.js";
import { townNpcs } from "./data/npc-data.js";
import { maps } from "./world/maps.js";
import { drawTileSprite, drawPlayerSprite, drawNpcSprite, getPlayerSpriteUrl } from "./sprites.js";
import { createPlayer, awardXp as awardPlayerXp } from "./player.js";
import { createInventory, consumeHealingPotion as consumePotion, consumeItem as consumeInventoryItem } from "./inventory.js";
import { questStates, completeQuest, updateQuestObjectives as updateQuestProgress } from "./quests.js";
import {
  initWorld,
  getActiveMap,
  getActiveMapKey,
  setActiveMapKey,
  reduceCooldowns,
  updatePlayerPosition,
  setEncounterCooldown,
  resetTallGrassDistance
} from "./world.js";
import { setupInput, getMovementVector, getKeys, suppressKey, clearKeys } from "./input.js";
import {
  createSaveData,
  saveProgress as writeSave,
  loadProgress as readSave,
  startNewGame as clearSave
} from "./save.js";
import { normalizeSaveData, applySaveData } from "./save-helpers.js";
import { initUI, uiElements } from "./ui.js";
import {
  updatePlayerProgressUI,
  updateHpUI,
  updateBattlePotionButton,
  showLevelUpNotification,
  showNotice,
  setSaveStatus,
  setLocation,
  setCoordinates,
  setMenuOpen as setMenuOpenUI
} from "./ui-progress.js";
import { renderQuestMenu, renderCharacterMenu, renderInventoryMenu, renderShopMenu, renderSettingsMenu } from "./ui-menus.js";
import { getCameraPosition, setViewScale } from "./world/camera.js";
import { renderMapMenu } from "./map-menu.js";
import * as dialogueModule from "./dialogue.js";
import * as dialogueActions from "./dialogue-actions.js";
import * as combatModule from "./combat.js";
import * as combatActions from "./combat-actions.js";

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");

const player = createPlayer(TILE, getActiveMap().spawn);
const inventory = createInventory();
let menuOpen = false;
let saveSuppressed = false;
let playerFacing = "down";
let walkFrame = 0;
let walkTimer = 0;
// The building service (health center, shop or guild) close enough to use.
let nearbyService = null;
// How close the hero must stand to a building door to use its service.
const SERVICE_RANGE = 26;
// The health center the hero used last. A defeat sends the hero back here.
let lastHealthCenter = null;
// Seconds between the two walk frames while the hero is moving.
const WALK_FRAME_SECONDS = 0.14;

function isBattleOpen() {
  return combatModule.battleState.open;
}

function persistProgress() {
  if (saveSuppressed) return false;
  const battle = combatModule.battleState;
  if (battle.open && battle.outcome !== "victory") return false;

  const saveData = createSaveData(player, inventory, questStates, getActiveMapKey(), maps, itemDatabase, lastHealthCenter);
  return writeSave(saveData, setSaveStatus);
}

function loadSavedProgress() {
  const parsedData = readSave(setSaveStatus);
  if (!parsedData) return false;

  const normalized = normalizeSaveData(parsedData, player, maps, itemDatabase, questStates);
  if (!normalized) {
    setSaveStatus("Invalid save — new game");
    return false;
  }

  const applied = applySaveData(player, inventory, questStates, normalized, maps);
  setActiveMapKey(applied.mapKey);
  lastHealthCenter = normalized.lastHealthCenter;
  setSaveStatus("Loaded");
  return true;
}

function handleNewGame() {
  if (!clearSave(setSaveStatus)) return;
  saveSuppressed = true;
  window.location.reload();
}

function awardXp(amount) {
  const result = awardPlayerXp(player, amount);
  if (!result || (amount <= 0)) return result;

  updatePlayerProgressUI();
  if (result.levelsGained > 0) {
    showLevelUpNotification(result.levelsGained, result.hpIncrease, result.attackIncrease);
  }
  persistProgress();
  return result;
}

function consumeHealingPotion() {
  const result = consumePotion(player, inventory, itemDatabase);
  if (result.used) {
    updateHpUI();
    updateBattlePotionButton();
    if (!isBattleOpen()) persistProgress();
  }
  return result;
}

function completeWalkBeyondTown() {
  const rewards = completeQuest("walkBeyondTown");
  if (!rewards) return;

  player.gold += rewards.goldReward;
  awardXp(rewards.xpReward);
  updatePlayerProgressUI();
  renderQuestMenu();
  persistProgress();
}

function updateQuestObjectives(mapKey) {
  updateQuestProgress(mapKey);
  updatePlayerProgressUI();
}

// Find the closest building service on the current map, within reach.
function findNearbyService() {
  const map = getActiveMap();
  if (!map.services) return null;

  let nearest = null;
  let nearestDistance = SERVICE_RANGE;
  for (const service of map.services) {
    const sx = (service.col + MAP_SCENERY_BUFFER) * TILE + TILE / 2;
    const sy = (service.row + MAP_SCENERY_BUFFER) * TILE + TILE / 2;
    const distance = Math.hypot(player.x - sx, player.y - sy);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = service;
    }
  }
  return nearest;
}

// Show the "Press E" hint when the hero stands in front of a service building.
function updateNearbyService() {
  nearbyService = null;
  if (menuOpen || dialogueModule.dialogueState.open || isBattleOpen()) return;

  nearbyService = findNearbyService();
  if (nearbyService && uiElements.interactionHint) {
    uiElements.interactionHint.hidden = false;
    uiElements.interactionHint.textContent = `Press E to visit the ${nearbyService.name}`;
  }
}

// Use a building service: heal at the health center, buy a potion at the shop
// or read the guild notice board.
function useService(service) {
  if (service.type === "health") {
    player.hp = player.maxHp;
    // Remember this place. A defeat later sends the hero back here.
    lastHealthCenter = {
      mapKey: getActiveMapKey(),
      col: service.col + MAP_SCENERY_BUFFER,
      row: service.row + MAP_SCENERY_BUFFER
    };
    updateHpUI();
    persistProgress();
    dialogueActions.openServiceMessage(service.name, `Welcome back. Your HP is now ${player.hp} / ${player.maxHp}. Come again if you get hurt.`);
    return true;
  }

  if (service.type === "shop") {
    setMenuOpen(true);
    renderShopMenu();
    return true;
  }

  if (service.type === "guild") {
    dialogueActions.openServiceMessage(service.name, `Adventurers' Guild. Member rank: Novice at level ${player.level}. Win battles to earn XP and rise in rank.`);
    return true;
  }

  return false;
}

// Buy one item from the shop list. Seeds change the hero for good; potions
// go into the inventory.
function buyItem(itemId) {
  const item = itemDatabase[itemId];
  if (!item) return { bought: false, message: "This item is not for sale." };
  if (player.gold < item.price) {
    return { bought: false, message: `You need ${item.price} gold for a ${item.name}.` };
  }

  player.gold -= item.price;
  if (item.effect === "attack") {
    player.attackDamage += item.attackAmount;
  } else if (item.effect === "maxHp") {
    player.maxHp += item.hpAmount;
    player.hp += item.hpAmount;
    updateHpUI();
  } else {
    inventory[itemId] = (inventory[itemId] || 0) + 1;
  }

  updatePlayerProgressUI();
  persistProgress();
  return { bought: true, message: `You bought 1 ${item.name} for ${item.price} gold.` };
}

// Use a healing item from the inventory menu.
function useInventoryItem(itemId) {
  const result = consumeInventoryItem(player, inventory, itemDatabase, itemId);
  if (result.used) {
    updateHpUI();
    persistProgress();
  }
  return result;
}

// The hero fell in battle. Wake up at the last health center used.
function handleDefeat() {
  let targetMapKey = "town";
  let targetX = maps.town.spawn.x;
  let targetY = maps.town.spawn.y;
  let notice = "You fell in battle. You wake up in Fantasy Town.";

  if (lastHealthCenter && maps[lastHealthCenter.mapKey]) {
    targetMapKey = lastHealthCenter.mapKey;
    targetX = lastHealthCenter.col * TILE + TILE / 2;
    targetY = lastHealthCenter.row * TILE + TILE / 2;
    notice = "You fell in battle. You wake up at the Health Center.";
  }

  setActiveMapKey(targetMapKey);
  player.x = targetX;
  player.y = targetY;
  player.hp = player.maxHp;

  updateHpUI();
  setLocation(maps[targetMapKey].name);
  setCoordinates(Math.floor(player.x / TILE), Math.floor(player.y / TILE));
  showNotice(notice);
  persistProgress();
}

function setMenuOpen(open) {
  if (isBattleOpen()) return;
  if (dialogueModule.dialogueState.open) return;

  menuOpen = open;
  setMenuOpenUI(open);
  clearKeys();
  if (!open) dialogueModule.updateNearbyNpc(player, getActiveMapKey(), menuOpen);
  if (open) uiElements.menuStatus.textContent = "Choose a menu option.";
}

initUI(
  {
    goldValue: document.querySelector("#gold-value"),
    xpValue: document.querySelector("#xp-value"),
    playerLevelSummary: document.querySelector("#player-level-summary"),
    playerHpSummary: document.querySelector("#player-hp-summary"),
    playerHpBar: document.querySelector("#player-hp-bar"),
    battlePlayerHpSummary: document.querySelector("#battle-player-hp-summary"),
    battlePlayerHpBar: document.querySelector("#battle-player-hp-bar"),
    slimeHpSummary: document.querySelector("#slime-hp-summary"),
    slimeHpBar: document.querySelector("#slime-hp-bar"),
    locationLabel: document.querySelector("#location"),
    coordinatesLabel: document.querySelector("#coordinates"),
    saveStatus: document.querySelector("#save-status"),
    menuStatus: document.querySelector("#menu-status"),
    levelUpNotification: document.querySelector("#level-up-notification"),
    objectiveTitle: document.querySelector(".objective-card strong"),
    objectiveText: document.querySelector(".objective-card p"),
    battleScreen: document.querySelector("#battle-screen"),
    battleMessage: document.querySelector("#battle-message"),
    basicAttackButton: document.querySelector("#basic-attack-button"),
    battlePotionButton: document.querySelector("#battle-potion-button"),
    monsterName: document.querySelector("#monster-name"),
    monsterAvatar: document.querySelector("#monster-avatar"),
    battlePlayerAvatar: document.querySelector(".battle-player-avatar"),
    menuButton: document.querySelector("#menu-button"),
    menuCloseButton: document.querySelector("#menu-close"),
    mainMenu: document.querySelector("#main-menu"),
    interactionHint: document.querySelector("#interaction-hint"),
    dialogueBox: document.querySelector("#dialogue-box"),
    dialogueEyebrow: document.querySelector("#dialogue-eyebrow"),
    dialogueName: document.querySelector("#dialogue-name"),
    dialogueText: document.querySelector("#dialogue-text"),
    dialogueContinue: document.querySelector("#dialogue-continue"),
    dialogueChoices: document.querySelector("#dialogue-choices"),
    questAcceptButton: document.querySelector("#quest-accept"),
    questDeclineButton: document.querySelector("#quest-decline"),
    newGameButton: document.querySelector("[data-new-game]")
  },
  {
    getPlayer: () => player,
    getQuestStates: () => questStates,
    getInventory: () => inventory,
    getItemDatabase: () => itemDatabase,
    getCurrentMonster: () => combatModule.battleState.currentMonster,
    getEnemyHp: () => combatModule.battleState.enemyHp,
    isEnemyTurn: () => combatModule.battleState.enemyTurn,
    getBattleOutcome: () => combatModule.battleState.outcome,
    renderQuestMenu,
    renderCharacterMenu,
    renderInventoryMenu,
    renderSettingsMenu,
    renderMapMenu,
    getActiveMapKey,
    setViewScale,
    startNewGame: handleNewGame,
    acceptQuest: dialogueActions.acceptQuest,
    declineQuest: dialogueActions.declineQuest,
    playerBasicAttack: combatActions.playerBasicAttack,
    useBattlePotion: combatActions.useBattlePotion,
    setMenuOpen,
    saveProgress: persistProgress,
    consumeHealingPotion,
    consumeItem: useInventoryItem,
    buyItem,
    getMenuOpen: () => menuOpen
  }
);

dialogueModule.initDialogue(uiElements, {
  getQuestStates: () => questStates,
  getPlayer: () => player,
  getActiveMapKey,
  getMenuOpen: () => menuOpen,
  updatePlayerProgressUI,
  renderQuestMenu,
  saveProgress: persistProgress,
  onQuestComplete: completeWalkBeyondTown
});

combatModule.initCombat(uiElements, {
  getPlayer: () => player,
  getInventory: () => inventory,
  getItemDatabase: () => itemDatabase,
  getMonsterDatabase: () => monsterDatabase,
  awardXp,
  consumeHealingPotion,
  updateBattlePotionButton,
  onUpdateUI: updateHpUI,
  onSaveProgress: persistProgress,
  onDefeat: handleDefeat,
  onBattleEnd: () => {
    clearKeys();
    setEncounterCooldown(ENCOUNTER_COOLDOWN_SECONDS);
    resetTallGrassDistance();
    dialogueModule.updateNearbyNpc(player, getActiveMapKey(), menuOpen);
  }
});

initWorld({
  getPlayer: () => player,
  getDialogueOpen: dialogueActions.isDialogueOpen,
  getMenuOpen: () => menuOpen,
  getBattleOpen: isBattleOpen,
  getMovementVector,
  getKeys,
  suppressKeys: (keySet) => keySet.forEach((key) => suppressKey(key)),
  clearKeys,
  closeDialogue: dialogueActions.closeDialogue,
  startBattle: (encounterTable) => combatModule.startBattle(encounterTable),
  onMapTransition: (targetMap) => setLocation(targetMap.name),
  updateQuestObjectives,
  saveProgress: persistProgress
});

setupInput({
  isBattleOpen,
  isDialogueOpen: dialogueActions.isDialogueOpen,
  getMenuOpen: () => menuOpen,
  setMenuOpen,
  closeDialogue: dialogueActions.closeDialogue,
  advanceDialogue: dialogueActions.advanceDialogue,
  openDialogue: () => {
    if (nearbyService && useService(nearbyService)) return;
    dialogueActions.openDialogue(player, getActiveMapKey(), menuOpen);
  },
  saveProgress: persistProgress
});

function render(timestamp) {
  const frame = Math.floor((timestamp || 0) / 520) % 2;
  const activeMap = getActiveMap();
  const viewW = canvas.width;
  const viewH = canvas.height;
  // One shared camera function, so the Settings view option changes the view.
  // camera.width and camera.height are the visible part in world pixels.
  const camera = getCameraPosition(player, activeMap, TILE, viewW, viewH);
  const cameraX = camera.x;
  const cameraY = camera.y;
  const viewWorldW = camera.width;
  const viewWorldH = camera.height;

  // Paint the whole screen dark first. This is what shows where the view goes
  // past the edge of the map, because the camera stays on the hero.
  ctx.fillStyle = "#0d1511";
  ctx.fillRect(0, 0, viewW, viewH);
  // Zoom: stretch the visible part of the world to fill the whole screen.
  // A bigger view scale shows more world pixels, so everything looks smaller.
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.scale(viewW / viewWorldW, viewH / viewWorldH);

  const startCol = Math.floor(cameraX / TILE);
  const endCol = Math.ceil((cameraX + viewWorldW) / TILE);
  const startRow = Math.floor(cameraY / TILE);
  const endRow = Math.ceil((cameraY + viewWorldH) / TILE);

  for (let row = startRow; row < endRow; row++) {
    for (let col = startCol; col < endCol; col++) {
      const tile = activeMap.world[row]?.[col];
      if (tile) {
        const tileX = Math.floor(col * TILE - cameraX);
        const tileY = Math.floor(row * TILE - cameraY);
        const ground = activeMap.ground?.[row]?.[col];
        if (ground && ground !== tile) {
          drawTileSprite(ctx, ground, tileX, tileY, col, row, frame);
        }
        drawTileSprite(ctx, tile, tileX, tileY, col, row, frame);
      }
    }
  }

  // Draw the hero and townsfolk from top to bottom, so the one in front overlaps.
  const actors = [];
  if (getActiveMapKey() === "town") {
    for (const npc of townNpcs) {
      actors.push({ x: npc.col * TILE + TILE / 2, y: npc.row * TILE + TILE / 2, color: npc.color });
    }
  }
  actors.push({ x: player.x, y: player.y, color: null });
  actors.sort((a, b) => a.y - b.y);

  for (const actor of actors) {
    const ax = Math.round(actor.x - cameraX);
    const ay = Math.round(actor.y - cameraY);
    ctx.fillStyle = "#1c4027";
    ctx.fillRect(ax - 6, ay + 4, 12, 3);
    if (actor.color) {
      drawNpcSprite(ctx, ax, ay, actor.color);
    } else {
      drawPlayerSprite(ctx, ax, ay, playerFacing, walkFrame);
    }
  }
  ctx.restore();
}

function update(dt) {
  const move = getMovementVector();
  if (move.dx < 0) playerFacing = "left";
  else if (move.dx > 0) playerFacing = "right";
  else if (move.dy < 0) playerFacing = "up";
  else if (move.dy > 0) playerFacing = "down";
  reduceCooldowns(dt);
  const moveResult = updatePlayerPosition(dt);
  if (moveResult && moveResult.moved > 0) {
    // Switch between the two walk frames while the hero moves.
    walkTimer += dt;
    if (walkTimer >= WALK_FRAME_SECONDS) {
      walkTimer = 0;
      walkFrame = walkFrame === 0 ? 1 : 0;
    }
  } else {
    walkFrame = 0;
    walkTimer = 0;
  }
  dialogueModule.updateNearbyNpc(player, getActiveMapKey(), menuOpen);
  updateNearbyService();
  setCoordinates(Math.floor(player.x / TILE), Math.floor(player.y / TILE));
}

let previousTime = 0;
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - previousTime) / 1000 || 0, 0.05);
  previousTime = timestamp;
  update(dt);
  render(timestamp);
  requestAnimationFrame(gameLoop);
}

// Show the hero sprite in the small top-left card.
const cardAvatar = document.querySelector(".avatar");
if (cardAvatar) cardAvatar.style.backgroundImage = `url(${getPlayerSpriteUrl("down")})`;

loadSavedProgress();
setLocation(getActiveMap().name);
setCoordinates(Math.floor(player.x / TILE), Math.floor(player.y / TILE));
updatePlayerProgressUI();
dialogueModule.updateNearbyNpc(player, getActiveMapKey(), menuOpen);
requestAnimationFrame(gameLoop);
