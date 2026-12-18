import { TILE_SIZE } from "../core/constants.js";

const MEADOW_COLS = 40;
const MEADOW_ROWS = 28;
const TOWN_COLS = 30;
const TOWN_ROWS = 22;
const WOODS_COLS = 32;
const WOODS_ROWS = 26;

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

function addBuilding(left, top, width, height) {
  for (let y = top; y < top + height; y++) {
    for (let x = left; x < left + width; x++) townWorld[y][x] = "building";
  }
}

addBuilding(4, 3, 6, 5);
addBuilding(20, 3, 6, 5);
addBuilding(4, 14, 6, 5);
addBuilding(20, 14, 6, 5);
townWorld[7][6] = "path";
townWorld[7][22] = "path";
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

const woodsWorld = Array.from({ length: WOODS_ROWS }, (_, y) =>
  Array.from({ length: WOODS_COLS }, (_, x) => {
    if (x === 0 || y === 0 || x === WOODS_COLS - 1 || y === WOODS_ROWS - 1) return "tree";
    return "darkgrass";
  })
);

// Branching paths: a south entrance corridor and a main east-west trail.
for (let y = 3; y <= WOODS_ROWS - 1; y++) {
  for (let x = 15; x <= 16; x++) woodsWorld[y][x] = "path";
}
for (let x = 3; x <= 28; x++) woodsWorld[18][x] = "path";

// Tall-grass groves with the stronger wild monsters.
for (let y = 5; y <= 15; y++) {
  for (let x = 4; x <= 12; x++) woodsWorld[y][x] = "tallgrass";
}
for (let y = 5; y <= 15; y++) {
  for (let x = 19; x <= 27; x++) woodsWorld[y][x] = "tallgrass";
}
for (let y = 21; y <= 23; y++) {
  for (let x = 4; x <= 12; x++) woodsWorld[y][x] = "tallgrass";
}
for (let y = 21; y <= 23; y++) {
  for (let x = 19; x <= 27; x++) woodsWorld[y][x] = "tallgrass";
}
for (let y = 2; y <= 3; y++) {
  for (let x = 5; x <= 12; x++) woodsWorld[y][x] = "tallgrass";
}
for (let y = 2; y <= 3; y++) {
  for (let x = 19; x <= 26; x++) woodsWorld[y][x] = "tallgrass";
}

// Sparse trees, rocks and flowers on the dark forest floor.
// Keep a clear ring next to tall grass and paths so groves are easy to enter and leave.
for (let y = 1; y < WOODS_ROWS - 1; y++) {
  for (let x = 1; x < WOODS_COLS - 1; x++) {
    if (woodsWorld[y][x] !== "darkgrass") continue;
    let keepClear = false;
    for (let dy = -1; dy <= 1 && !keepClear; dy++) {
      for (let dx = -1; dx <= 1 && !keepClear; dx++) {
        const neighbor = woodsWorld[y + dy][x + dx];
        if (neighbor === "tallgrass" || neighbor === "path") keepClear = true;
      }
    }
    if (keepClear) continue;
    if ((x * 5 + y * 11) % 19 === 0) woodsWorld[y][x] = "tree";
    if ((x * 7 + y * 13) % 29 === 0) woodsWorld[y][x] = "rock";
    if ((x * 13 + y * 7) % 23 === 0) woodsWorld[y][x] = "flower";
  }
}

export const maps = {
  meadow: {
    name: "Starting Meadow",
    cols: MEADOW_COLS,
    rows: MEADOW_ROWS,
    world: meadowWorld,
    encounterTable: "startingMeadow",
    spawn: { x: 10 * TILE_SIZE + TILE_SIZE / 2, y: 10 * TILE_SIZE + TILE_SIZE / 2 },
    exits: [
      {
        row: 26, colMin: 18, colMax: 21, target: "town",
        spawn: { x: 15 * TILE_SIZE + TILE_SIZE / 2, y: 4 * TILE_SIZE + TILE_SIZE / 2 }
      },
      {
        row: 0, colMin: 18, colMax: 21, target: "whisperWoods",
        spawn: { x: 15 * TILE_SIZE + TILE_SIZE / 2, y: 23 * TILE_SIZE + TILE_SIZE / 2 }
      }
    ]
  },
  town: {
    name: "Fantasy Town",
    cols: TOWN_COLS,
    rows: TOWN_ROWS,
    world: townWorld,
    spawn: { x: 15 * TILE_SIZE + TILE_SIZE / 2, y: 4 * TILE_SIZE + TILE_SIZE / 2 },
    exits: [{
      row: 1, colMin: 14, colMax: 16, target: "meadow",
      spawn: { x: 19 * TILE_SIZE + TILE_SIZE / 2, y: 24 * TILE_SIZE + TILE_SIZE / 2 }
    }]
  },
  whisperWoods: {
    name: "Whisper Woods",
    cols: WOODS_COLS,
    rows: WOODS_ROWS,
    world: woodsWorld,
    encounterTable: "whisperWoods",
    spawn: { x: 15 * TILE_SIZE + TILE_SIZE / 2, y: 23 * TILE_SIZE + TILE_SIZE / 2 },
    exits: [{
      row: 25, colMin: 15, colMax: 16, target: "meadow",
      spawn: { x: 19 * TILE_SIZE + TILE_SIZE / 2, y: 2 * TILE_SIZE + TILE_SIZE / 2 }
    }]
  }
};
