import { selectEncounterMonster } from "./world/encounters.js";
import { startBattleUI } from "./ui-battle.js";

export const battleState = {
  open: false,
  session: 0,
  enemyTurn: false,
  outcome: null,
  currentMonster: null,
  enemyHp: 18,
  rewardsClaimed: false,
  encounterCooldown: 0,
  tallGrassDistance: 0
};

export const battleUI = {
  battleScreen: null,
  battleMessage: null,
  basicAttackButton: null,
  battlePotionButton: null,
  monsterName: null,
  monsterAvatar: null
};

export const callbacks = {
  onBattleEnd: null,
  onDefeat: null,
  onUpdateUI: null,
  onSaveProgress: null,
  updateBattlePotionButton: null,
  getPlayer: null,
  getInventory: null,
  getItemDatabase: null,
  getMonsterDatabase: null,
  awardXp: null,
  consumeHealingPotion: null
};

export function initCombat(uiElements, cb) {
  Object.assign(battleUI, uiElements);
  Object.assign(callbacks, cb);
  resetBattleState();
}

function resetBattleState() {
  battleState.open = false;
  battleState.enemyTurn = false;
  battleState.outcome = null;
  battleState.currentMonster = null;
  battleState.enemyHp = 18;
  battleState.rewardsClaimed = false;
  battleState.encounterCooldown = 0;
  battleState.tallGrassDistance = 0;
}

export function getBattleState() {
  return { ...battleState };
}

export function setEncounterCooldown(seconds) {
  battleState.encounterCooldown = seconds;
}

export function getEncounterCooldown() {
  return battleState.encounterCooldown;
}

export function reduceEncounterCooldown(dt) {
  if (battleState.encounterCooldown > 0) {
    battleState.encounterCooldown = Math.max(0, battleState.encounterCooldown - dt);
  }
}

export function addTallGrassDistance(distance) {
  battleState.tallGrassDistance += distance;
}

export function getTallGrassDistance() {
  return battleState.tallGrassDistance;
}

export function resetTallGrassDistance() {
  battleState.tallGrassDistance = 0;
}

export function startBattle(encounterTable) {
  if (battleState.open) return false;

  const monsterDatabase = callbacks.getMonsterDatabase();
  battleState.currentMonster = selectEncounterMonster(encounterTable);
  if (!battleState.currentMonster) battleState.currentMonster = monsterDatabase.slime;

  battleState.open = true;
  battleState.session += 1;
  battleState.enemyTurn = false;
  battleState.outcome = null;
  battleState.rewardsClaimed = false;
  battleState.enemyHp = battleState.currentMonster.maxHp;
  battleState.tallGrassDistance = 0;

  startBattleUI(battleState.currentMonster);
  if (callbacks.onUpdateUI) callbacks.onUpdateUI();

  return true;
}