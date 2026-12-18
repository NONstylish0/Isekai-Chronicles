import { quests as questDefinitions } from "./data/quest-data.js";
import { xpRequiredForNextLevel } from "./player.js";

export const uiElements = {
  goldValue: null,
  xpValue: null,
  playerLevelSummary: null,
  playerHpSummary: null,
  playerHpBar: null,
  battlePlayerHpSummary: null,
  battlePlayerHpBar: null,
  slimeHpSummary: null,
  slimeHpBar: null,
  locationLabel: null,
  coordinatesLabel: null,
  saveStatus: null,
  menuStatus: null,
  levelUpNotification: null,
  objectiveTitle: null,
  objectiveText: null,
  battleMessage: null,
  basicAttackButton: null,
  battlePotionButton: null,
  battleReturnButton: null,
  monsterName: null,
  monsterAvatar: null,
  battlePlayerAvatar: null,
  menuButton: null,
  footerMenuButton: null,
  menuCloseButton: null,
  mainMenu: null,
  interactionHint: null,
  dialogueBox: null,
  dialogueName: null,
  dialogueText: null,
  dialogueContinue: null,
  dialogueChoices: null,
  questAcceptButton: null,
  questDeclineButton: null,
  newGameButton: null
};

export const callbacks = {
  getPlayer: null,
  getQuestStates: null,
  getInventory: null,
  getItemDatabase: null,
  getCurrentMonster: null,
  getEnemyHp: null,
  isEnemyTurn: null,
  getBattleOutcome: null,
  renderQuestMenu: null,
  renderCharacterMenu: null,
  renderInventoryMenu: null,
  startNewGame: null,
  acceptQuest: null,
  declineQuest: null,
  playerBasicAttack: null,
  useBattlePotion: null,
  endBattle: null,
  setMenuOpen: null,
  saveProgress: null,
  consumeHealingPotion: null,
  getMenuOpen: null
};

export function initUI(elements, cb) {
  Object.assign(uiElements, elements);
  Object.assign(callbacks, cb);
  setupEventListeners();
}

function setupEventListeners() {
  if (uiElements.menuButton) {
    uiElements.menuButton.addEventListener("click", () => callbacks.setMenuOpen?.(!callbacks.getMenuOpen?.()));
  }
  if (uiElements.footerMenuButton) {
    uiElements.footerMenuButton.addEventListener("click", () => callbacks.setMenuOpen?.(!callbacks.getMenuOpen?.()));
  }
  if (uiElements.menuCloseButton) {
    uiElements.menuCloseButton.addEventListener("click", () => callbacks.setMenuOpen?.(false));
  }
  if (uiElements.questAcceptButton) {
    uiElements.questAcceptButton.addEventListener("click", callbacks.acceptQuest);
  }
  if (uiElements.questDeclineButton) {
    uiElements.questDeclineButton.addEventListener("click", callbacks.declineQuest);
  }
  if (uiElements.basicAttackButton) {
    uiElements.basicAttackButton.addEventListener("click", callbacks.playerBasicAttack);
  }
  if (uiElements.battlePotionButton) {
    uiElements.battlePotionButton.addEventListener("click", callbacks.useBattlePotion);
  }
  if (uiElements.battleReturnButton) {
    uiElements.battleReturnButton.addEventListener("click", callbacks.endBattle);
  }
  if (uiElements.newGameButton) {
    uiElements.newGameButton.addEventListener("click", callbacks.startNewGame);
  }

  document.querySelectorAll("[data-placeholder]").forEach((button) => {
    button.addEventListener("click", () => {
      if (uiElements.menuStatus) {
        uiElements.menuStatus.textContent = `${button.dataset.placeholder} is coming in a future milestone.`;
      }
    });
  });

  document.querySelector("[data-menu=\"Quests\"]")?.addEventListener("click", callbacks.renderQuestMenu);
  document.querySelector("[data-menu=\"Character\"]")?.addEventListener("click", callbacks.renderCharacterMenu);
  document.querySelector("[data-menu=\"Inventory\"]")?.addEventListener("click", callbacks.renderInventoryMenu);
}