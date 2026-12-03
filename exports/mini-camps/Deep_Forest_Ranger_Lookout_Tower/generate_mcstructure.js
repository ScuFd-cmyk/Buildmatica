// Expedition Mini Camp #03C: Deep_Forest_Ranger_Lookout_Tower -> Bedrock .mcstructure
// 19 x 15 x 21. Foundation skirt y0..1, yard floor y2 (stand y3). Tower: stone base y3..7, spruce deck y8, cab y9..11, roof y12..14.
// Waystone goes on the yard floor at block (9,3,12), just south of the tower door.
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Deep_Forest_Ranger_Lookout_Tower';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 19, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1, DECK = 8;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  cobble: blk('cobblestone'), dirt: blk('dirt'), mossy: blk('mossy_cobblestone'), grass: blk('grass_block'), path: blk('grass_path'), coarse: blk('coarse_dirt'),
  bricks: blk('stone_bricks'), mbricks: blk('mossy_stone_bricks'), smooth: blk('smooth_stone'), spruce: blk('spruce_planks'), podzol: blk('podzol'),
  craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  slab: blk('spruce_slab', { 'minecraft:vertical_half': 'bottom' }), cauldron: blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }),
};
const log = (axis, kind = 'spruce_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'spruce_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const SFENCE = { name: 'spruce_fence', pending: true };
const PANE = { name: 'glass_pane', pending: true };
const BARS = { name: 'iron_bars', pending: true };
const WALL = { name: 'stone_brick_wall', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const banner = (x, y, z, face) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
};
const bed = (x, y, z, dir) => {
  const D = { south: 0, west: 1, north: 2, east: 3 }[dir], [dx, dz] = { south: [0, 1], west: [-1, 0], north: [0, -1], east: [1, 0] }[dir];
  for (const [ox, oz, head] of [[0, 0, 0], [dx, dz, 1]]) {
    set(x + ox, y, z + oz, blk('bed', { direction: D, head_piece_bit: head, occupied_bit: 0 }));
    S.entity(x + ox, y, z + oz, { id: 'Bed', nbt: { color: T.byte(11) } });
  }
};
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;
// a square ring of cells at Chebyshev radius r around (cx,cz), each tagged with the side it faces
const ringCells = (cx, cz, r) => { const out = []; for (let x = cx - r; x <= cx + r; x++) for (let z = cz - r; z <= cz + r; z++) {
  if (Math.max(Math.abs(x - cx), Math.abs(z - cz)) !== r) continue;
  const side = z === cz - r ? 'north' : z === cz + r ? 'south' : x === cx - r ? 'west' : 'east';
  out.push([x, z, side]); } return out; };
const INWARD = { north: 'south', south: 'north', west: 'east', east: 'west' };

// ---------- FOUNDATION + YARD ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const edge = x <= 1 || x >= SX - 2 || z <= 1 || z >= SZ - 2;
  const stone = edge ? (hash(x, z) % 4 === 0 ? B.mbricks : B.bricks) : B.dirt;
  set(x, 0, z, stone); set(x, 1, z, stone);
  set(x, FLOOR, z, hash(x, z) % 29 === 0 ? B.coarse : hash(x, z) % 29 === 1 ? B.podzol : B.grass);
}
for (const x of range(8, 10)) for (const z of range(8, 20)) set(x, FLOOR, z, B.path); // gate -> plaza -> door

// ---------- YARD FENCE (spruce) + gate arch south ----------
for (let x = 0; x < SX; x++) { set(x, Y, 0, SFENCE); if (x < 7 || x > 11) set(x, Y, 19, SFENCE); }
for (let z = 0; z <= 19; z++) { set(0, Y, z, SFENCE); set(18, Y, z, SFENCE); }
for (const x of [7, 11]) { for (const y of range(Y, Y + 2)) set(x, y, 19, B.bricks); set(x, Y + 3, 19, B.lantern); }
for (const x of range(8, 10)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, B.bricks); }
banner(9, Y + 2, 20, 'south');
sign(12, Y, 20, 'south', 'EXPEDITION CAMP\n#03C');
for (const [x, z] of [[0, 0], [18, 0], [0, 19], [18, 19], [0, 6], [18, 6], [0, 13], [18, 13], [4, 19], [14, 19], [5, 0], [13, 0]]) set(x, Y + 1, z, B.lantern);

// ---------- TOWER BASE (stone bricks, x7..11 z3..7, y3..7) ----------
const TX = 9, TZ = 5;
for (const [x, z] of [...ringCells(TX, TZ, 2)]) for (let y = Y; y < DECK; y++) {
  const corner = Math.abs(x - TX) === 2 && Math.abs(z - TZ) === 2;
  set(x, y, z, corner ? B.mbricks : (hash(x, y * 7 + z) % 5 === 0 ? B.mbricks : B.bricks));
}
for (const [x, z] of [[7, 5], [11, 5]]) set(x, 5, z, BARS); // barred windows (the north wall carries the ladder)
// door (south wall, facing the yard + plaza)
set(TX, Y, 7, blk('spruce_door', { 'minecraft:cardinal_direction': 'south', door_hinge_bit: 0, open_bit: 0, upper_block_bit: 0 }));
set(TX, Y + 1, 7, blk('spruce_door', { 'minecraft:cardinal_direction': 'south', door_hinge_bit: 0, open_bit: 0, upper_block_bit: 1 }));
for (const x of range(8, 10)) for (const z of range(4, 6)) set(x, FLOOR, z, B.spruce); // floor inside
// inside: ladder on the north wall up through the deck, 2 beds, hanging lantern
for (let y = Y; y <= DECK; y++) set(TX, y, 4, blk('ladder', { facing_direction: 3 }));
bed(8, Y, 6, 'north'); bed(10, Y, 6, 'north');
set(TX, DECK - 1, 6, B.hanging);
// stone brick brackets under the deck overhang (upside-down stairs)
for (const [x, z, side] of ringCells(TX, TZ, 3)) set(x, DECK - 1, z, stair(INWARD[side], 'stone_brick_stairs', 1));

// ---------- DECK (spruce, y8, x5..13 z1..9) with railing ----------
for (let x = TX - 4; x <= TX + 4; x++) for (let z = TZ - 4; z <= TZ + 4; z++) if (!(x === TX && z === 4)) set(x, DECK, z, B.spruce);
for (const [x, z] of ringCells(TX, TZ, 4)) set(x, DECK + 1, z, SFENCE);
for (const [x, z] of [[5, 1], [13, 1], [5, 9], [13, 9]]) set(x, DECK + 2, z, B.lantern);
for (const [x, z] of [[5, 1], [13, 1], [5, 9], [13, 9]]) set(x, DECK - 1, z, B.hanging); // lanterns hanging under the deck corners

// ---------- LOOKOUT CAB (x7..11 z3..7, y9..11): log corners, plank sill, glass all round ----------
for (const [x, z] of ringCells(TX, TZ, 2)) {
  const corner = Math.abs(x - TX) === 2 && Math.abs(z - TZ) === 2;
  for (let y = DECK + 1; y <= DECK + 3; y++) set(x, y, z, corner ? log('y') : y === DECK + 1 ? B.spruce : PANE);
}
S.clear(TX, DECK + 1, 7); S.clear(TX, DECK + 2, 7); // doorway onto the balcony
set(8, DECK + 1, 4, blk('chest', { 'minecraft:cardinal_direction': 'east' })); S.container('Chest', 8, DECK + 1, 4);
set(10, DECK + 1, 4, B.craft);
set(8, DECK + 1, 6, stair('west')); set(10, DECK + 1, 6, stair('east')); // lookout stools

// ---------- ROOF: hipped spruce pyramid y12..14, lanterns on every eave corner + one on the peak ----------
for (const [x, z, side] of ringCells(TX, TZ, 3)) set(x, 12, z, stair(INWARD[side]));
for (const [x, z] of ringCells(TX, TZ, 2)) set(x, 12, z, B.spruce);
for (const [x, z, side] of ringCells(TX, TZ, 2)) set(x, 13, z, stair(INWARD[side]));
for (const [x, z] of ringCells(TX, TZ, 1)) set(x, 13, z, B.spruce);
set(TX, 13, TZ, B.spruce);
for (const [x, z] of ringCells(TX, TZ, 1)) set(x, 14, z, B.slab);
set(TX, 14, TZ, B.lantern);
for (const [x, z] of [[6, 2], [12, 2], [6, 8], [12, 8]]) set(x, 11, z, B.hanging); // eave lanterns around the cab
set(TX, 12, TZ, B.hanging); // inside the cab, under the peak

// ---------- WAYSTONE PLAZA in the yard by the tower door (5x5, x7..11, z10..14; centre 3x3 x8..10 z11..13 AIR) ----------
for (const x of range(7, 11)) for (const z of range(10, 14)) {
  const center = x >= 8 && x <= 10 && z >= 11 && z <= 13;
  set(x, FLOOR, z, center ? B.smooth : ((x + z) % 2 ? B.mbricks : B.bricks));
}
for (const [x, z] of [[7, 10], [11, 10], [7, 14], [11, 14]]) { set(x, Y, z, WALL); set(x, Y + 1, z, B.lantern); }
sign(12, Y, 15, 'south', 'WAYSTONE\nCAMP #03C');

// ---------- YARD: campfire (west), ranger's workshop (east), rain barrel ----------
for (const x of range(2, 4)) for (const z of range(11, 13)) set(x, FLOOR, z, B.cobble);
set(3, Y, 12, B.campfire);
set(3, Y, 10, stair('north')); set(1, Y, 12, stair('west')); set(5, Y, 12, stair('east')); set(3, Y, 14, stair('south'));
// workshop lean-to against the east fence: stone brick floor, log posts, spruce slab roof
for (const x of range(14, 17)) for (const z of range(10, 13)) set(x, FLOOR, z, B.bricks);
for (const [x, z] of [[14, 10], [14, 13]]) for (let y = Y; y <= Y + 2; y++) set(x, y, z, log('y'));
for (const x of range(14, 17)) for (const z of range(10, 13)) set(x, Y + 3, z, B.slab);
set(17, Y, 10, blk('smoker', { 'minecraft:cardinal_direction': 'west' })); S.container('Smoker', 17, Y, 10);
set(17, Y, 11, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 17, Y, 11);
set(17, Y, 12, B.hay); set(16, Y, 13, log('x')); set(17, Y, 13, log('x'));
set(15, Y + 2, 11, B.hanging);
set(15, Y, 16, B.cauldron); // rain barrel
set(4, Y, 16, log('y', 'stripped_spruce_log')); // chopping block
for (const [x, z] of [[4, 5], [14, 5], [3, 17], [15, 3]]) { set(x, Y, z, SFENCE); set(x, Y + 1, z, B.lantern); } // yard lamp posts
for (const [x, z] of [[2, 3], [3, 2], [16, 16], [2, 7]]) set(x, Y, z, hash(x, z) % 2 ? blk('azalea') : blk('flowering_azalea'));

// ---------- connections + corners + write ----------
S.resolveConnections(new Set(['spruce_log', 'stripped_spruce_log', 'stone_bricks', 'mossy_stone_bricks', 'grass_block', 'spruce_planks', 'cobblestone',
  'smooth_stone', 'crafting_table', 'smoker', 'barrel', 'hay_block', 'chest', 'coarse_dirt', 'podzol']));
console.log('stair corners set:', S.resolveStairCorners());
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
