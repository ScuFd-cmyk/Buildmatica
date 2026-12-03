// Expedition Mini Camp #03B: Deep_Forest_Hollow_Log_Lodge -> Bedrock .mcstructure
// 21 x 15 x 21. Foundation skirt y0..1, floor y2 (stand y3). Waystone goes on the floor at block (10,3,14).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Deep_Forest_Hollow_Log_Lodge';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  cobble: blk('cobblestone'), dirt: blk('dirt'), mossy: blk('mossy_cobblestone'), grass: blk('grass_block'), path: blk('grass_path'),
  bricks: blk('stone_bricks'), mbricks: blk('mossy_stone_bricks'), smooth: blk('smooth_stone'), spruce: blk('spruce_planks'),
  moss: blk('moss_block'), carpet: blk('moss_carpet'), podzol: blk('podzol'), azalea: blk('azalea'), fazalea: blk('flowering_azalea'),
  redShroom: blk('red_mushroom'), brownShroom: blk('brown_mushroom'), shroomlight: blk('shroomlight'),
  cap: blk('red_mushroom_block', { huge_mushroom_bits: 14 }), stem: blk('mushroom_stem', { huge_mushroom_bits: 15 }),
  craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  water: blk('water', { liquid_depth: 0 }),
};
const log = (axis, kind = 'spruce_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'spruce_stairs') => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const WALL = { name: 'cobblestone_wall', pending: true };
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
// small mushroom lamp: stem post, shroomlight, red cap
const shroomLamp = (x, z, h = 2) => { for (let y = Y; y < Y + h; y++) set(x, y, z, B.stem); set(x, Y + h, z, B.shroomlight); set(x, Y + h + 1, z, B.cap); };
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

// ---------- FOUNDATION + GROUND ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const edge = x <= 1 || x >= SX - 2 || z <= 1 || z >= SZ - 2;
  const stone = edge ? (hash(x, z) % 3 === 0 ? B.mossy : B.cobble) : B.dirt;
  set(x, 0, z, stone); set(x, 1, z, stone); set(x, FLOOR, z, B.grass);
}
for (const x of range(9, 11)) for (const z of range(17, 20)) set(x, FLOOR, z, B.path); // gate -> plaza

// ---------- PERIMETER: cobblestone wall, stone brick gate arch south ----------
for (let x = 0; x < SX; x++) { set(x, Y, 0, WALL); if (x < 8 || x > 12) set(x, Y, 19, WALL); }
for (let z = 0; z <= 19; z++) { set(0, Y, z, WALL); set(20, Y, z, WALL); }
for (const x of [8, 12]) { for (const y of range(Y, Y + 2)) set(x, y, 19, B.mbricks); set(x, Y + 3, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, B.bricks); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#03B');
for (const [x, z] of [[0, 0], [20, 0], [0, 19], [20, 19], [5, 0], [15, 0], [0, 6], [20, 13], [0, 13], [4, 19], [16, 19]]) set(x, Y + 1, z, B.lantern);

// ---------- THE HOLLOW LOG (lies north-south, x7..13, z1..11; closed stump end north, open end south) ----------
const LCX = 10, LCY = 4.5, LZ0 = 1, LZ1 = 11;
const ring = (x, y) => Math.hypot(x - LCX, y - LCY);
for (let z = LZ0; z <= LZ1; z++) for (let x = 6; x <= 14; x++) for (let y = FLOOR; y <= 9; y++) {
  const d = ring(x, y);
  if (d > 3.6) continue;
  if (z === LZ0) { set(x, y, z, d > 3.0 ? log('z') : log('z', 'stripped_spruce_log')); continue; } // stump end: end-grain rings
  if (d >= 3.0) set(x, y, z, log('z'));                         // bark
  else if (d >= 2.5) set(x, y, z, log('z', 'stripped_spruce_log')); // pale inner wood
  else if (y === FLOOR) set(x, y, z, B.spruce);                  // flat plank floor inside
  else S.clear(x, y, z);
}
// shroomlights set into the ceiling + a moss runner
for (const z of [3, 6, 9]) set(LCX, 7, z, B.shroomlight);
// inside: 2 beds against the walls, chest at the stump end, cook nook near the mouth
bed(9, Y, 4, 'north'); bed(11, Y, 4, 'north');
set(10, Y, 2, blk('chest', { 'minecraft:cardinal_direction': 'south' })); S.container('Chest', 10, Y, 2);
set(9, Y, 8, B.craft);
set(11, Y, 8, blk('smoker', { 'minecraft:cardinal_direction': 'west' })); S.container('Smoker', 11, Y, 8);
set(9, Y, 9, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 9, Y, 9);
for (const z of range(5, 10)) if (!S.get(10, Y, z) || S.get(10, Y, z).name === 'air') set(10, Y, z, B.carpet);
// moss creeping over the top of the log
for (let z = LZ0 + 1; z <= LZ1; z++) for (let x = 7; x <= 13; x++) {
  let top = -1; for (let y = 9; y >= FLOOR; y--) if (S.get(x, y, z) && S.get(x, y, z).name !== 'air') { top = y; break; }
  if (top >= 6 && hash(x, z) % 3 !== 0) set(x, top + 1, z, B.carpet);
}

set(10, 9, 3, B.lantern); set(10, 9, 9, B.lantern); // lanterns on the log's back

// ---------- WAYSTONE PLAZA at the log's open end (5x5, x8..12, z12..16; centre 3x3 x9..11 z13..15 AIR) ----------
for (const x of range(8, 12)) for (const z of range(12, 16)) {
  const center = x >= 9 && x <= 11 && z >= 13 && z <= 15;
  set(x, FLOOR, z, center ? B.smooth : ((x + z) % 2 ? B.mbricks : B.bricks));
}
for (const [x, z] of [[8, 12], [12, 12], [8, 16], [12, 16]]) { set(x, Y, z, WALL); set(x, Y + 1, z, B.lantern); }
sign(13, Y, 17, 'south', 'WAYSTONE\nCAMP #03B');

// ---------- GIANT GLOWING MUSHROOM (east, stem at 16,5; cap 7x7 at y11..12 with a shroomlight underside) ----------
const MX = 16, MZ = 5, CAPY = 12;
for (let y = Y; y <= CAPY - 1; y++) set(MX, y, MZ, B.stem);
set(MX + 1, Y, MZ, B.stem); set(MX, Y, MZ + 1, B.stem); // flared foot
for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
  const a = Math.abs(dx), b = Math.abs(dz);
  if (a === 3 && b === 3) continue;
  const x = MX + dx, z = MZ + dz;
  if (a <= 2 && b <= 2) { set(x, CAPY + 1, z, B.cap); set(x, CAPY, z, dx === 0 && dz === 0 ? B.stem : B.shroomlight); } // top + glowing gills
  else { set(x, CAPY, z, B.cap); set(x, CAPY - 1, z, B.cap); } // rim drooping one block
}
for (const [dx, dz] of [[-2, -1], [2, 1], [-1, 2], [1, -2]]) set(MX + dx, CAPY + 1, MZ + dz, B.shroomlight); // glowing spots on the cap
set(MX, CAPY + 2, MZ, B.cap); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(MX + dx, CAPY + 2, MZ + dz, B.cap); // domed crown

// ---------- MOSSY GARDEN (west side + around the mushroom) ----------
const garden = [[2, 6, 2, 10], [14, 19, 1, 10]];
for (const [x0, x1, z0, z1] of garden) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
  if (S.get(x, Y, z) && S.get(x, Y, z).name !== 'air') continue;
  const h = hash(x, z) % 10;
  set(x, FLOOR, z, h < 6 ? B.moss : h < 8 ? B.podzol : B.grass);
  if (h === 0) set(x, Y, z, B.carpet);
}
for (const [x, z] of [[3, 3], [5, 8], [2, 9], [18, 9], [19, 2]]) set(x, Y, z, hash(x, z) % 2 ? B.fazalea : B.azalea);
for (const [x, z, red] of [[4, 5, 1], [3, 7, 0], [6, 3, 1], [15, 9, 0], [18, 7, 1], [14, 2, 0]]) { set(x, FLOOR, z, B.podzol); set(x, Y, z, red ? B.redShroom : B.brownShroom); }
set(4, FLOOR, 2, B.water); set(5, FLOOR, 2, B.water); // little moss pool
// mushroom lamps
for (const [x, z, h] of [[2, 5, 2], [6, 10, 1], [14, 10, 2], [19, 5, 1], [6, 17, 2], [15, 17, 2], [3, 12, 1], [18, 13, 1]]) shroomLamp(x, z, h);

// ---------- CAMPFIRE (south-west) + bench (south-east) ----------
for (const x of range(3, 5)) for (const z of range(14, 16)) set(x, FLOOR, z, B.cobble);
set(4, Y, 15, B.campfire);
set(4, Y, 13, stair('north')); set(2, Y, 15, stair('west')); set(6, Y, 15, stair('east')); set(4, Y, 17, stair('south'));
for (const x of range(15, 17)) set(x, Y, 14, log('x', 'stripped_spruce_log'));
set(18, Y, 15, B.hay); set(17, Y, 16, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 17, Y, 16);

// ---------- connections + write ----------
S.resolveConnections(new Set(['spruce_log', 'stripped_spruce_log', 'stone_bricks', 'mossy_stone_bricks', 'cobblestone', 'mossy_cobblestone', 'grass_block',
  'moss_block', 'podzol', 'mushroom_stem', 'shroomlight', 'red_mushroom_block', 'crafting_table', 'smoker', 'barrel', 'hay_block', 'chest']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
