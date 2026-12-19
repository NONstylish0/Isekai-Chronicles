// ---------- Combat actions ----------
import { battleState, battleUI, callbacks } from "./combat.js";
import { rollItemDrops, getEnemyLabel } from "./combat-helpers.js";
import { victoryUI, defeatUI, endBattleUI } from "./ui-battle.js";

// After the battle result appears, wait this long, then close the battle window.
const BATTLE_AUTO_CLOSE_MS = 2000;

// Close the battle by itself. The session check makes sure an old timer
// cannot close a newer battle that started in the meantime.
function scheduleBattleClose(outcome) {
  const session = battleState.session;
  window.setTimeout(() => {
    if (battleState.open && battleState.outcome === outcome && battleState.session === session) {
      endBattle();
    }
  }, BATTLE_AUTO_CLOSE_MS);
}

export function playerBasicAttack() {
  if (!battleState.currentMonster) return;
  if (!battleState.open || battleState.enemyTurn || battleState.outcome) return;

  battleState.enemyTurn = true;
  battleUI.basicAttackButton.disabled = true;
  if (callbacks.updateBattlePotionButton) callbacks.updateBattlePotionButton();

  const player = callbacks.getPlayer();
  battleState.enemyHp = Math.max(0, battleState.enemyHp - player.attackDamage);
  if (callbacks.onUpdateUI) callbacks.onUpdateUI();

  if (battleState.enemyHp === 0) {
    handleVictory();
    return;
  }

  battleUI.battleMessage.textContent = `You hit the ${getEnemyLabel(battleState.currentMonster)} for ${player.attackDamage} damage.`;
  scheduleEnemyTurn();
}

function handleVictory() {
  battleState.outcome = "victory";
  battleState.enemyTurn = false;

  let droppedItems = [];
  if (!battleState.rewardsClaimed) {
    battleState.rewardsClaimed = true;
    const player = callbacks.getPlayer();
    const inventory = callbacks.getInventory();
    const itemDatabase = callbacks.getItemDatabase();

    player.gold += battleState.currentMonster.goldReward;
    callbacks.awardXp(battleState.currentMonster.xpReward);
    droppedItems = rollItemDrops(battleState.currentMonster, inventory, itemDatabase);
  }

  victoryUI(battleState.currentMonster, droppedItems);
  if (callbacks.onUpdateUI) callbacks.onUpdateUI();
  if (callbacks.onSaveProgress) callbacks.onSaveProgress();
  scheduleBattleClose("victory");
}

function scheduleEnemyTurn() {
  window.setTimeout(() => {
    if (!battleState.open || battleState.outcome) return;

    const player = callbacks.getPlayer();
    const currentMonster = battleState.currentMonster;
    player.hp = Math.max(0, player.hp - currentMonster.attackDamage);
    if (callbacks.onUpdateUI) callbacks.onUpdateUI();

    if (player.hp === 0) {
      handleDefeat();
    } else {
      battleUI.battleMessage.textContent =
        `The ${getEnemyLabel(currentMonster)} strikes back for ${currentMonster.attackDamage} damage. Your turn!`;
      battleState.enemyTurn = false;
      battleUI.basicAttackButton.disabled = false;
      if (callbacks.updateBattlePotionButton) callbacks.updateBattlePotionButton();
    }
  }, 450);
}

function handleDefeat() {
  battleState.outcome = "defeat";
  battleState.enemyTurn = false;
  defeatUI(battleState.currentMonster);
  scheduleBattleClose("defeat");
}

export function useBattlePotion() {
  if (!battleState.open || battleState.enemyTurn || battleState.outcome) return;

  const result = callbacks.consumeHealingPotion();
  if (!result.used) {
    battleUI.battleMessage.textContent = result.message;
    return;
  }

  battleState.enemyTurn = true;
  battleUI.basicAttackButton.disabled = true;
  if (callbacks.updateBattlePotionButton) callbacks.updateBattlePotionButton();
  battleUI.battleMessage.textContent = `You use a Healing Potion and recover ${result.recoveredHp} HP.`;
  scheduleEnemyTurn();
}

export function endBattle() {
  if (!battleState.open || !battleState.outcome) return;

  const wasDefeat = battleState.outcome === "defeat";

  battleState.open = false;
  battleState.enemyTurn = false;
  battleState.outcome = null;
  battleState.currentMonster = null;
  battleState.enemyHp = 18;
  battleState.rewardsClaimed = false;

  endBattleUI();

  if (wasDefeat) {
    // Heal first, then let main.js move the hero to the last health center.
    const player = callbacks.getPlayer();
    player.hp = player.maxHp;
    if (callbacks.onDefeat) callbacks.onDefeat();
  }

  if (callbacks.onBattleEnd) callbacks.onBattleEnd();
  if (callbacks.onSaveProgress) callbacks.onSaveProgress();
}

export function isBattleOpen() {
  return battleState.open;
}

export function isEnemyTurn() {
  return battleState.enemyTurn;
}

export function getBattleOutcome() {
  return battleState.outcome;
}