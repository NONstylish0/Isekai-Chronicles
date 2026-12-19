export const monsterDatabase = {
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
  },
  direWolf: {
    id: "direWolf",
    name: "Dire Wolf",
    maxHp: 36,
    attackDamage: 10,
    xpReward: 55,
    goldReward: 20,
    visual: "monster-direwolf",
    itemDrops: [{ itemId: "healingPotion", chance: 0.45 }]
  },
  bogWisp: {
    id: "bogWisp",
    name: "Bog Wisp",
    maxHp: 30,
    attackDamage: 12,
    xpReward: 60,
    goldReward: 24,
    visual: "monster-wisp",
    itemDrops: [{ itemId: "healingPotion", chance: 0.5 }]
  },
  forestTroll: {
    id: "forestTroll",
    name: "Forest Troll",
    maxHp: 48,
    attackDamage: 11,
    xpReward: 75,
    goldReward: 28,
    visual: "monster-troll",
    itemDrops: [{ itemId: "healingPotion", chance: 0.55 }]
  },
  forestBoar: {
    id: "forestBoar",
    name: "Forest Boar",
    maxHp: 30,
    attackDamage: 9,
    xpReward: 45,
    goldReward: 16,
    visual: "monster-boar",
    itemDrops: [{ itemId: "healingPotion", chance: 0.4 }]
  },
  mossSpider: {
    id: "mossSpider",
    name: "Moss Spider",
    maxHp: 26,
    attackDamage: 11,
    xpReward: 55,
    goldReward: 20,
    visual: "monster-spider",
    itemDrops: [{ itemId: "healingPotion", chance: 0.45 }]
  },
  saplingTreant: {
    id: "saplingTreant",
    name: "Sapling Treant",
    maxHp: 42,
    attackDamage: 10,
    xpReward: 68,
    goldReward: 26,
    visual: "monster-treant",
    itemDrops: [{ itemId: "healingPotion", chance: 0.5 }]
  }
};

export const encounterTables = {
  startingMeadow: [
    { monsterId: "slime", weight: 60 },
    { monsterId: "goblin", weight: 25 },
    { monsterId: "wildWolf", weight: 15 }
  ],
  whisperWoods: [
    { monsterId: "direWolf", weight: 45 },
    { monsterId: "bogWisp", weight: 35 },
    { monsterId: "forestTroll", weight: 20 }
  ],
  elderwood: [
    { monsterId: "forestBoar", weight: 45 },
    { monsterId: "mossSpider", weight: 30 },
    { monsterId: "saplingTreant", weight: 25 }
  ],
  briarRoute: [
    { monsterId: "slime", weight: 45 },
    { monsterId: "wildWolf", weight: 35 },
    { monsterId: "goblin", weight: 20 }
  ],
  gloomGrove: [
    { monsterId: "goblin", weight: 35 },
    { monsterId: "forestBoar", weight: 30 },
    { monsterId: "mossSpider", weight: 25 },
    { monsterId: "saplingTreant", weight: 10 }
  ]
};
