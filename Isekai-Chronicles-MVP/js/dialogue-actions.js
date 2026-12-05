import { dialogueState, dialogueUI, callbacks } from "./dialogue.js";
import { townNpcs } from "./data/npc-data.js";
import { quests } from "./data/quest-data.js";

export function openDialogue(player, activeMapKey, menuOpen) {
  // First update nearby NPC
  let nearestDistance = 31;
  let nearestNpc = null;
  if (activeMapKey === "town" && !dialogueState.open && !menuOpen) {
    for (const npc of townNpcs) {
      const npcX = npc.col * 16 + 16 / 2;
      const npcY = npc.row * 16 + 16 / 2;
      const distance = Math.hypot(player.x - npcX, player.y - npcY);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestNpc = npc;
      }
    }
  }

  if (!nearestNpc) return false;

  dialogueState.npc = nearestNpc;
  dialogueState.line = 0;
  dialogueState.open = true;
  dialogueUI.interactionHint.hidden = true;
  dialogueUI.dialogueName.textContent = nearestNpc.name;

  const questState = callbacks.getQuestStates().walkBeyondTown;

  if (nearestNpc.name === "Mira") {
    if (questState.status === "available") {
      dialogueState.mode = "questOffer";
      dialogueUI.dialogueText.textContent = "A Walk Beyond Town — will you visit the Starting Meadow and return to me?";
      dialogueUI.dialogueContinue.textContent = "Choose an answer";
      dialogueUI.dialogueChoices.hidden = false;
      dialogueUI.dialogueBox.hidden = false;
      return true;
    }
    if (questState.status === "active") {
      dialogueState.mode = "questActive";
      dialogueUI.dialogueChoices.hidden = true;
      dialogueUI.dialogueBox.hidden = false;
      if (questState.stage === 2) {
        dialogueState.mode = "questComplete";
        dialogueUI.dialogueText.textContent = "You returned safely. Thank you for making the journey.";
        dialogueUI.dialogueContinue.textContent = "Press E to receive 25 Gold and 50 XP";
      } else if (questState.stage === 1) {
        dialogueUI.dialogueText.textContent = "The meadow is behind you now. Do not forget to return to me.";
        dialogueUI.dialogueContinue.textContent = "Press E to close";
      } else {
        dialogueUI.dialogueText.textContent = "Leave town and visit the Starting Meadow, then come back to me.";
        dialogueUI.dialogueContinue.textContent = "Press E to close";
      }
      return true;
    }
    if (questState.status === "completed") {
      dialogueState.mode = "questCompleted";
      dialogueUI.dialogueChoices.hidden = true;
      dialogueUI.dialogueText.textContent = "The Walk Beyond Town is complete. Thank you for helping me.";
      dialogueUI.dialogueContinue.textContent = "Press E to close";
      dialogueUI.dialogueBox.hidden = false;
      return true;
    }
  }

  dialogueState.mode = "normal";
  dialogueUI.dialogueChoices.hidden = true;
  dialogueUI.dialogueText.textContent = nearestNpc.dialogue[dialogueState.line];
  dialogueUI.dialogueContinue.textContent = nearestNpc.dialogue.length > 1 ? "Press E to continue" : "Press E to close";
  dialogueUI.dialogueBox.hidden = false;
  return true;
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
  dialogueUI.dialogueBox.hidden = true;
  dialogueUI.dialogueChoices.hidden = true;
  
  if (callbacks.getPlayer) {
    const player = callbacks.getPlayer();
    const activeMapKey = callbacks.getActiveMapKey ? callbacks.getActiveMapKey() : "meadow";
    const menuOpen = callbacks.getMenuOpen ? callbacks.getMenuOpen() : false;
    // Update nearby NPC will be called from main game loop
  }
}

export function isDialogueOpen() {
  return dialogueState.open;
}

export function getDialogueMode() {
  return dialogueState.mode;
}