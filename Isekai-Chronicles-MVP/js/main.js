// Isekai Chronicles - Prototype 0.1
// This first build focuses on the world, player movement and solid-object collision.

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const locationLabel = document.querySelector("#location");
const coordinatesLabel = document.querySelector("#coordinates");
const menuButton = document.querySelector("#menu-button");
const footerMenuButton = document.querySelector("#menu-button-footer");
const menuCloseButton = document.querySelector("#menu-close");
const mainMenu = document.querySelector("#main-menu");
const menuStatus = document.querySelector("#menu-status");
const saveStatus = document.querySelector("#save-status");
const interactionHint = document.querySelector("#interaction-hint");
const dialogueBox = document.querySelector("#dialogue-box");
const dialogueName = document.querySelector("#dialogue-name");
const dialogueText = document.querySelector("#dialogue-text");
const dialogueContinue = document.querySelector("#dialogue-continue");
const dialogueChoices = document.querySelector("#dialogue-choices");
const questAcceptButton = document.querySelector("#quest-accept");
const questDeclineButton = document.querySelector("#quest-decline");
const goldValue = document.querySelector("#gold-value");
const xpValue = document.querySelector("#xp-value");
const playerHpSummary = document.querySelector("#player-hp-summary");
const playerHpBar = document.querySelector("#player-hp-bar");
const battlePlayerHpSummary = document.querySelector("#battle-player-hp-summary");
const battlePlayerHpBar = document.querySelector("#battle-player-hp-bar");
const slimeHpSummary = document.querySelector("#slime-hp-summary");
const slimeHpBar = document.querySelector("#slime-hp-bar");
const battleScreen = document.querySelector("#battle-screen");
const battleMessage = document.querySelector("#battle-message");
const basicAttackButton = document.querySelector("#basic-attack-button");
const battlePotionButton = document.querySelector("#battle-potion-button");
const battleReturnButton = document.querySelector("#battle-return-button");
const monsterName = document.querySelector("#monster-name");
const monsterAvatar = document.querySelector("#monster-avatar");
const levelUpNotification = document.querySelector("#level-up-notification");
const playerLevelSummary = document.querySelector("#player-level-summary");
const newGameButton = document.querySelector("[data-new-game]");

const TILE = 16;
const PLAYER_SPEED = 90; // world pixels per second
const SAVE_VERSION = 1;
const SAVE_STORAGE_KEY = "isekaiChronicles.save";

const player = {
  x: 10 * TILE + TILE / 2,
  y: 10 * TILE + TILE / 2,
  width: 10,
  height: 12,
  color: "#e8d7a4",
  gold: 0,
  xp: 0,
  level: 1,
  hp: 30,
  maxHp: 30,
  attackDamage: 8
};

const itemDatabase = {
  healingPotion: {
    id: "healingPotion",
    name: "Healing Potion",
    description: "Restores 15 HP. Cannot raise HP above maximum.",
    healAmount: 15
  }
};

const inventory = {
  healingPotion: 0
};

const keys = new Set();
const suppressedKeys = new Set();
let menuOpen = false;
let saveSuppressed = false;
let transitionCooldown = 0;

// Random encounter settings. Adjust these values in one place.
const ENCOUNTER_PROBABILITY = 0.12;
const ENCOUNTER_DISTANCE_THRESHOLD = 24;
const ENCOUNTER_COOLDOWN_SECONDS = 2.5;
const LEVEL_UP_HP_INCREASE = 5;
const LEVEL_UP_ATTACK_INCREASE = 1;

let battleOpen = false;
let enemyTurn = false;
let battleOutcome = null;
let encounterCooldown = 0;
let tallGrassDistance = 0;
let currentMonster = null;
let enemyHp = 18;
let battleRewardsClaimed = false;

const monsterDatabase = {
  slime: {
    id: "slime",
    name: "Slime",
    maxHp: 18,
    attackDamage: 5,
    xpReward: 25,
    goldReward: 10,
    visual: "monster-slime",
    itemDrops: [{ itemId: "healingPotion", chance: 0.3 }]
  },
  goblin: {
    id: "goblin",
    name: "Goblin",
    maxHp: 28,
    attackDamage: 7,
    xpReward: 40,
    goldReward: 15,
    visual: "monster-goblin",
    itemDrops: [{ itemId: "healingPotion", chance: 0.4 }]
  },
  wildWolf: {
    id: "wildWolf",
    name: "Wild Wolf",
    maxHp: 24,
    attackDamage: 8,
    xpReward: 35,
    goldReward: 12,
    visual: "monster-wolf",
    itemDrops: [{ itemId: "healingPotion", chance: 0.35 }]
  }
};

const encounterTables = {
  startingMeadow: [
    { monsterId: "slime", weight: 60 },
    { monsterId: "goblin", weight: 25 },
    { monsterId: "wildWolf", weight: 15 }
  ]
};

function selectEncounterMonster(table) {
  const validEntries = table.filter((entry) =>
    Number.isFinite(entry.weight) &&
    entry.weight > 0 &&
    monsterDatabase[entry.monsterId]
  );
  const totalWeight = validEntries.reduce((total, entry) => total + entry.weight, 0);
  if (totalWeight <= 0) return monsterDatabase.slime;

  let roll = Math.random() * totalWeight;
  for (const entry of validEntries) {
    roll -= entry.weight;
    if (roll < 0) return monsterDatabase[entry.monsterId];
  }
  return monsterDatabase[validEntries[validEntries.length - 1].monsterId];
}

const MEADOW_COLS = 40;
const MEADOW_ROWS = 28;

// A simple hand-authored meadow.
const meadowWorld = Array.from({ length: MEADOW_ROWS }, (_, y) =>
  Array.from({ length: MEADOW_COLS }, (_, x) => {
    if (x === 0 || y === 0 || x === MEADOW_COLS - 1 || y === MEADOW_ROWS - 1) return "tree";
    return "grass";
  })
);

// Scatter deterministic patches and obstacles.
for (let y = 3; y < MEADOW_ROWS - 3; y++) {
  for (let x = 3; x < MEADOW_COLS - 3; x++) {
    if ((x * 13 + y * 7) % 31 === 0) meadowWorld[y][x] = "flower";
    if ((x * 5 + y * 11) % 47 === 0) meadowWorld[y][x] = "tree";
    if ((x * 17 + y * 3) % 89 === 0) meadowWorld[y][x] = "rock";
  }
}

// Keep a clear starting area around the player.
for (let y = 8; y <= 12; y++) {
  for (let x = 8; x <= 12; x++) meadowWorld[y][x] = "grass";
}

// Add a passable southern road leading into Fantasy Town.
for (let y = 24; y <= 27; y++) {
  for (let x = 18; x <= 21; x++) meadowWorld[y][x] = "path";
}

// Designated meadow encounters. These tiles remain passable.
for (let y = 14; y <= 20; y++) {
  for (let x = 25; x <= 34; x++) {
    if (meadowWorld[y][x] === "grass") meadowWorld[y][x] = "tallgrass";
  }
}

const TOWN_COLS = 30;
const TOWN_ROWS = 22;
const townWorld = Array.from({ length: TOWN_ROWS }, (_, y) =>
  Array.from({ length: TOWN_COLS }, (_, x) => {
    if (x === 0 || y === TOWN_ROWS - 1 || x === TOWN_COLS - 1) return "tree";
    return "grass";
  })
);

// Central crossroads.
for (let y = 1; y < TOWN_ROWS - 1; y++) {
  for (let x = 14; x <= 16; x++) townWorld[y][x] = "path";
}
for (let y = 9; y <= 11; y++) {
  for (let x = 1; x < TOWN_COLS - 1; x++) townWorld[y][x] = "path";
}

// Small building plots.
function addBuilding(left, top, width, height) {
  for (let y = top; y < top + height; y++) {
    for (let x = left; x < left + width; x++) townWorld[y][x] = "building";
  }
}

addBuilding(4, 3, 6, 5);
addBuilding(20, 3, 6, 5);
addBuilding(4, 14, 6, 5);
addBuilding(20, 14, 6, 5);

// Doorways and nearby clearings.
townWorld[7][6] = "path";
townWorld[7][22] = "path";
townWorld[13][6] = "path";
townWorld[13][22] = "path";

for (let x = 14; x <= 16; x++) townWorld[0][x] = "path";

// A few town trees and rocks.
townWorld[3][2] = "tree";
townWorld[4][11] = "tree";
townWorld[5][26] = "tree";
townWorld[15][12] = "rock";
townWorld[16][27] = "rock";
townWorld[18][3] = "tree";
townWorld[19][18] = "rock";

const maps = {
  meadow: {
    name: "Starting Meadow",
    cols: MEADOW_COLS,
    rows: MEADOW_ROWS,
    world: meadowWorld,
    spawn: { x: 10 * TILE + TILE / 2, y: 10 * TILE + TILE / 2 },
    exits: [
      {
        row: 26,
        colMin: 18,
        colMax: 21,
        target: "town",
        spawn: { x: 15 * TILE + TILE / 2, y: 4 * TILE + TILE / 2 }
      }
    ]
  },
  town: {
    name: "Fantasy Town",
    cols: TOWN_COLS,
    rows: TOWN_ROWS,
    world: townWorld,
    spawn: { x: 15 * TILE + TILE / 2, y: 4 * TILE + TILE / 2 },
    exits: [
      {
        row: 1,
        colMin: 14,
        colMax: 16,
        target: "meadow",
        spawn: { x: 19 * TILE + TILE / 2, y: 24 * TILE + TILE / 2 }
      }
    ]
  }
};

let activeMapKey = "meadow";
let activeMap = maps[activeMapKey];

const townNpcs = [
  {
    name: "Mira",
    col: 12,
    row: 10,
    color: "#c88bd1",
    dialogue: [
      "Welcome to Fantasy Town, traveler.",
      "The southern road leads back to the meadow."
    ]
  },
  {
    name: "Rowan",
    col: 18,
    row: 10,
    color: "#83b9d8",
    dialogue: [
      "I keep watch over the town crossroads.",
      "Stay on the paths and you should find your way safely."
    ]
  },
  {
    name: "Elian",
    col: 15,
    row: 13,
    color: "#d6b06d",
    dialogue: [
      "The old buildings have stood here for many seasons.",
      "There is always room for a new adventurer in town."
    ]
  }
];

const quests = {
  walkBeyondTown: {
    id: "walkBeyondTown",
    name: "A Walk Beyond Town",
    giver: "Mira",
    description: "Mira asks the adventurer to visit the nearby meadow and return to her.",
    objectives: [
      "Visit the Starting Meadow.",
      "Return to Mira in Fantasy Town.",
      "Speak to Mira to complete the quest."
    ],
    goldReward: 25,
    xpReward: 50
  }
};

const questStates = {
  walkBeyondTown: {
    status: "available",
    stage: 0,
    rewardsClaimed: false
  }
};

function setSaveStatus(message) {
  saveStatus.textContent = message;
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function savedInteger(source, key, fallback, min, max) {
  if (!hasOwn(source, key)) return fallback;
  const value = source[key];
  if (!Number.isSafeInteger(value) || value < min || value > max) return null;
  return value;
}

function savedCoordinate(source, key, fallback) {
  if (!hasOwn(source, key)) return fallback;
  const value = source[key];
  if (!Number.isFinite(value)) return null;
  return value;
}

function isValidSavedPosition(map, x, y) {
  const halfWidth = player.width / 2;
  const halfHeight = player.height / 2;
  const corners = [
    [x - halfWidth, y - halfHeight],
    [x + halfWidth, y - halfHeight],
    [x - halfWidth, y + halfHeight],
    [x + halfWidth, y + halfHeight]
  ];

  return corners.every(([worldX, worldY]) => {
    const col = Math.floor(worldX / TILE);
    const row = Math.floor(worldY / TILE);
    if (row < 0 || col < 0 || row >= map.rows || col >= map.cols) return false;
    return !["tree", "rock", "building"].includes(map.world[row][col]);
  });
}

function normalizeSaveData(data) {
  if (!isRecord(data) || data.version !== SAVE_VERSION) return null;

  const playerData = data.player === undefined ? {} : data.player;
  const inventoryData = data.inventory === undefined ? {} : data.inventory;
  const questsData = data.quests === undefined ? {} : data.quests;
  const worldData = data.world === undefined ? {} : data.world;
  if (![playerData, inventoryData, questsData, worldData].every(isRecord)) return null;

  const level = savedInteger(playerData, "level", player.level, 1, 10000);
  const xp = savedInteger(playerData, "xp", player.xp, 0, 1000000000);
  const gold = savedInteger(playerData, "gold", player.gold, 0, 1000000000);
  const maxHp = savedInteger(playerData, "maxHp", player.maxHp, 1, 100000);
  const hp = savedInteger(playerData, "hp", Math.min(player.hp, maxHp === null ? player.maxHp : maxHp), 0, 100000);
  const attackDamage = savedInteger(playerData, "attackDamage", player.attackDamage, 1, 100000);
  if ([level, xp, gold, maxHp, hp, attackDamage].some((value) => value === null)) return null;
  if (xp >= xpRequiredForNextLevel(level) || hp > maxHp) return null;

  const mapKey = hasOwn(worldData, "mapKey") ? worldData.mapKey : activeMapKey;
  if (typeof mapKey !== "string" || !hasOwn(maps, mapKey)) return null;
  const map = maps[mapKey];
  const x = savedCoordinate(worldData, "x", map.spawn.x);
  const y = savedCoordinate(worldData, "y", map.spawn.y);
  if (x === null || y === null || !isValidSavedPosition(map, x, y)) return null;

  const loadedInventory = {};
  for (const itemId of Object.keys(itemDatabase)) {
    const quantity = savedInteger(inventoryData, itemId, inventory[itemId] || 0, 0, 1000000);
    if (quantity === null) return null;
    loadedInventory[itemId] = quantity;
  }

  const loadedQuests = {};
  for (const [questId, currentState] of Object.entries(questStates)) {
    if (!hasOwn(questsData, questId)) {
      loadedQuests[questId] = { ...currentState };
      continue;
    }

    const savedState = questsData[questId];
    if (!isRecord(savedState)) return null;
    const stageFallback = savedState.status === "completed" ? 2 : 0;
    const stage = savedInteger(savedState, "stage", stageFallback, 0, quests[questId].objectives.length - 1);
    if (stage === null) return null;

    const claimedFallback = savedState.status === "completed";
    const rewardsClaimed = hasOwn(savedState, "rewardsClaimed")
      ? savedState.rewardsClaimed
      : claimedFallback;
    const statusFallback = stage > 0
      ? (rewardsClaimed ? "completed" : "active")
      : "available";
    const status = hasOwn(savedState, "status") ? savedState.status : statusFallback;
    if (typeof rewardsClaimed !== "boolean") return null;
    if (!["available", "active", "completed"].includes(status)) return null;
    if (status === "available" && (stage !== 0 || rewardsClaimed)) return null;
    if (status === "active" && rewardsClaimed) return null;
    if (status === "completed" && (stage !== 2 || !rewardsClaimed)) return null;
    loadedQuests[questId] = { status, stage, rewardsClaimed };
  }

  return {
    player: { level, xp, gold, hp, maxHp, attackDamage },
    inventory: loadedInventory,
    quests: loadedQuests,
    world: { mapKey, x, y }
  };
}

function createSaveData() {
  const savedInventory = {};
  for (const itemId of Object.keys(itemDatabase)) {
    savedInventory[itemId] = inventory[itemId] || 0;
  }

  const savedQuests = {};
  for (const [questId, state] of Object.entries(questStates)) {
    savedQuests[questId] = { ...state };
  }

  return {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    player: {
      level: player.level,
      xp: player.xp,
      hp: player.hp,
      maxHp: player.maxHp,
      gold: player.gold,
      attackDamage: player.attackDamage
    },
    inventory: savedInventory,
    quests: savedQuests,
    world: {
      mapKey: activeMapKey,
      x: player.x,
      y: player.y
    }
  };
}

function saveProgress() {
  if (saveSuppressed) return false;
  if (battleOpen && battleOutcome !== "victory") return false;

  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(createSaveData()));
    setSaveStatus("Saved");
    return true;
  } catch (error) {
    console.error("Could not save game progress.", error);
    setSaveStatus("Storage unavailable");
    return false;
  }
}

function loadProgress() {
  let serialized;
  try {
    serialized = window.localStorage.getItem(SAVE_STORAGE_KEY);
  } catch (error) {
    console.error("Could not read saved game progress.", error);
    setSaveStatus("Storage unavailable");
    return false;
  }

  if (serialized === null) {
    setSaveStatus("New game");
    return false;
  }

  let parsedData;
  try {
    parsedData = JSON.parse(serialized);
  } catch (error) {
    console.error("Saved game data is not valid JSON.", error);
    setSaveStatus("Invalid save — new game");
    return false;
  }

  const normalized = normalizeSaveData(parsedData);
  if (!normalized) {
    setSaveStatus("Invalid save — new game");
    return false;
  }

  Object.assign(player, normalized.player);
  player.x = normalized.world.x;
  player.y = normalized.world.y;
  for (const [itemId, quantity] of Object.entries(normalized.inventory)) {
    inventory[itemId] = quantity;
  }
  for (const [questId, state] of Object.entries(normalized.quests)) {
    Object.assign(questStates[questId], state);
  }
  activeMapKey = normalized.world.mapKey;
  activeMap = maps[activeMapKey];
  setSaveStatus("Loaded");
  return true;
}

function startNewGame() {
  if (!window.confirm("Start a new game and delete the saved progress? This cannot be undone.")) {
    setSaveStatus("Reset cancelled");
    return;
  }

  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch (error) {
    console.error("Could not clear the saved game.", error);
    setSaveStatus("Storage unavailable");
    return;
  }
  saveSuppressed = true;
  window.location.reload();
}

let nearbyNpc = null;
let dialogueOpen = false;
let dialogueNpc = null;
let dialogueLine = 0;
let dialogueMode = "normal";

function setMenuOpen(open) {
  if (battleOpen) return;
  if (dialogueOpen) return;
  menuOpen = open;
  mainMenu.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  keys.clear();
  if (open) interactionHint.hidden = true;
  else updateNearbyNpc();
  if (open) menuStatus.textContent = "Placeholder menu";
}

menuButton.addEventListener("click", () => setMenuOpen(!menuOpen));
footerMenuButton.addEventListener("click", () => setMenuOpen(!menuOpen));
menuCloseButton.addEventListener("click", () => setMenuOpen(false));

document.querySelectorAll("[data-placeholder]").forEach((button) => {
  button.addEventListener("click", () => {
    menuStatus.textContent = `${button.dataset.placeholder} is coming in a future milestone.`;
  });
});

document.querySelector("[data-menu=\"Quests\"]").addEventListener("click", renderQuestMenu);
document.querySelector("[data-menu=\"Character\"]").addEventListener("click", renderCharacterMenu);
document.querySelector("[data-menu=\"Inventory\"]").addEventListener("click", renderInventoryMenu);
newGameButton.addEventListener("click", startNewGame);
questAcceptButton.addEventListener("click", acceptWalkBeyondTown);
questDeclineButton.addEventListener("click", declineWalkBeyondTown);
basicAttackButton.addEventListener("click", playerBasicAttack);
battlePotionButton.addEventListener("click", useBattlePotion);
battleReturnButton.addEventListener("click", endBattle);

function updateNearbyNpc() {
  nearbyNpc = null;
  if (activeMapKey !== "town" || dialogueOpen || menuOpen) {
    interactionHint.hidden = true;
    return;
  }

  let nearestDistance = 31;
  for (const npc of townNpcs) {
    const npcX = npc.col * TILE + TILE / 2;
    const npcY = npc.row * TILE + TILE / 2;
    const distance = Math.hypot(player.x - npcX, player.y - npcY);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearbyNpc = npc;
    }
  }

  interactionHint.hidden = !nearbyNpc;
  if (nearbyNpc) interactionHint.textContent = `Press E to talk to ${nearbyNpc.name}`;
}

function updatePlayerProgressUI() {
  goldValue.textContent = String(player.gold);
  xpValue.textContent = `${player.xp} / ${xpRequiredForNextLevel(player.level)}`;
  playerLevelSummary.textContent = `Level ${player.level} · Wanderer`;
  updateHpUI();

  const objectiveTitle = document.querySelector(".objective-card strong");
  const objectiveText = document.querySelector(".objective-card p");
  const questState = questStates.walkBeyondTown;

  if (questState.status === "active") {
    objectiveTitle.textContent = quests.walkBeyondTown.name;
    objectiveText.textContent = quests.walkBeyondTown.objectives[questState.stage];
  } else if (questState.status === "completed") {
    objectiveTitle.textContent = "Quest completed";
    objectiveText.textContent = `${quests.walkBeyondTown.name} — 25 Gold · 50 XP`;
  } else {
    objectiveTitle.textContent = "Explore your surroundings";
    objectiveText.textContent = "Find your way through the meadow and town.";
  }
}

function renderQuestMenu() {
  const activeQuests = Object.values(quests).filter((quest) => questStates[quest.id].status === "active");
  const completedQuests = Object.values(quests).filter((quest) => questStates[quest.id].status === "completed");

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

  menuStatus.innerHTML = content;
}

function xpRequiredForNextLevel(level) {
  return level * 100;
}

function showLevelUpNotification(levelsGained, hpIncrease, attackIncrease) {
  if (levelsGained <= 0) return;
  levelUpNotification.hidden = false;
  levelUpNotification.textContent =
    `Level Up! Level ${player.level - levelsGained} → ${player.level} · ` +
    `HP +${hpIncrease} · Basic Attack +${attackIncrease}`;
  window.clearTimeout(showLevelUpNotification.timeoutId);
  showLevelUpNotification.timeoutId = window.setTimeout(() => {
    levelUpNotification.hidden = true;
  }, 3500);
}

function awardXp(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return;

  const startingLevel = player.level;
  player.xp += amount;
  let levelsGained = 0;
  let hpIncrease = 0;
  let attackIncrease = 0;

  while (player.xp >= xpRequiredForNextLevel(player.level)) {
    player.xp -= xpRequiredForNextLevel(player.level);
    player.level += 1;
    player.maxHp += LEVEL_UP_HP_INCREASE;
    player.hp = Math.min(player.hp + LEVEL_UP_HP_INCREASE, player.maxHp);
    player.attackDamage += LEVEL_UP_ATTACK_INCREASE;
    levelsGained += 1;
    hpIncrease += LEVEL_UP_HP_INCREASE;
    attackIncrease += LEVEL_UP_ATTACK_INCREASE;
  }

  updatePlayerProgressUI();
  if (levelsGained > 0) {
    showLevelUpNotification(levelsGained, hpIncrease, attackIncrease);
  }
  saveProgress();
  return { startingLevel, levelsGained, finalLevel: player.level };
}

function renderCharacterMenu() {
  const requiredXp = xpRequiredForNextLevel(player.level);
  const progressPercent = `${Math.max(0, Math.min(100, player.xp / requiredXp * 100))}%`;
  menuStatus.innerHTML =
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

function addItem(itemId, quantity) {
  if (!itemDatabase[itemId] || !Number.isInteger(quantity) || quantity <= 0) return false;
  inventory[itemId] = (inventory[itemId] || 0) + quantity;
  updateBattlePotionButton();
  return true;
}

function removeItem(itemId, quantity) {
  if (!itemDatabase[itemId] || !Number.isInteger(quantity) || quantity <= 0) return false;
  const currentQuantity = inventory[itemId] || 0;
  if (currentQuantity < quantity) return false;
  inventory[itemId] = currentQuantity - quantity;
  updateBattlePotionButton();
  return true;
}

function renderInventoryMenu() {
  const potion = itemDatabase.healingPotion;
  menuStatus.innerHTML =
    "<strong>Inventory</strong>" +
    `<div class="quest-entry inventory-entry">` +
    `<div><strong>${potion.name}</strong><span class="item-quantity">×${inventory.healingPotion}</span></div>` +
    `<p>${potion.description}</p>` +
    `<button id="use-healing-potion-button" class="item-use-button" type="button">Use Healing Potion</button>` +
    `<p id="inventory-message" class="inventory-message" aria-live="polite"></p>` +
    `</div>`;
  document.querySelector("#use-healing-potion-button").addEventListener("click", () => {
    const result = consumeHealingPotion();
    renderInventoryMenu();
    document.querySelector("#inventory-message").textContent = result.message;
  });
}

function consumeHealingPotion() {
  if (inventory.healingPotion <= 0) {
    return { used: false, message: "You don't have a Healing Potion." };
  }
  if (player.hp >= player.maxHp) {
    return { used: false, message: "Your HP is already full." };
  }
  if (!removeItem("healingPotion", 1)) {
    return { used: false, message: "You don't have a Healing Potion." };
  }

  const potion = itemDatabase.healingPotion;
  const recoveredHp = Math.min(potion.healAmount, player.maxHp - player.hp);
  player.hp += recoveredHp;
  updateHpUI();
  if (!battleOpen) saveProgress();
  return { used: true, recoveredHp, message: `Recovered ${recoveredHp} HP.` };
}

function updateBattlePotionButton() {
  battlePotionButton.textContent = `Use Potion (${inventory.healingPotion || 0})`;
  battlePotionButton.disabled = enemyTurn || Boolean(battleOutcome);
}

function useBattlePotion() {
  if (!battleOpen || enemyTurn || battleOutcome) return;
  const result = consumeHealingPotion();
  if (!result.used) {
    battleMessage.textContent = result.message;
    return;
  }
  enemyTurn = true;
  basicAttackButton.disabled = true;
  updateBattlePotionButton();
  battleMessage.textContent = `You use a Healing Potion and recover ${result.recoveredHp} HP.`;
  scheduleEnemyTurn();
}

function rollItemDrops(monster) {
  const droppedItems = [];
  for (const drop of monster.itemDrops || []) {
    if (!itemDatabase[drop.itemId] || !Number.isFinite(drop.chance)) continue;
    const chance = Math.max(0, Math.min(1, drop.chance));
    if (Math.random() < chance && addItem(drop.itemId, 1)) {
      droppedItems.push(itemDatabase[drop.itemId].name);
    }
  }
  return droppedItems;
}

function getEnemyLabel(monster) {
  return monster.name.startsWith("Wild ") ? monster.name : `Wild ${monster.name}`;
}

function updateHpUI() {
  const playerPercent = `${Math.max(0, player.hp / player.maxHp * 100)}%`;
  playerHpSummary.textContent = `${player.hp} / ${player.maxHp}`;
  playerHpBar.style.width = playerPercent;
  battlePlayerHpSummary.textContent = `${player.hp} / ${player.maxHp}`;
  battlePlayerHpBar.style.width = playerPercent;

  if (!currentMonster) {
    const monsterPercent = `${Math.max(0, enemyHp / 18 * 100)}%`;
    slimeHpSummary.textContent = `${enemyHp} / 18`;
    slimeHpBar.style.width = monsterPercent;
    return;
  }
  const monsterPercent = `${Math.max(0, enemyHp / currentMonster.maxHp * 100)}%`;
  slimeHpSummary.textContent = `${enemyHp} / ${currentMonster.maxHp}`;
  slimeHpBar.style.width = monsterPercent;
}

function startBattle(monsterId) {
  if (battleOpen || menuOpen || dialogueOpen) return;
  currentMonster = monsterId
    ? monsterDatabase[monsterId]
    : selectEncounterMonster(encounterTables.startingMeadow);
  if (!currentMonster) currentMonster = monsterDatabase.slime;
  battleOpen = true;
  enemyTurn = false;
  battleOutcome = null;
  battleRewardsClaimed = false;
  enemyHp = currentMonster.maxHp;
  tallGrassDistance = 0;
  keys.clear();
  battleScreen.hidden = false;
  battleScreen.classList.add("encounter-flash");
  const enemyLabel = getEnemyLabel(currentMonster);
  monsterName.textContent = enemyLabel;
  monsterAvatar.className = `monster-avatar ${currentMonster.visual}`;
  monsterAvatar.setAttribute("aria-label", enemyLabel);
  battleMessage.textContent = `A ${enemyLabel} appeared!`;
  basicAttackButton.hidden = false;
  basicAttackButton.disabled = false;
  basicAttackButton.textContent = "Basic Attack";
  battlePotionButton.hidden = false;
  updateBattlePotionButton();
  battleReturnButton.hidden = true;
  updateHpUI();
  window.setTimeout(() => battleScreen.classList.remove("encounter-flash"), 180);
}

function playerBasicAttack() {
  if (!currentMonster) return;
  if (!battleOpen || enemyTurn || battleOutcome) return;
  enemyTurn = true;
  basicAttackButton.disabled = true;
  updateBattlePotionButton();
  enemyHp = Math.max(0, enemyHp - player.attackDamage);
  updateHpUI();

  if (enemyHp === 0) {
    battleOutcome = "victory";
    enemyTurn = false;
    let droppedItems = [];
    if (!battleRewardsClaimed) {
      battleRewardsClaimed = true;
      player.gold += currentMonster.goldReward;
      awardXp(currentMonster.xpReward);
      droppedItems = rollItemDrops(currentMonster);
    }
    const enemyLabel = getEnemyLabel(currentMonster);
    battleMessage.textContent =
      `Victory! The ${enemyLabel} was defeated. ` +
      `You gained ${currentMonster.goldReward} Gold and ${currentMonster.xpReward} XP.` +
      (droppedItems.length ? ` Item drop: ${droppedItems.join(", ")}!` : "");
    updatePlayerProgressUI();
    basicAttackButton.hidden = true;
    battlePotionButton.hidden = true;
    battleReturnButton.hidden = false;
    battleReturnButton.textContent = "Return to Exploration";
    saveProgress();
    return;
  }

  battleMessage.textContent = `You hit the ${getEnemyLabel(currentMonster)} for ${player.attackDamage} damage.`;
  scheduleEnemyTurn();
}

function scheduleEnemyTurn() {
  window.setTimeout(() => {
    if (!battleOpen || battleOutcome) return;
    player.hp = Math.max(0, player.hp - currentMonster.attackDamage);
    updateHpUI();

    if (player.hp === 0) {
      battleOutcome = "defeat";
      enemyTurn = false;
      battleMessage.textContent = `Defeat! The ${getEnemyLabel(currentMonster)} defeated the Adventurer.`;
      basicAttackButton.hidden = true;
      battlePotionButton.hidden = true;
      battleReturnButton.hidden = false;
      battleReturnButton.textContent = "Return to Exploration";
    } else {
      battleMessage.textContent =
        `The ${getEnemyLabel(currentMonster)} strikes back for ${currentMonster.attackDamage} damage. Your turn!`;
      enemyTurn = false;
      basicAttackButton.disabled = false;
      updateBattlePotionButton();
    }
  }, 450);
}

function endBattle() {
  if (!battleOpen || !battleOutcome) return;
  if (battleOutcome === "defeat") player.hp = player.maxHp;
  battleOpen = false;
  enemyTurn = false;
  battleOutcome = null;
  keys.clear();
  encounterCooldown = ENCOUNTER_COOLDOWN_SECONDS;
  tallGrassDistance = 0;
  battleScreen.hidden = true;
  basicAttackButton.disabled = false;
  battlePotionButton.hidden = false;
  updateBattlePotionButton();
  updateHpUI();
  updateNearbyNpc();
  saveProgress();
}

function openDialogue() {
  updateNearbyNpc();
  if (!nearbyNpc) return;
  dialogueNpc = nearbyNpc;
  dialogueLine = 0;
  dialogueOpen = true;
  keys.clear();
  interactionHint.hidden = true;
  dialogueName.textContent = dialogueNpc.name;

  if (dialogueNpc.name === "Mira") {
    const questState = questStates.walkBeyondTown;
    if (questState.status === "available") {
      dialogueMode = "questOffer";
      dialogueText.textContent = "A Walk Beyond Town — will you visit the Starting Meadow and return to me?";
      dialogueContinue.textContent = "Choose an answer";
      dialogueChoices.hidden = false;
      dialogueBox.hidden = false;
      return;
    }
    if (questState.status === "active") {
      if (questState.stage === 2) {
        dialogueMode = "questComplete";
        dialogueText.textContent = "You returned safely. Thank you for making the journey.";
        dialogueContinue.textContent = "Press E to receive 25 Gold and 50 XP";
      } else if (questState.stage === 1) {
        dialogueMode = "questActive";
        dialogueText.textContent = "The meadow is behind you now. Do not forget to return to me.";
        dialogueContinue.textContent = "Press E to close";
      } else {
        dialogueMode = "questActive";
        dialogueText.textContent = "Leave town and visit the Starting Meadow, then come back to me.";
        dialogueContinue.textContent = "Press E to close";
      }
      dialogueChoices.hidden = true;
      dialogueBox.hidden = false;
      return;
    }
    if (questState.status === "completed") {
      dialogueMode = "questCompleted";
      dialogueText.textContent = "The Walk Beyond Town is complete. Thank you for helping me.";
      dialogueContinue.textContent = "Press E to close";
      dialogueChoices.hidden = true;
      dialogueBox.hidden = false;
      return;
    }
  }

  dialogueMode = "normal";
  dialogueChoices.hidden = true;
  dialogueText.textContent = dialogueNpc.dialogue[dialogueLine];
  dialogueContinue.textContent = dialogueNpc.dialogue.length > 1 ? "Press E to continue" : "Press E to close";
  dialogueBox.hidden = false;
}

function acceptWalkBeyondTown() {
  const questState = questStates.walkBeyondTown;
  if (questState.status !== "available") return;
  questState.status = "active";
  questState.stage = 0;
  dialogueChoices.hidden = true;
  dialogueText.textContent = "Quest accepted: visit the Starting Meadow, then return to me.";
  dialogueContinue.textContent = "Press E to close";
  dialogueMode = "questActive";
  updatePlayerProgressUI();
  renderQuestMenu();
  saveProgress();
}

function declineWalkBeyondTown() {
  questStates.walkBeyondTown.status = "available";
  closeDialogue();
}

function completeWalkBeyondTown() {
  const questState = questStates.walkBeyondTown;
  if (questState.status !== "active" || questState.rewardsClaimed) return;
  if (questState.stage !== 2) return;
  questState.status = "completed";
  questState.rewardsClaimed = true;
  player.gold += quests.walkBeyondTown.goldReward;
  awardXp(quests.walkBeyondTown.xpReward);
  updatePlayerProgressUI();
  renderQuestMenu();
  saveProgress();
}

function updateQuestObjectives(mapKey) {
  const questState = questStates.walkBeyondTown;
  if (questState.status !== "active") return;

  if (mapKey === "meadow" && questState.stage === 0) {
    questState.stage = 1;
  } else if (mapKey === "town" && questState.stage === 1) {
    questState.stage = 2;
  }
  updatePlayerProgressUI();
}

function advanceDialogue() {
  if (!dialogueNpc) return;
  if (dialogueMode === "questOffer") return;
  if (dialogueMode === "questComplete") {
    completeWalkBeyondTown();
    closeDialogue();
    return;
  }
  if (dialogueMode === "questActive" || dialogueMode === "questCompleted") {
    closeDialogue();
    return;
  }
  if (dialogueLine < dialogueNpc.dialogue.length - 1) {
    dialogueLine += 1;
    dialogueText.textContent = dialogueNpc.dialogue[dialogueLine];
    dialogueContinue.textContent =
      dialogueLine < dialogueNpc.dialogue.length - 1 ? "Press E to continue" : "Press E to close";
  } else {
    closeDialogue();
  }
}

function closeDialogue() {
  dialogueOpen = false;
  dialogueNpc = null;
  dialogueLine = 0;
  dialogueMode = "normal";
  keys.clear();
  dialogueBox.hidden = true;
  dialogueChoices.hidden = true;
  updateNearbyNpc();
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (battleOpen) {
    event.preventDefault();
    return;
  }
  if (key === "escape" || key === "m") {
    event.preventDefault();
    if (event.repeat) return;
    if (dialogueOpen && key === "escape") {
      closeDialogue();
      return;
    }
    if (dialogueOpen) return;
    setMenuOpen(!menuOpen);
    return;
  }
  if (key === "e" && !event.repeat) {
    event.preventDefault();
    if (dialogueOpen) {
      advanceDialogue();
    } else if (!menuOpen) {
      openDialogue();
    }
    return;
  }
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    event.preventDefault();
    if (!menuOpen && !suppressedKeys.has(key)) keys.add(key);
  }
});
window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  keys.delete(key);
  suppressedKeys.delete(key);
  if (!battleOpen && keys.size === 0 &&
      ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    saveProgress();
  }
});
window.addEventListener("blur", () => {
  keys.clear();
  suppressedKeys.clear();
  saveProgress();
});
window.addEventListener("pagehide", saveProgress);

function isSolidAt(worldX, worldY) {
  const col = Math.floor(worldX / TILE);
  const row = Math.floor(worldY / TILE);
  if (row < 0 || col < 0 || row >= activeMap.rows || col >= activeMap.cols) return true;
  return ["tree", "rock", "building"].includes(activeMap.world[row][col]);
}

function canOccupy(x, y) {
  const halfW = player.width / 2;
  const halfH = player.height / 2;
  return !(
    isSolidAt(x - halfW, y - halfH) ||
    isSolidAt(x + halfW, y - halfH) ||
    isSolidAt(x - halfW, y + halfH) ||
    isSolidAt(x + halfW, y + halfH)
  );
}

function checkMapTransition() {
  if (battleOpen) return;
  if (transitionCooldown > 0) return;
  const col = Math.floor(player.x / TILE);
  const row = Math.floor(player.y / TILE);

  for (const exit of activeMap.exits) {
    if (row === exit.row && col >= exit.colMin && col <= exit.colMax) {
      if (dialogueOpen) closeDialogue();
      const targetMap = maps[exit.target];
      keys.forEach((key) => suppressedKeys.add(key));
      keys.clear();
      transitionCooldown = 0.5;
      activeMapKey = exit.target;
      activeMap = targetMap;
      player.x = exit.spawn.x;
      player.y = exit.spawn.y;
      locationLabel.textContent = targetMap.name;
      coordinatesLabel.textContent = `${Math.floor(player.x / TILE)}, ${Math.floor(player.y / TILE)}`;
      updateQuestObjectives(exit.target);
      saveProgress();
      return;
    }
  }
}

function update(dt) {
  if (transitionCooldown > 0) {
    transitionCooldown = Math.max(0, transitionCooldown - dt);
  }
  if (encounterCooldown > 0) {
    encounterCooldown = Math.max(0, encounterCooldown - dt);
  }

  let dx = 0;
  let dy = 0;
  if (!menuOpen && !dialogueOpen && !battleOpen) {
    if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
    if (keys.has("d") || keys.has("arrowright")) dx += 1;
    if (keys.has("w") || keys.has("arrowup")) dy -= 1;
    if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  }

  // Normalize diagonal movement so it isn't faster.
  if (dx !== 0 && dy !== 0) {
    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;
  }

  const stepX = dx * PLAYER_SPEED * dt;
  const stepY = dy * PLAYER_SPEED * dt;

  const previousX = player.x;
  const previousY = player.y;

  // Separate axis checks allow sliding along walls and trees.
  if (canOccupy(player.x + stepX, player.y)) player.x += stepX;
  if (canOccupy(player.x, player.y + stepY)) player.y += stepY;

  checkMapTransition();
  if (!battleOpen && activeMapKey === "meadow" && !menuOpen && !dialogueOpen) {
    const moved = Math.hypot(player.x - previousX, player.y - previousY);
    const col = Math.floor(player.x / TILE);
    const row = Math.floor(player.y / TILE);
    const tile = activeMap.world[row] ? activeMap.world[row][col] : null;

    if (tile === "tallgrass" && moved > 0) {
      tallGrassDistance += moved;
      if (tallGrassDistance >= ENCOUNTER_DISTANCE_THRESHOLD && encounterCooldown === 0) {
        tallGrassDistance = 0;
        if (Math.random() < ENCOUNTER_PROBABILITY) startBattle();
      }
    } else {
      tallGrassDistance = 0;
    }
  }
  updateNearbyNpc();
  coordinatesLabel.textContent = `${Math.floor(player.x / TILE)}, ${Math.floor(player.y / TILE)}`;
}

function drawTile(type, x, y) {
  if (type === "grass") {
    ctx.fillStyle = "#79a85a"; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#86b665"; ctx.fillRect(x + 3, y + 4, 2, 2);
    ctx.fillRect(x + 11, y + 10, 2, 2);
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
  }
}

function render() {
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

  if (activeMapKey === "town") {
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

let previousTime = 0;
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - previousTime) / 1000 || 0, 0.05);
  previousTime = timestamp;
  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}

loadProgress();
locationLabel.textContent = activeMap.name;
coordinatesLabel.textContent = `${Math.floor(player.x / TILE)}, ${Math.floor(player.y / TILE)}`;
updatePlayerProgressUI();
requestAnimationFrame(gameLoop);
