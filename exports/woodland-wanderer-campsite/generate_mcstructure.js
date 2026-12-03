// Woodland Wanderer Campsite -> Bedrock .mcstructure, 7 (x, west->east) x 6 (y) x 9 (z, north->south).
// Origin: x0 = west edge, z0 = north edge, y0 = ground layer (foundation). Standing level is y1.
// North part (z0..4): A-frame canvas tent (brown + white wool, spruce stair eaves, spruce slab ridge cap) over 2 beds.
// South part (z5..8): campfire in a cobblestone ring, 2 spruce log stumps, a cooking post with a hanging lantern, barrels + crafting table.
const fs = require('fs');
const path = require('path');
const { blk, Structure } = require('../mini-camps/_tools/mcslib');

const NAME = 'Woodland_Wanderer_Campsite';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/woodland-wanderer-campsite`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 7, SY = 6, SZ = 9;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);
const T = { byte: v => ({ type: 'byte', value: v }) };

const B = {
  grass: blk('grass_block'), coarse: blk('coarse_dirt'), podzol: blk('podzol'), cobble: blk('cobblestone'), mossy: blk('mossy_cobblestone'),
  planks: blk('spruce_planks'), log: blk('spruce_log', { pillar_axis: 'y' }), brown: blk('brown_wool'), white: blk('white_wool'),
  slab: blk('spruce_slab', { 'minecraft:vertical_half': 'bottom' }),
  cSlab: blk('cobblestone_slab', { 'minecraft:vertical_half': 'bottom' }), mSlab: blk('mossy_cobblestone_slab', { 'minecraft:vertical_half': 'bottom' }),
  lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }),
  leaves: blk('spruce_leaves', { persistent_bit: 1, update_bit: 0 }), fern: blk('fern'), grassPlant: blk('short_grass'),
  wCarpet: blk('white_carpet'), craft: blk('crafting_table'), carpet: blk('brown_carpet'), moss: blk('moss_carpet'), mushroom: blk('brown_mushroom'),
};
const FENCE = { name: 'spruce_fence', pending: true };
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, up = 0) => blk('spruce_stairs', { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const trapdoor = (dir, open, top) => blk('spruce_trapdoor', { direction: { east: 0, west: 1, south: 2, north: 3 }[dir], open_bit: open, upside_down_bit: top });
const barrel = (x, y, z, face) => { set(x, y, z, blk('barrel', { facing_direction: { down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 }[face], open_bit: 0 })); S.container('Barrel', x, y, z); };
const bed = (x, y, z, dir, color) => {                  // (x,y,z) = foot; head one block toward dir
  const D = { south: 0, west: 1, north: 2, east: 3 }[dir], [dx, dz] = { south: [0, 1], west: [-1, 0], north: [0, -1], east: [1, 0] }[dir];
  for (const [ox, oz, head] of [[0, 0, 0], [dx, dz, 1]]) {
    set(x + ox, y, z + oz, blk('bed', { direction: D, head_piece_bit: head, occupied_bit: 0 }));
    S.entity(x + ox, y, z + oz, { id: 'Bed', nbt: { color: T.byte(color) } });
  }
};

// ---------- y0: ground (grass, coarse dirt + podzol patches, cobblestone paving, spruce plank tent floor) ----------
const ground = {
  '0,0': 'coarse', '6,1': 'coarse', '0,3': 'podzol', '6,4': 'coarse', '1,5': 'coarse', '0,6': 'coarse', '6,6': 'podzol', '5,8': 'coarse', '1,8': 'podzol', '0,8': 'coarse',
  '2,5': 'cobble', '3,5': 'cobble', '4,5': 'mossy', '2,6': 'mossy', '3,6': 'cobble', '4,6': 'cobble', '2,7': 'cobble', '3,7': 'mossy', '4,7': 'cobble',
  '3,8': 'cobble', '2,8': 'mossy', '5,6': 'cobble', '1,6': 'cobble', '1,7': 'coarse', '1,5': 'cobble', '5,5': 'cobble', '5,7': 'mossy', '3,4': 'cobble', '2,4': 'mossy', '4,4': 'cobble', '6,5': 'cobble'
};
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const tentFloor = x >= 1 && x <= 5 && z <= 3;
  set(x, 0, z, tentFloor ? B.planks : B[ground[`${x},${z}`] || 'grass']);
}

// ---------- TENT (z0..4): A-frame, ridge runs north-south over x3 ----------
for (let z = 0; z <= 4; z++) {
  set(0, 1, z, stair('east')); set(6, 1, z, stair('west'));      // eaves, sloping down outward
  set(1, 2, z, B.white); set(5, 2, z, B.white);                  // lower canvas
  for (const [x, y] of [[1, 3], [5, 3], [2, 4], [4, 4]]) set(x, y, z, B.wCarpet);   // carpet on each step smooths the slope
  set(2, 3, z, B.white); set(4, 3, z, B.white);                  // upper canvas (off-white, like the reference)
  set(3, 4, z, B.white);                                         // ridge canvas
  set(3, 5, z, B.slab);                                          // spruce slab ridge cap (top of the build, y5)
}
// back wall (z0) filled
for (const x of [1, 2, 3, 4, 5]) set(x, 1, 0, B.brown);         // back wall: brown canvas behind the beds
for (const x of [2, 3, 4]) set(x, 2, 0, B.brown);
set(3, 3, 0, B.brown);
// front (z4): open entrance, fence poles at the corners hold the canvas, lantern hangs under the ridge
set(1, 1, 4, FENCE); set(5, 1, 4, FENCE);
set(3, 3, 4, B.hanging);
// beds: two side by side, heads north against the back wall
bed(2, 1, 2, 'north', 12);   // brown
bed(4, 1, 2, 'north', 14);   // red
barrel(3, 1, 1, 'up');        // bedside barrel between the heads
set(3, 2, 1, trapdoor('south', 0, 0));   // closed trapdoor lid on the barrel
set(3, 1, 2, B.carpet); set(3, 1, 3, B.carpet);
// low canvas corners inside: a rolled-up spare (trapdoor shelves) and a bundle of supplies
set(1, 1, 3, trapdoor('east', 0, 0)); set(5, 1, 1, trapdoor('west', 0, 0));

// ---------- CAMPFIRE AREA (z5..8) ----------
set(3, 1, 6, B.campfire);
for (const [x, z, m] of [[2, 5, 1], [4, 5, 0], [2, 7, 0], [4, 7, 1]]) set(x, 1, z, m ? B.mSlab : B.cSlab);   // stone ring corners
set(1, 1, 6, B.log); set(5, 1, 7, B.log);                       // two log stump seats (asymmetric)
// cooking post: fence up the south side, arm over the ring, lantern hanging beside the fire
set(4, 1, 8, FENCE); set(4, 2, 8, FENCE); set(4, 3, 8, FENCE); set(4, 3, 7, FENCE);
set(4, 2, 7, B.hanging);
// lantern on a fence post by the tent (east)
set(6, 1, 5, B.mossy); set(6, 2, 5, B.lantern);                  // stone pedestal lantern (as in the reference)

// ---------- STORAGE (south-west) ----------
barrel(0, 1, 8, 'up'); barrel(1, 1, 8, 'up'); barrel(0, 2, 8, 'east');
set(1, 2, 8, trapdoor('north', 0, 0));                         // lid on the barrel
set(0, 1, 7, B.craft);
set(0, 2, 7, trapdoor('south', 0, 0));                          // tool tray on the crafting table

// ---------- FOLIAGE / details ----------
set(6, 1, 8, B.leaves); set(6, 1, 7, B.leaves); set(6, 2, 8, B.leaves); set(5, 1, 8, B.fern);
set(0, 1, 5, B.fern); set(0, 1, 6, B.grassPlant); set(6, 1, 6, B.mushroom); set(2, 1, 8, B.moss);                    // mushroom on podzol: survives any light

S.resolveConnections(new Set(['grass_block', 'coarse_dirt', 'podzol', 'cobblestone', 'mossy_cobblestone', 'spruce_planks', 'spruce_log', 'brown_wool', 'white_wool', 'crafting_table', 'barrel', 'spruce_leaves']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
