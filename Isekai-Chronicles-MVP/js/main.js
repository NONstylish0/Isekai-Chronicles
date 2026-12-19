// Isekai Chronicles - Prototype 0.1
// main.js connects the game modules, draws the world and runs the game loop.

import { TILE_SIZE as TILE, ENCOUNTER_COOLDOWN_SECONDS } from "./core/constants.js";
import { itemDatabase } from "./data/item-data.js";
import { monsterDatabase } from "./data/monster-data.js";
import { townNpcs } from "./data/npc-data.js";
import { maps } from "./world/maps.js";
import { drawTileSprite, drawPlayerSprite, drawNpcSprite, getPlayerSpriteUrl } from "./sprites.js";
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
let playerFacing = "down";
let walkFrame = 0;
let walkTimer = 0;
// Seconds between the two walk frames while the hero is moving.
const WALK_FRAME_SECONDS = 0.14;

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
    battlePlayerAvatar: document.querySelector(".battle-player-avatar"),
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

function render(timestamp) {
  const frame = Math.floor((timestamp || 0) / 520) % 2;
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
