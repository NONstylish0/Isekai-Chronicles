import { TILE_SIZE } from "./constants.js";

export const state = {
  player: {
    x: 10 * TILE_SIZE + TILE_SIZE / 2,
    y: 10 * TILE_SIZE + TILE_SIZE / 2,
    width: 10,
    height: 12,
    color: "#e8d7a4",
    gold: 0,
    xp: 0,
    level: 1,
    hp: 30,
    maxHp: 30,
    attackDamage: 8
  },
  inventory: { healingPotion: 0 },
  quests: {
    walkBeyondTown: {
      status: "available",
      stage: 0,
      rewardsClaimed: false
    }
  },
  world: {
    mapKey: "meadow",
    transitionCooldown: 0,
    encounterCooldown: 0,
    tallGrassDistance: 0
  },
  battle: {
    open: false,
    enemyTurn: false,
    outcome: null,
    monsterId: null,
    enemyHp: 18,
    rewardsClaimed: false
  },
  dialogue: {
    open: false,
    npcName: null,
    line: 0,
    mode: "normal",
    nearbyNpcName: null
  },
  ui: { menuOpen: false },
  input: {
    keys: new Set(),
    suppressedKeys: new Set()
  }
};
