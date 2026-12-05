import { itemDatabase } from "./data/monster-data.js";
import { addItem } from "./inventory.js";

export function getEnemyLabel(monster) {
  return monster.name.startsWith("Wild ") ? monster.name : `Wild ${monster.name}`;
}

export function rollItemDrops(monster, inventory, itemDatabase) {
  const droppedItems = [];
  for (const drop of monster.itemDrops || []) {
    if (!itemDatabase[drop.itemId] || !Number.isFinite(drop.chance)) continue;
    const chance = Math.max(0, Math.min(1, drop.chance));
    if (Math.random() < chance && addItem(inventory, itemDatabase, drop.itemId, 1)) {
      droppedItems.push(itemDatabase[drop.itemId].name);
    }
  }
  return droppedItems;
}