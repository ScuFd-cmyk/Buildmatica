// Expedition Mini Camp #03A: Deep_Forest_Great_Trunk_Treehouse -> Bedrock .mcstructure
// 21 x 15 x 21. Foundation skirt y0..1, ground floor y2 (stand y3). Tree platform floor y7 (stand y8).
// Waystone goes on the ground at block (10,3,12), right at the foot of the trunk.
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Deep_Forest_Great_Trunk_Treehouse';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1, PF = 7; // PF = platform floor
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  cobble: blk('cobblestone'), dirt: blk('dirt'), mossy: blk('mossy_cobblestone'), grass: blk('grass_block'), path: blk('grass_path'),
  bricks: blk('stone_bricks'), mbricks: blk('mossy_stone_bricks'), smooth: blk('smooth_stone'), spruce: blk('spruce_planks'), coarse: blk('coarse_dirt'),
  craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  leaf: blk('dark_oak_leaves', { persistent_bit: 1, update_bit: 0 }),
};
const log = (axis, kind = 'dark_oak_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'spruce_stairs') => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const WALL = { name: 'stone_brick_wall', pending: true };
const SFENCE = { name: 'spruce_fence', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const banner = (x, y, z, face) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
};
const bed = (x, y, z, dir) => { // (x,z) = foot, head one block toward dir
  const D = { south: 0, west: 1, north: 2, east: 3 }[dir], [dx, dz] = { south: [0, 1], west: [-1, 0], north: [0, -1], east: [1, 0] }[dir];
  for (const [ox, oz, head] of [[0, 0, 0], [dx, dz, 1]]) {
    set(x + ox, y, z + oz, blk('bed', { direction: D, head_piece_bit: head, occupied_bit: 0 }));
    S.entity(x + ox, y, z + oz, { id: 'Bed', nbt: { color: T.byte(11) } });
  }
};
const hangChain = (x, z, yTop, yLamp) => { for (let y = yLamp + 1; y <= yTop; y++) set(x, y, z, B.chain); set(x, yLamp, z, B.hanging); };

// ---------- FOUNDATION + GROUND ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const edge = x <= 1 || x >= SX - 2 || z <= 1 || z >= SZ - 2;
  const stone = edge ? ((x * 7 + z * 13) % 4 === 0 ? B.mbricks : B.bricks) : B.dirt;
  set(x, 0, z, stone); set(x, 1, z, stone);
  set(x, FLOOR, z, ((x * 73856093) ^ (z * 19349663)) % 17 === 0 ? B.coarse : B.grass); // sparse, irregular coarse-dirt patches
}
for (const x of range(9, 11)) for (const z of range(15, 20)) set(x, FLOOR, z, B.path); // gate -> plaza
for (const z of range(7, 9)) for (const x of range(5, 8)) set(x, FLOOR, z, B.path);    // to the stair foot

// ---------- PERIMETER: stone brick wall, gate arch south ----------
for (let x = 0; x < SX; x++) { set(x, Y, 0, WALL); if (x < 8 || x > 12) set(x, Y, 19, WALL); }
for (let z = 0; z <= 19; z++) { set(0, Y, z, WALL); set(20, Y, z, WALL); }
for (const x of [8, 12]) { for (const y of range(Y, Y + 2)) set(x, y, 19, B.bricks); set(x, Y + 3, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, B.bricks); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#03A');
for (const [x, z] of [[0, 0], [20, 0], [0, 19], [20, 19], [5, 0], [15, 0], [0, 6], [20, 6], [0, 13], [20, 13], [4, 19], [16, 19]]) set(x, Y + 1, z, B.lantern);

// ---------- GREAT TRUNK (3x3 dark oak, x9..11 z4..6, up into the canopy) + roots ----------
for (const x of range(9, 11)) for (const z of range(4, 6)) for (let y = Y; y <= 12; y++) set(x, y, z, log('y'));
set(8, Y, 4, log('x')); set(7, Y, 4, log('x')); set(10, Y, 3, log('z')); set(10, Y, 2, log('z')); set(8, Y, 6, log('x'));

// ---------- PLATFORM (spruce, floor y7, x5..15 z1..9) on log posts ----------
const onPlat = (x, z) => x >= 5 && x <= 15 && z >= 1 && z <= 9 && !(x >= 9 && x <= 11 && z >= 4 && z <= 6);
const HOLE = [[10, 7], [11, 7], [12, 7]]; // open above the upper stair steps
for (let x = 5; x <= 15; x++) for (let z = 1; z <= 9; z++) if (onPlat(x, z) && !HOLE.some(([hx, hz]) => hx === x && hz === z)) set(x, PF, z, B.spruce);
for (const [x, z] of [[5, 1], [15, 1], [5, 9], [15, 9], [5, 5], [15, 5]]) for (let y = Y; y < PF; y++) set(x, y, z, log('y', 'oak_log'));
// platform railing (spruce fence) all round its edge + around the stair opening
for (let x = 5; x <= 15; x++) { set(x, PF + 1, 1, SFENCE); set(x, PF + 1, 9, SFENCE); }
for (let z = 1; z <= 9; z++) { set(5, PF + 1, z, SFENCE); set(15, PF + 1, z, SFENCE); }
for (const [x, z] of [[9, 7], [10, 8], [11, 8], [12, 8], [13, 7]]) set(x, PF + 1, z, SFENCE);
for (const [x, z] of [[5, 1], [15, 1], [5, 9], [15, 9], [5, 5], [15, 5], [10, 9]]) set(x, PF + 2, z, B.lantern);

// ---------- SPIRAL STAIR around the trunk (south side east-bound, then up the east side) ----------
// steps y3..y6 along z7 (x8..11), landing (12,6,7), last step (12,7,6) lands on the platform
const STEPS = [[8, 3, 7, 'east'], [9, 4, 7, 'east'], [10, 5, 7, 'east'], [11, 6, 7, 'east'], [12, 7, 6, 'north']];
for (const [x, y, z, back] of STEPS) set(x, y, z, stair(back, 'stone_brick_stairs'));
set(12, 6, 7, B.bricks); // landing
// balustrade: stone brick wall under the outer edge of each step with a fence rail on top
for (const [x, y] of [[8, 3], [9, 4], [10, 5], [11, 6], [12, 6]]) { for (let yy = Y; yy <= y; yy++) set(x, yy, 8, B.bricks); if (y + 1 < PF) set(x, y + 1, 8, SFENCE); }
for (let yy = Y; yy <= 6; yy++) set(13, yy, 7, B.bricks);
for (let yy = Y; yy <= 6; yy++) set(13, yy, 6, B.bricks);

// ---------- TREEHOUSE ON THE PLATFORM: 2 beds, chest, crafting table ----------
bed(6, PF + 1, 4, 'north'); bed(7, PF + 1, 4, 'north');
set(6, PF + 1, 6, blk('chest', { 'minecraft:cardinal_direction': 'east' })); S.container('Chest', 6, PF + 1, 6);
set(14, PF + 1, 2, B.craft);
set(14, PF + 1, 3, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 14, PF + 1, 3);
set(6, PF + 1, 8, stair('west')); set(8, PF + 1, 2, stair('north')); // lookout seats

// ---------- CANOPY (persistent dark oak leaves y11..13) + LANTERN CROWN ----------
const CX = 10, CZ = 5;
for (let x = 0; x < SX; x++) for (let z = 0; z <= 9; z++) {
  const d = Math.hypot(x - CX, (z - CZ) * 1.15);
  const trunk = x >= 9 && x <= 11 && z >= 4 && z <= 6;
  if (d <= 7.2 && !trunk) set(x, 11, z, B.leaf);
  if (d <= 5.6 && !trunk) set(x, 12, z, B.leaf);
  if (d <= 3.6) set(x, 13, z, B.leaf);
}
const crown = [];
for (const [x, z] of [[10, 2], [13, 5], [10, 8], [7, 5], [8, 3], [12, 3], [12, 7], [8, 7], [10, 5]]) { set(x, 14, z, B.lantern); crown.push([x, z]); }
// lanterns hung from the canopy over the platform and around its rim
for (const [x, z] of [[7, 2], [13, 2], [7, 8], [13, 8], [4, 5], [16, 5]]) set(x, 10, z, B.hanging);

// ---------- UNDER THE PLATFORM: lanterns on iron chains ----------
for (const [x, z] of [[7, 3], [13, 3], [14, 7], [7, 6]]) hangChain(x, z, PF - 1, 5);

// ---------- WAYSTONE PLAZA at the trunk's base (5x5, x8..12, z10..14; centre 3x3 x9..11 z11..13 stays AIR) ----------
for (const x of range(8, 12)) for (const z of range(10, 14)) {
  const center = x >= 9 && x <= 11 && z >= 11 && z <= 13;
  set(x, FLOOR, z, center ? B.smooth : ((x + z) % 2 ? B.mbricks : B.bricks));
}
for (const [x, z] of [[8, 10], [12, 10], [8, 14], [12, 14]]) { set(x, Y, z, WALL); set(x, Y + 1, z, B.lantern); }
sign(13, Y, 15, 'south', 'WAYSTONE\nCAMP #03A');

// ---------- GROUND CAMP: campfire (SW), smoker kitchen (SE) ----------
for (const x of range(3, 5)) for (const z of range(13, 15)) set(x, FLOOR, z, B.cobble);
set(4, Y, 14, B.campfire);
set(4, Y, 12, stair('north')); set(4, Y, 16, stair('south')); set(2, Y, 14, stair('west')); set(6, Y, 14, stair('east'));
for (const x of range(15, 18)) set(x, FLOOR, 13, B.bricks);
set(15, Y, 13, blk('smoker', { 'minecraft:cardinal_direction': 'south' })); S.container('Smoker', 15, Y, 13);
set(16, Y, 13, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 16, Y, 13);
set(17, Y, 13, B.hay); set(18, Y, 13, log('x', 'oak_log')); set(18, Y + 1, 13, B.lantern);
for (const [x, z] of [[3, 9], [17, 9], [4, 17], [16, 17]]) { set(x, Y, z, WALL); set(x, Y + 1, z, B.lantern); } // ground lamp posts

// ---------- connections + write ----------
S.resolveConnections(new Set(['dark_oak_log', 'oak_log', 'stone_bricks', 'mossy_stone_bricks', 'grass_block', 'coarse_dirt', 'spruce_planks', 'cobblestone',
  'smooth_stone', 'crafting_table', 'smoker', 'barrel', 'hay_block', 'chest', 'dark_oak_leaves']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
