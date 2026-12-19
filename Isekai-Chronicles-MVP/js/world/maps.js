import { TILE_SIZE, MAP_SCENERY_BUFFER } from "../core/constants.js";

const MEADOW_COLS = 40;
const MEADOW_ROWS = 28;
const TOWN_COLS = 44;
const TOWN_ROWS = 32;
const WOODS_COLS = 32;
const WOODS_ROWS = 26;
const FOREST_COLS = 32;
const FOREST_ROWS = 24;

// Every map has a ring of non-walkable scenery around its playable core.
// The core keeps its old tile coordinates, then moves inward by this many tiles.
const SCENERY_BUFFER = MAP_SCENERY_BUFFER;

// Shift an old core tile column or row to its new place inside the buffered map.
const shift = (value) => value + SCENERY_BUFFER;

function tileCenter(col, row) {
  return {
    x: shift(col) * TILE_SIZE + TILE_SIZE / 2,
    y: shift(row) * TILE_SIZE + TILE_SIZE / 2
  };
}

// North-south exits also cover the trail tiles that run into the scenery buffer,
// so the player always leaves the map before reaching the buffer.
function exitRows(rows, colMin, colMax, target, spawn) {
  return rows.map((row) => ({ row, colMin, colMax, target, spawn }));
}

// Small deterministic hash so scenery looks varied but never changes between loads.
function hash01(x, y, seed) {
  let n = (x * 374761393 + y * 668265263 + seed * 69069) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967296;
}

// Staggered 2x2 clusters of trees, bushes and rocks for forest edges.
function forestClusterTile(x, y, seed, allowRocks = true) {
  const cluster = hash01(Math.floor(x / 2), Math.floor(y / 2), seed);
  if (cluster < 0.52) return "tree";
  if (cluster < 0.72) return "bush";
  if (allowRocks && cluster < 0.84) return "rock";
  return "tree";
}

// Put a core map inside a 3-tile ring of scenery. The ring is filled by sceneryAt(x, y).
function wrapInSceneryBuffer(coreWorld, coreCols, coreRows, sceneryAt) {
  const totalCols = coreCols + SCENERY_BUFFER * 2;
  const totalRows = coreRows + SCENERY_BUFFER * 2;
  const world = Array.from({ length: totalRows }, (_, y) =>
    Array.from({ length: totalCols }, (_, x) => sceneryAt(x, y))
  );
  for (let y = 0; y < coreRows; y++) {
    for (let x = 0; x < coreCols; x++) {
      world[y + SCENERY_BUFFER][x + SCENERY_BUFFER] = coreWorld[y][x];
    }
  }
  return world;
}

// ---------- Starting Meadow ----------

const meadowWorld = Array.from({ length: MEADOW_ROWS }, (_, y) =>
  Array.from({ length: MEADOW_COLS }, (_, x) => {
    if (x === 0 || y === 0 || x === MEADOW_COLS - 1 || y === MEADOW_ROWS - 1) return "tree";
    return "grass";
  })
);

for (let y = 3; y < MEADOW_ROWS - 3; y++) {
  for (let x = 3; x < MEADOW_COLS - 3; x++) {
    if ((x * 13 + y * 7) % 31 === 0) meadowWorld[y][x] = "flower";
    if ((x * 5 + y * 11) % 47 === 0) meadowWorld[y][x] = "tree";
    if ((x * 17 + y * 3) % 89 === 0) meadowWorld[y][x] = "rock";
  }
}

for (let y = 8; y <= 12; y++) {
  for (let x = 8; x <= 12; x++) meadowWorld[y][x] = "grass";
}
for (let y = 24; y <= 27; y++) {
  for (let x = 18; x <= 21; x++) meadowWorld[y][x] = "path";
}
for (let y = 14; y <= 20; y++) {
  for (let x = 25; x <= 34; x++) {
    if (meadowWorld[y][x] === "grass") meadowWorld[y][x] = "tallgrass";
  }
}
// Northern path that leads from the meadow into Whisper Woods.
for (let y = 0; y <= 2; y++) {
  for (let x = 18; x <= 21; x++) meadowWorld[y][x] = "path";
}

// Meadow edge: rocky cliff ledges in the north and west, a river along the south
// with a wooden bridge where the path leaves, and tree clusters in the east.
for (let x = 0; x < MEADOW_COLS; x++) {
  if (x < 18 || x > 21) meadowWorld[0][x] = "cliff";
}
for (let y = 1; y < MEADOW_ROWS; y++) {
  meadowWorld[y][0] = "cliff";
  meadowWorld[y][MEADOW_COLS - 1] = forestClusterTile(MEADOW_COLS - 1, y, 7);
}
for (let x = 0; x < MEADOW_COLS; x++) {
  meadowWorld[MEADOW_ROWS - 1][x] = (x >= 18 && x <= 21) ? "bridge" : "river";
}
// Sandy river bank on the meadow side of the water.
for (let x = 1; x < MEADOW_COLS - 1; x++) {
  if (x < 18 || x > 21) meadowWorld[MEADOW_ROWS - 2][x] = "shore";
}

const MEADOW_MAP_COLS = MEADOW_COLS + SCENERY_BUFFER * 2;
const MEADOW_MAP_ROWS = MEADOW_ROWS + SCENERY_BUFFER * 2;
const meadowRiverTop = shift(MEADOW_ROWS - 1);
const meadowFarBankRow = meadowRiverTop + SCENERY_BUFFER;

function meadowSceneryTile(x, y) {
  const onBridge = x >= shift(18) && x <= shift(21);
  // The river runs on through the whole bottom buffer.
  if (y > meadowRiverTop && y < meadowFarBankRow) return onBridge ? "bridge" : "river";
  // The far bank is wood and sand.
  if (y === meadowFarBankRow) {
    if (onBridge) return "shore";
    const bank = hash01(Math.floor(x / 2), 4, 13);
    if (bank < 0.45) return "tree";
    if (bank < 0.65) return "bush";
    return "shore";
  }
  // Cliffs along the north and west, tree clusters along the east.
  if (y < SCENERY_BUFFER || x < SCENERY_BUFFER) return "cliff";
  return forestClusterTile(x, y, 9, false);
}

const meadowMap = wrapInSceneryBuffer(meadowWorld, MEADOW_COLS, MEADOW_ROWS, meadowSceneryTile);
// The north trail goes on into the woods.
for (let y = 0; y < SCENERY_BUFFER; y++) {
  for (let x = shift(18); x <= shift(21); x++) meadowMap[y][x] = "path";
}

// ---------- Fantasy Town ----------

const townWorld = Array.from({ length: TOWN_ROWS }, (_, y) =>
  Array.from({ length: TOWN_COLS }, (_, x) => {
    if (x === 0 || y === TOWN_ROWS - 1 || x === TOWN_COLS - 1) return "tree";
    return "grass";
  })
);

for (let y = 1; y < TOWN_ROWS - 1; y++) {
  for (let x = 14; x <= 16; x++) townWorld[y][x] = "path";
}
for (let y = 9; y <= 11; y++) {
  for (let x = 1; x < TOWN_COLS - 1; x++) townWorld[y][x] = "path";
}

// A house is drawn from roof tiles, wall tiles and one door tile.
// door.side says if the door is on the top row or the bottom row.
function addHouse(left, top, width, height, door) {
  const doorOnTop = door.side === "top";
  const roofRows = doorOnTop ? height - 1 : Math.min(3, height - 2);
  for (let y = top; y < top + height; y++) {
    for (let x = left; x < left + width; x++) {
      const rowFromTop = y - top;
      const isRoof = doorOnTop ? rowFromTop > 0 : rowFromTop < roofRows;
      townWorld[y][x] = isRoof ? "roof" : "wall";
    }
  }
  const doorRow = doorOnTop ? top : top + height - 1;
  townWorld[doorRow][door.col] = "door";
  // Windows sit on the wall row beside the door (or above the door on small houses).
  const windowRow = doorOnTop ? top : top + height - 2;
  if (width >= 4) {
    townWorld[windowRow][left + 1] = "window";
    townWorld[windowRow][left + width - 2] = "window";
  } else if (!doorOnTop) {
    townWorld[windowRow][door.col] = "window";
  }
}

addHouse(4, 3, 6, 5, { col: 6, side: "bottom" });
addHouse(20, 3, 6, 5, { col: 22, side: "bottom" });
addHouse(4, 14, 6, 5, { col: 6, side: "top" });
addHouse(20, 14, 6, 5, { col: 22, side: "top" });
townWorld[13][6] = "path";
townWorld[13][22] = "path";
for (let x = 14; x <= 16; x++) townWorld[0][x] = "path";
townWorld[3][2] = "tree";
townWorld[4][11] = "tree";
townWorld[5][26] = "tree";
townWorld[15][12] = "rock";
townWorld[16][27] = "rock";
townWorld[18][3] = "tree";
townWorld[19][18] = "rock";

// Expanded town: a second avenue, a southern road, new houses, a pond and gardens.
for (let y = 1; y <= TOWN_ROWS - 2; y++) {
  for (let x = 33; x <= 35; x++) townWorld[y][x] = "path";
}
for (let y = 23; y <= 25; y++) {
  for (let x = 1; x <= TOWN_COLS - 2; x++) townWorld[y][x] = "path";
}

addHouse(30, 3, 3, 5, { col: 31, side: "bottom" });
addHouse(37, 3, 6, 5, { col: 39, side: "bottom" });
addHouse(30, 13, 3, 5, { col: 31, side: "bottom" });
addHouse(37, 13, 6, 5, { col: 39, side: "bottom" });
addHouse(30, 19, 3, 4, { col: 31, side: "bottom" });
addHouse(37, 19, 6, 4, { col: 39, side: "bottom" });
addHouse(4, 27, 6, 4, { col: 6, side: "top" });
addHouse(20, 27, 6, 4, { col: 22, side: "top" });
addHouse(37, 27, 6, 4, { col: 39, side: "top" });

for (let y = 27; y <= 30; y++) {
  for (let x = 27; x <= 31; x++) townWorld[y][x] = "water";
}

// Flower beds along the new streets and around the pond.
for (const [x, y] of [
  [12, 8], [17, 8], [12, 12], [17, 12],
  [30, 8], [32, 8], [37, 8], [41, 8], [30, 12], [32, 12], [37, 12], [41, 12],
  [10, 27], [12, 27], [10, 29], [12, 29], [26, 27], [26, 29], [32, 27], [32, 29], [28, 26], [30, 26]
]) townWorld[y][x] = "flower";

// Trees and rocks in the new blocks.
for (const [x, y] of [
  [30, 1], [32, 1], [37, 1], [42, 1], [36, 8], [42, 8], [42, 12], [36, 22],
  [1, 28], [11, 28], [36, 28], [42, 26]
]) townWorld[y][x] = "tree";
for (const [x, y] of [[42, 2], [3, 27]]) townWorld[y][x] = "rock";

// Town edge: low stone walls and wooden fences replace the old tree row.
for (let y = 0; y < TOWN_ROWS; y++) {
  townWorld[y][0] = "stonewall";
  townWorld[y][TOWN_COLS - 1] = "fenceV";
}
for (let x = 0; x < TOWN_COLS; x++) {
  townWorld[0][x] = "fence";
  townWorld[TOWN_ROWS - 1][x] = "fence";
}
// Keep the north meadow path and the two east forest gates open.
for (let x = 14; x <= 16; x++) townWorld[0][x] = "path";
townWorld[10][TOWN_COLS - 1] = "path";
townWorld[24][TOWN_COLS - 1] = "path";
// Stone posts at the corners, beside the gates and along the south fence.
for (const [x, y] of [
  [0, 0], [TOWN_COLS - 1, 0], [0, TOWN_ROWS - 1], [TOWN_COLS - 1, TOWN_ROWS - 1],
  [12, 0], [13, 0], [17, 0], [18, 0],
  [TOWN_COLS - 1, 9], [TOWN_COLS - 1, 11], [TOWN_COLS - 1, 23], [TOWN_COLS - 1, 25]
]) townWorld[y][x] = "stonewall";
for (let x = 4; x < TOWN_COLS - 4; x += 7) townWorld[TOWN_ROWS - 1][x] = "stonewall";

const TOWN_MAP_COLS = TOWN_COLS + SCENERY_BUFFER * 2;
const TOWN_MAP_ROWS = TOWN_ROWS + SCENERY_BUFFER * 2;
const townMap = wrapInSceneryBuffer(townWorld, TOWN_COLS, TOWN_ROWS,
  (x, y) => forestClusterTile(x, y, 5, false));
// The gates open onto short trails that vanish into the woods.
for (let y = 0; y < SCENERY_BUFFER; y++) {
  for (let x = shift(14); x <= shift(16); x++) townMap[y][x] = "path";
}
for (let x = shift(TOWN_COLS); x < TOWN_MAP_COLS; x++) {
  townMap[shift(10)][x] = "path";
  townMap[shift(24)][x] = "path";
}

// ---------- Whisper Woods ----------

// Whisper Woods is a forest route. A trail from the south gate opens into a
// loop around a central grove. Side trails lead to four tall-grass clearings
// and to a small pond in the north-east corner.
// Legend: T tree, R rock, B bush, * flower, . dark grass, " tall grass,
//         : path, g light clearing grass, W pond water, S sand bank
const woodsLayout = [
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "T..T....T...gggggggg...T.......T",
  "T..gggggg..g\"\"\"::\"\"\"g..gggggg..T",
  "T.gggggggg.\"\"\"\"::\"\"\"\".ggSSSSSg.T",
  "T.gg\"\"\"\"gg.\"\"\"\"::\"\"\"\".gSSWWWSS.T",
  "T.g\"\"\"\"\"\"g.g\"\"\"::\"\"\"g.gSWWWWWS.T",
  "T.g\"\"\"\"\"\"g..gg*::*gg:::SSWWWSS.T",
  "T.gg\"\"\"\"gg..ggg::ggg:::gSSSSSg.T",
  "T..gggggg......::...::gggggggg.T",
  "T..B..::....T..::...::..T....B.T",
  "T...T.::.......::...::..R......T",
  "T..T..::::.:::::::::::..B......T",
  "T.B...::::::::::::::::.*..T....T",
  "T..T......::*......*::..T......T",
  "T...ggg...::gg\"\"\"\"gg::....gggg.T",
  "T..gggggg.::g\"\"\"\"\"\"g::..gggggg.T",
  "T.gg\"\"\"gg:::gg\"\"\"\"gg:::ggg\"\"gg.T",
  "T.g\"\"\"\"\"g:::*......*:::gg\"\"\"\"g.T",
  "T.g\"\"\"\"\"g.::::::::::::.gg\"\"\"\"g.T",
  "T.gg\"\"\"gg..::::::::::..ggg\"\"gg.T",
  "T..ggggg....*..::..*...gggggg.T",
  "T...ggg........::........gggg..T",
  "T..T..*...T....::..*...B...T...T",
  "T.B.....T..*...::...T....*..B..T",
  "T..T....B...T..::..T...B...T...T",
  "TTTTTTTTTTTTTTT::TTTTTTTTTTTTTTT"
];

const woodsTileBySymbol = {
  T: "tree",
  R: "rock",
  B: "bush",
  "*": "flower",
  ".": "darkgrass",
  '"': "tallgrass",
  ":": "path",
  g: "grass",
  W: "water",
  S: "shore"
};

const woodsWorld = woodsLayout.map((line) => [...line].map((symbol) => woodsTileBySymbol[symbol]));

// A few extra trees, rocks and flowers on the dark forest floor.
// Keep a clear ring next to tall grass, paths and clearings so every grove stays
// easy to enter and leave.
for (let y = 1; y < WOODS_ROWS - 1; y++) {
  for (let x = 1; x < WOODS_COLS - 1; x++) {
    if (woodsWorld[y][x] !== "darkgrass") continue;
    let keepClear = false;
    for (let dy = -1; dy <= 1 && !keepClear; dy++) {
      for (let dx = -1; dx <= 1 && !keepClear; dx++) {
        const neighbor = woodsWorld[y + dy][x + dx];
        if (neighbor === "tallgrass" || neighbor === "path" || neighbor === "grass") keepClear = true;
      }
    }
    if (keepClear) continue;
    if ((x * 5 + y * 11) % 19 === 0) woodsWorld[y][x] = "tree";
    if ((x * 7 + y * 13) % 29 === 0) woodsWorld[y][x] = "rock";
    if ((x * 13 + y * 7) % 23 === 0) woodsWorld[y][x] = "flower";
  }
}

// Forest edge: staggered tree clusters with bushes and rocks instead of one tree row.
for (let y = 0; y < WOODS_ROWS; y++) {
  for (let x = 0; x < WOODS_COLS; x++) {
    const onEdge = x === 0 || y === 0 || x === WOODS_COLS - 1 || y === WOODS_ROWS - 1;
    if (!onEdge) continue;
    if (y === WOODS_ROWS - 1 && (x === 15 || x === 16)) continue;
    woodsWorld[y][x] = forestClusterTile(x, y, 11);
  }
}

const WOODS_MAP_COLS = WOODS_COLS + SCENERY_BUFFER * 2;
const WOODS_MAP_ROWS = WOODS_ROWS + SCENERY_BUFFER * 2;
const woodsMap = wrapInSceneryBuffer(woodsWorld, WOODS_COLS, WOODS_ROWS,
  (x, y) => forestClusterTile(x, y, 11, false));
// The south trail goes on into the trees.
for (let y = shift(WOODS_ROWS); y < WOODS_MAP_ROWS; y++) {
  for (let x = shift(15); x <= shift(16); x++) woodsMap[y][x] = "path";
}

// ---------- Elderwood Forest ----------

// Elderwood Forest: a separate zone east of Fantasy Town.
// Legend: T = tree, . = grass, , = dark grass, " = tall grass, : = path, W = water, * = flower, R = rock
const elderwoodLayout = [
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "T,,,,T*,R,,T,,,,,T,,,,,,,,,,,T,T",
  "T,,,,,,,,,T,*,,,T,,,,\"\"\"\"\"\",T*,T",
  "TR,,\"\"\"\"\",,,,,,T,,*,,\"\"\"\"\"\",,,,T",
  "TTT,\"\"\"\"\",,,,,T,,,,,,\"\"\"\"\"\",,,,T",
  "TT,,\"\"\"\"\",,,,T,,,R,T,,,,,,,,,,*T",
  "T,R,,,,,,,,,T,,,,,T*,,,,TR,,,,TT",
  "T............................T,T",
  "::::::::::::::::::::::::::::.,,T",
  "T...............:....*...**:.,,T",
  "T,T,,,,,,,,R,,T.:.\"\"\",WWW,.:.,,T",
  "TT,,\"\"\"\"\",,,,T,.:.\"\"\",WWW,.:.,,T",
  "T,,,\"\"\"\"\",,,T,,.:....*...**:.,TT",
  "T,,,\"\"\"\"\",*TR,,.::::::::::::.T,T",
  "T,,,\"\"\"\"\",T,,,,.:..........:.,,T",
  "T,,,\"\"\"\"\",,,,,,.:.\"\"\",,\"\"\".:.,,T",
  "T,T,,,,,,,,*,RT.:.\"\"\",,\"\"\".:.,,T",
  "T...............:.\"\"\"..\"\"\".:.,,T",
  "::::::::::::::::::::::::::::.RTT",
  "T............................TTT",
  "T*,,\"\"\"\"\",,\"\"\"\",T,*,,,T,,,,,TTTT",
  "T,,,\"\"\"\"\",,\"\"\"\",,,,,,T,,*,,TTTRT",
  "T,T,\"\"\"\"\",,\"\"\"\",,,,,T,,,,,TTTTTT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"
];

const forestTileBySymbol = {
  T: "tree",
  ".": "grass",
  ",": "darkgrass",
  '"': "tallgrass",
  ":": "path",
  W: "water",
  "*": "flower",
  R: "rock"
};

const elderwoodWorld = elderwoodLayout.map((line) =>
  [...line].map((symbol) => forestTileBySymbol[symbol])
);

// Forest edge: staggered tree clusters with bushes and rocks, except the west gates.
for (let y = 0; y < FOREST_ROWS; y++) {
  for (let x = 0; x < FOREST_COLS; x++) {
    const onEdge = x === 0 || y === 0 || x === FOREST_COLS - 1 || y === FOREST_ROWS - 1;
    if (!onEdge) continue;
    if (x === 0 && (y === 8 || y === 18)) continue;
    elderwoodWorld[y][x] = forestClusterTile(x, y, 23);
  }
}

const FOREST_MAP_COLS = FOREST_COLS + SCENERY_BUFFER * 2;
const FOREST_MAP_ROWS = FOREST_ROWS + SCENERY_BUFFER * 2;
const elderwoodMap = wrapInSceneryBuffer(elderwoodWorld, FOREST_COLS, FOREST_ROWS,
  (x, y) => forestClusterTile(x, y, 23, false));
// The west trails go on into the trees.
for (let x = 0; x < SCENERY_BUFFER; x++) {
  elderwoodMap[shift(8)][x] = "path";
  elderwoodMap[shift(18)][x] = "path";
}

// Scenery tiles (trees, bushes, rocks, flowers, fences) have a see-through background.
// This layer remembers which ground tile must be painted under each of them.
const SCENERY_TILES = new Set(["tree", "bush", "rock", "flower", "fence", "fenceV"]);

function buildGroundWorld(world, cols, rows, defaultGround) {
  const ground = [];
  for (let y = 0; y < rows; y++) {
    ground.push(world[y].slice());
    for (let x = 0; x < cols; x++) {
      if (!SCENERY_TILES.has(world[y][x])) continue;
      let found = null;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const neighbour = world[y + dy]?.[x + dx];
        if (neighbour === "grass" || neighbour === "darkgrass") {
          found = neighbour;
          break;
        }
      }
      ground[y][x] = found || defaultGround;
    }
  }
  return ground;
}

export const maps = {
  meadow: {
    name: "Starting Meadow",
    cols: MEADOW_MAP_COLS,
    rows: MEADOW_MAP_ROWS,
    world: meadowMap,
    ground: buildGroundWorld(meadowMap, MEADOW_MAP_COLS, MEADOW_MAP_ROWS, "grass"),
    encounterTable: "startingMeadow",
    spawn: tileCenter(10, 10),
    exits: [
      {
        row: shift(26), colMin: shift(18), colMax: shift(21), target: "town",
        spawn: tileCenter(15, 4)
      },
      ...exitRows([0, 1, 2, shift(0)], shift(18), shift(21), "whisperWoods", tileCenter(15, 23))
    ]
  },
  town: {
    name: "Fantasy Town",
    cols: TOWN_MAP_COLS,
    rows: TOWN_MAP_ROWS,
    world: townMap,
    ground: buildGroundWorld(townMap, TOWN_MAP_COLS, TOWN_MAP_ROWS, "grass"),
    spawn: tileCenter(15, 4),
    exits: [
      ...exitRows([0, 1, 2, 3, shift(1)], shift(14), shift(16), "meadow", tileCenter(19, 24)),
      {
        row: shift(10), colMin: shift(TOWN_COLS - 1), colMax: TOWN_MAP_COLS - 1, target: "elderwood",
        spawn: tileCenter(3, 8)
      },
      {
        row: shift(24), colMin: shift(TOWN_COLS - 1), colMax: TOWN_MAP_COLS - 1, target: "elderwood",
        spawn: tileCenter(3, 18)
      }
    ]
  },
  whisperWoods: {
    name: "Whisper Woods",
    cols: WOODS_MAP_COLS,
    rows: WOODS_MAP_ROWS,
    world: woodsMap,
    ground: buildGroundWorld(woodsMap, WOODS_MAP_COLS, WOODS_MAP_ROWS, "darkgrass"),
    encounterTable: "whisperWoods",
    spawn: tileCenter(15, 23),
    exits: exitRows([shift(25), shift(25) + 1, shift(25) + 2, shift(25) + 3], shift(15), shift(16), "meadow", tileCenter(19, 2))
  },
  elderwood: {
    name: "Elderwood Forest",
    cols: FOREST_MAP_COLS,
    rows: FOREST_MAP_ROWS,
    world: elderwoodMap,
    ground: buildGroundWorld(elderwoodMap, FOREST_MAP_COLS, FOREST_MAP_ROWS, "darkgrass"),
    encounterTable: "elderwood",
    spawn: tileCenter(3, 8),
    exits: [
      {
        row: shift(8), colMin: 0, colMax: shift(0), target: "town",
        spawn: tileCenter(41, 10)
      },
      {
        row: shift(18), colMin: 0, colMax: shift(0), target: "town",
        spawn: tileCenter(41, 24)
      }
    ]
  }
};
