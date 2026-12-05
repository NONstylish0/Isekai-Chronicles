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

export function consumeHealingPotion(player, inventory, itemDatabase) {
  if (inventory.healingPotion <= 0) {
    return { used: false, message: "You don't have a Healing Potion." };
  }
  if (player.hp >= player.maxHp) {
    return { used: false, message: "Your HP is already full." };
  }
  if (!removeItem(inventory, itemDatabase, "healingPotion", 1)) {
    return { used: false, message: "You don't have a Healing Potion." };
  }

  const potion = itemDatabase.healingPotion;
  const recoveredHp = Math.min(potion.healAmount, player.maxHp - player.hp);
  player.hp += recoveredHp;
  return { used: true, recoveredHp, message: `Recovered ${recoveredHp} HP.` };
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