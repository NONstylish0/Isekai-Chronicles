import { uiElements } from "./ui.js";

export function openDialogueUI(npc, mode, text, continueText, showChoices) {
  if (uiElements.dialogueBox) uiElements.dialogueBox.hidden = false;
  if (uiElements.dialogueEyebrow) {
    uiElements.dialogueEyebrow.textContent = mode === "service" ? "BUILDING" : "TOWN RESIDENT";
  }
  if (uiElements.dialogueName) uiElements.dialogueName.textContent = npc.name;
  if (uiElements.dialogueText) uiElements.dialogueText.textContent = text;
  if (uiElements.dialogueContinue) uiElements.dialogueContinue.textContent = continueText;
  if (uiElements.dialogueChoices) uiElements.dialogueChoices.hidden = !showChoices;
  if (uiElements.interactionHint) uiElements.interactionHint.hidden = true;
}

export function closeDialogueUI() {
  if (uiElements.dialogueBox) uiElements.dialogueBox.hidden = true;
  if (uiElements.dialogueChoices) uiElements.dialogueChoices.hidden = true;
}