import { quests as questDefinitions } from "./data/quest-data.js";

export const questStates = {
  walkBeyondTown: {
    status: "available",
    stage: 0,
    rewardsClaimed: false
  }
};

export function getQuestState(questId) {
  return questStates[questId] || { status: "available", stage: 0, rewardsClaimed: false };
}

export function getAllQuestStates() {
  return { ...questStates };
}

export function acceptQuest(questId) {
  const state = questStates[questId];
  if (!state || state.status !== "available") return false;
  state.status = "active";
  state.stage = 0;
  state.rewardsClaimed = false;
  return true;
}

export function updateQuestObjectives(mapKey) {
  const state = questStates.walkBeyondTown;
  if (state.status !== "active") return;

  if (mapKey === "meadow" && state.stage === 0) {
    state.stage = 1;
  } else if (mapKey === "town" && state.stage === 1) {
    state.stage = 2;
  }
}

export function completeQuest(questId) {
  const state = questStates[questId];
  const def = questDefinitions[questId];
  if (!state || !def) return false;
  if (state.status !== "active" || state.rewardsClaimed) return false;
  if (state.stage !== 2) return false;

  state.status = "completed";
  state.rewardsClaimed = true;
  return { goldReward: def.goldReward, xpReward: def.xpReward };
}

export function getQuestDefinition(questId) {
  return questDefinitions[questId];
}

export function getActiveQuests() {
  return Object.entries(questDefinitions)
    .filter(([id]) => questStates[id]?.status === "active")
    .map(([, def]) => ({ ...def, state: questStates[def.id] }));
}

export function getCompletedQuests() {
  return Object.entries(questDefinitions)
    .filter(([id]) => questStates[id]?.status === "completed")
    .map(([, def]) => ({ ...def, state: questStates[def.id] }));
}

export function getQuestSaveData() {
  const saved = {};
  for (const [questId, state] of Object.entries(questStates)) {
    saved[questId] = { ...state };
  }
  return saved;
}

export function loadQuestData(data) {
  for (const [questId, state] of Object.entries(data)) {
    if (questStates[questId]) {
      Object.assign(questStates[questId], state);
    }
  }
}