import { TILE_SIZE } from "../core/constants.js";

const MEADOW_COLS = 40;
const MEADOW_ROWS = 28;
const TOWN_COLS = 30;
const TOWN_ROWS = 22;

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

export const maps = {
  meadow: {
    name: "Starting Meadow",
    cols: MEADOW_COLS,
    rows: MEADOW_ROWS,
    world: meadowWorld,
    spawn: { x: 10 * TILE_SIZE + TILE_SIZE / 2, y: 10 * TILE_SIZE + TILE_SIZE / 2 },
    exits: [{
      row: 26, colMin: 18, colMax: 21, target: "town",
      spawn: { x: 15 * TILE_SIZE + TILE_SIZE / 2, y: 4 * TILE_SIZE + TILE_SIZE / 2 }
    }]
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
  }
};
