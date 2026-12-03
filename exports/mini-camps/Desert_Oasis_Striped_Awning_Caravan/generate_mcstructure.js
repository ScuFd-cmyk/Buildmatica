// Expedition Mini Camp #04A: Desert_Oasis_Striped_Awning_Caravan -> Bedrock .mcstructure
// 21 x 15 x 21. Foundation skirt y0..1 (sandstone), sand floor y2 (stand y3). Waystone goes on the floor at block (10,3,12).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Desert_Oasis_Striped_Awning_Caravan';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  sandstone: blk('sandstone'), cut: blk('cut_sandstone'), smoothSS: blk('smooth_sandstone'), chiseled: blk('chiseled_sandstone'), sand: blk('sand'),
  smooth: blk('smooth_stone'), white: blk('white_wool'), orange: blk('orange_wool'), red: blk('red_wool'), yellow: blk('yellow_wool'),
  water: blk('water', { liquid_depth: 0 }), craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  cauldron: blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }), slabTop: blk('smooth_sandstone_slab', { 'minecraft:vertical_half': 'top' }),
  palm: blk('jungle_log', { pillar_axis: 'y' }), frond: blk('jungle_leaves', { persistent_bit: 1, update_bit: 0 }),
};
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'sandstone_stairs') => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const SWALL = { name: 'sandstone_wall', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
// Bedrock banner colours: 15 white, 14 orange, 11 yellow, 4 blue, 1 red
const banner = (x, y, z, face, base = 15, patterns = [[4, 'bo'], [4, 'mc']]) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(base), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: patterns.map(([c, p]) => ({ Color: T.int(c), Pattern: T.str(p) })) } } } });
};
const bed = (x, y, z, dir) => {
  const D = { south: 0, west: 1, north: 2, east: 3 }[dir], [dx, dz] = { south: [0, 1], west: [-1, 0], north: [0, -1], east: [1, 0] }[dir];
  for (const [ox, oz, head] of [[0, 0, 0], [dx, dz, 1]]) {
    set(x + ox, y, z + oz, blk('bed', { direction: D, head_piece_bit: head, occupied_bit: 0 }));
    S.entity(x + ox, y, z + oz, { id: 'Bed', nbt: { color: T.byte(11) } });
  }
};
const stripe = (i, a, b) => (i % 2 ? a : b);
// open-sided striped awning: posts at the 4 corners (y3..top-1), wool roof at y=top, stripes run along z (alternate per x)
const awning = (x0, x1, z0, z1, top, colA, colB) => {
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) for (let y = Y; y < top; y++) set(x, y, z, SWALL);
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) set(x, top, z, stripe(x - x0, colA, colB));
};
const palm = (x, z, h) => {
  for (let y = Y; y < Y + h; y++) set(x, y, z, B.palm);
  const top = Y + h; set(x, top, z, B.frond);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { set(x + dx, top, z + dz, B.frond); set(x + 2 * dx, top, z + 2 * dz, B.frond); set(x + 3 * dx, top - 1, z + 3 * dz, B.frond); }
  for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) set(x + dx, top, z + dz, B.frond);
  set(x, top + 1, z, B.lantern); // lantern in the crown lights the fronds
};

// ---------- FOUNDATION + SAND FLOOR ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) { set(x, 0, z, B.sandstone); set(x, 1, z, B.sandstone); set(x, FLOOR, z, B.sand); }
for (const x of range(9, 11)) for (const z of range(15, 20)) set(x, FLOOR, z, B.smoothSS); // gate -> plaza

// ---------- PERIMETER: 2-high sandstone wall (block + wall cap), chiseled gate arch south ----------
const perim = (x, z) => { set(x, Y, z, B.sandstone); set(x, Y + 1, z, SWALL); };
for (let x = 0; x < SX; x++) { perim(x, 0); if (x < 8 || x > 12) perim(x, 19); }
for (let z = 0; z <= 19; z++) { perim(0, z); perim(20, z); }
for (const x of [8, 12]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, B.chiseled); set(x, Y + 3, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, B.cut); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#04A');
for (const [x, z] of [[0, 0], [20, 0], [0, 19], [20, 19], [5, 0], [15, 0], [0, 6], [20, 6], [0, 13], [20, 13], [4, 19], [16, 19]]) set(x, Y + 2, z, B.lantern);

// ---------- POOL + FOUNTAIN (x7..13 z4..9; water x8..12 z5..8, 2 deep) ----------
for (let x = 7; x <= 13; x++) for (let z = 4; z <= 9; z++) {
  const rim = x === 7 || x === 13 || z === 4 || z === 9;
  if (rim) { set(x, 1, z, B.cut); set(x, FLOOR, z, B.cut); }
  else { set(x, 0, z, B.smoothSS); set(x, 1, z, B.water); set(x, FLOOR, z, B.water); }
}
for (let y = 1; y <= 4; y++) set(10, y, 6, y === 4 ? B.chiseled : B.cut); // fountain pillar
set(10, 5, 6, B.water); // spills over the top and falls back into the pool
for (const [x, z] of [[7, 4], [13, 4]]) { set(x, Y, z, SWALL); set(x, Y + 1, z, B.lantern); } // rim lamps at the back

// ---------- WAYSTONE PLAZA beside the pool under an open-sided awning (5x5, x8..12, z10..14; centre AIR, awning at y7) ----------
for (const x of range(8, 12)) for (const z of range(10, 14)) {
  const center = x >= 9 && x <= 11 && z >= 11 && z <= 13;
  set(x, FLOOR, z, center ? B.smooth : ((x + z) % 2 ? B.cut : B.smoothSS));
}
awning(8, 12, 10, 14, 7, B.orange, B.white);
for (const [x, z] of [[10, 10], [10, 14], [8, 12], [12, 12]]) set(x, 6, z, B.hanging); // lanterns hang from the awning over the border
sign(13, Y, 15, 'south', 'WAYSTONE\nCAMP #04A');

// ---------- LANDMARK: banner tower on the north wall (x9..11 z0..2, up to y14) ----------
for (let x = 9; x <= 11; x++) for (let z = 0; z <= 2; z++) for (let y = Y; y <= 12; y++) set(x, y, z, y % 3 === 0 ? B.chiseled : B.cut);
for (let x = 9; x <= 11; x++) for (let z = 0; z <= 2; z++) if (!(x === 10 && z === 1)) set(x, 13, z, SWALL);
set(10, 13, 1, { name: 'spruce_fence', pending: true }); set(10, 14, 1, B.lantern);
banner(10, 11, 3, 'south');                                   // expedition banner facing the camp
banner(10, 8, 3, 'south', 14, [[15, 'ss'], [1, 'bo']]);       // orange with white stripes and a red border
banner(8, 11, 1, 'west', 14, [[15, 'ss'], [1, 'bo']]);
banner(12, 11, 1, 'east', 14, [[15, 'ss'], [1, 'bo']]);
banner(8, 8, 1, 'west', 15, [[4, 'bo'], [4, 'mc']]);
banner(12, 8, 1, 'east', 15, [[4, 'bo'], [4, 'mc']]);

// ---------- SHADED REST AREA (west): striped awning over benches, a table and a water cauldron ----------
for (let x = 1; x <= 6; x++) for (let z = 3; z <= 10; z++) set(x, FLOOR, z, B.smoothSS);
awning(1, 6, 3, 10, 6, B.yellow, B.white);
set(2, Y, 5, stair('west')); set(2, Y, 6, stair('west')); set(2, Y, 7, stair('west')); // bench along the west
set(4, Y, 6, B.slabTop); set(4, Y, 7, B.slabTop);                                     // low table
set(5, Y, 5, stair('east')); set(5, Y, 8, stair('east'));
set(3, Y, 9, B.cauldron); set(5, Y, 9, B.hay); set(5, Y, 4, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 5, Y, 4);
for (const [x, z] of [[3, 5], [4, 8]]) set(x, 5, z, B.hanging);

// ---------- CARAVAN TENT (east, x14..19 z3..9): sandstone walls N/E/S, open to the west, red+white striped roof, 2 beds ----------
for (let x = 14; x <= 19; x++) for (let z = 3; z <= 9; z++) {
  set(x, FLOOR, z, B.smoothSS);
  const wall = z === 3 || z === 9 || x === 19;
  if (wall) for (let y = Y; y <= Y + 1; y++) set(x, y, z, B.cut);
  set(x, Y + 2, z, stripe(z, B.red, B.white));
}
for (let x = 15; x <= 18; x++) for (let z = 5; z <= 7; z++) set(x, Y + 3, z, stripe(z, B.red, B.white)); // raised centre
bed(18, Y, 5, 'north'); bed(18, Y, 7, 'south');
set(15, Y, 4, blk('chest', { 'minecraft:cardinal_direction': 'south' })); S.container('Chest', 15, Y, 4);
set(15, Y, 8, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 15, Y, 8);
set(16, Y + 2, 6, B.hanging); // lantern hangs from the raised centre into the tent

// ---------- PALMS, CAMPFIRE (south-west), COOK CORNER (south-east) ----------
palm(4, 13, 6); palm(16, 11, 5);
for (const x of range(3, 5)) for (const z of range(15, 17)) set(x, FLOOR, z, B.cut);
set(4, Y, 16, B.campfire);
set(4, Y, 14, stair('north')); set(2, Y, 16, stair('west')); set(6, Y, 16, stair('east')); set(4, Y, 18, stair('south'));
for (const x of range(15, 18)) set(x, FLOOR, 15, B.cut);
set(15, Y, 15, B.craft);
set(16, Y, 15, blk('furnace', { 'minecraft:cardinal_direction': 'south' })); S.container('Furnace', 16, Y, 15);
set(17, Y, 15, B.hay); set(18, Y, 15, SWALL); set(18, Y + 1, 15, B.lantern);
for (const [x, z] of [[6, 12], [14, 12], [2, 12], [17, 17], [7, 17], [18, 2], [2, 2]]) { set(x, Y, z, SWALL); set(x, Y + 1, z, B.lantern); } // lamp posts

// ---------- connections + write ----------
S.resolveConnections(new Set(['sandstone', 'cut_sandstone', 'smooth_sandstone', 'chiseled_sandstone', 'sand', 'smooth_stone', 'white_wool', 'orange_wool', 'red_wool',
  'yellow_wool', 'crafting_table', 'furnace', 'barrel', 'hay_block', 'chest', 'jungle_log']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
