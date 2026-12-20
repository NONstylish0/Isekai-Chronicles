const keys = new Set();
const suppressedKeys = new Set();

export function getKeys() {
  return keys;
}

export function getSuppressedKeys() {
  return suppressedKeys;
}

export function setupInput(callbacks) {
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    // Let the Settings view slider use the arrow keys.
    const target = event.target;
    if (target instanceof HTMLInputElement && target.type === "range") return;
    if (callbacks.isBattleOpen?.()) {
      event.preventDefault();
      return;
    }
    if (key === "escape" || key === "m") {
      event.preventDefault();
      if (event.repeat) return;
      if (callbacks.isDialogueOpen?.() && key === "escape") {
        callbacks.closeDialogue?.();
        return;
      }
      if (callbacks.isDialogueOpen?.()) return;
      callbacks.setMenuOpen?.(!callbacks.getMenuOpen?.());
      return;
    }
    if (key === "e" && !event.repeat) {
      event.preventDefault();
      if (callbacks.isDialogueOpen?.()) {
        callbacks.advanceDialogue?.();
      } else if (!callbacks.getMenuOpen?.()) {
        callbacks.openDialogue?.();
      }
      return;
    }
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      event.preventDefault();
      if (!callbacks.getMenuOpen?.() && !suppressedKeys.has(key)) keys.add(key);
    }
  });

  window.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    keys.delete(key);
    suppressedKeys.delete(key);
    if (!callbacks.isBattleOpen?.() && keys.size === 0 &&
        ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
      callbacks.saveProgress?.();
    }
  });

  window.addEventListener("blur", () => {
    keys.clear();
    suppressedKeys.clear();
    callbacks.saveProgress?.();
  });

  window.addEventListener("pagehide", callbacks.saveProgress);
}

export function clearKeys() {
  keys.clear();
}

export function suppressKey(key) {
  suppressedKeys.add(key);
}

export function getMovementVector() {
  let dx = 0;
  let dy = 0;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;

  if (dx !== 0 && dy !== 0) {
    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;
  }
  return { dx, dy };
}