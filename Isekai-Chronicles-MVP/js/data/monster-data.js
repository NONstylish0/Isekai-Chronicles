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
  }
};

export const encounterTables = {
  startingMeadow: [
    { monsterId: "slime", weight: 60 },
    { monsterId: "goblin", weight: 25 },
    { monsterId: "wildWolf", weight: 15 }
  ]
};
