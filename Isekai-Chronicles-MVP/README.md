# Isekai Chronicles — MVP Prototype 0.1

## Run it
1. Extract this folder.
2. Open `index.html` in a modern browser.
3. Use WASD or the arrow keys to move.

No build tools, packages, or internet connection are required.

## Current features
- New games start in Fantasy Town
- Top-down pixel-style meadow
- Expanded Fantasy Town with more streets, houses, a pond, and two new townsfolk
- Transitions between the meadow and town
- Unified game screen with player, rank, location, and menu panels
- Full-screen map canvas with the player card, stats, location, objective and save status as HUD overlays on the screen
- Character, Inventory, Quests and the main menu open as overlay panels on top of the map, as do dialogue and battles
- Character, Inventory and Quests menus, the Map menu with an old-school town map of the region, and the Settings menu with a View slider that zooms the map from 80% to 160%
- Keyboard movement
- Three interactable town NPCs with reusable dialogue
- Introductory quest tracking with Gold and XP rewards
- Functional Quests menu
- Functional Character menu with levels, XP, HP, and attack damage
- Player leveling with reusable XP awards
- Tall-grass wild encounters in the Starting Meadow
- Whisper Woods, a forest route north of the Starting Meadow with a looping trail, side trails to four tall-grass clearings and a small pond
- A second region north of Elderwood Forest, built like a classic adventure region: Willow Village, Briar Route, Amber City, Gloom Grove and Ironpeak City, linked by gates
- Two new wild areas with wild monsters: the winding Briar Route and the big Gloom Grove jungle
- A Health Center in Fantasy Town, on the main street, so a new hero can heal and save a respawn point before reaching Amber City
- Three service buildings in Amber City, each with a sign in front: a Health Center that restores HP, a Potion Shop that sells four items, and an Adventurers' Guild notice board
- Health Centers (white walls, red trim and red crosses on the roof), the Guild (stone walls, blue roof with gold crests) and the Potion Shop (wooden walls, purple roof with a gold potion bottle) look different from the normal houses
- A defeat does not end the run: the hero wakes up at the last Health Center used (or in Fantasy Town if none was used yet), with HP full
- Shop stock: Healing Potion (15 gold), Greater Potion (40 gold), Power Seed (+1 attack for good, 60 gold) and Heart Seed (+5 maximum HP for good, 90 gold); potions show in the Inventory menu with their own Use buttons
- Elderwood Forest, a third wild area east of Fantasy Town, entered from the east end of the main road or the south road
- Forest monsters: Forest Boar, Moss Spider, and Sapling Treant
- Stronger woods monsters: Dire Wolf, Bog Wisp, and Forest Troll
- Turn-based battles with Slime, Goblin, and Wild Wolf encounters
- Victory and defeat messages close by themselves after 2 seconds, so no button press is needed to return to exploration
- Weighted meadow encounter tables
- Healing Potion inventory with monster drops and combat/out-of-combat use
- Versioned local save data for player progress, inventory, quest state, and location
- Confirmation-protected New Game / Reset option
- Camera follows the player and keeps the hero exactly in the middle of the screen; the space past the map edge shows as dark
- The Settings menu has a View slider that zooms the whole map (tiles, hero and townsfolk) from 80% to 160%
- A Town Map in the menu, in old-school handheld style: the whole region with paths, towns, forests and mountains, a blinking marker on the hero's current area
- Grass, flowers, water and sand tiles come from assets/poke-sheet.png (first guess at the sheet); the rest of the art still uses the drawn tiles in js/tileset.js
- Natural map borders: stone walls and fences around Fantasy Town, cliffs and a river with a wooden bridge in the meadow, and tree clusters in forests
- A 3-tile non-walkable scenery buffer around every map so the camera never shows a flat edge
- Collision with trees, rocks, bushes, buildings, walls, fences, cliffs, water, and world boundaries
- Diagonal movement normalization

## Current limitations
- Hand-made pixel art sprites for terrain, houses, trees, the hero, townsfolk and monsters
- Tile-based graphics: every map tile, house, hero, townsperson and monster is drawn from one shared tile set (`js/tileset.js`), so all art matches
- Hero walking animation: two hero tiles per facing (`hero_down` / `hero_down_2`, and so on), switched while the hero moves
- Animated tiles: water, river and tall grass each have two frames in the tile set that play in turn
- Saves use browser localStorage and are limited to the current browser profile
- Keyboard controls only; mobile touch controls are planned
- Hand-made pixel art sprites for terrain, houses, trees, the hero, townsfolk and monsters

## Tile set (how to make new art)
All art comes from `js/tileset.js`. It holds one palette of colors and one set of 16-pixel tiles.

1. Open `js/tileset.js`. Each tile is a small grid of letters, 16 letters per row.
2. One letter is one color from `PALETTE`. The dot `.` means see-through.
3. To add a new tile, add its grid to `TILES` at the bottom of the file.
4. The game paints every tile once into one atlas canvas (`getAtlas`) and draws from it with `drawTile(ctx, "tile_name", x, y)`.
5. `js/sprites.js` maps game names to tile names, for example the map tile `grass` picks one of `grass_1` ... `grass_4`.

Houses already use the `roof_1`, `wall_1`, `window_1` and `door_1` tiles. The HUD and battle avatars use `getTileUrl("tile_name")`, so they come from the same tile set too.

### PNG tile sheet
The owner's sheet `assets/poke-sheet.png` is 11x10 tiles of 16x16 pixels. `PNG_TILES` in `js/tileset.js` maps a tile name to `[column, row]` in that sheet. Today it only lists grass, flowers, water, river and shore (a first guess). Any tile not in the list still uses the letter grids above. A second file, `assets/poke-assets.png`, holds whole sprites and nothing uses it yet.

## Next milestone
Expand monster, region, and item progression.
