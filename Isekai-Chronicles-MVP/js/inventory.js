export function createInventory() {
  return { healingPotion: 0 };
}

export function addItem(inventory, itemDatabase, itemId, quantity) {
  if (!itemDatabase[itemId] || !Number.isInteger(quantity) || quantity <= 0) return false;
  inventory[itemId] = (inventory[itemId] || 0) + quantity;
  return true;
}

export function removeItem(inventory, itemDatabase, itemId, quantity) {
  if (!itemDatabase[itemId] || !Number.isInteger(quantity) || quantity <= 0) return false;
  const currentQuantity = inventory[itemId] || 0;
  if (currentQuantity < quantity) return false;
  inventory[itemId] = currentQuantity - quantity;
  return true;
}

export function getItemCount(inventory, itemId) {
  return inventory[itemId] || 0;
}

// Use a healing item from the inventory. Other item types cannot be used.
export function consumeItem(player, inventory, itemDatabase, itemId) {
  const item = itemDatabase[itemId];
  if (!item || item.effect !== "heal") {
    return { used: false, message: "This item cannot be used here." };
  }
  if ((inventory[itemId] || 0) <= 0) {
    return { used: false, message: `You don't have a ${item.name}.` };
  }
  if (player.hp >= player.maxHp) {
    return { used: false, message: "Your HP is already full." };
  }
  if (!removeItem(inventory, itemDatabase, itemId, 1)) {
    return { used: false, message: `You don't have a ${item.name}.` };
  }

  const recoveredHp = Math.min(item.healAmount, player.maxHp - player.hp);
  player.hp += recoveredHp;
  return { used: true, recoveredHp, message: `Recovered ${recoveredHp} HP.` };
}

export function consumeHealingPotion(player, inventory, itemDatabase) {
  return consumeItem(player, inventory, itemDatabase, "healingPotion");
}

export function getInventorySaveData(inventory, itemDatabase) {
  const savedInventory = {};
  for (const itemId of Object.keys(itemDatabase)) {
    savedInventory[itemId] = inventory[itemId] || 0;
  }
  return savedInventory;
}

export function loadInventoryData(inventory, data, itemDatabase) {
  for (const [itemId, quantity] of Object.entries(data)) {
    if (itemDatabase[itemId]) {
      inventory[itemId] = quantity;
    }
  }
}