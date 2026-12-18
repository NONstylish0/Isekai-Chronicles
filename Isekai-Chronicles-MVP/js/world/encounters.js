import { ENCOUNTER_PROBABILITY, ENCOUNTER_DISTANCE_THRESHOLD } from "../core/constants.js";
import { encounterTables, monsterDatabase } from "../data/monster-data.js";

export function selectEncounterMonster(table = "startingMeadow") {
  if (typeof table === "string") {
    table = encounterTables[table] || encounterTables.startingMeadow;
  }
  const entries = table.filter((entry) =>
    Number.isFinite(entry.weight) && entry.weight > 0 && monsterDatabase[entry.monsterId]
  );
  const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0);
  if (totalWeight <= 0) return monsterDatabase.slime;

  let roll = Math.random() * totalWeight;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll < 0) return monsterDatabase[entry.monsterId];
  }
  return monsterDatabase[entries[entries.length - 1].monsterId];
}

export function shouldCheckEncounter(distance, cooldown) {
  return distance >= ENCOUNTER_DISTANCE_THRESHOLD && cooldown <= 0 &&
    Math.random() < ENCOUNTER_PROBABILITY;
}
