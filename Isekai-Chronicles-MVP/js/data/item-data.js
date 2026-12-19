export const itemDatabase = {
  healingPotion: {
    id: "healingPotion",
    name: "Healing Potion",
    description: "Restores 15 HP. Cannot raise HP above maximum.",
    effect: "heal",
    healAmount: 15,
    price: 15
  },
  greaterPotion: {
    id: "greaterPotion",
    name: "Greater Potion",
    description: "Restores 35 HP. Cannot raise HP above maximum.",
    effect: "heal",
    healAmount: 35,
    price: 40
  },
  powerSeed: {
    id: "powerSeed",
    name: "Power Seed",
    description: "Raises basic attack by 1 for good when you buy it.",
    effect: "attack",
    attackAmount: 1,
    price: 60
  },
  heartSeed: {
    id: "heartSeed",
    name: "Heart Seed",
    description: "Raises maximum HP by 5 for good when you buy it.",
    effect: "maxHp",
    hpAmount: 5,
    price: 90
  }
};
