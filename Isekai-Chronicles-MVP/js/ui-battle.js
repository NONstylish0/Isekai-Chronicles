import { uiElements, callbacks } from "./ui.js";
import { updateHpUI, updateBattlePotionButton } from "./ui-progress.js";
import { getMonsterSpriteUrl, getPlayerSpriteUrl } from "./sprites.js";

export function setBattleMessage(text) {
  if (uiElements.battleMessage) uiElements.battleMessage.textContent = text;
}

export function startBattleUI(monster) {
  if (uiElements.battleScreen) uiElements.battleScreen.hidden = false;
  if (uiElements.battleScreen) uiElements.battleScreen.classList.add("encounter-flash");
  const enemyLabel = monster.name.startsWith("Wild ") ? monster.name : `Wild ${monster.name}`;
  if (uiElements.monsterName) uiElements.monsterName.textContent = enemyLabel;
  if (uiElements.monsterAvatar) {
    uiElements.monsterAvatar.className = `monster-avatar ${monster.visual}`;
    uiElements.monsterAvatar.style.backgroundImage = `url(${getMonsterSpriteUrl(monster.visual)})`;
    uiElements.monsterAvatar.setAttribute("aria-label", enemyLabel);
  }
  if (uiElements.battlePlayerAvatar) {
    uiElements.battlePlayerAvatar.style.backgroundImage = `url(${getPlayerSpriteUrl("down")})`;
  }
  if (uiElements.battleMessage) uiElements.battleMessage.textContent = `A ${enemyLabel} appeared!`;
  if (uiElements.basicAttackButton) {
    uiElements.basicAttackButton.hidden = false;
    uiElements.basicAttackButton.disabled = false;
    uiElements.basicAttackButton.textContent = "Basic Attack";
  }
  if (uiElements.battlePotionButton) uiElements.battlePotionButton.hidden = false;
  updateBattlePotionButton();
  if (uiElements.battleReturnButton) uiElements.battleReturnButton.hidden = true;
  updateHpUI();
  window.setTimeout(() => uiElements.battleScreen?.classList.remove("encounter-flash"), 180);
}

export function victoryUI(monster, droppedItems) {
  const enemyLabel = monster.name.startsWith("Wild ") ? monster.name : `Wild ${monster.name}`;
  if (uiElements.battleMessage) {
    uiElements.battleMessage.textContent =
      `Victory! The ${enemyLabel} was defeated. ` +
      `You gained ${monster.goldReward} Gold and ${monster.xpReward} XP.` +
      (droppedItems.length ? ` Item drop: ${droppedItems.join(", ")}!` : "");
  }
  if (uiElements.basicAttackButton) uiElements.basicAttackButton.hidden = true;
  if (uiElements.battlePotionButton) uiElements.battlePotionButton.hidden = true;
  if (uiElements.battleReturnButton) {
    uiElements.battleReturnButton.hidden = false;
    uiElements.battleReturnButton.textContent = "Return to Exploration";
  }
}

export function defeatUI(monster) {
  const enemyLabel = monster.name.startsWith("Wild ") ? monster.name : `Wild ${monster.name}`;
  if (uiElements.battleMessage) uiElements.battleMessage.textContent = `Defeat! The ${enemyLabel} defeated the Adventurer.`;
  if (uiElements.basicAttackButton) uiElements.basicAttackButton.hidden = true;
  if (uiElements.battlePotionButton) uiElements.battlePotionButton.hidden = true;
  if (uiElements.battleReturnButton) {
    uiElements.battleReturnButton.hidden = false;
    uiElements.battleReturnButton.textContent = "Return to Exploration";
  }
}

export function endBattleUI() {
  if (uiElements.battleScreen) uiElements.battleScreen.hidden = true;
  if (uiElements.basicAttackButton) uiElements.basicAttackButton.disabled = false;
  if (uiElements.battlePotionButton) uiElements.battlePotionButton.hidden = false;
  updateBattlePotionButton();
  updateHpUI();
}