import { uiElements, callbacks } from "./ui.js";
import { quests as questDefinitions } from "./data/quest-data.js";
import { xpRequiredForNextLevel } from "./player.js";
import { getViewScale, VIEW_OPTIONS } from "./world/camera.js";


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
  const ownedItems = Object.values(itemDatabase).filter((item) => (inventory[item.id] || 0) > 0);

  let content = "<strong>Inventory</strong>";
  if (ownedItems.length === 0) {
    content += "<p>No items yet. Visit the Potion Shop in Amber City.</p>";
  } else {
    for (const item of ownedItems) {
      const count = inventory[item.id] || 0;
      content += `<div class="quest-entry inventory-entry">` +
        `<div><strong>${item.name}</strong><span class="item-quantity">×${count}</span></div>` +
        `<p>${item.description}</p>` +
        (item.effect === "heal"
          ? `<button class="item-use-button" data-use="${item.id}" type="button">Use ${item.name}</button>`
          : "") +
        `</div>`;
    }
  }
  content += `<p id="inventory-message" class="inventory-message" aria-live="polite"></p>`;

  if (uiElements.menuStatus) {
    uiElements.menuStatus.innerHTML = content;
    for (const button of uiElements.menuStatus.querySelectorAll("[data-use]")) {
      button.addEventListener("click", () => {
        const result = callbacks.consumeItem?.(button.dataset.use);
        renderInventoryMenu();
        const message = document.querySelector("#inventory-message");
        if (message && result) message.textContent = result.message;
      });
    }
  }
}

// The shop list opens in the menu panel. Buy buttons call back into main.js.
export function renderShopMenu() {
  const player = callbacks.getPlayer();
  const inventory = callbacks.getInventory();
  const itemDatabase = callbacks.getItemDatabase();

  let content = "<strong>Potion Shop</strong>";
  content += `<p>Gold: <b>${player.gold}</b></p>`;
  for (const item of Object.values(itemDatabase)) {
    const owned = inventory[item.id] || 0;
    const ownedText = item.effect === "heal" ? ` You own ${owned}.` : "";
    content += `<div class="quest-entry inventory-entry">` +
      `<div><strong>${item.name}</strong><span class="item-quantity">${item.price} Gold</span></div>` +
      `<p>${item.description}${ownedText}</p>` +
      `<button class="item-use-button" data-buy="${item.id}" type="button">Buy ${item.name}</button>` +
      `</div>`;
  }
  content += `<p id="shop-message" class="inventory-message" aria-live="polite"></p>`;

  if (uiElements.menuStatus) {
    uiElements.menuStatus.innerHTML = content;
    for (const button of uiElements.menuStatus.querySelectorAll("[data-buy]")) {
      button.addEventListener("click", () => {
        const result = callbacks.buyItem?.(button.dataset.buy);
        renderShopMenu();
        const message = document.querySelector("#shop-message");
        if (message && result) message.textContent = result.message;
      });
    }
  }
}
// The Settings menu: pick how much of the map the camera shows (fov).
export function renderSettingsMenu() {
  const currentScale = getViewScale();
  let content = "<strong>Settings</strong><p>View (fov) — how much of the map the camera shows:</p>";
  for (const [key, option] of Object.entries(VIEW_OPTIONS)) {
    const selected = currentScale === option.scale ? " \u2713" : "";
    content += `<button type="button" class="item-use-button" data-view="${key}">${option.label} (${option.scale * 100}% fov)${selected}</button>`;
  }
  if (uiElements.menuStatus) {
    uiElements.menuStatus.innerHTML = content;
    for (const button of uiElements.menuStatus.querySelectorAll("[data-view]")) {
      button.addEventListener("click", () => {
        const scale = VIEW_OPTIONS[button.dataset.view]?.scale;
        if (scale == null) return;
        callbacks.setViewScale?.(scale);
        renderSettingsMenu();
      });
    }
  }
}
