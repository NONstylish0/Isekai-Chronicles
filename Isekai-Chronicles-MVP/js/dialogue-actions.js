import { dialogueState, dialogueUI, callbacks, updateNearbyNpc } from "./dialogue.js";
import { openDialogueUI, closeDialogueUI } from "./ui-dialogue.js";

export function openDialogue(player, activeMapKey, menuOpen) {
  const nearbyNpc = updateNearbyNpc(player, activeMapKey, menuOpen);
  if (!nearbyNpc) return false;

  dialogueState.npc = nearbyNpc;
  dialogueState.line = 0;
  dialogueState.open = true;

  const questState = callbacks.getQuestStates().walkBeyondTown;

  if (nearbyNpc.name === "Mira") {
    if (questState.status === "available") {
      dialogueState.mode = "questOffer";
      openDialogueUI(nearbyNpc, "questOffer", "A Walk Beyond Town — will you visit the Starting Meadow and return to me?", "Choose an answer", true);
      return true;
    }
    if (questState.status === "active") {
      if (questState.stage === 2) {
        dialogueState.mode = "questComplete";
        openDialogueUI(nearbyNpc, "questComplete", "You returned safely. Thank you for making the journey.", "Press E to receive 25 Gold and 50 XP", false);
      } else if (questState.stage === 1) {
        dialogueState.mode = "questActive";
        openDialogueUI(nearbyNpc, "questActive", "The meadow is behind you now. Do not forget to return to me.", "Press E to close", false);
      } else {
        dialogueState.mode = "questActive";
        openDialogueUI(nearbyNpc, "questActive", "Leave town and visit the Starting Meadow, then come back to me.", "Press E to close", false);
      }
      return true;
    }
    if (questState.status === "completed") {
      dialogueState.mode = "questCompleted";
      openDialogueUI(nearbyNpc, "questCompleted", "The Walk Beyond Town is complete. Thank you for helping me.", "Press E to close", false);
      return true;
    }
  }

  dialogueState.mode = "normal";
  openDialogueUI(
    nearbyNpc,
    "normal",
    nearbyNpc.dialogue[dialogueState.line],
    nearbyNpc.dialogue.length > 1 ? "Press E to continue" : "Press E to close",
    false
  );
  return true;
}

// Show a short message from a building, such as the health center or the shop.
// The normal dialogue box is used, so E closes it and walking stops.
export function openServiceMessage(name, text) {
  dialogueState.npc = { name, dialogue: [text] };
  dialogueState.line = 0;
  dialogueState.open = true;
  dialogueState.mode = "service";
  openDialogueUI(dialogueState.npc, "service", text, "Press E to close", false);
}

export function advanceDialogue() {
  if (!dialogueState.npc) return false;

  if (dialogueState.mode === "questOffer") return false;

  if (dialogueState.mode === "questComplete") {
    if (callbacks.onQuestComplete) callbacks.onQuestComplete();
    closeDialogue();
    return true;
  }

  if (dialogueState.mode === "questActive" || dialogueState.mode === "questCompleted") {
    closeDialogue();
    return true;
  }

  if (dialogueState.line < dialogueState.npc.dialogue.length - 1) {
    dialogueState.line += 1;
    dialogueUI.dialogueText.textContent = dialogueState.npc.dialogue[dialogueState.line];
    dialogueUI.dialogueContinue.textContent =
      dialogueState.line < dialogueState.npc.dialogue.length - 1 ? "Press E to continue" : "Press E to close";
    return true;
  } else {
    closeDialogue();
    return true;
  }
}

export function acceptQuest() {
  const questState = callbacks.getQuestStates().walkBeyondTown;
  if (questState.status !== "available") return false;

  questState.status = "active";
  questState.stage = 0;
  dialogueUI.dialogueChoices.hidden = true;
  dialogueUI.dialogueText.textContent = "Quest accepted: visit the Starting Meadow, then return to me.";
  dialogueUI.dialogueContinue.textContent = "Press E to close";
  dialogueState.mode = "questActive";

  if (callbacks.updatePlayerProgressUI) callbacks.updatePlayerProgressUI();
  if (callbacks.renderQuestMenu) callbacks.renderQuestMenu();
  if (callbacks.saveProgress) callbacks.saveProgress();
  if (callbacks.onQuestAccept) callbacks.onQuestAccept();
  return true;
}

export function declineQuest() {
  const questState = callbacks.getQuestStates().walkBeyondTown;
  questState.status = "available";
  closeDialogue();
  return true;
}

export function closeDialogue() {
  dialogueState.open = false;
  dialogueState.npc = null;
  dialogueState.line = 0;
  dialogueState.mode = "normal";
  closeDialogueUI();

  if (callbacks.getPlayer) {
    const player = callbacks.getPlayer();
    const activeMapKey = callbacks.getActiveMapKey ? callbacks.getActiveMapKey() : "meadow";
    const menuOpen = callbacks.getMenuOpen ? callbacks.getMenuOpen() : false;
    updateNearbyNpc(player, activeMapKey, menuOpen);
  }
}

export function isDialogueOpen() {
  return dialogueState.open;
}

export function getDialogueMode() {
  return dialogueState.mode;
}
