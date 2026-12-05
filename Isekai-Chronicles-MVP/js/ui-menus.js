import { uiElements, callbacks } from "./ui.js";
import { quests as questDefinitions } from "./data/quest-data.js";
import { xpRequiredForNextLevel } from "./player.js";

let inventoryUsePotionHandler = null;

export function renderQuestMenu() {
  const questStates = callbacks.getQuestStates();
  const activeQuests = Object.values(questDefinitions).filter((q) => questStates[q.id]?.status === "active");
  const completedQuests = Object.values(questDefinitions).filter((q) => questStates[q.id]?.status === "completed");

  let content = "";
  if (activeQuests.length === 0) {
    content += "<p>No active quests.</p>";
  } else {
    content += "<strong>Active Quests</strong>";
    for (const quest of activeQuests) {
      const state = questStates[quest.id];
      content += `<div class="quest-entry"><strong>${quest.name}</strong><p>${quest.description}</p><p><b>Objective:</b> ${quest.objectives[state.stage]}</p><p><b>Rewards:</b> ${quest.goldReward} Gold · ${quest.xpReward} XP</p></div>`;
    }
  }

  content += "<strong>Completed Quests</strong>";
  if (completedQuests.length === 0) {
    content += "<p>None completed yet.</p>";
  } else {
    for (const quest of completedQuests) {
      content += `<div class="quest-entry quest-completed"><strong>${quest.name}</strong><p>${quest.description}</p><p><b>Completed:</b> ${quest.goldReward} Gold · ${quest.xpReward} XP received</p></div>`;
    }
  }

  if (uiElements.menuStatus) uiElements.menuStatus.innerHTML = content;
}

export function renderCharacterMenu() {
  const player = callbacks.getPlayer();
  const requiredXp = xpRequiredForNextLevel(player.level);
  const progressPercent = `${Math.max(0, Math.min(100, player.xp / requiredXp * 100))}%`;

  if (uiElements.menuStatus) {
    uiElements.menuStatus.innerHTML =
      "<strong>Character</strong>" +
      `<div class="quest-entry">` +
      `<strong>Adventurer</strong>` +
      `<p><b>Level:</b> ${player.level}</p>` +
      `<p><b>XP:</b> ${player.xp} / ${requiredXp}</p>` +
      `<div class="character-xp-track" aria-label="XP progress"><span style="width:${progressPercent}"></span></div>` +
      `<p><b>HP:</b> ${player.hp} / ${player.maxHp}</p>` +
      `<p><b>Basic Attack:</b> ${player.attackDamage}</p>` +
      `</div>`;
  }
}

export function renderInventoryMenu() {
  const inventory = callbacks.getInventory();
  const itemDatabase = callbacks.getItemDatabase();
  const potion = itemDatabase.healingPotion;

  if (uiElements.menuStatus) {
    uiElements.menuStatus.innerHTML =
      "<strong>Inventory</strong>" +
      `<div class="quest-entry inventory-entry">` +
      `<div><strong>${potion.name}</strong><span class="item-quantity">×${inventory.healingPotion}</span></div>` +
      `<p>${potion.description}</p>` +
      `<button id="use-healing-potion-button" class="item-use-button" type="button">Use Healing Potion</button>` +
      `<p id="inventory-message" class="inventory-message" aria-live="polite"></p>` +
      `</div>`;
    
    const useButton = document.querySelector("#use-healing-potion-button");
    if (useButton) {
      if (inventoryUsePotionHandler) {
        useButton.removeEventListener("click", inventoryUsePotionHandler);
      }
      inventoryUsePotionHandler = () => {
        const result = callbacks.consumeHealingPotion?.();
        renderInventoryMenu();
        const msgEl = document.querySelector("#inventory-message");
        if (msgEl && result) msgEl.textContent = result.message;
      };
      useButton.addEventListener("click", inventoryUsePotionHandler);
    }
  }
}