// Expedition Mini Camp #08B: Dungeon_Delvers_Restored_Chapel_Guild -> Bedrock .mcstructure
// 21 x 15 x 21. A small restored stone brick chapel (x5..13, z1..10, ridge y12) used as an adventurers' guild hall, stained glass windows and
// rose windows, a bell tower (x15..19, z6..10, roof peak y14) beside it; a walled garden yard in front (z12..18) holding the Waystone Plaza.
// Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Dungeon_Delvers_Restored_Chapel_Guild';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

const B = {
  stone: blk('stone'), cobble: blk('cobblestone'), dirt: blk('dirt'), grass: blk('grass_block'), path: blk('grass_path'),
  sb: blk('stone_bricks'), mossy: blk('mossy_stone_bricks'), cracked: blk('cracked_stone_bricks'), chis: blk('chiseled_stone_bricks'), pAnd: blk('polished_andesite'),
  dark: blk('dark_oak_planks'), shelf: blk('bookshelf'), craft: blk('crafting_table'),
  lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }), carpet: blk('red_carpet'),
  hedge: blk('oak_leaves', { persistent_bit: 1, update_bit: 0 }), azalea: blk('azalea_leaves_flowered', { persistent_bit: 1, update_bit: 0 }),
  sbSlabTop: blk('stone_brick_slab', { 'minecraft:vertical_half': 'top' }), sbSlab: blk('stone_brick_slab', { 'minecraft:vertical_half': 'bottom' }),
  water: blk('water', { liquid_depth: 0 }),
};
const brick = (x, y, z) => { const h = hash(x * 7 + y * 13, z * 3) % 10; return h < 2 ? B.mossy : h < 3 ? B.cracked : B.sb; };
const GLASS = ['blue_stained_glass', 'yellow_stained_glass', 'red_stained_glass', 'purple_stained_glass'].map(n => blk(n));
const FLOWERS = ['poppy', 'dandelion', 'cornflower', 'allium', 'oxeye_daisy', 'red_tulip', 'lily_of_the_valley'].map(n => blk(n));
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'stone_brick_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const wallSign = (x, y, z, face, text) => { set(x, y, z, blk('spruce_wall_sign', { facing_direction: FACING[face] })); S.sign(x, y, z, text); };
const SBW = { name: 'stone_brick_wall', pending: true }, MSBW = { name: 'mossy_stone_brick_wall', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), short: v => ({ type: 'short', value: v }), int: v => ({ type: 'int', value: v }), float: v => ({ type: 'float', value: v }),
  str: v => ({ type: 'string', value: v }), comp: v => ({ type: 'compound', value: v }) };
const banner = (x, y, z, face, base = 15, pats = [[4, 'bo'], [4, 'mc']]) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(base), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: pats.map(([c, p]) => ({ Color: T.int(c), Pattern: T.str(p) })) } } } });
};
const frame = (x, y, z, face, item) => {
  set(x, y, z, blk('frame', { facing_direction: FACING[face], item_frame_map_bit: 0, item_frame_photo_bit: 0 }));
  S.entity(x, y, z, { id: 'ItemFrame', nbt: { Item: T.comp({ Name: T.str('minecraft:' + item), Count: T.byte(1), Damage: T.short(0), WasPickedUp: T.byte(0) }),
    ItemDropChance: T.float(1), ItemRotation: T.float(0) } });
};
const bed = (x, y, z, dir) => {
  const D = { south: 0, west: 1, north: 2, east: 3 }[dir], [dx, dz] = { south: [0, 1], west: [-1, 0], north: [0, -1], east: [1, 0] }[dir];
  for (const [ox, oz, head] of [[0, 0, 0], [dx, dz, 1]]) {
    set(x + ox, y, z + oz, blk('bed', { direction: D, head_piece_bit: head, occupied_bit: 0 }));
    S.entity(x + ox, y, z + oz, { id: 'Bed', nbt: { color: T.byte(11) } });
  }
};

// ---------- GROUND: grass garden, stone skirt ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  set(x, 0, z, B.stone); set(x, 1, z, hash(x, z) % 4 === 0 ? B.cobble : B.dirt); set(x, FLOOR, z, B.grass);
}
for (let z = 11; z <= 19; z++) for (const x of [8, 9, 10]) set(x, FLOOR, z, x === 9 ? B.sb : B.path);

// ---------- CHAPEL (x5..13, z1..10): walls y3..6, stone brick gable roof along z, ridge x9 at y12 ----------
const X0 = 5, X1 = 13, Z0 = 1, Z1 = 10;
for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
  const wall = x === X0 || x === X1 || z === Z0 || z === Z1;
  set(x, FLOOR, z, wall ? B.sb : x === 9 ? B.pAnd : (x + z) % 2 ? B.sb : B.pAnd);
  for (let y = Y; y <= 6; y++) wall ? set(x, y, z, brick(x, y, z)) : S.clear(x, y, z);
}
for (let z = Z0 + 1; z < Z1; z++) set(9, Y, z, B.carpet);           // red runner down the aisle
// buttresses on the long walls
for (const z of [1, 4, 7, 10]) for (const [x, back] of [[4, 'east'], [14, 'west']]) { set(x, Y, z, B.sb); set(x, Y + 1, z, B.sb); set(x, Y + 2, z, stair(back)); }
// tall stained glass windows (y4..5) in the long walls
for (const z of [3, 6, 9]) for (const x of [X0, X1]) for (const y of [4, 5]) set(x, y, z, GLASS[(z + x) % 4]);
// roof: stone brick stairs stepping up from the eaves (x4/x14 at y7) to a ridge at x9 y12, z0..11 (overhang 1)
for (let z = 0; z <= 11; z++) {
  for (let k = 0; k <= 4; k++) {
    set(4 + k, 7 + k, z, stair('east', k % 2 ? 'mossy_stone_brick_stairs' : 'stone_brick_stairs'));
    set(14 - k, 7 + k, z, stair('west', k % 2 ? 'mossy_stone_brick_stairs' : 'stone_brick_stairs'));
    if (k > 0 && z >= Z0 && z <= Z1) { set(4 + k, 6 + k, z, B.sb); set(14 - k, 6 + k, z, B.sb); } // underside fill
  }
  set(9, 12, z, B.sbSlab); set(9, 11, z, B.sb);
}
// gables (z1, z10): fill the triangle, rose window on both
for (const gz of [Z0, Z1]) for (let y = 7; y <= 11; y++) for (let x = 5 + (y - 7); x <= 13 - (y - 7); x++) set(x, y, gz, brick(x, y, gz));
for (const gz of [Z0, Z1]) {
  for (const [x, y] of [[9, 8], [8, 9], [10, 9], [9, 10]]) set(x, y, gz, GLASS[(x + y) % 4]);
  set(9, 9, gz, GLASS[1]);
}
// chiseled arch + dark oak double door (south, x8..10)
for (const x of [8, 10]) { set(x, Y, Z1, B.chis); set(x, Y + 1, Z1, B.chis); }
set(8, Y + 2, Z1, stair('west', 'stone_brick_stairs', 1)); set(10, Y + 2, Z1, stair('east', 'stone_brick_stairs', 1)); set(9, Y + 2, Z1, B.chis);
set(9, Y, Z1, blk('dark_oak_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(9, Y + 1, Z1, blk('dark_oak_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
for (const x of [7, 11]) { set(x, Y, Z1 + 1, SBW); set(x, Y + 1, Z1 + 1, B.lantern); }

// ---------- GUILD HALL inside ----------
// north end: guild desk (lectern), bookshelves, quest board of item frames, guild banners
set(9, Y, 2, blk('lectern', { 'minecraft:cardinal_direction': 'south', powered_bit: 0 }));
for (const x of [6, 7, 11, 12]) { set(x, Y, 2, B.shelf); set(x, Y + 1, 2, B.shelf); }
for (const [x, item] of [[6, 'paper'], [7, 'empty_map'], [8, 'iron_sword'], [10, 'bow'], [11, 'empty_map'], [12, 'paper']]) frame(x, 5, 2, 'south', item);
wallSign(9, 5, 2, 'south', 'GUILD BOARD\nDungeons &\nBosses');
banner(6, 5, 4, 'east', 1, [[11, 'mc'], [0, 'bo']]); banner(12, 5, 4, 'west', 1, [[11, 'mc'], [0, 'bo']]);
// long table down the middle-west, candles
for (const z of [4, 5, 6]) { set(7, Y, z, B.sbSlabTop); set(6, Y, z, stair('west', 'dark_oak_stairs')); }
set(7, Y + 1, 4, blk('white_candle', { candles: 2, lit: 1 })); set(7, Y + 1, 6, blk('white_candle', { candles: 1, lit: 1 }));
// beds (west, south end), stores (east)
bed(7, Y, 8, 'west'); bed(7, Y, 9, 'west');
set(12, Y, 5, blk('chest', { 'minecraft:cardinal_direction': 'west' })); S.container('Chest', 12, Y, 5);
set(12, Y, 6, B.craft);
set(12, Y, 7, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 12, Y, 7);
set(12, Y, 8, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 12, Y, 8);
set(11, Y, 9, blk('anvil', { 'minecraft:cardinal_direction': 'west' }));
// chandeliers on chains from the ridge
for (const z of [3, 7]) { for (let y = 8; y <= 10; y++) set(9, y, z, B.chain); set(9, 7, z, B.hanging); }
for (const [x, z] of [[6, 7], [12, 4], [10, 9], [8, 3]]) set(x, Y, z, B.lantern);

// ---------- BELL TOWER (x15..19, z6..10, centre x17 z8) ----------
const TX = 17, TZ = 8;
for (let x = TX - 2; x <= TX + 2; x++) for (let z = TZ - 2; z <= TZ + 2; z++) {
  const edge = Math.abs(x - TX) === 2 || Math.abs(z - TZ) === 2, corner = Math.abs(x - TX) === 2 && Math.abs(z - TZ) === 2;
  set(x, FLOOR, z, B.sb);
  for (let y = Y; y <= 8; y++) edge ? set(x, y, z, corner ? (y % 2 ? B.chis : B.sb) : brick(x, y, z)) : S.clear(x, y, z);
  set(x, 8, z, edge ? B.chis : B.sb);                                  // belfry floor
  for (let y = 9; y <= 10; y++) if (corner) set(x, y, z, B.sb);        // belfry pillars, open arches
  set(x, 11, z, B.sb);                                   // belfry ceiling
}
for (const [x, z] of [[TX - 1, TZ - 2], [TX + 1, TZ - 2], [TX - 1, TZ + 2], [TX + 1, TZ + 2], [TX - 2, TZ - 1], [TX - 2, TZ + 1], [TX + 2, TZ - 1], [TX + 2, TZ + 1]]) set(x, 10, z, stair(Math.abs(x - TX) === 2 ? (x > TX ? 'west' : 'east') : (z > TZ ? 'north' : 'south'), 'stone_brick_stairs', 1));
set(TX, 10, TZ, blk('bell', { attachment: 'hanging', direction: 0, toggle_bit: 0 })); S.entity(TX, 10, TZ, { id: 'Bell', nbt: { Direction: T.int(0), Ringing: T.byte(0), Ticks: T.int(0) } });
for (const [x, z] of [[TX - 1, TZ - 1], [TX + 1, TZ + 1]]) set(x, 10, z, B.hanging);
// pyramid roof y12..13, lantern finial y14
for (let x = TX - 2; x <= TX + 2; x++) for (let z = TZ - 2; z <= TZ + 2; z++) {
  const ring = Math.max(Math.abs(x - TX), Math.abs(z - TZ));
  if (ring === 2) set(x, 12, z, Math.abs(x - TX) === 2 && Math.abs(z - TZ) === 2 ? B.sb : stair(Math.abs(x - TX) === 2 ? (x > TX ? 'west' : 'east') : (z > TZ ? 'north' : 'south'), 'mossy_stone_brick_stairs'));
  else if (ring === 1) set(x, 12, z, B.sb), set(x, 13, z, Math.abs(x - TX) === 1 && Math.abs(z - TZ) === 1 ? B.sb : stair(Math.abs(x - TX) === 1 && z === TZ ? (x > TX ? 'west' : 'east') : (z > TZ ? 'north' : 'south'), 'stone_brick_stairs'));
  else { set(x, 12, z, B.sb); set(x, 13, z, B.chis); set(x, 14, z, B.lantern); }
}
for (const [x, z] of [[TX - 2, TZ - 2], [TX + 2, TZ - 2], [TX - 2, TZ + 2], [TX + 2, TZ + 2]]) set(x, 13, z, B.lantern);
set(TX, Y, TZ, B.lantern); // sealed base, kept lit
set(TX, Y + 2, TZ + 3, blk('torch', { torch_facing_direction: 'south' }));
set(TX - 3, Y + 2, TZ, blk('torch', { torch_facing_direction: 'west' }));

// ---------- WALLED GARDEN YARD (z12..18) with the WAYSTONE PLAZA (x7..11, z13..17) ----------
for (const x of range(7, 11)) for (const z of range(13, 17)) {
  const center = x >= 8 && x <= 10 && z >= 14 && z <= 16;
  set(x, FLOOR, z, center ? B.sb : (x + z) % 2 ? B.mossy : B.chis);
}
for (const [x, z] of [[7, 13], [11, 13], [7, 17], [11, 17]]) { set(x, Y, z, MSBW); set(x, Y + 1, z, B.lantern); }
sign(12, Y, 13, 'south', 'WAYSTONE\nCAMP #08B');
// low garden wall dividing the yard from the chapel grounds (z12), gap for the path
for (let x = 1; x <= 19; x++) if (x < 8 || x > 10) if (x !== 4 && x !== 16) set(x, Y, 12, MSBW);
for (const x of [4, 16]) { set(x, Y, 12, B.chis); set(x, Y + 1, 12, B.lantern); }
// flower beds and hedges
for (const [x0, x1] of [[1, 5], [13, 19]]) for (let x = x0; x <= x1; x++) for (const z of [17, 18]) set(x, Y, z, (x + z) % 3 ? B.hedge : B.azalea);
for (let x = 1; x <= 5; x++) for (const z of [13]) set(x, Y, z, FLOWERS[hash(x, z) % FLOWERS.length]);
for (let x = 13; x <= 19; x++) for (const z of [13]) set(x, Y, z, FLOWERS[hash(x, z) % FLOWERS.length]);
// little fountain (west) and campfire with seats (east)
for (const x of range(2, 4)) for (const z of range(14, 16)) set(x, FLOOR, z, B.sb);
set(3, FLOOR, 15, B.water); for (const [x, z] of [[2, 15], [4, 15], [3, 14], [3, 16]]) set(x, Y, z, B.sbSlab);
set(16, Y, 15, B.campfire); set(15, Y, 15, stair('west', 'dark_oak_stairs')); set(17, Y, 15, stair('east', 'dark_oak_stairs')); set(16, Y, 16, stair('south', 'dark_oak_stairs'));
for (const [x, z] of [[6, 15], [12, 16], [19, 15], [1, 15]]) { set(x, Y, z, SBW); set(x, Y + 1, z, B.lantern); }

// ---------- chapel grounds lighting (behind the low wall) ----------
for (const [x, z] of [[2, 2], [2, 6], [2, 10], [18, 2], [15, 3], [19, 12], [14, 12]]) if (!S.get(x, Y, z)) { set(x, Y, z, SBW); set(x, Y + 1, z, B.lantern); }
for (const [x, z] of [[3, 4], [1, 8], [16, 1], [19, 4], [3, 11]]) if (!S.get(x, Y, z)) set(x, Y, z, FLOWERS[hash(x, z) % FLOWERS.length]);

// ---------- PERIMETER: mossy stone brick wall 2 high, gate south ----------
for (let i = 0; i <= 20; i++) for (const [x, z] of [[0, Math.min(i, 19)], [20, Math.min(i, 19)], [i, 0], [i, 19]]) {
  if (z === 19 && x >= 8 && x <= 10) continue;
  set(x, Y, z, brick(x, Y, z)); set(x, Y + 1, z, MSBW);
}
for (const [x, z] of [[0, 0], [20, 0], [0, 19], [20, 19], [0, 10], [20, 10], [4, 19], [15, 19], [10, 0]]) set(x, Y + 2, z, B.lantern);
for (const x of [7, 11]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, B.chis); set(x, Y + 3, 19, B.lantern); }
for (const x of range(8, 10)) { set(x, Y, 19, blk('dark_oak_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, x === 9 ? B.chis : B.sb); }
banner(9, Y + 2, 20, 'south');
sign(12, Y, 20, 'south', 'EXPEDITION CAMP\n#08B');

S.resolveConnections(new Set(['stone', 'cobblestone', 'dirt', 'grass_block', 'stone_bricks', 'mossy_stone_bricks', 'cracked_stone_bricks', 'chiseled_stone_bricks', 'polished_andesite',
  'bookshelf', 'crafting_table', 'furnace', 'barrel', 'chest', 'oak_leaves', 'azalea_leaves_flowered', 'blue_stained_glass', 'yellow_stained_glass', 'red_stained_glass', 'purple_stained_glass']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
