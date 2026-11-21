
# Isekai Chronicles — AI Development Instructions

## 1. Project Identity

Project: Isekai Chronicles

An original anime-inspired fantasy adventure RPG that runs in a web browser.

The project is currently a small MVP and a passion project. Prioritize a playable, stable game over monetization or unnecessary complexity.

## 2. Core Game Design

- Platform: Web browser.
- Technology: HTML, CSS, vanilla JavaScript, HTML Canvas.
- Visual direction: Pixel art.
- World exploration: Free top-down movement.
- Combat: Traditional turn-based combat.
- Initial gameplay loop:
  Town → Quests → Wilderness → Encounters → Combat → Rewards → Progression.

## 3. Development Rules

- Inspect the existing project before making changes.
- Understand how existing code works before modifying it.
- Prefer small, incremental changes.
- Preserve existing working features.
- Do not rewrite entire files when a smaller change is sufficient.
- Do not introduce frameworks or dependencies without approval.
- Do not add unnecessary complexity.
- Keep the game compatible with ordinary desktop browsers.
- Consider low-end computers when choosing implementation approaches.
- Use readable, beginner-friendly JavaScript.

## 4. AI Agent Responsibilities

Before modifying anything:

1. Explain what you intend to change.
2. Identify which files will be affected.
3. Mention potential risks if relevant.

After modifying anything:

1. Summarize what changed.
2. List every modified or created file.
3. Explain how to test the changes.
4. Report any known bugs or unfinished work.
5. Never claim that something was tested if it was not.

## 5. Code Safety

- Never delete existing project files without approval.
- Never overwrite working systems unnecessarily.
- Never remove features without approval.
- Never expose API keys, passwords, tokens, or private credentials.
- Ask before installing dependencies or changing the project architecture.
- Keep game data and gameplay logic organized.
- Avoid putting the entire game into one enormous JavaScript file as the project grows.

## 6. Development Priorities

Work in this general order:

1. Stable game foundation.
2. Player movement and world collision.
3. Map and environment.
4. NPCs and interactions.
5. Town and quest systems.
6. Turn-based combat.
7. Enemies and rewards.
8. Inventory and equipment.
9. Character progression.
10. Saving and loading.

Do not implement everything at once.

## 7. Current Scope Restrictions

Do not add these to the MVP unless explicitly requested:

- Multiplayer.
- PvP.
- Guild wars.
- Player trading.
- Huge open worlds.
- Real-money purchases.
- Complex crafting systems.
- Live online servers.

## 8. Communication

Explain technical decisions clearly because the project owner is still learning JavaScript.

Do not assume the owner understands advanced programming concepts.

Prefer practical explanations over unnecessary theory.

The project owner makes final decisions about game design and architecture.
