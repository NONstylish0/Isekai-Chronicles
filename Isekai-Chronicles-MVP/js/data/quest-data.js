export const questDefinitions = {
  walkBeyondTown: {
    id: "walkBeyondTown",
    name: "A Walk Beyond Town",
    giver: "Mira",
    description: "Mira asks the adventurer to visit the nearby meadow and return to her.",
    objectives: [
      "Visit the Starting Meadow.",
      "Return to Mira in Fantasy Town.",
      "Speak to Mira to complete the quest."
    ],
    goldReward: 25,
    xpReward: 50
  }
};

// Older modules import this list as "quests".
export const quests = questDefinitions;
