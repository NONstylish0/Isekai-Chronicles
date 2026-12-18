import { LEVEL_UP_HP_INCREASE, LEVEL_UP_ATTACK_INCREASE } from "./core/constants.js";

export function createPlayer(tileSize, spawn) {
  return {
    x: spawn ? spawn.x : 10 * tileSize + tileSize / 2,
    y: spawn ? spawn.y : 10 * tileSize + tileSize / 2,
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
}

export function xpRequiredForNextLevel(level) {
  return level * 100;
}

export function awardXp(player, amount) {
  if (!Number.isFinite(amount) || amount <= 0) return { startingLevel: player.level, levelsGained: 0, finalLevel: player.level };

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

  return { startingLevel, levelsGained, finalLevel: player.level, hpIncrease, attackIncrease };
}

export function healPlayer(player, amount) {
  const recoveredHp = Math.min(amount, player.maxHp - player.hp);
  player.hp += recoveredHp;
  return recoveredHp;
}

export function takeDamage(player, amount) {
  player.hp = Math.max(0, player.hp - amount);
  return player.hp;
}

export function isAlive(player) {
  return player.hp > 0;
}

export function addGold(player, amount) {
  player.gold += amount;
}

export function getPlayerSaveData(player) {
  return {
    level: player.level,
    xp: player.xp,
    hp: player.hp,
    maxHp: player.maxHp,
    gold: player.gold,
    attackDamage: player.attackDamage
  };
}

export function loadPlayerData(player, data) {
  Object.assign(player, data);
}