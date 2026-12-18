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
- Placeholder Character, Inventory, Quests, Map, and Settings menu entries
- Keyboard movement
- Three interactable town NPCs with reusable dialogue
- Introductory quest tracking with Gold and XP rewards
- Functional Quests menu
- Functional Character menu with levels, XP, HP, and attack damage
- Player leveling with reusable XP awards
- Tall-grass wild encounters in the Starting Meadow
- Whisper Woods, a second wild area north of the Starting Meadow
- Elderwood Forest, a third wild area east of Fantasy Town, entered from the east end of the main road or the south road
- Forest monsters: Forest Boar, Moss Spider, and Sapling Treant
- Stronger woods monsters: Dire Wolf, Bog Wisp, and Forest Troll
- Turn-based battles with Slime, Goblin, and Wild Wolf encounters
- Weighted meadow encounter tables
- Healing Potion inventory with monster drops and combat/out-of-combat use
- Versioned local save data for player progress, inventory, quest state, and location
- Confirmation-protected New Game / Reset option
- Camera follows the player
- Collision with trees, rocks, buildings, and world boundaries
- Diagonal movement normalization

## Current limitations
- Placeholder player sprite and procedural tile art
- Saves use browser localStorage and are limited to the current browser profile
- Keyboard controls only; mobile touch controls are planned

## Next milestone
Expand monster, region, and item progression.
