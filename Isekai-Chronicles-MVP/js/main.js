// Isekai Chronicles - Prototype 0.1
// main.js connects the game modules, draws the world and runs the game loop.

import { TILE_SIZE as TILE, ENCOUNTER_COOLDOWN_SECONDS } from "./core/constants.js";
import { itemDatabase } from "./data/item-data.js";
import { monsterDatabase } from "./data/monster-data.js";
import { townNpcs } from "./data/npc-data.js";
import { maps } from "./world/maps.js";
import { createPlayer, awardXp as awardPlayerXp } from "./player.js";
import { createInventory, consumeHealingPotion as consumePotion } from "./inventory.js";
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
  setSaveStatus,
  setLocation,
  setCoordinates,
  setMenuOpen as setMenuOpenUI
} from "./ui-progress.js";
import { renderQuestMenu, renderCharacterMenu, renderInventoryMenu } from "./ui-menus.js";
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

function isBattleOpen() {
  return combatModule.battleState.open;
}

function persistProgress() {
  if (saveSuppressed) return false;
  const battle = combatModule.battleState;
  if (battle.open && battle.outcome !== "victory") return false;

  const saveData = createSaveData(player, inventory, questStates, getActiveMapKey(), maps, itemDatabase);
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

function setMenuOpen(open) {
  if (isBattleOpen()) return;
  if (dialogueModule.dialogueState.open) return;

  menuOpen = open;
  setMenuOpenUI(open);
  clearKeys();
  if (!open) dialogueModule.updateNearbyNpc(player, getActiveMapKey(), menuOpen);
  if (open) uiElements.menuStatus.textContent = "Placeholder menu";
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
    battleReturnButton: document.querySelector("#battle-return-button"),
    monsterName: document.querySelector("#monster-name"),
    monsterAvatar: document.querySelector("#monster-avatar"),
    menuButton: document.querySelector("#menu-button"),
    footerMenuButton: document.querySelector("#menu-button-footer"),
    menuCloseButton: document.querySelector("#menu-close"),
    mainMenu: document.querySelector("#main-menu"),
    interactionHint: document.querySelector("#interaction-hint"),
    dialogueBox: document.querySelector("#dialogue-box"),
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
    startNewGame: handleNewGame,
    acceptQuest: dialogueActions.acceptQuest,
    declineQuest: dialogueActions.declineQuest,
    playerBasicAttack: combatActions.playerBasicAttack,
    useBattlePotion: combatActions.useBattlePotion,
    endBattle: combatActions.endBattle,
    setMenuOpen,
    saveProgress: persistProgress,
    consumeHealingPotion,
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
  openDialogue: () => dialogueActions.openDialogue(player, getActiveMapKey(), menuOpen),
  saveProgress: persistProgress
});

function drawTile(type, x, y) {
  if (type === "grass") {
    ctx.fillStyle = "#79a85a"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#86b665"; ctx.fillRect(x + 3, y + 4, 2, 2);
    ctx.fillRect(x + 11, y + 10, 2, 2);
  } else if (type === "darkgrass") {
    ctx.fillStyle = "#4d7548"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#5a8452"; ctx.fillRect(x + 4, y + 3, 2, 2);
    ctx.fillRect(x + 12, y + 9, 2, 2);
    ctx.fillStyle = "#426b40"; ctx.fillRect(x + 8, y + 12, 2, 2);
  } else if (type === "water") {
    ctx.fillStyle = "#4f8fb8"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#74b3d6"; ctx.fillRect(x + 2, y + 4, 6, 2);
    ctx.fillRect(x + 9, y + 11, 5, 2);
    ctx.fillStyle = "#3d7ca2"; ctx.fillRect(x + 5, y + 8, 4, 2);
  } else if (type === "tallgrass") {
    ctx.fillStyle = "#557d43"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#87ad55";
    ctx.fillRect(x + 2, y + 10, 2, 6);
    ctx.fillRect(x + 6, y + 7, 2, 9);
    ctx.fillRect(x + 10, y + 9, 2, 7);
    ctx.fillStyle = "#3f7042";
    ctx.fillRect(x + 4, y + 12, 2, 4);
    ctx.fillRect(x + 12, y + 6, 2, 10);
  } else if (type === "path") {
    ctx.fillStyle = "#b6a878"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#c6b98b"; ctx.fillRect(x + 2, y + 3, 3, 2);
    ctx.fillRect(x + 10, y + 11, 3, 2);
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
  } else if (type === "building") {
    ctx.fillStyle = "#6f5742"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#a78a62"; ctx.fillRect(x + 2, y + 2, 12, 12);
    ctx.fillStyle = "#5b4535"; ctx.fillRect(x + 5, y + 5, 6, 9);
    ctx.fillStyle = "#c0a477"; ctx.fillRect(x + 3, y + 3, 10, 2);
  } else if (type === "stonewall") {
    ctx.fillStyle = "#79a85a"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#86b665"; ctx.fillRect(x + 3, y + 1, 2, 2); ctx.fillRect(x + 11, y + 1, 2, 2);
    ctx.fillStyle = "#6f7668"; ctx.fillRect(x, y + 3, TILE, 10);
    ctx.fillStyle = "#9aa08f";
    ctx.fillRect(x + 1, y + 4, 6, 3); ctx.fillRect(x + 8, y + 4, 7, 3);
    ctx.fillRect(x + 3, y + 8, 6, 3); ctx.fillRect(x + 10, y + 8, 5, 3);
    ctx.fillRect(x, y + 11, 7, 2); ctx.fillRect(x + 8, y + 11, 8, 2);
    ctx.fillStyle = "#c2c7b4"; ctx.fillRect(x, y + 3, TILE, 1);
    ctx.fillStyle = "#4c5247"; ctx.fillRect(x, y + 13, TILE, 2);
  } else if (type === "fence") {
    ctx.fillStyle = "#79a85a"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#86b665"; ctx.fillRect(x + 4, y + 2, 2, 2); ctx.fillRect(x + 11, y + 13, 2, 2);
    ctx.fillStyle = "#6d5133"; ctx.fillRect(x + 2, y + 3, 3, 11); ctx.fillRect(x + 11, y + 3, 3, 11);
    ctx.fillStyle = "#a37f52"; ctx.fillRect(x + 2, y + 3, 3, 2); ctx.fillRect(x + 11, y + 3, 3, 2);
    ctx.fillStyle = "#8a6a45"; ctx.fillRect(x, y + 6, TILE, 2); ctx.fillRect(x, y + 10, TILE, 2);
    ctx.fillStyle = "#b08a5c"; ctx.fillRect(x, y + 6, TILE, 1); ctx.fillRect(x, y + 10, TILE, 1);
  } else if (type === "cliff") {
    ctx.fillStyle = "#4d7548"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#5c6157"; ctx.fillRect(x, y, TILE, 13);
    ctx.fillStyle = "#7b8172";
    ctx.fillRect(x + 1, y + 1, 6, 5); ctx.fillRect(x + 8, y + 1, 7, 4); ctx.fillRect(x + 4, y + 7, 7, 4);
    ctx.fillStyle = "#a9ad9a";
    ctx.fillRect(x + 1, y + 1, 6, 1); ctx.fillRect(x + 8, y + 1, 7, 1); ctx.fillRect(x + 4, y + 7, 7, 1);
    ctx.fillStyle = "#43473f"; ctx.fillRect(x, y + 12, TILE, 2); ctx.fillRect(x + 12, y + 5, 2, 4);
    ctx.fillStyle = "#3d6b3c"; ctx.fillRect(x + 1, y + 14, 5, 2); ctx.fillRect(x + 10, y + 13, 4, 2);
  } else if (type === "river") {
    ctx.fillStyle = "#3f7fa8"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#6fb0d4"; ctx.fillRect(x + 2, y + 3, 6, 2); ctx.fillRect(x + 9, y + 10, 5, 2);
    ctx.fillStyle = "#2f6b92"; ctx.fillRect(x + 5, y + 8, 5, 2); ctx.fillRect(x + 11, y + 5, 3, 2);
    ctx.fillStyle = "#9fd2ea"; ctx.fillRect(x + 3, y + 3, 2, 1); ctx.fillRect(x + 10, y + 10, 2, 1);
  } else if (type === "shore") {
    ctx.fillStyle = "#c2b482"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#d8ca9b"; ctx.fillRect(x + 2, y + 3, 4, 2); ctx.fillRect(x + 9, y + 10, 4, 2);
    ctx.fillStyle = "#a5976a"; ctx.fillRect(x + 6, y + 7, 3, 2); ctx.fillRect(x + 12, y + 4, 3, 2);
    ctx.fillStyle = "#e4d8ae"; ctx.fillRect(x + 3, y + 12, 3, 2);
  } else if (type === "bridge") {
    ctx.fillStyle = "#3f7fa8"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#6fb0d4"; ctx.fillRect(x + 2, y + 3, 5, 1);
    ctx.fillStyle = "#a97f4f"; ctx.fillRect(x, y + 2, TILE, 12);
    ctx.fillStyle = "#7a5733";
    ctx.fillRect(x, y + 2, TILE, 1); ctx.fillRect(x, y + 6, TILE, 1);
    ctx.fillRect(x, y + 10, TILE, 1); ctx.fillRect(x, y + 13, TILE, 1);
    ctx.fillStyle = "#c49a66";
    ctx.fillRect(x + 2, y + 3, 3, 3); ctx.fillRect(x + 7, y + 3, 4, 3);
    ctx.fillRect(x + 3, y + 7, 4, 3); ctx.fillRect(x + 12, y + 7, 3, 3); ctx.fillRect(x + 8, y + 11, 4, 2);
    ctx.fillStyle = "#5f4227"; ctx.fillRect(x, y + 2, 2, 12); ctx.fillRect(x + TILE - 2, y + 2, 2, 12);
  } else if (type === "bush") {
    ctx.fillStyle = "#557d43"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#3c6b3c"; ctx.fillRect(x + 1, y + 4, 14, 9); ctx.fillRect(x + 3, y + 2, 10, 12);
    ctx.fillStyle = "#5c8f4c";
    ctx.fillRect(x + 4, y + 3, 4, 3); ctx.fillRect(x + 10, y + 5, 3, 3); ctx.fillRect(x + 2, y + 6, 3, 3);
    ctx.fillStyle = "#2c5230"; ctx.fillRect(x + 1, y + 11, 14, 2); ctx.fillRect(x + 6, y + 3, 2, 2);
  }
}

function render() {
  const activeMap = getActiveMap();
  const viewW = canvas.width;
  const viewH = canvas.height;
  const cameraX = Math.max(0, Math.min(player.x - viewW / 2, activeMap.cols * TILE - viewW));
  const cameraY = Math.max(0, Math.min(player.y - viewH / 2, activeMap.rows * TILE - viewH));

  ctx.clearRect(0, 0, viewW, viewH);
  const startCol = Math.floor(cameraX / TILE);
  const endCol = Math.ceil((cameraX + viewW) / TILE);
  const startRow = Math.floor(cameraY / TILE);
  const endRow = Math.ceil((cameraY + viewH) / TILE);

  for (let row = startRow; row < endRow; row++) {
    for (let col = startCol; col < endCol; col++) {
      if (activeMap.world[row] && activeMap.world[row][col]) {
        drawTile(activeMap.world[row][col], Math.floor(col * TILE - cameraX), Math.floor(row * TILE - cameraY));
      }
    }
  }

  if (getActiveMapKey() === "town") {
    for (const npc of townNpcs) {
      const npcX = Math.round(npc.col * TILE + TILE / 2 - cameraX);
      const npcY = Math.round(npc.row * TILE + TILE / 2 - cameraY);
      ctx.fillStyle = "#263a2a";
      ctx.fillRect(npcX - 5, npcY + 4, 10, 3);
      ctx.fillStyle = npc.color;
      ctx.fillRect(npcX - 4, npcY - 6, 8, 10);
      ctx.fillStyle = "#d9b88b";
      ctx.fillRect(npcX - 3, npcY - 10, 6, 5);
      ctx.fillStyle = "#49372e";
      ctx.fillRect(npcX - 4, npcY - 11, 8, 3);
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

function update(dt) {
  reduceCooldowns(dt);
  updatePlayerPosition(dt);
  dialogueModule.updateNearbyNpc(player, getActiveMapKey(), menuOpen);
  setCoordinates(Math.floor(player.x / TILE), Math.floor(player.y / TILE));
}

let previousTime = 0;
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - previousTime) / 1000 || 0, 0.05);
  previousTime = timestamp;
  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}

loadSavedProgress();
setLocation(getActiveMap().name);
setCoordinates(Math.floor(player.x / TILE), Math.floor(player.y / TILE));
updatePlayerProgressUI();
dialogueModule.updateNearbyNpc(player, getActiveMapKey(), menuOpen);
requestAnimationFrame(gameLoop);
