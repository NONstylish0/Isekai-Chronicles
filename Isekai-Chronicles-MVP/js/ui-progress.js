import { uiElements, callbacks } from "./ui.js";
import { quests as questDefinitions } from "./data/quest-data.js";
import { xpRequiredForNextLevel } from "./player.js";

export function updatePlayerProgressUI() {
  const player = callbacks.getPlayer();
  const questState = callbacks.getQuestStates().walkBeyondTown;

  if (uiElements.goldValue) uiElements.goldValue.textContent = String(player.gold);
  if (uiElements.xpValue) {
    const requiredXp = xpRequiredForNextLevel(player.level);
    uiElements.xpValue.textContent = `${player.xp} / ${requiredXp}`;
  }
  if (uiElements.playerLevelSummary) uiElements.playerLevelSummary.textContent = `Level ${player.level} · Wanderer`;

  updateHpUI();

  if (uiElements.objectiveTitle && uiElements.objectiveText) {
    if (questState.status === "active") {
      uiElements.objectiveTitle.textContent = questDefinitions.walkBeyondTown.name;
      uiElements.objectiveText.textContent = questDefinitions.walkBeyondTown.objectives[questState.stage];
    } else if (questState.status === "completed") {
      uiElements.objectiveTitle.textContent = "Quest completed";
      uiElements.objectiveText.textContent = `${questDefinitions.walkBeyondTown.name} — 25 Gold · 50 XP`;
    } else {
      uiElements.objectiveTitle.textContent = "Explore your surroundings";
      uiElements.objectiveText.textContent = "Find your way through the meadow and town.";
    }
  }
}

export function updateHpUI() {
  const player = callbacks.getPlayer();
  const currentMonster = callbacks.getCurrentMonster?.();

  const playerPercent = `${Math.max(0, player.hp / player.maxHp * 100)}%`;
  if (uiElements.playerHpSummary) uiElements.playerHpSummary.textContent = `${player.hp} / ${player.maxHp}`;
  if (uiElements.playerHpBar) uiElements.playerHpBar.style.width = playerPercent;
  if (uiElements.battlePlayerHpSummary) uiElements.battlePlayerHpSummary.textContent = `${player.hp} / ${player.maxHp}`;
  if (uiElements.battlePlayerHpBar) uiElements.battlePlayerHpBar.style.width = playerPercent;

  if (!currentMonster) {
    const monsterPercent = `${Math.max(0, (callbacks.getEnemyHp?.() || 18) / 18 * 100)}%`;
    if (uiElements.slimeHpSummary) uiElements.slimeHpSummary.textContent = `${callbacks.getEnemyHp?.() || 18} / 18`;
    if (uiElements.slimeHpBar) uiElements.slimeHpBar.style.width = monsterPercent;
    return;
  }

  const monsterPercent = `${Math.max(0, (callbacks.getEnemyHp?.() || currentMonster.maxHp) / currentMonster.maxHp * 100)}%`;
  if (uiElements.slimeHpSummary) uiElements.slimeHpSummary.textContent = `${callbacks.getEnemyHp?.() || currentMonster.maxHp} / ${currentMonster.maxHp}`;
  if (uiElements.slimeHpBar) uiElements.slimeHpBar.style.width = monsterPercent;
}

export function updateBattlePotionButton() {
  const inventory = callbacks.getInventory();
  const isEnemyTurn = callbacks.isEnemyTurn?.();
  const battleOutcome = callbacks.getBattleOutcome?.();

  if (uiElements.battlePotionButton) {
    uiElements.battlePotionButton.textContent = `Use Potion (${inventory.healingPotion || 0})`;
    uiElements.battlePotionButton.disabled = isEnemyTurn || Boolean(battleOutcome);
  }
}

export function showLevelUpNotification(levelsGained, hpIncrease, attackIncrease) {
  if (levelsGained <= 0 || !uiElements.levelUpNotification) return;
  uiElements.levelUpNotification.hidden = false;
  uiElements.levelUpNotification.textContent =
    `Level Up! Level ${callbacks.getPlayer().level - levelsGained} → ${callbacks.getPlayer().level} · ` +
    `HP +${hpIncrease} · Basic Attack +${attackIncrease}`;
  window.clearTimeout(showLevelUpNotification.timeoutId);
  showLevelUpNotification.timeoutId = window.setTimeout(() => {
    uiElements.levelUpNotification.hidden = true;
  }, 3500);
}

export function setSaveStatus(message) {
  if (uiElements.saveStatus) uiElements.saveStatus.textContent = message;
}

export function setLocation(name) {
  if (uiElements.locationLabel) uiElements.locationLabel.textContent = name;
}

export function setCoordinates(x, y) {
  if (uiElements.coordinatesLabel) uiElements.coordinatesLabel.textContent = `${x}, ${y}`;
}

export function setMenuOpen(open) {
  if (uiElements.mainMenu) uiElements.mainMenu.hidden = !open;
  if (uiElements.menuButton) uiElements.menuButton.setAttribute("aria-expanded", String(open));
  if (open && uiElements.interactionHint) uiElements.interactionHint.hidden = true;
}