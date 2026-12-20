// Isekai Chronicles - the tile set.
//
// Every piece of art in the game is a small grid of letters kept in TILES below.
// The PALETTE turns each letter into one color. All tiles share the same palette,
// so new art always matches the old art.
//
// tileset.js paints every tile once into one atlas canvas. The world, the houses,
// the hero, the townsfolk, the monsters and the HTML avatars all draw from that
// same atlas. That makes this file the single source of art for the game.
//
// To make a new asset:
//   1. Add a grid to TILES. Use 16 characters per row, and 16 or 20 rows.
//   2. Use only letters from PALETTE. The dot "." means "see-through".
//   3. Draw it with drawTile(ctx, "your_tile_name", x, y), or add it to a group
//      in sprites.js so the game uses it.

// One shared color palette for the whole game.
export const PALETTE = {
  // Meadow grass
  "1": "#3f8a3c", "2": "#56a64a", "3": "#6fbe5b", "4": "#8ad672", "5": "#2f6e33",
  // Dark forest floor and leaves
  "6": "#24552f", "7": "#2f6b3a", "8": "#3d8048", "9": "#1c4027",
  "0": "#2a5f36", "A": "#3a7d44", "B": "#57a35a", "C": "#7cc56e",
  // Tree trunks
  "D": "#3f2c1c", "E": "#6b4a2e", "F": "#8a623c",
  // Dirt, path and sand
  "G": "#9c7646", "H": "#c29a62", "I": "#dcb97c", "J": "#f0d69c",
  // Stone and rock
  "K": "#4e5560", "L": "#7c8694", "M": "#a8b1bd", "N": "#d2d9e0",
  // Water
  "O": "#255d8f", "P": "#3a82b8", "Q": "#5fa8d8", "R": "#c9e9f7",
  // House roof
  "S": "#7a2b26", "T": "#a83f37", "U": "#cc5c48", "V": "#e88564",
  // Wood
  "W": "#54371f", "X": "#7f5732", "Y": "#a67a48", "Z": "#c99c62",
  // House plaster and trim
  "a": "#b3a184", "b": "#e2d5b4", "c": "#f4ead0",
  "d": "#4b4038", "e": "#7b6b5a", "f": "#a09078",
  // Window glass
  "g": "#244f73", "h": "#3c7aab", "i": "#7cc0e2", "j": "#d8f2fc",
  // Flowers and small accents
  "k": "#a63030", "l": "#d94f45", "m": "#f2c84b", "n": "#ffe58a",
  "o": "#e58bb8", "p": "#f8f4ea", "q": "#8a5fb8",
  // People
  "r": "#1f1b2b", "s": "#c98d6b", "t": "#eab58f", "u": "#f8d3b0",
  "v": "#3b2a1f", "w": "#5c3f2a",
  "x": "#24557a", "y": "#3a7fb0", "z": "#5aa3d4", "*": "#8fd0ef",
  "=": "#3a2a22", "~": "#5c4030",
  // Metal, gold and magic
  "@": "#6c7480", "#": "#aab4c0", "$": "#e6edf3",
  "%": "#c0392b", "^": "#f2c14e", "&": "#ffe08a",
  "+": "#b98cf0", "-": "#6a4fa8"
};

// ---------- Small tools for building tile grids ----------

// Make a 16x16 tile from a base letter plus a list of patches.
// A patch is [x, y, [row, row, ...]]. The dot "." in a patch leaves the base letter.
function tiled(base, patches) {
  const rows = Array.from({ length: 16 }, () => Array(16).fill(base));
  for (const [x, y, lines] of patches) {
    for (let dy = 0; dy < lines.length; dy++) {
      const line = lines[dy];
      for (let dx = 0; dx < line.length; dx++) {
        const ch = line[dx];
        if (ch === "." || ch === " ") continue;
        rows[y + dy][x + dx] = ch;
      }
    }
  }
  return rows.map((row) => row.join(""));
}

// Copy a grid and draw patches on top of it (used for windows and doors on walls).
function withPatches(source, patches) {
  const rows = source.map((row) => [...row]);
  for (const [x, y, lines] of patches) {
    for (let dy = 0; dy < lines.length; dy++) {
      const line = lines[dy];
      for (let dx = 0; dx < line.length; dx++) {
        const ch = line[dx];
        if (ch === "." || ch === " ") continue;
        rows[y + dy][x + dx] = ch;
      }
    }
  }
  return rows.map((row) => row.join(""));
}

// Turn a grid a quarter turn, so a fence can also run north-south.
function rotateGrid(rows) {
  const height = rows.length;
  const width = rows[0].length;
  const turned = [];
  for (let x = 0; x < width; x++) {
    let line = "";
    for (let y = height - 1; y >= 0; y--) line += rows[y][x];
    turned.push(line);
  }
  return turned;
}

// Flip a grid left to right.
function flipGrid(rows) {
  return rows.map((row) => [...row].reverse().join(""));
}

// Copy a grid and swap some letters (used for recolored monsters and townsfolk).
function swapGrid(rows, swaps) {
  return rows.map((row) => [...row].map((ch) => swaps[ch] || ch).join(""));
}

// ---------- Ground tiles ----------

// A small grass sprout: light tip, two side blades, dark shadow.
const TUFT = [".4.", "3.3", ".1."];
const TUFT_SOFT = [".3.", "2.2", ".1."];
const BLADE = ["4", "1"];
const BLADE_SOFT = ["3", "1"];

const GRASS_1 = tiled("2", [
  [2, 2, TUFT], [11, 1, BLADE], [6, 8, TUFT], [13, 11, BLADE_SOFT],
  [2, 12, TUFT_SOFT], [10, 13, BLADE]
]);
const GRASS_2 = tiled("2", [
  [10, 2, TUFT], [3, 5, BLADE], [1, 9, TUFT_SOFT], [8, 10, TUFT],
  [13, 13, TUFT_SOFT], [6, 3, BLADE_SOFT]
]);
const GRASS_3 = tiled("2", [
  [5, 3, TUFT], [13, 6, TUFT_SOFT], [2, 10, BLADE], [8, 12, TUFT],
  [13, 14, BLADE_SOFT], [7, 1, BLADE_SOFT], [1, 2, BLADE]
]);
const GRASS_4 = tiled("2", [
  [8, 5, TUFT], [1, 2, BLADE_SOFT], [12, 1, TUFT_SOFT], [4, 10, BLADE],
  [10, 12, TUFT], [15, 8, BLADE], [2, 14, BLADE_SOFT]
]);

const DARK_TUFT = [".8.", "7.7", ".6."];
const DARK_TUFT_SOFT = [".8.", "7.7", ".6."];
const DARK_BLADE = ["8", "6"];
const DARK_BLADE_SOFT = ["7", "6"];

const DARKGRASS_1 = tiled("7", [
  [3, 3, DARK_TUFT], [11, 2, DARK_BLADE], [7, 8, DARK_TUFT], [13, 11, DARK_BLADE_SOFT],
  [2, 12, DARK_TUFT_SOFT], [10, 14, DARK_BLADE]
]);
const DARKGRASS_2 = tiled("7", [
  [11, 4, DARK_TUFT], [4, 1, DARK_BLADE], [1, 8, DARK_BLADE_SOFT], [8, 11, DARK_TUFT],
  [13, 13, DARK_TUFT_SOFT], [5, 6, DARK_BLADE_SOFT]
]);

// Tall grass: tall pointed blades on a deep green base, so it is easy to spot.
// It has two frames: still blades and blades that lean over to sway.
const TALL_BLADE = [".4", "43", "33", "23", "23", "13", "12"];
const TALL_BLADE_SHORT = [".4", "43", "33", "23", "13", "12"];
const TALLGRASS_1 = tiled("5", [
  [0, 0, TALL_BLADE], [3, 2, TALL_BLADE], [6, 0, TALL_BLADE], [9, 2, TALL_BLADE],
  [12, 0, TALL_BLADE], [14, 3, TALL_BLADE],
  [1, 8, TALL_BLADE_SHORT], [5, 8, TALL_BLADE_SHORT], [9, 9, TALL_BLADE_SHORT],
  [13, 8, TALL_BLADE_SHORT]
]);

// Sway frame: the blade tops lean one pixel to the right. The blades at the
// right edge lean left instead, so every blade stays inside the 16-pixel tile.
const TALL_BLADE_SWAY = ["..4", ".43", ".33", ".23", ".23", ".13", "12."];
const TALL_BLADE_SWAY_SHORT = ["..4", ".43", ".33", ".23", ".13", "12."];
const TALL_BLADE_SWAY_LEFT = flipGrid(TALL_BLADE_SWAY);
const TALL_BLADE_SWAY_SHORT_LEFT = flipGrid(TALL_BLADE_SWAY_SHORT);
const TALLGRASS_2 = tiled("5", [
  [0, 0, TALL_BLADE_SWAY], [3, 2, TALL_BLADE_SWAY], [6, 0, TALL_BLADE_SWAY],
  [9, 2, TALL_BLADE_SWAY], [12, 0, TALL_BLADE_SWAY], [13, 3, TALL_BLADE_SWAY_LEFT],
  [1, 8, TALL_BLADE_SWAY_SHORT], [5, 8, TALL_BLADE_SWAY_SHORT],
  [9, 9, TALL_BLADE_SWAY_SHORT], [12, 8, TALL_BLADE_SWAY_SHORT_LEFT]
]);

// Dirt path with small pebbles.
const PEBBLE = ["IJ", "GL"];

const PATH_1 = tiled("H", [
  [2, 3, PEBBLE], [10, 6, PEBBLE], [5, 11, ["IIJ"]], [12, 1, ["G"]],
  [1, 8, ["I"]], [8, 14, ["G"]], [14, 11, ["I"]], [6, 6, ["G"]], [13, 14, ["G"]]
]);
const PATH_2 = tiled("H", [
  [11, 2, PEBBLE], [3, 8, PEBBLE], [8, 12, ["JII"]], [1, 1, ["I"]],
  [14, 6, ["G"]], [6, 3, ["G"]], [12, 10, ["I"]], [4, 14, ["I"]], [9, 7, ["G"]]
]);

// Sand bank beside the river: lighter grains on top, wet sand at the bottom.
const SHORE_1 = tiled("I", [
  [4, 2, ["HH"]], [11, 5, ["J"]], [2, 7, ["H"]], [8, 9, ["HH"]], [13, 11, ["J"]],
  [1, 12, ["H"]], [6, 13, ["H"]], [10, 13, ["H"]], [4, 4, ["J"]], [14, 3, ["H"]],
  [0, 14, ["HHHHHHHHHHHHHHHH"]], [0, 15, ["GGGGGGGGGGGGGGGG"]],
  [2, 14, ["G"]], [7, 14, ["G"]], [12, 14, ["G"]], [9, 14, ["G"]]
]);

// ---------- Water ----------

// A small wave: light crest on top, dark trough below.
const WAVE_A = [".QQ.", "O..O"];
const WAVE_B = ["Q..Q", ".OO."];

const RIVER_1 = tiled("P", [
  [1, 1, WAVE_A], [8, 3, WAVE_B], [3, 6, WAVE_A], [11, 8, WAVE_A],
  [6, 11, WAVE_B], [1, 13, WAVE_A], [13, 13, ["R"]], [12, 14, ["R"]]
]);
const RIVER_2 = tiled("P", [
  [5, 1, WAVE_B], [11, 2, WAVE_A], [1, 5, WAVE_A], [7, 7, WAVE_A],
  [2, 10, WAVE_B], [10, 12, WAVE_B], [14, 5, ["R"]], [3, 14, ["R"]]
]);
const WATER_1 = tiled("P", [
  [1, 2, WAVE_B], [9, 1, WAVE_A], [5, 6, WAVE_A], [12, 8, WAVE_B],
  [2, 10, WAVE_A], [8, 13, WAVE_A]
]);
const WATER_2 = tiled("P", [
  [4, 1, WAVE_A], [11, 4, WAVE_B], [1, 8, WAVE_B], [7, 10, WAVE_A],
  [11, 13, WAVE_A], [3, 13, WAVE_B]
]);

// ---------- Cliff, bridge, wall and fence ----------

// Cliff face: a bright grassy rim, then two shelves of rock with cracks.
const CLIFF_1 = [
  "NBNNNNBNNNNNBNNN",
  "MMMMMMMMMMMMMMMM",
  "MMMLMMMMKMMMLMMM",
  "MLLLMMMLKMMLLLMM",
  "MLLLLMMKKMMLLLMM",
  "MLLLLMMKMMMLLLMM",
  "LLLLLMMKMMLLLLMM",
  "KKKKKKKKKKKKKKKK",
  "NBNNNNBNNNNNBNNN",
  "MMMMMMMMMMMMMMMM",
  "MMKMMMMMKMMMMMMM",
  "MLKMMMLMKMMMLMMM",
  "MLKKMMLMKMMLLLMM",
  "MLLKMMLMKKMMLLMM",
  "LLLLMLLMKMMLLLMM",
  "KKKKKKKKKKKKKKKK"
];

// Bridge running left to right: top and bottom rails, wooden deck between them.
const BRIDGE_1 = [
  "WWWWWWWWWWWWWWWW",
  "ZZZZZZZZZZZZZZZZ",
  "YYYYYYYYYYYYYYYY",
  "WWWWWWWWWWWWWWWW",
  "WYXWWYXWWYXWWYXW",
  "WYXWWYXWWYXWWYXW",
  "WXXWWXXWWXXWWXXW",
  "WYXWWYXWWYXWWYXW",
  "WYXWWYXWWYXWWYXW",
  "WXXWWXXWWXXWWXXW",
  "WYXWWYXWWYXWWYXW",
  "WYXWWYXWWYXWWYXW",
  "WWWWWWWWWWWWWWWW",
  "YYYYYYYYYYYYYYYY",
  "ZZZZZZZZZZZZZZZZ",
  "WWWWWWWWWWWWWWWW"
];

// Low stone wall blocks.
const STONEWALL_1 = [
  "NNNNNNNNNNNNNNNN",
  "MMMMMMMMMMMMMMMM",
  "MMLLLMMMMMLLLMMM",
  "MLLLLLMMMLLLLLMM",
  "MLLLLLMKMLLLLLMM",
  "KKKKKKKKKKKKKKKK",
  "NNNNNNNNNNNNNNNN",
  "MMMMMMMMMMMMMMMM",
  "MMMLLLMMMMMLLLMM",
  "MMLLLLLMMMLLLLLM",
  "MKMLLLLLMMLLLLLM",
  "KKKKKKKKKKKKKKKK",
  "NNNNNNNNNNNNNNNN",
  "MMMMMMMMMMMMMMMM",
  "MLLLLLMMMLLLLLMM",
  "KKKKKKKKKKKKKKKK"
];

// Wooden fence running left to right, with a see-through background.
const FENCE_RAILS = [
  [0, 4, ["WWWWWWWWWWWWWWWW"]],
  [0, 5, ["ZZZZZZZZZZZZZZZZ"]],
  [0, 6, ["YYYYYYYYYYYYYYYY"]],
  [0, 7, ["WWWWWWWWWWWWWWWW"]],
  [0, 9, ["WWWWWWWWWWWWWWWW"]],
  [0, 10, ["ZZZZZZZZZZZZZZZZ"]],
  [0, 11, ["YYYYYYYYYYYYYYYY"]],
  [0, 12, ["WWWWWWWWWWWWWWWW"]]
];
const FENCE_POST_A = [
  [2, 1, ["WZZW", "WZYW", "WZYW", "WZYW", "WZYW", "WZYW", "WZYW", "WZYW", "WZYW", "WXYW", "WXYW", "WXYW", "WWWW"]],
  [10, 1, ["WZZW", "WZYW", "WZYW", "WZYW", "WZYW", "WZYW", "WZYW", "WZYW", "WZYW", "WXYW", "WXYW", "WXYW", "WWWW"]]
];
const FENCE_1 = tiled(".", [...FENCE_RAILS, ...FENCE_POST_A]);
const FENCE_V = rotateGrid(FENCE_1);

// ---------- House tiles ----------

const ROOF_1 = [
  "SSSSSSSSSSSSSSSS",
  "TVVVTSVVVTSVVVTS",
  "TUUUTTUUUTTUUUTT",
  "TTTTTTTTTTTTTTTT",
  "SSSSSSSSSSSSSSSS",
  "SVVVTSVVVTSVVVTS",
  "TUUUTTUUUTTUUUTT",
  "TTTTTTTTTTTTTTTT",
  "SSSSSSSSSSSSSSSS",
  "TVVVTSVVVTSVVVTS",
  "TUUUTTUUUTTUUUTT",
  "TTTTTTTTTTTTTTTT",
  "SSSSSSSSSSSSSSSS",
  "SVVVTSVVVTSVVVTS",
  "TUUUTTUUUTTUUUTT",
  "TTTTTTTTTTTTTTTT"
];

// Plaster wall with a dark wooden beam at the top and a post on each side.
const WALL_BASE = [
  "WWWWWWWWWWWWWWWW",
  "XYYYYYYYYYYYYYYX",
  "WXcbbbbbbbbbbbXW",
  "WXcbbbbbbbbbbbXW",
  "WXbbbbbbbbbbbbXW",
  "WXbbbbbbbbbbbbXW",
  "WXbbbbbbbbbbbbXW",
  "WXbbbbbbbbbbbbXW",
  "WXbbbbbbbbbbbbXW",
  "WXbbbbbbbbbbbbXW",
  "WXbbbbbbbbbbbbXW",
  "WXbbbbbbbbbbbbXW",
  "WXbbbbbbbbbbbbXW",
  "WXabbbbbbbbbbaXW",
  "WXaaaaaaaaaaaaXW",
  "WWWWWWWWWWWWWWWW"
];

const WINDOW_FRAME = [
  "WYYYYYYYW",
  "WjiiYjiiW",
  "WiiiYiiiW",
  "WhhhYhhhW",
  "YYYYYYYYY",
  "WgggYgggW",
  "WgggYgggW",
  "WYYYYYYYW"
];
const WALL_1 = WALL_BASE;
const WINDOW_1 = withPatches(WALL_BASE, [[4, 3, WINDOW_FRAME]]);

const DOOR_FRAME = [
  "WWWWWWWW",
  "WYYYYYYW",
  "WXZXXZXW",
  "WXXXXXXW",
  "WXXXXXXW",
  "WXZXXZXW",
  "WXXXXXXW",
  "WXXXXXXW",
  "WXZXXZXW",
  "WXXXXX&W",
  "WXXXXXXW",
  "WXZXXZXW",
  "WXXXXXXW"
];
const DOOR_1 = withPatches(WALL_BASE, [[4, 3, DOOR_FRAME]]);

// ---------- Health Center tiles ----------
// White walls and roof with red trim and a red cross, so a Health Center is
// easy to tell apart from a normal house.

const HEALTH_CROSS = [
  "..%%%%..",
  "..%%%%..",
  "%%%%%%%%",
  "%%%%%%%%",
  "%%%%%%%%",
  "%%%%%%%%",
  "..%%%%..",
  "..%%%%.."
];

const ROOF_HEALTH = tiled("p", [
  [0, 0, ["SSSSSSSSSSSSSSSS"]],
  [0, 1, ["TTTTTTTTTTTTTTTT"]],
  [4, 4, HEALTH_CROSS],
  [0, 15, ["aaaaaaaaaaaaaaaa"]]
]);

const WALL_HEALTH_BASE = [
  "%%%%%%%%%%%%%%%%",
  "cccccccccccccccc",
  "pppppppppppppppp",
  "pppppppppppppppp",
  "pppppppppppppppp",
  "pppppppppppppppp",
  "pppppppppppppppp",
  "NNNNNNNNNNNNNNNN",
  "pppppppppppppppp",
  "pppppppppppppppp",
  "pppppppppppppppp",
  "pppppppppppppppp",
  "pppppppppppppppp",
  "cccccccccccccccc",
  "pppppppppppppppp",
  "%%%%%%%%%%%%%%%%"
];
const WALL_HEALTH = WALL_HEALTH_BASE;

const HEALTH_WINDOW_FRAME = [
  "%%%%%%%%%",
  "%jii%jii%",
  "%iii%iii%",
  "%hhh%hhh%",
  "ppppppppp",
  "%ggg%ggg%",
  "%ggg%ggg%",
  "%%%%%%%%%"
];
const WINDOW_HEALTH = withPatches(WALL_HEALTH_BASE, [[4, 3, HEALTH_WINDOW_FRAME]]);

const HEALTH_DOOR_FRAME = [
  "%%%%%%%%",
  "%pppppp%",
  "%pggggp%",
  "%pgjjgp%",
  "%pgjjgp%",
  "%pggggp%",
  "%pgjjgp%",
  "%pggggp%",
  "%pp%%pp%",
  "%pppppp%",
  "%pggggp%",
  "%pggggp%",
  "%pppppp%"
];
const DOOR_HEALTH = withPatches(WALL_HEALTH_BASE, [[4, 3, HEALTH_DOOR_FRAME]]);

// ---------- Adventurers' Guild tiles ----------
// Stone brick walls and a blue roof with gold crossed swords, so the Guild
// hall stands out from the houses.

const GUILD_EMBLEM = [
  "nn....nn",
  ".nn..nn.",
  "..nnnn..",
  "...nn...",
  "...nn...",
  "..nnnn..",
  ".nn..nn.",
  "nn....nn"
];

const ROOF_GUILD = tiled("y", [
  [0, 0, ["xxxxxxxxxxxxxxxx"]],
  [0, 1, ["zzzzzzzzzzzzzzzz"]],
  [4, 4, GUILD_EMBLEM],
  [0, 15, ["xxxxxxxxxxxxxxxx"]]
]);

const WALL_GUILD_BASE = [
  "WWWWWWWWWWWWWWWW",
  "WKKKKKKKKKKKKKKW",
  "WLLLLLLLLLLLLLLW",
  "WKLLLLLKLLLLLLKW",
  "WKKKKKKKKKKKKKKW",
  "WLLLLLLLLLLLLLLW",
  "WLLLLKLLLLKLLLLW",
  "WKKKKKKKKKKKKKKW",
  "WLLLLLLLLLLLLLLW",
  "WKLLLLLKLLLLLLKW",
  "WKKKKKKKKKKKKKKW",
  "WLLLLLLLLLLLLLLW",
  "WLLLLKLLLLKLLLLW",
  "WKKKKKKKKKKKKKKW",
  "WLLLLLLLLLLLLLLW",
  "WWWWWWWWWWWWWWWW"
];
const WALL_GUILD = WALL_GUILD_BASE;

const GUILD_WINDOW_FRAME = [
  "KKKKKKKKK",
  "KmnnnnnmK",
  "Kmn&&&nmK",
  "KmnnnnnmK",
  "KKKKKKKKK",
  "Kmn&&&nmK",
  "KmnnnnnmK",
  "KKKKKKKKK"
];
const WINDOW_GUILD = withPatches(WALL_GUILD_BASE, [[4, 3, GUILD_WINDOW_FRAME]]);

const GUILD_DOOR_FRAME = [
  "WWWWWWWW",
  "W&&&&&&W",
  "WXYXXYXW",
  "WXZXXZXW",
  "WXXXXXXW",
  "WXX&&XXW",
  "WXX&&XXW",
  "WXZXXZXW",
  "WXXXXXXW",
  "WXYXXYXW",
  "WXXXXXXW",
  "WXZXXZXW",
  "WWWWWWWW"
];
const DOOR_GUILD = withPatches(WALL_GUILD_BASE, [[4, 3, GUILD_DOOR_FRAME]]);

// ---------- Potion Shop tiles ----------
// Warm wooden walls and a purple roof with a gold potion bottle, so the
// Potion Shop is easy to find in Amber City.

const POTION_ICON = [
  "...mm...",
  "...++...",
  "..+&&+..",
  ".+&&&&+.",
  "+&&n&&&+",
  "+&&n&&&+",
  ".+&&&&+.",
  "..+&&+.."
];

const ROOF_SHOP = tiled("-", [
  [0, 0, ["++++++++++++++++"]],
  [4, 4, POTION_ICON],
  [0, 15, ["++++++++++++++++"]]
]);

const WALL_SHOP_BASE = [
  "WWWWWWWWWWWWWWWW",
  "WYYYYYYYYYYYYYYW",
  "WZZZZZZZZZZZZZZW",
  "WYYYYYYYYYYYYYYW",
  "WYYYYYYYYYYYYYYW",
  "WXXXXXXXXXXXXXXW",
  "WYYYYYYYYYYYYYYW",
  "WZZZZZZZZZZZZZZW",
  "WYYYYYYYYYYYYYYW",
  "WYYYYYYYYYYYYYYW",
  "WXXXXXXXXXXXXXXW",
  "WYYYYYYYYYYYYYYW",
  "WZZZZZZZZZZZZZZW",
  "WYYYYYYYYYYYYYYW",
  "WYYYYYYYYYYYYYYW",
  "WWWWWWWWWWWWWWWW"
];
const WALL_SHOP = WALL_SHOP_BASE;

const WINDOW_SHOP = withPatches(WALL_SHOP_BASE, [[4, 3, WINDOW_FRAME]]);

const SHOP_DOOR_FRAME = [
  "WWWWWWWW",
  "W++++++W",
  "WXZXXZXW",
  "WXXXXXXW",
  "WXX&&XXW",
  "WXZXXZXW",
  "WXXXXXXW",
  "WXZXXZXW",
  "WXXXXXXW",
  "WXX&&XXW",
  "WXZXXZXW",
  "WXXXXXXW",
  "WWWWWWWW"
];
const DOOR_SHOP = withPatches(WALL_SHOP_BASE, [[4, 3, SHOP_DOOR_FRAME]]);

// ---------- Trees, bushes, rocks and flowers (see-through backgrounds) ----------

const TREE_1 = [
  ".....999999.....",
  "...990AA00099...",
  "..90AABBBBAA09..",
  ".90AABBCCBBBA09.",
  ".90ABCCCCBBBA09.",
  "90AABCCCCCBBAA09",
  "90ABCCCCCCCCBBA9",
  "90ABBCCCBCCCBBA9",
  "90AABBBCCCCBBBA9",
  ".90AABBBCCCBBA9.",
  "..90AAABBBBAA9..",
  "...900AAAA009...",
  ".....9EFFFE9....",
  ".....9EFFFE9....",
  "....DDEFFFEDD...",
  "...DDDEEEEEDDD.."
];

const TREE_2 = [
  "......9999......",
  "....990AA009....",
  "...90AABBBB099..",
  "..90ABBCCBBAA09.",
  ".90ABBCBCCCBBA09",
  ".90ABBCCCBCBBA09",
  "90AABBCCCCCCBBA9",
  "90AABBCBCCCBBA09",
  ".90AABBBCCBBAA9.",
  "..90AABBBBBBA9..",
  "...90AAABBBBA9..",
  "....900AAA009...",
  "......9FE99.....",
  "......9EFE9.....",
  ".....D9EFE9D....",
  "....DDDEEEDDD..."
];

const BUSH_1 = [
  "................",
  "................",
  "................",
  ".....999999.....",
  "....99AABB99....",
  "...90AABBCCB09..",
  "..90AABBCCCBBA9.",
  "..90ABBCCCCBBA9.",
  "..90AABCCCCBBA9.",
  "..90AABBBCBBBA9.",
  "...90AABBBBBA9..",
  "....90AABBBA9...",
  ".....9000009....",
  "......99999.....",
  "................",
  "................"
];

const BUSH_2 = [
  "................",
  "................",
  "................",
  ".....999999.....",
  "....99AkkB99....",
  "...90ABkCCB09...",
  "..90AABBCkCBBA9.",
  "..90ABkCCCCBBA9.",
  "..90AABCCkCBBA9.",
  "..90AABkBCBBBA9.",
  "...90AABkBBBA9..",
  "....90AABBBA9...",
  ".....9000009....",
  "......99999.....",
  "................",
  "................"
];

const ROCK_1 = [
  "................",
  "................",
  "................",
  ".....KKKKKK.....",
  "....KKMMNNKK....",
  "...KMMNNMMMLK...",
  "..KMMNMMMMLLLK..",
  "..KMMNMMMMLLKK..",
  "..KMMMLLLLLLKK..",
  "..KKLLLKKLLLKK..",
  "...KKLLLLLLKK...",
  "....KKKKKKKK....",
  "................",
  "................",
  "................",
  "................"
];

const FLOWER_1 = [
  "................",
  "......mnm.......",
  ".....mnnnm......",
  ".....mnlnm......",
  ".....mnnnm......",
  "......mmm.......",
  ".......1........",
  ".......3........",
  ".......1........",
  ".....331........",
  ".......3.33.....",
  ".......13.......",
  ".......3........",
  ".....3.1.3......",
  "....3131313.....",
  "................"
];

const FLOWER_2 = [
  "................",
  ".....bpb........",
  "....bpppb.......",
  "....bpmbp.......",
  ".....bbb........",
  "........1.......",
  ".......31.......",
  "........1.......",
  "........33......",
  "......3.1.......",
  "........13......",
  "........1.......",
  ".....3..1..3....",
  ".....313131.....",
  "................",
  "................"
];

const FLOWER_3 = [
  "................",
  ".......qoq......",
  "......qoooq.....",
  "......qonoq.....",
  "......qoooq.....",
  ".......qqq......",
  "........1.......",
  "........3.......",
  ".......13.......",
  "........1..33...",
  "......3.1.......",
  "........3.......",
  "........1.......",
  "....3..31..3....",
  "....3131313.....",
  "................"
];

// ---------- Hero tiles (16 wide, 20 tall, feet at the bottom) ----------
// Each facing has two tiles: a neutral frame and a walking step frame.

// Brown hair, blue tunic, a red scarf and brown boots.
const HERO_DOWN = [
  "................",
  ".....rrrrrr.....",
  "....rEEEEEEr....",
  "...rEEFFEEEEr...",
  "..rEEFFFEEEEEr..",
  "..rEEttEEttEEr..",
  "..rEtrttttrtEr..",
  "..rEsrttttrsEr..",
  "....rsttttsr....",
  "...rrllllllrr...",
  "..ryyl%yzzzyyr..",
  "..ryy%yzzzzyyr..",
  "..rtyyzzzzyytr..",
  "..r~~~~&&~~~~r..",
  "..rryzzzzzzyrr..",
  "...rbbr..rbbr...",
  "...rabr..rabr...",
  "..rXYXr..rXYXr..",
  "..rXXXr..rXXXr..",
  "..r===r..r===r.."
];

const HERO_UP = [
  "................",
  ".....rrrrrr.....",
  "....rEEEEEEr....",
  "...rEEFFEEEEr...",
  "..rEEFFFEEEEEr..",
  "..rEEFFEEEEEEr..",
  "..rEEFFEEEEEDr..",
  "..rEEEEEEEDDEr..",
  "...rEEEDDDDEr...",
  "...rrllllllrr...",
  "..rllllllllllr..",
  "..rl%ll%%ll%lr..",
  "..rtl%llll%ltr..",
  "..r~~~~&&~~~~r..",
  "..rryzzzzzzyrr..",
  "...rbbr..rbbr...",
  "...rabr..rabr...",
  "..rXYXr..rXYXr..",
  "..rXXXr..rXXXr..",
  "..r===r..r===r.."
];

const HERO_LEFT = [
  "................",
  "...rrrrrr.......",
  "..rEEEEEEr......",
  ".rEEFFEEEEr.....",
  ".rEEFFFEEEEr....",
  "..rEEtttEEEr....",
  "..rEtrtttEEr....",
  "..rEsrtttEDr....",
  "....rttr........",
  "...rrllllllrr...",
  "..rzzyyzzyyllr..",
  "..ryyzzzyyyl%r..",
  "..rtyyzzzzyytr..",
  "..r~~~~&&~~~~r..",
  "..rryzzzzzzyrr..",
  "...rbbr..rbbr...",
  "...rabr..rabr...",
  "..rXYXr..rXYXr..",
  "..rXXXr..rXXXr..",
  "..r===r..r===r.."
];

// Walk step frame: the body moves up one pixel, the left foot lifts and the
// right foot stays planted. It fits under every facing's upper body.
const HERO_STEP_LEGS = [
  "...rbbr..rbbr...",
  "...rabr..rbbr...",
  "..rXYXr..rbbr...",
  "..r===r..rXYXr..",
  "........rXXWr...",
  "........r===r..."
];

// Take the upper body of a facing tile (rows 1 to 14) and put the step legs under it.
function heroStepFrame(facingRows) {
  return [...facingRows.slice(1, 15), ...HERO_STEP_LEGS];
}

const HERO_DOWN_2 = heroStepFrame(HERO_DOWN);
const HERO_UP_2 = heroStepFrame(HERO_UP);
const HERO_LEFT_2 = heroStepFrame(HERO_LEFT);

// ---------- Townsfolk tile (tunic colors are swapped per resident) ----------

const NPC_BASE = [
  "................",
  ".....rrrrrr.....",
  "....rwwwwwwr....",
  "...rwwwwwwwwr...",
  "..rwwwwwwwwwwr..",
  "..rwwttttttwwr..",
  "..rwttrttrttwr..",
  "..rwtsttttstwr..",
  ".....rttttr.....",
  "....ryzzzzyr....",
  "...ryyzzzzyyr...",
  "..rtyyzzzzyytr..",
  "..ryyzzzzzzyyr..",
  "..rzyyzzzzyyzr..",
  ".rzyyzzzzzzyyzr.",
  ".rryyzzzzzzyyrr.",
  "..rxzzzzzzzzxr..",
  "..rxxzzzzzzxxr..",
  "...rxx====xxr...",
  "....rr....rr...."
];

const NPC_MIRA = swapGrid(NPC_BASE, { x: "-", y: "q", z: "o" });
const NPC_ROWAN = swapGrid(NPC_BASE, { x: "K", y: "L", z: "M" });
const NPC_ELIAN = swapGrid(NPC_BASE, { x: "G", y: "m", z: "n" });
const NPC_TOMAS = swapGrid(NPC_BASE, { x: "W", y: "X", z: "Y" });
const NPC_LENA = swapGrid(NPC_BASE, { x: "0", y: "A", z: "B" });

// ---------- Monster tiles (16x16) ----------

const SLIME = [
  "................",
  "................",
  "................",
  "......rrrr......",
  "....rr3433rr....",
  "...r33443333r...",
  "..r3344333333r..",
  "..r3343333333r..",
  ".r334333333333r.",
  ".r333pp3333pp3r.",
  ".r333pr3333pr3r.",
  ".r233333333333r.",
  "..r2233333332r..",
  "...rr222222rr...",
  ".....rrrrrr.....",
  "................"
];

const GOBLIN = [
  "................",
  "................",
  "......rrrr......",
  ".....r3343r.....",
  "...rr334433rr...",
  ".rr3344334433rr.",
  ".r344m4444m443r.",
  "..r3444444443r..",
  "...r34rrrr43r...",
  "....r344443r....",
  "...rYZZZZZZYr...",
  "..rYYZZZZZZYYr..",
  "..rYZZZZZZZZYr..",
  "...rYYr..rYYr...",
  "...r==r..r==r...",
  "....rr....rr...."
];

const WOLF = [
  "................",
  "..rr........rr..",
  ".rKKr......rKKr.",
  ".rKKKr....rKKKr.",
  ".rKKKKrrrrKKKKr.",
  ".rKKKLLLLLLKKKr.",
  ".rKKLLmLLmLLKKr.",
  "..rKLLLLLLLLKr..",
  "...rKLrrrrLKr...",
  "....rKLrrLKr....",
  "....rKLLLLKr....",
  "..rrKLLLLLLKrr..",
  ".rKKKLLLLLLKKKr.",
  ".rKKLLLLLLLLKKr.",
  "..rKKr....rKKr..",
  "..rrrr....rrrr.."
];

const DIREWOLF = swapGrid(WOLF, { K: "W", L: "K", M: "L", N: "M", m: "l" });

const WISP = [
  "................",
  "......rrrr......",
  "....rr++++rr....",
  "...r++iiii++r...",
  "..r++iijjii++r..",
  "..r+ijjppjji+r..",
  ".r++ijppppji++r.",
  ".r++ijrpprji++r.",
  ".r++ijppppji++r.",
  "..r+ijjppjji+r..",
  "..r++iijjii++r..",
  "...r++iiii++r...",
  "....rr+--+rr....",
  "......r--r......",
  ".......rr.......",
  "................"
];

const TROLL = [
  "................",
  "....rrrrrrrr....",
  "...rAABBBBAAr...",
  "..rABBCCCCBBAr..",
  "..rABmAAAmBBAr..",
  "..rABAAAAAABAr..",
  "..rAABpppBAAr...",
  "...rAABBBBAAr...",
  "..rrAABBBBAArr..",
  ".rAArABBBBAArAr.",
  ".rAArABBBBAArAr.",
  "..rrrABBBBAArr..",
  "...rAABBBBAAr...",
  "...rAAArrAAr....",
  "...rrr....rrr...",
  "................"
];

const BOAR = [
  "................",
  "................",
  "..rr........rr..",
  ".rXXr......rXXr.",
  ".rXXYrrrrrrYXXr.",
  ".rXYYZZZZZZYYXr.",
  ".rXYmZXXXXmZYr..",
  ".rXYZZZZZZZZYXr.",
  "..rXXXXXXXXXXr..",
  "..rXpXXXXXXpXr..",
  "..rXXppppppXXr..",
  "...rXXXXXXXXr...",
  "...rXXr..rXXr...",
  "..rXXXr..rXXXr..",
  "..rrrr....rrrr..",
  "................"
];

const SPIDER = [
  "................",
  "......rrrr......",
  "r...rr-qq-rr...r",
  ".r.r-q++qq+-r.r.",
  "..r--qqqqqq--r..",
  "r..r-qqqqqq-r..r",
  ".rrr-qqqqqq-rrr.",
  "r..r-qqqqqq-r..r",
  ".r.r-qqqqqq-r.r.",
  "..rr--qqqq--rr..",
  "...r-qqqqqq-r...",
  "...rqlqqqqlqr...",
  "....rqppppqr....",
  ".....rqqqqr.....",
  ".....rrrrrr.....",
  "................"
];

const TREANT = [
  "....CCBBBBCC....",
  "..CCBBCCCCBBCC..",
  ".CBBCCBBBBCCBBC.",
  ".CBCCBBCCBBCCBC.",
  "..CBBCCBBCCBBC..",
  "...BCCB00BCCB...",
  "....rrEEEErr....",
  "...rEEFmmFEEr...",
  "...rEEFFFFEEr...",
  "...rEEFFFFEEr...",
  "..rrEEFFFFEErr..",
  ".rEEDEFFFFEDEEr.",
  "..rrEEFFFFEErr..",
  "...rEEFFFFEEr...",
  "..rDEDErrDEDEr..",
  "..rrrr....rrrr.."
];

// ---------- Service signs ----------
// A wooden sign post with a board that names the building behind it.
const SIGN_HEALTH = [
  "................",
  "....XXXXXXXX....",
  "....X%%%%%%X....",
  "....X%%pp%%X....",
  "....X%pppp%X....",
  "....X%%pp%%X....",
  "....X%%pp%%X....",
  "....X%%%%%%X....",
  "....XXXXXXXX....",
  ".......XX.......",
  ".......XX.......",
  ".......XX.......",
  ".......XX.......",
  ".......XX.......",
  "......XXXX......",
  "................"
];

const SIGN_SHOP = [
  "................",
  "....XXXXXXXX....",
  "....XccccccX....",
  "....Xcc&&&&X....",
  "....Xc&&&&&X....",
  "....Xc&&&&&X....",
  "....Xcc&&&&X....",
  "....XccccccX....",
  "....XXXXXXXX....",
  ".......XX.......",
  ".......XX.......",
  ".......XX.......",
  ".......XX.......",
  ".......XX.......",
  "......XXXX......",
  "................"
];

const SIGN_GUILD = [
  "................",
  "....XXXXXXXX....",
  "....XccccccX....",
  "....Xc%%%%cX....",
  "....Xc%pp%cX....",
  "....Xc%%%%cX....",
  "....Xcc%%ccX....",
  "....XccccccX....",
  "....XXXXXXXX....",
  ".......XX.......",
  ".......XX.......",
  ".......XX.......",
  ".......XX.......",
  ".......XX.......",
  "......XXXX......",
  "................"
];

// ---------- The tile set ----------
// Order here is the order of tiles in the atlas (8 tiles per row).

export const TILES = {
  // Ground
  grass_1: GRASS_1,
  grass_2: GRASS_2,
  grass_3: GRASS_3,
  grass_4: GRASS_4,
  darkgrass_1: DARKGRASS_1,
  darkgrass_2: DARKGRASS_2,
  tallgrass_1: TALLGRASS_1,
  tallgrass_2: TALLGRASS_2,
  path_1: PATH_1,
  path_2: PATH_2,
  flower_1: FLOWER_1,
  flower_2: FLOWER_2,
  flower_3: FLOWER_3,
  shore_1: SHORE_1,
  cliff_1: CLIFF_1,
  // Water
  river_1: RIVER_1,
  river_2: RIVER_2,
  water_1: WATER_1,
  water_2: WATER_2,
  bridge_1: BRIDGE_1,
  // Plants and rocks
  tree_1: TREE_1,
  tree_2: TREE_2,
  bush_1: BUSH_1,
  bush_2: BUSH_2,
  rock_1: ROCK_1,
  // Buildings and fences
  roof_1: ROOF_1,
  roof_health: ROOF_HEALTH,
  roof_guild: ROOF_GUILD,
  roof_shop: ROOF_SHOP,
  wall_1: WALL_1,
  wall_health: WALL_HEALTH,
  wall_guild: WALL_GUILD,
  wall_shop: WALL_SHOP,
  window_1: WINDOW_1,
  window_health: WINDOW_HEALTH,
  window_guild: WINDOW_GUILD,
  window_shop: WINDOW_SHOP,
  door_1: DOOR_1,
  door_health: DOOR_HEALTH,
  door_guild: DOOR_GUILD,
  door_shop: DOOR_SHOP,
  stonewall_1: STONEWALL_1,
  fence_1: FENCE_1,
  fence_v: FENCE_V,
  sign_health: SIGN_HEALTH,
  sign_shop: SIGN_SHOP,
  sign_guild: SIGN_GUILD,
  // Hero: neutral frame and walk step frame for each facing
  hero_down: HERO_DOWN,
  hero_down_2: HERO_DOWN_2,
  hero_up: HERO_UP,
  hero_up_2: HERO_UP_2,
  hero_left: HERO_LEFT,
  hero_left_2: HERO_LEFT_2,
  hero_right: flipGrid(HERO_LEFT),
  hero_right_2: flipGrid(HERO_LEFT_2),
  // Townsfolk
  npc_mira: NPC_MIRA,
  npc_rowan: NPC_ROWAN,
  npc_elian: NPC_ELIAN,
  npc_tomas: NPC_TOMAS,
  npc_lena: NPC_LENA,
  // Monsters
  monster_slime: SLIME,
  monster_goblin: GOBLIN,
  monster_wolf: WOLF,
  monster_direwolf: DIREWOLF,
  monster_wisp: WISP,
  monster_troll: TROLL,
  monster_boar: BOAR,
  monster_spider: SPIDER,
  monster_treant: TREANT
};

// ---------- PNG tile sheet ----------
// Tiles that come from a PNG sheet in assets/ instead of the letter grids.
// Each entry is [column, row] of a 16x16 tile in assets/poke-sheet.png.
// Tiles without an entry keep using the letter grids in TILES below.
// (First guess at the sheet. Change these numbers if a tile is wrong.)

export const PNG_TILES = {
  // Grass: plain, with small tufts, with clover
  grass_1: [2, 0],
  grass_2: [1, 0],
  grass_3: [0, 0],
  grass_4: [2, 0],
  // Flowers on grass
  flower_1: [3, 3],
  flower_2: [4, 3],
  flower_3: [3, 3],
  // Water with small waves
  water_1: [3, 2],
  water_2: [0, 3],
  river_1: [3, 2],
  river_2: [0, 3],
  // White sand with speckles
  shore_1: [5, 2]
};

const PNG_SHEET_URL = "assets/poke-sheet.png";
const pngSheet = { image: null };

// ---------- The atlas: one canvas that holds every tile ----------

const ATLAS_COLUMNS = 8;
const ATLAS_CELL_WIDTH = 16;

let atlasCanvas = null;
let atlasRects = null;
const urlCache = new Map();

// Load the PNG sheet once. When it is ready, the atlas is painted again so
// the PNG tiles show in the game. Until then (or if it fails) the grids show.
function loadPngSheet() {
  if (pngSheet.image || typeof Image === "undefined") return;
  const image = new Image();
  image.onload = () => {
    pngSheet.image = image;
    atlasCanvas = null;
    atlasRects = null;
    urlCache.clear();
  };
  image.src = PNG_SHEET_URL;
}
loadPngSheet();

function buildAtlas() {
  const names = Object.keys(TILES);
  const rects = {};
  let x = 0;
  let y = 0;
  let rowHeight = 0;
  let atlasWidth = 0;

  for (const name of names) {
    const grid = TILES[name];
    const w = Math.max(...grid.map((row) => row.length));
    const h = grid.length;
    if (x + w > ATLAS_COLUMNS * ATLAS_CELL_WIDTH) {
      x = 0;
      y += rowHeight;
      rowHeight = 0;
    }
    rects[name] = { x, y, w, h };
    x += ATLAS_CELL_WIDTH;
    rowHeight = Math.max(rowHeight, h);
    atlasWidth = Math.max(atlasWidth, x);
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(atlasWidth, ATLAS_COLUMNS * ATLAS_CELL_WIDTH);
  canvas.height = y + rowHeight;
  const g = canvas.getContext("2d");

  for (const name of names) {
    const rect = rects[name];
    const png = PNG_TILES[name];
    if (png && pngSheet.image) {
      // Cut the 16x16 tile out of the PNG sheet.
      g.imageSmoothingEnabled = false;
      g.drawImage(pngSheet.image, png[0] * ATLAS_CELL_WIDTH, png[1] * ATLAS_CELL_WIDTH, rect.w, rect.h, rect.x, rect.y, rect.w, rect.h);
      continue;
    }
    const grid = TILES[name];
    for (let py = 0; py < grid.length; py++) {
      const row = grid[py];
      for (let px = 0; px < row.length; px++) {
        const ch = row[px];
        if (ch === "." || ch === " ") continue;
        g.fillStyle = PALETTE[ch] || "#ff00ff";
        g.fillRect(rect.x + px, rect.y + py, 1, 1);
      }
    }
  }

  atlasCanvas = canvas;
  atlasRects = rects;
}

export function getAtlas() {
  if (!atlasCanvas) buildAtlas();
  return atlasCanvas;
}

export function hasTile(name) {
  return Object.prototype.hasOwnProperty.call(TILES, name);
}

function getTileRect(name) {
  if (!atlasRects) getAtlas();
  return atlasRects[name] || null;
}

export function getTileSize(name) {
  const rect = getTileRect(name);
  return rect ? { width: rect.w, height: rect.h } : null;
}

// Draw one tile from the atlas at screen pixel (px, py).
// Returns false when the tile name is not in the set.
export function drawTile(ctx, name, px, py) {
  const rect = getTileRect(name);
  if (!rect) return false;
  ctx.drawImage(getAtlas(), rect.x, rect.y, rect.w, rect.h, px, py, rect.w, rect.h);
  return true;
}

// A PNG data URL of one tile, used for the HTML avatars on the battle screen and HUD.
export function getTileUrl(name) {
  if (urlCache.has(name)) return urlCache.get(name);
  const rect = getTileRect(name);
  if (!rect) return "";
  const canvas = document.createElement("canvas");
  canvas.width = rect.w;
  canvas.height = rect.h;
  const g = canvas.getContext("2d");
  g.drawImage(getAtlas(), rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
  const url = canvas.toDataURL("image/png");
  urlCache.set(name, url);
  return url;
}

// Where each tile sits in the atlas. Handy for tools and tests.
export function getAtlasLayout() {
  getAtlas();
  return { columns: ATLAS_COLUMNS, cellWidth: ATLAS_CELL_WIDTH, rects: atlasRects };
}
