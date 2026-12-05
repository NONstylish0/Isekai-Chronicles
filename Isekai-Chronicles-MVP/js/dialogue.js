import { townNpcs } from "./data/npc-data.js";
import { quests } from "./data/quest-data.js";
import { TILE_SIZE } from "./core/constants.js";

export const dialogueState = {
  open: false,
  npc: null,
  line: 0,
  mode: "normal",
  nearbyNpc: null
};

export const dialogueUI = {
  dialogueBox: null,
  dialogueName: null,
  dialogueText: null,
  dialogueContinue: null,
  dialogueChoices: null,
  questAcceptButton: null,
  questDeclineButton: null,
  interactionHint: null
};

export const callbacks = {
  getQuestStates: null,
  getPlayer: null,
  getActiveMapKey: null,
  getMenuOpen: null,
  updatePlayerProgressUI: null,
  renderQuestMenu: null,
  saveProgress: null,
  onQuestAccept: null,
  onQuestComplete: null
};

export function initDialogue(uiElements, cb) {
  Object.assign(dialogueUI, uiElements);
  Object.assign(callbacks, cb);
}

export function getDialogueState() {
  return { ...dialogueState };
}

export function updateNearbyNpc(player, activeMapKey, menuOpen) {
  dialogueState.nearbyNpc = null;
  if (activeMapKey !== "town" || dialogueState.open || menuOpen) {
    dialogueUI.interactionHint.hidden = true;
    return null;
  }

  let nearestDistance = 31;
  for (const npc of townNpcs) {
    const npcX = npc.col * TILE_SIZE + TILE_SIZE / 2;
    const npcY = npc.row * TILE_SIZE + TILE_SIZE / 2;
    const distance = Math.hypot(player.x - npcX, player.y - npcY);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      dialogueState.nearbyNpc = npc;
    }
  }

  dialogueUI.interactionHint.hidden = !dialogueState.nearbyNpc;
  if (dialogueState.nearbyNpc) {
    dialogueUI.interactionHint.textContent = `Press E to talk to ${dialogueState.nearbyNpc.name}`;
  }
  return dialogueState.nearbyNpc;
}