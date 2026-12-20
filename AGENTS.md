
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

## 9. Work Log (newest last)

This list records the work already done. Update it after each new change.

### Camera view and Settings slider
- The Settings menu has one slider, "View size (zoom)", that zooms the whole map (tiles, hero and townsfolk) from 80% to 160% in steps of 5%. It replaced the old three view buttons.
- Where: `js/world/camera.js` holds `VIEW_MIN_SCALE`, `VIEW_MAX_SCALE`, `VIEW_STEP`, `VIEW_DEFAULT_SCALE`, `setViewScale`, `getViewScale` and `getZoom`. `js/main.js` scales the canvas by the zoom. `js/ui-menus.js` draws the slider. `js/input.js` lets the slider use the arrow keys.
- The camera follows the hero with no clamp, so the hero always sits exactly on the screen centre (160, 90 at 80%, 100% and 160%).
- The space past the map edge is filled with dark colour `#0d1511` before the tiles are drawn.
- Saves are not changed, so old saves still load.

### Town Map in the Map menu
- `js/map-menu.js` draws a 240x160 pixel-style region map on a canvas: terrain from `LOCATIONS` and `ROUTES`, small icons (house, tree, flower, flag) and a blinking cursor on the hero's current area.
- The timer stops when the canvas is gone or the menu is hidden.

### Health Center, Potion Shop and Guild looks
- Service buildings each have their own tile style, set in `HOUSE_STYLES` in `js/world/maps.js`:
  - Health Center: white walls, red trim, red cross on the roof. It is in Fantasy Town on the main street (cols 37-42, rows 3-7, door at the bottom) and in Amber City (cols 4-10, rows 4-8, door at the bottom).
  - Adventurers' Guild: stone walls, blue roof with gold crests. It is in Amber City only (cols 24-29, rows 17-20, door at the top).
  - Potion Shop: wooden walls, purple roof with a gold potion bottle. It is in Amber City only (cols 10-14, rows 17-20, door at the top).
- New tiles: `roof_health`, `wall_health`, `window_health`, `door_health`, and the same four for `guild` and `shop`. They live in `js/tileset.js`, with names in `js/sprites.js` and solid parts in `js/world/collision.js`. Doors are not solid, like normal doors.
- A defeat sends the hero to the last Health Center used. If no Health Center was used, the hero wakes in Fantasy Town.
- How to reach Amber City: Fantasy Town east gate, then Elderwood, then north to Willow Village, north to Briar Route, north to Amber City. Turn west on the cross street; the shop is in the first lane south.

### Uploaded PNG tile sheets
- The owner's art is in `Isekai-Chronicles-MVP/assets/`:
  - `poke-sheet.png` (176x160, 11x10 tiles of 16x16). This is used by the game.
  - `poke-assets.png` (272x112). This is kept for later. No code uses it yet. It holds whole sprites such as a big shop (122x64 at x14, y12), a small building (59x62 at x206, y14), a stall building (59x32 at x142, y44), four small stalls (18x16 at x20/39/58/77, y86), trees (22x23 at x109, y89 and 28x32 at x144, y80), three front-facing people (about 14x15 at x209/225/240, y96).
- `js/tileset.js` has `PNG_TILES`: a list that maps a tile name to `[column, row]` in `assets/poke-sheet.png`. `loadPngSheet()` loads the image and `buildAtlas()` cuts the listed tiles from it. Tiles not in the list still use the letter grids in `TILES`.
- First guess at `PNG_TILES` (the owner will give the right names later):
  - Grass: `grass_1` [2,0], `grass_2` [1,0], `grass_3` [0,0], `grass_4` [2,0]
  - Flowers: `flower_1` [3,3], `flower_2` [4,3], `flower_3` [3,3]
  - Water and river: `water_1`/`river_1` [3,2], `water_2`/`river_2` [0,3]
  - Shore: `shore_1` [5,2]
- How to change a tile: edit its numbers in `PNG_TILES` (0 is the first column and row), then press Ctrl+F5 in the browser.

### Open work
- Waiting for the owner to name the rest of the tiles in `poke-sheet.png`: path/dirt (every dirt tile has green edges), roof, wall, window, door, trees, bushes, rocks, stalls, tall grass, dark grass, the hero in four directions and monsters. The sheet has no clean repeatable path, house part, tall-grass, dark-grass, multi-facing hero or monster tiles.
- The tile names for the remaining art in `js/tileset.js` still come from the letter grids.
- `poke-assets.png` can be used for whole sprites later, for example trees and stalls.
- A shop in Fantasy Town was offered, not built. Only Amber City has a Potion Shop for now.
- Checks done so far: `node --check` on changed files, small Node scripts for the camera maths and the PNG tile cut, and preview images of buildings and the map. No live browser test was done because there is no browser tool in the agent environment.
