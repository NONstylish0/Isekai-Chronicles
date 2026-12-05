import { battleState, battleUI, callbacks } from "./combat.js";
import { rollItemDrops, getEnemyLabel } from "./combat-helpers.js";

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

  const enemyLabel = getEnemyLabel(battleState.currentMonster);
  battleUI.battleMessage.textContent =
    `Victory! The ${enemyLabel} was defeated. ` +
    `You gained ${battleState.currentMonster.goldReward} Gold and ${battleState.currentMonster.xpReward} XP.` +
    (droppedItems.length ? ` Item drop: ${droppedItems.join(", ")}!` : "");

  if (callbacks.onUpdateUI) callbacks.onUpdateUI();
  if (callbacks.onSaveProgress) callbacks.onSaveProgress();

  battleUI.basicAttackButton.hidden = true;
  battleUI.battlePotionButton.hidden = true;
  battleUI.battleReturnButton.hidden = false;
  battleUI.battleReturnButton.textContent = "Return to Exploration";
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
  const currentMonster = battleState.currentMonster;
  battleUI.battleMessage.textContent = `Defeat! The ${getEnemyLabel(currentMonster)} defeated the Adventurer.`;
  battleUI.basicAttackButton.hidden = true;
  battleUI.battlePotionButton.hidden = true;
  battleUI.battleReturnButton.hidden = false;
  battleUI.battleReturnButton.textContent = "Return to Exploration";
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

  if (battleState.outcome === "defeat") {
    callbacks.getPlayer().hp = callbacks.getPlayer().maxHp;
  }

  battleState.open = false;
  battleState.enemyTurn = false;
  battleState.outcome = null;
  battleState.currentMonster = null;
  battleState.enemyHp = 18;
  battleState.rewardsClaimed = false;

  battleUI.battleScreen.hidden = true;
  battleUI.basicAttackButton.disabled = false;
  battleUI.battlePotionButton.hidden = false;
  if (callbacks.updateBattlePotionButton) callbacks.updateBattlePotionButton();
  if (callbacks.onUpdateUI) callbacks.onUpdateUI();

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