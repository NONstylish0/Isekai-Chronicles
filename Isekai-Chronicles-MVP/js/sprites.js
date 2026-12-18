// Isekai Chronicles - pixel art sprites.
// Every sprite is a small grid of letters. The PALETTE turns each letter into a color.
// Each grid is painted once into a tiny canvas, then drawn on the game screen with
// smoothing turned off, so the pixels stay sharp.

const PALETTE = {
  a: "#1f2a1c", b: "#2f5a36", c: "#3f7a45", d: "#57a04e", e: "#6fbd5c",
  f: "#79a85a", g: "#86b665", h: "#6a9850",
  i: "#4d7548", j: "#5a8452", k: "#426b40",
  l: "#557d43", m: "#87ad55", n: "#3f7042",
  o: "#b6a878", p: "#c6b98b", q: "#9a8d62",
  r: "#4f8fb8", s: "#74b3d6", t: "#3d7ca2", u: "#9fd2ea",
  v: "#3f7fa8", w: "#6fb0d4", x: "#2a5f86", y: "#a7d6ee",
  z: "#8a6a45", A: "#b08a5c", B: "#5f4227",
  C: "#858b7b", D: "#aeb4a0", E: "#646b5d", F: "#4c5247",
  G: "#9aa08f", H: "#c2c7b4", I: "#6f7668",
  J: "#b34a3f", K: "#d06a4f", L: "#8a3a35",
  M: "#e9dcc0", N: "#c9b797", O: "#6b4a33",
  P: "#f0c24b", Q: "#e8d88a", R: "#fff0c2",
  S: "#263a2a", T: "#d9b88b", U: "#49372e",
  V: "#604b3d", W: "#e8d7a4", X: "#8f9aa8", Y: "#c8d3dc",
  Z: "#c2b482"
};

// ---------- Tile sprites (16x16 each) ----------

const GRASS_1 = [
  "ffffffffffffffff",
  "ffgfffffffffffff",
  "fffffffffffhffff",
  "ffhfffffffffffff",
  "ffffffffgfffffff",
  "ffffffhfffffffff",
  "ffffffffffffgfff",
  "fgffffffffffffff",
  "fffffffffhffffff",
  "ffffhffffffgffff",
  "ffffffffffffffff",
  "ffffffffhfffffgf",
  "ffgfffffffffffff",
  "ffffffffffffhfff",
  "ffffhfffffffffff",
  "fffffffffgffffff"
];

const GRASS_2 = [
  "ffffffffffffffff",
  "ffffffhfffffffff",
  "ffhffffffffffgff",
  "ffffffffgfffffff",
  "fgffffffffffffhf",
  "fffffffhffffffff",
  "fffffgfffffhffff",
  "ffffffffffffffff",
  "ffhffffgffffffff",
  "ffffffffffffffff",
  "ffffffffhfffffgf",
  "ffgfhfffffffffff",
  "ffffffffffffhfff",
  "ffffgfffffffffff",
  "ffffffffgfffffff",
  "ffffffffffffffff"
];

const GRASS_3 = [
  "ffffffffffffffff",
  "fgfffffffhffffff",
  "ffffffffffffffff",
  "ffffgfffffffffff",
  "fffffffffffffgff",
  "ffgfffffhfffffff",
  "ffffffffffffffff",
  "ffffffgfffffffff",
  "ffffffffffffhfff",
  "ffffffffffffffff",
  "ffhfffffffffffff",
  "fffffffhfffffgff",
  "ffffgfffffffffff",
  "ffffffffffffffff",
  "ffffffgfffffhfff",
  "ffffffffffffffff"
];

const DARKGRASS_1 = [
  "iiiiiiiiiiiiiiii",
  "iiiiiiiiijiiiiii",
  "iiijiiiiiiiiiiii",
  "iiiiiiiikiiiiiii",
  "iiiiiiiiiiiiijii",
  "ikiiiiiiiiiiiiii",
  "iiiiiiijiiiiiiki",
  "iiiiiiiiiiikiiii",
  "ijiiiiiiiiiiiiii",
  "iiiiiiikiiiiijii",
  "iiiiiiiiiiiiiiii",
  "iiikiiiiiiijiiii",
  "iiiiiiijiiiiiiki",
  "iiiiiiiiiiiiiiii",
  "ijiiiiiiiikiiiii",
  "iiiiiiiiiiiiijii"
];

const DARKGRASS_2 = [
  "iiiiiiiiiiiiiiii",
  "iiiiijiiiiiiiiii",
  "iiiiiiiiiiikiiii",
  "ikiiiiiiiiiiiiii",
  "iiiiiijiiiiiiiii",
  "iiiiiiiiiiiiiiii",
  "ijiiiiikiijiiiii",
  "iiiiiiiiiiiiikii",
  "iiiiiiiiiiiiiiii",
  "iiiiikiiiiiiiiii",
  "iiijiiiiiiijiiii",
  "iiiiiiiiiiiiiiii",
  "iiiiiiiiikiiiiii",
  "ikiiiiiiiiiiijii",
  "iiiiijiiiiiiiiii",
  "iiiiiiiiiiiiiiii"
];

const TALLGRASS = [
  "llllllllllllllll",
  "lmmlllmmlllmmlll",
  "lmmcllmmcllmmcll",
  "lmnnllmnnllmnnll",
  "llnnlllnnlllnnll",
  "llllllllllllllll",
  "llllmmllllmmllll",
  "lllmmclllmmcllll",
  "lllmnnlllmnnllll",
  "llllnnllllnnllll",
  "llllllllllllllll",
  "lmmllllmmlllmmll",
  "lmmclllmmcllmmcl",
  "lmnnlllmnnllmnnl",
  "llnnllllnnlllnnl",
  "llllllllllllllll"
];

const PATH_1 = [
  "oooooooooooooooo",
  "oopooooooooqoooo",
  "oooooooooooooooo",
  "ooqoooooooopoooo",
  "oooooqoooooooooo",
  "oooooooooopooooo",
  "opooooooooooqooo",
  "oooooopooooooooo",
  "oooooooooooopooo",
  "oooopooooooooooo",
  "oqoooooooopooooo",
  "oooooooooooooooo",
  "oooooopooooooqoo",
  "oopooooooooooooo",
  "oooooqoooooooopo",
  "oooooooooooooooo"
];

const PATH_2 = [
  "oooooooooooooooo",
  "ooooopoooooqoooo",
  "oqoooooooooooooo",
  "oooooqooooopoooo",
  "oooooooooooooooo",
  "opoooqoooooooooo",
  "oooooooopooooqoo",
  "ooopoooooooooooo",
  "oooooooooopooooq",
  "ooqooooooooooooo",
  "oooooqoooooooopo",
  "oopooooooooooooo",
  "ooooooooqoooopoo",
  "oooooopooooooooo",
  "ooooooooooooqooo",
  "oooooooooooooooo"
];

const FLOWER_YELLOW = [
  "................",
  "................",
  ".......QQQ......",
  "......QQPQQ.....",
  "......QPPPQ.....",
  "......QQPQQ.....",
  ".......QQQ......",
  "........c.......",
  ".......dc.......",
  "........c...d...",
  "........ccd.....",
  "........c.......",
  "........c.......",
  "................",
  "................",
  "................"
];

const FLOWER_WHITE = [
  "................",
  "................",
  "........RRR.....",
  ".......RQRRR....",
  ".......RQQRR....",
  ".......RQQRR....",
  "........RRR.....",
  "........c.......",
  "......dc........",
  "........c.......",
  "........c..d....",
  "........cc......",
  "........c.......",
  "................",
  "................",
  "................"
];

const TREE_1 = [
  "................",
  "......aaaa......",
  "....abbbbbba....",
  "...abbccccbba...",
  "..abcccddcccba..",
  ".abccddeedcccb..",
  ".abcddeeeeddcb..",
  ".abbccddeedcbb..",
  "..abbccddccbba..",
  "...abbccccbba...",
  "....abbbbbba....",
  ".....aaAzaaa....",
  "......Aza.......",
  "......Aza.......",
  ".....AAzza......",
  "......BBaa......"
];

const TREE_2 = [
  "................",
  ".....aaaa.......",
  "....abbbbba.....",
  "...abccccbba....",
  "..abccddcccca...",
  ".abcdeeddccbba..",
  ".abcdeeeeddcca..",
  ".abbcddeeddcca..",
  "..abbccddccbba..",
  "...abccccbba....",
  "....abbbbba.....",
  ".....aaAzaaa....",
  "......Aza.......",
  "......Aza.......",
  ".....AAzza......",
  "......BBaa......"
];

const BUSH_1 = [
  "................",
  "................",
  "................",
  ".....aaaaaa.....",
  "....abbccbba....",
  "...abccddccba...",
  "..abccddeedcba..",
  "..abccddeedcba..",
  "..abccddeedcba..",
  "...abccddccba...",
  "....abbccbba....",
  ".....aaaaaa.....",
  "................",
  "................",
  "................",
  "................"
];

const BUSH_2 = [
  "................",
  "................",
  "................",
  ".....aaaaaa.....",
  "....abbJJbba....",
  "...abccddccba...",
  "..abccdJJedcba..",
  "..abccddeedcba..",
  "..abccddeedcba..",
  "...abccddccba...",
  "....abbccbba....",
  ".....aaaaaa.....",
  "................",
  "................",
  "................",
  "................"
];

const ROCK = [
  "................",
  "................",
  "................",
  "................",
  "....aaaaaaaaa...",
  "...addcccccca...",
  "..addcccccccE...",
  "..adccccccEEa...",
  "..acccccccEEa...",
  "..accccccEEEa...",
  "..aEcccEEEEaa...",
  "..aEEEEEEEEaa...",
  "...aaaaaaaaa....",
  "................",
  "................",
  "................"
];

const CLIFF = [
  "DDDDDDDDDDDDDDDD",
  "CCCCCCCCCCCCCCCC",
  "CCCCCCECCCCCCCEC",
  "CCCCCCECCCCCCCEC",
  "EEEEEEEEEEEEEEEE",
  "DDDDDDDDDDDDDDDD",
  "CCCCECCCCCCCECCC",
  "CCCCECCCCCCCECCC",
  "EEEEEEEEEEEEEEEE",
  "DDDDDDDDDDDDDDDD",
  "CCCCCCECCCCCCCEC",
  "CCCCCCECCCCCCCEC",
  "EEEEEEEEEEEEEEEE",
  "CCCCECCCCCCCECCC",
  "FFFFFFFFFFFFFFFF",
  "bbbbbbbbbbbbbbbb"
];

const SHORE = [
  "ZZZZZZZZZZZZZZZZ",
  "ZZWZZZZZZZZqZZZZ",
  "ZZZZZZqZZZZZZZZZ",
  "ZqZZZZZZZZZZWZZZ",
  "ZZZZZZZZZZZZZZZZ",
  "ZZZWZZZZZqZZZZZZ",
  "ZZZZZZZZZZZZZZqZ",
  "ZqZZZZWZZZZZZZZZ",
  "ZZZZZZZZZZZZZZZZ",
  "ZZZZqZZZZZZWZZZZ",
  "ZWZZZZZZZZZZZqZZ",
  "ZZZZZZZqZZZZZZZZ",
  "ZZZqZZZZZZZZZZZZ",
  "ZZZZZZZZWZZZZZZZ",
  "ZZZZZZZZZZZZqZZZ",
  "ZZZZZZZZZZZZZZZZ"
];

const RIVER_1 = [
  "vvvvvvvvvvvvvvvv",
  "vvvwvvvvvvvvvvvv",
  "vvwwvvvvvvxvvvvv",
  "vvwvvvvvvvxxvvvv",
  "vvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvwv",
  "vvyvvvvvvvvvwwvv",
  "vvyvvvvvvvvvwvvv",
  "vvvvvvvvvvvvvvvv",
  "vvvvvvxvvvvvvvvv",
  "vvvvvxxvvvvyvvvv",
  "vvvvvvvvvvvyvvvv",
  "vvvvvvvvvvvvvvvv",
  "vvwvvvvvvvvvvvvv",
  "vwwvvvvvvvvxvvvv",
  "vvvvvvvvvvvxxvvv"
];

const RIVER_2 = [
  "vvvvvvvvvvvvvvvv",
  "vvvvvvvvwvvvvvvv",
  "vvxvvvvwwvvvvvvv",
  "vvxxvvvvwvvvvvvv",
  "vvvvvvvvvvvvvvvv",
  "vvwvvvvvvvvvvvvv",
  "vwwvvvvvvvyvvvvv",
  "vvwvvvvvvvyvvvvv",
  "vvvvvvvvvvvvvvvv",
  "vvvvvvvvvvvvxvvv",
  "vvyvvvvvvvvxxvvv",
  "vvyvvvvvvvvvvvvv",
  "vvvvvvvvvvvvvvvv",
  "vvvvvvvvvvwvvvvv",
  "vvxvvvvvvvwwvvvv",
  "vvxxvvvvvvvvvvvv"
];

const BRIDGE = [
  "OBAAAAAAAAAAAABO",
  "OBzzzzzzzzzzzzBO",
  "OBzzzzzzzzzzzzBO",
  "OBBBBBBBBBBBBBBO",
  "OBAAAAAAAAAAAABO",
  "OBzzzzzzzzzzzzBO",
  "OBzzzzzzzzzzzzBO",
  "OBBBBBBBBBBBBBBO",
  "OBAAAAAAAAAAAABO",
  "OBzzzzzzzzzzzzBO",
  "OBzzzzzzzzzzzzBO",
  "OBBBBBBBBBBBBBBO",
  "OBAAAAAAAAAAAABO",
  "OBzzzzzzzzzzzzBO",
  "OBzzzzzzzzzzzzBO",
  "OBBBBBBBBBBBBBBO"
];

const STONEWALL = [
  "ffgffffffffhffff",
  "ffffffffhfffffgf",
  "HHHHHHHHHHHHHHHH",
  "GGGGGGGIGGGGGGGI",
  "GGGGGGGIGGGGGGGI",
  "FFFFFFFFFFFFFFFF",
  "HHHHHHHHHHHHHHHH",
  "GGGIGGGGGGGIGGGG",
  "GGGIGGGGGGGIGGGG",
  "FFFFFFFFFFFFFFFF",
  "HHHHHHHHHHHHHHHH",
  "GGGGGGGIGGGGGGGI",
  "GGGGGGGIGGGGGGGI",
  "FFFFFFFFFFFFFFFF",
  "fgffffffffhfffff",
  "ffffffffhfffffgf"
];

const FENCE = [
  "fgffffffffhfffff",
  "ffffffffffffgfff",
  "ffAzaffffffAzaff",
  "ffAzaffffffAzaff",
  "ffAzaffffffAzaff",
  "ffAzaffffffAzaff",
  "AAAAAAAAAAAAAAAA",
  "zzzzzzzzzzzzzzzz",
  "ffBzaffffffBzaff",
  "AAAAAAAAAAAAAAAA",
  "zzzzzzzzzzzzzzzz",
  "ffBzaffffffBzaff",
  "ffBzaffffffBzaff",
  "ffBzbffffffBzbff",
  "fffgffffffffhfff",
  "ffffffffgfffffff"
];

const ROOF = [
  "LLLLLLLLLLLLLLLL",
  "JKKJJJJJJKKJJJJJ",
  "JJJJJJJJJJJJJJJJ",
  "LJJJJJJJLJJJJJJJ",
  "LLLLLLLLLLLLLLLL",
  "JJJJJKKJJJJJJKKJ",
  "JJJJJJJJJJJJJJJJ",
  "JJJJLJJJJJJJLJJJ",
  "LLLLLLLLLLLLLLLL",
  "JKKJJJJJJKKJJJJJ",
  "JJJJJJJJJJJJJJJJ",
  "LJJJJJJJLJJJJJJJ",
  "LLLLLLLLLLLLLLLL",
  "JJJJJKKJJJJJJKKJ",
  "JJJJJJJJJJJJJJJJ",
  "JJJJLJJJJJJJLJJJ"
];

const WALL = [
  "OOOOOOOOOOOOOOOO",
  "OMMMMMMMOMMMMMMO",
  "OMMMMMMMOMMMMMMO",
  "OMMMMMMMOMMMMMMO",
  "OMMNNMMMOMMNNMMO",
  "OMMMMMMMOMMMMMMO",
  "OMMMMMMMOMMMMMMO",
  "OOOOOOOOOOOOOOOO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "OOOOOOOOOOOOOOOO"
];

const WINDOW = [
  "OOOOOOOOOOOOOOOO",
  "OMMMMMMMOMMMMMMO",
  "OMMOOOOOOMMMMMMO",
  "OMMOrrrrOMMMMMMO",
  "OMMOrsrrOMMMMMMO",
  "OMMOrrsrOMMMMMMO",
  "OMMOOOOOOMMMMMMO",
  "OOOOOOOOOOOOOOOO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "ONMMMMMMONMMMMMO",
  "OOOOOOOOOOOOOOOO"
];

const DOOR = [
  "OOOOOOOOOOOOOOOO",
  "OMMMMMMMOMMMMMMO",
  "OMMMMMMMOMMMMMMO",
  "OMMMMOOOOOOMMMMO",
  "OMMMMOzzzzOMMMMO",
  "OMMMMOzzzzOMMMMO",
  "OMMMMOzBzzOMMMMO",
  "OMMMMOzzzzOMMMMO",
  "OMMMMOzzPzOMMMMO",
  "OMMMMOzzzzOMMMMO",
  "OMMMMOzBzzOMMMMO",
  "OMMMMOzzzzOMMMMO",
  "OMMMMOzBzzOMMMMO",
  "OMMMMOzzzzOMMMMO",
  "OMMMMOzzzzOMMMMO",
  "OOOOOOOOOOOOOOOO"
];

// Rotate a sprite a quarter turn, so a fence can also run north-south.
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

// Flip a sprite left to right.
function flipGrid(rows) {
  return rows.map((row) => [...row].reverse().join(""));
}

// Copy a grid and swap some palette letters (used for recolored monsters and water).
function swapGrid(rows, swaps) {
  return rows.map((row) => [...row].map((ch) => swaps[ch] || ch).join(""));
}

const WATER_1 = swapGrid(RIVER_1, { v: "r", w: "s", x: "t", y: "u" });
const WATER_2 = swapGrid(RIVER_2, { v: "r", w: "s", x: "t", y: "u" });

const TILE_SPRITES = {
  grass: [GRASS_1, GRASS_2, GRASS_3],
  darkgrass: [DARKGRASS_1, DARKGRASS_2],
  tallgrass: [TALLGRASS],
  path: [PATH_1, PATH_2],
  flower: [FLOWER_YELLOW, FLOWER_WHITE],
  tree: [TREE_1, TREE_2],
  rock: [ROCK],
  bush: [BUSH_1, BUSH_2],
  cliff: [CLIFF],
  shore: [SHORE],
  water: [WATER_1, WATER_2],
  river: [RIVER_1, RIVER_2],
  bridge: [BRIDGE],
  stonewall: [STONEWALL],
  fence: [FENCE],
  fenceV: [rotateGrid(FENCE)],
  roof: [ROOF],
  wall: [WALL],
  window: [WINDOW],
  door: [DOOR]
};

const ANIMATED_TILES = new Set(["water", "river"]);

// ---------- Character sprites (16x20 each, feet at the bottom) ----------

const PLAYER_DOWN = [
  "................",
  ".....aaaaaa.....",
  "....aUUUUUUa....",
  "...aUUOOOUUUa...",
  "...aUUUUUUUUa...",
  "...aUTTTTTTUa...",
  "...aUTaTTaTUa...",
  "...aUTTTTTTUa...",
  ".....aTTTTa.....",
  "...aVVWWWWVVa...",
  "...aVVVVVVVVa...",
  "..aVVVVVVVVVVa..",
  "..aTVVVVVVVVTa..",
  "..aTVVWPPWVVTa..",
  "..aTVVVVVVVVTa..",
  "...aVVVVVVVVa...",
  "....aBBaaBBa....",
  "....aBBaaBBa....",
  "....aBBaaBBa....",
  "...aBBBaaBBBa..."
];

const PLAYER_UP = [
  "................",
  ".....aaaaaa.....",
  "....aUUUUUUa....",
  "...aUUOOOUUUa...",
  "...aUUUUUUUUa...",
  "...aUUUUUUUUa...",
  "...aUUOOOUUUa...",
  "...aUUUUUUUUa...",
  ".....aUUUUa.....",
  "...aVVVVVVVVa...",
  "..aVVVVVVVVVVa..",
  "..aVVVVVVVVVVa..",
  "..aTVVVVVVVVTa..",
  "..aTVVVVVVVVTa..",
  "..aTVVVVVVVVTa..",
  "...aVVVVVVVVa...",
  "....aBBaaBBa....",
  "....aBBaaBBa....",
  "....aBBaaBBa....",
  "...aBBBaaBBBa..."
];

const PLAYER_LEFT = [
  "................",
  "....aaaaaa......",
  "...aUUUUUUa.....",
  "..aUUOOOUUUa....",
  "..aUUUUUUUUa....",
  "..aTTTTTTUUa....",
  "..aTaTTTTUUa....",
  "..aTTTTTTUUa....",
  "....aTTTTa......",
  "....aVVVVVVa....",
  "....aVWWVVVa....",
  "...aVVVVVVVVa...",
  "...aTVVVVVVVa...",
  "...aTVVVVVVVa...",
  "....aVVVVVVVa...",
  "....aVVVVVVa....",
  ".....aBBBBa.....",
  ".....aBBBBa.....",
  ".....aBBBBa.....",
  "....aBBBBBa....."
];

const NPC_FRONT = [
  "......aaaa......",
  ".....aUUUUa.....",
  "....aUUUUUUa....",
  "...aUUUUUUUUa...",
  "...aUUUUUUUUa...",
  "...aUTTTTTTUa...",
  "...aUTaTTaTUa...",
  "...aUTTTTTTUa...",
  ".....aTTTTa.....",
  "...aVVWWWWVVa...",
  "...aVVVVVVVVa...",
  "..aVVVVVVVVVVa..",
  "..aTVVVVVVVVTa..",
  "..aTVVVVVVVVTa..",
  "..aVVVVVVVVVVa..",
  "..aVVVVVVVVVVa..",
  "..aVVVVVVVVVVa..",
  "..aVVVVVVVVVVa..",
  "..aVVVVVVVVVVa..",
  "..aaaaaaaaaaaa.."
];

// ---------- Monster sprites (16x16 each) ----------

const MONSTER_SLIME = [
  "................",
  "................",
  "................",
  "......bbbb......",
  "....aabbbbaa....",
  "...abccddccba...",
  "..abcddeeddcba..",
  ".abcRRddeeRRdcba",
  ".abcRRddeeRRdcba",
  ".abcddeeaaeedcba",
  "..abcddeeeedcba.",
  "...abccddddccba.",
  ".....aabbbbaa...",
  "......aaaa......",
  "................",
  "................"
];

const MONSTER_GOBLIN = [
  "................",
  "................",
  "......aaaa......",
  ".....acccca.....",
  "...aacddddcaa...",
  ".aacdddeedddcaa.",
  ".acddQddedQddca.",
  "..acddddddddca..",
  "...acddRRddca...",
  "....acddddca....",
  "...azzzzzzzza...",
  "..adzzzzzzzzda..",
  "...azzzzzzzza...",
  "...adda..adda...",
  "...aaaa..aaaa...",
  "................"
];

const MONSTER_WOLF = [
  "................",
  "..aa........aa..",
  ".aCCa......aCCa.",
  ".aCDCa....aCDCa.",
  ".aCCCCaaaaCCCCa.",
  ".aCCCDDDDDDCCCa.",
  ".aCCDQQDDQQDCCa.",
  "..aCCDDDDDDCCa..",
  "...aCCDRRDCCa...",
  "....aCDaaDCa....",
  "....aCCDDCCa....",
  "..aaCCCCCCCCaa..",
  ".aCCCDDDDDDCCCa.",
  ".aCCDDDDDDDDCCa.",
  "..aCCa....aCCa..",
  "..aaaa....aaaa.."
];

const MONSTER_WISP = [
  "................",
  "................",
  ".....aaaaaa.....",
  "...aassssssaa...",
  "..aasssuusssaa..",
  ".aasssuuuusssaa.",
  ".asssuuuuuusssa.",
  ".assRRuuuuRRssa.",
  ".assRRuuuuRRssa.",
  ".asssuuuuuusssa.",
  ".aasssuuuusssaa.",
  "..aassuuuussaa..",
  "....aassssaa....",
  ".....aassaa.....",
  "......aaaa......",
  "................"
];

const MONSTER_TROLL = [
  "................",
  "....aaaaaaaa....",
  "...acccccccca...",
  "..accddddddcca..",
  "..acdQQddQQdca..",
  "..acddddddddca..",
  "..acdRRRRRRdca..",
  "...acddddddca...",
  "..aaccddddccaa..",
  ".aaccddddddccaa.",
  ".aaccddddddccaa.",
  "..aacddddddcaa..",
  "..aacddddddcaa..",
  "...acdd..ddca...",
  "...aaaa..aaaa...",
  "................"
];

const MONSTER_BOAR = [
  "................",
  "................",
  "..aa........aa..",
  ".aBBa......aBBa.",
  ".aBAzBBBBBBzABa.",
  ".azzzAAAAAAAAza.",
  ".azAaAAAAAAaAza.",
  ".azzzAAAAAAzzza.",
  "..azBBBBBBBBza..",
  "..aBBRRBBRRBBa..",
  "..aBBBBBBBBBBa..",
  "...aBBBBBBBBa...",
  "...aBBa..aBBa...",
  "..aBBBa..aBBBa..",
  "................",
  "................"
];

const MONSTER_SPIDER = [
  "................",
  "................",
  "..a....aa....a..",
  "...a..abba..a...",
  "..a.aabbbbaa.a..",
  ".a..abcccccba..a",
  "a..abccddccba..a",
  ".a.abRReeRRba.a.",
  "..aabRReeRRbaa..",
  ".a.abccddccba.a.",
  ".a..abcccccba..a",
  "..a.aabbbbbaa.a.",
  "...a..abbba..a..",
  "..a....aba....a.",
  "................",
  "................"
];

const MONSTER_TREANT = [
  ".....ddeedd.....",
  "...dddeeeeddd...",
  "..ddeeeddeeedd..",
  ".dddeedeeedeedd.",
  "..bdddeeeedddb..",
  "...bbddddddbb...",
  "....abzzzzba....",
  "....aBzPPzBa....",
  "....aBzzzzBa....",
  "....aBzzzzBa....",
  "...aaBzzzzBBaa..",
  "..azzBzzzzBzza..",
  "...aaBzzzzBBaa..",
  "....aBzzzzBa....",
  "...aBBzBBzBBa...",
  "...aaaa..aaaa..."
];

const MONSTER_SPRITES = {
  "monster-slime": MONSTER_SLIME,
  "monster-goblin": MONSTER_GOBLIN,
  "monster-wolf": MONSTER_WOLF,
  "monster-direwolf": swapGrid(MONSTER_WOLF, { C: "E", D: "C", E: "F", Q: "J" }),
  "monster-wisp": MONSTER_WISP,
  "monster-troll": MONSTER_TROLL,
  "monster-boar": MONSTER_BOAR,
  "monster-spider": MONSTER_SPIDER,
  "monster-treant": MONSTER_TREANT
};

const PLAYER_SPRITES = {
  down: PLAYER_DOWN,
  up: PLAYER_UP,
  left: PLAYER_LEFT,
  right: flipGrid(PLAYER_LEFT)
};

// ---------- Painting and drawing ----------

const spriteCache = new Map();

function paintSprite(rows, palette = PALETTE) {
  const height = rows.length;
  const width = Math.max(...rows.map((row) => row.length));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d");
  for (let y = 0; y < height; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === "." || ch === " ") continue;
      g.fillStyle = (palette && palette[ch]) || PALETTE[ch] || "#ff00ff";
      g.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

function getPaintedSprite(key, rows, palette) {
  if (!spriteCache.has(key)) spriteCache.set(key, paintSprite(rows, palette));
  return spriteCache.get(key);
}

// Draw one 16x16 tile sprite at screen pixel (px, py). Returns false for unknown tiles.
export function drawTileSprite(ctx, type, px, py, col = 0, row = 0, frame = 0) {
  const grids = TILE_SPRITES[type];
  if (!grids) return false;
  let index = 0;
  if (grids.length > 1) {
    index = ANIMATED_TILES.has(type)
      ? frame % grids.length
      : Math.abs(col * 7 + row * 13) % grids.length;
  }
  const sprite = getPaintedSprite(`tile:${type}:${index}`, grids[index]);
  ctx.drawImage(sprite, px, py);
  return true;
}

// Draw the hero. (px, py) is the player's center on the screen.
export function drawPlayerSprite(ctx, px, py, facing = "down") {
  const grid = PLAYER_SPRITES[facing] || PLAYER_SPRITES.down;
  const sprite = getPaintedSprite(`player:${facing}`, grid);
  ctx.drawImage(sprite, Math.round(px) - 8, Math.round(py) - 12);
}

// Draw a town resident with their own tunic color.
export function drawNpcSprite(ctx, px, py, tunicColor) {
  const key = `npc:${tunicColor}`;
  const sprite = getPaintedSprite(key, NPC_FRONT, { ...PALETTE, V: tunicColor });
  ctx.drawImage(sprite, Math.round(px) - 8, Math.round(py) - 12);
}

// A PNG data URL of the hero sprite, used on the battle screen.
export function getPlayerSpriteUrl(facing = "down") {
  const grid = PLAYER_SPRITES[facing] || PLAYER_SPRITES.down;
  const key = `hero-url:${facing}`;
  if (!spriteCache.has(key)) {
    spriteCache.set(key, paintSprite(grid).toDataURL("image/png"));
  }
  return spriteCache.get(key);
}

// A PNG data URL of a monster sprite, used as the battle screen avatar.
export function getMonsterSpriteUrl(visual) {
  const grid = MONSTER_SPRITES[visual];
  if (!grid) return "";
  const key = `monster:${visual}`;
  if (!spriteCache.has(key)) {
    spriteCache.set(key, paintSprite(grid).toDataURL("image/png"));
  }
  return spriteCache.get(key);
}

// Exposed for the sprite validation script.
export const SPRITE_DATA = {
  palette: PALETTE,
  tiles: TILE_SPRITES,
  characters: { playerDown: PLAYER_DOWN, playerUp: PLAYER_UP, playerLeft: PLAYER_LEFT, npc: NPC_FRONT },
  monsters: MONSTER_SPRITES
};
