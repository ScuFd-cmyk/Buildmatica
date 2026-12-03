// Expedition Mini Camp #07C: Frozen_Peaks_Ice_Crystal_Observatory -> Bedrock .mcstructure
// 21 x 15 x 21. An octagonal observatory (centre x10 z6, x5..15 z1..11): packed / blue ice walls on a spruce log frame, spruce ring beam at y7,
// a glass dome with spruce ribs up to y12 lit by lanterns, a telescope aimed through the dome. Snow terrace with the Waystone in front (z13..17),
// landmark: a tall ice-crystal spire (east). Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Frozen_Peaks_Ice_Crystal_Observatory';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const log = (axis, kind = 'spruce_log') => blk(kind, { pillar_axis: axis });
const B = {
  stone: blk('stone'), snow: blk('snow'), pIce: blk('packed_ice'), bIce: blk('blue_ice'), spruce: blk('spruce_planks'),
  glass: blk('glass'), lbGlass: blk('light_blue_stained_glass'), craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  chain: blk('iron_chain', { pillar_axis: 'y' }), campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }), carpet: blk('light_blue_carpet'),
  layer: blk('snow_layer', { height: 0, covered_bit: 0 }), slabTop: blk('spruce_slab', { 'minecraft:vertical_half': 'top' }),
};
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'spruce_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const FENCE = { name: 'spruce_fence', pending: true };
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

// ---------- GROUND ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  set(x, 0, z, B.stone); set(x, 1, z, hash(x, z) % 5 === 0 ? B.pIce : B.stone); set(x, FLOOR, z, B.snow);
}
for (let z = 12; z <= 19; z++) set(10, FLOOR, z, B.pIce); // packed ice path

// ---------- OBSERVATORY: octagon |dx|<=5, |dz|<=5, |dx|+|dz|<=7 ----------
const CX = 10, CZ = 6;
const inOct = (x, z, r = 5) => Math.abs(x - CX) <= r && Math.abs(z - CZ) <= r && Math.abs(x - CX) + Math.abs(z - CZ) <= r + 2;
const isWall = (x, z) => inOct(x, z) && !inOct(x, z, 4);
const isPost = (x, z) => { const a = Math.abs(x - CX), b = Math.abs(z - CZ); return (a === 5 && b === 2) || (a === 2 && b === 5); };
const r = y => Math.sqrt(5.5 ** 2 - (y - 7) ** 2); // dome radius per level
for (let x = CX - 5; x <= CX + 5; x++) for (let z = CZ - 5; z <= CZ + 5; z++) {
  if (!inOct(x, z)) continue;
  const dx = x - CX, dz = z - CZ;
  if (isWall(x, z)) {
    set(x, FLOOR, z, B.spruce);
    set(x, Y, z, log(Math.abs(dx) === 5 ? 'z' : Math.abs(dz) === 5 ? 'x' : 'y'));          // spruce sill
    for (let y = Y + 1; y <= Y + 3; y++) set(x, y, z, isPost(x, z) ? log('y') : y === Y + 2 && (dx === 0 || dz === 0) ? B.lbGlass : y === Y + 2 ? B.bIce : B.pIce);
    set(x, 7, z, isPost(x, z) ? log('y') : B.spruce);                                         // ring beam
  } else {
    set(x, FLOOR, z, (dx + dz) % 2 ? B.spruce : log('y', 'stripped_spruce_log'));
    if (Math.hypot(dx, dz) > r(8)) set(x, 7, z, B.spruce);
  }
  // glass dome with 4 spruce ribs
  const h = Math.hypot(dx, dz);
  for (let y = 8; y <= 12; y++) {
    const shell = y === 12 ? h <= r(12) : h <= r(y) && h > r(y + 1);
    if (shell) set(x, y, z, dx === 0 || dz === 0 ? B.spruce : B.glass);
  }
}
for (const [x, z] of [[CX, CZ]]) set(x, 13, z, B.lantern); // lantern atop the dome

// door (south) with a spruce porch
for (const y of [Y + 1, Y + 2]) S.clear(10, y, 11);
set(10, Y, 11, blk('spruce_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(10, Y + 1, 11, blk('spruce_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
set(10, Y + 2, 11, B.pIce);
for (const x of [9, 11]) { set(x, Y, 12, log('y')); set(x, Y + 1, 12, log('y')); set(x, Y + 2, 12, B.lantern); }
set(10, Y + 2, 12, B.slabTop);

// ---------- INSIDE ----------
// telescope: spruce pedestal, stepped stripped-log tube aimed north-up through the dome, light-blue glass lens
set(10, Y, 6, log('y', 'stripped_spruce_log')); set(10, Y + 1, 6, FENCE);
set(10, Y + 2, 6, log('z', 'stripped_spruce_log')); set(10, Y + 3, 5, log('z', 'stripped_spruce_log')); set(10, 7, 4, log('z', 'stripped_spruce_log'));
set(10, 8, 3, B.lbGlass); set(10, Y + 2, 7, stair('south', 'spruce_stairs', 1)); // eyepiece
for (const [x, z] of [[9, 7], [11, 7]]) set(x, Y, z, FENCE); // tripod legs
// stores and beds round the walls
bed(7, Y, 5, 'west'); bed(7, Y, 7, 'west');
set(6, Y, 6, B.carpet); set(7, Y, 6, B.carpet);
set(14, Y, 5, blk('chest', { 'minecraft:cardinal_direction': 'west' })); S.container('Chest', 14, Y, 5);
set(14, Y, 6, B.craft);
set(14, Y, 7, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 14, Y, 7);
set(13, Y, 3, blk('cartography_table'));
set(7, Y, 3, blk('lectern', { 'minecraft:cardinal_direction': 'south', powered_bit: 0 }));
set(13, Y, 9, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 13, Y, 9);
for (const [x, z] of [[8, 2], [12, 2], [7, 9], [6, 4], [14, 8]]) set(x, Y, z, B.lantern);
// lanterns hanging inside the dome
for (const [x, z] of [[8, 4], [12, 8], [8, 8], [12, 4]]) { set(x, 9, z, B.chain); set(x, 8, z, B.hanging); }
set(10, 11, 6, B.hanging);

// ---------- WAYSTONE PLAZA: snow terrace by the entrance (x8..12, z13..17) ----------
for (const x of range(8, 12)) for (const z of range(13, 17)) {
  const center = x >= 9 && x <= 11 && z >= 14 && z <= 16;
  set(x, FLOOR, z, center ? B.snow : (x + z) % 2 ? B.pIce : B.spruce);
}
for (const [x, z] of [[8, 13], [12, 13], [8, 17], [12, 17]]) { set(x, Y, z, log('y')); set(x, Y + 1, z, B.lantern); }
sign(13, Y, 13, 'south', 'WAYSTONE\nCAMP #07C');
// terrace edge: low spruce fence wings on the sides (open at front / back)
for (const z of [14, 16]) { set(7, Y, z, FENCE); set(13, Y, z, FENCE); }

// ---------- LANDMARK: ice-crystal spire (east yard, centre x17 z15) ----------
for (const x of range(16, 18)) for (const z of range(14, 16)) set(x, FLOOR, z, B.pIce);
for (let y = Y; y <= 13; y++) set(17, y, 15, y % 4 === 1 ? B.pIce : B.bIce);
for (const [x, z, top, mat] of [[16, 14, 7, B.pIce], [18, 16, 9, B.bIce], [18, 14, 5, B.bIce], [16, 16, 6, B.bIce], [17, 14, 10, B.pIce], [16, 15, 8, B.bIce], [18, 15, 11, B.pIce], [17, 16, 4, B.pIce]])
  for (let y = Y; y <= top; y++) set(x, y, z, mat);
set(17, 14, 15, B.lantern);
for (const [x, z] of [[15, 13], [19, 13], [15, 17], [19, 17]]) { set(x, Y, z, FENCE); set(x, Y + 1, z, B.lantern); }
// small crystal shards round the yard
for (const [x, z, h] of [[2, 2, 2], [18, 2, 3], [2, 11, 1], [18, 10, 2]]) { for (let y = Y; y < Y + h; y++) set(x, y, z, B.bIce); set(x, Y + h, z, B.lantern); }

// ---------- CAMPFIRE (west yard) ----------
set(4, Y, 15, B.campfire);
set(3, Y, 15, stair('west')); set(5, Y, 15, stair('east')); set(4, Y, 16, stair('south'));
set(2, Y, 13, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 2, Y, 13);
for (const [x, z] of [[2, 17], [6, 13]]) { set(x, Y, z, FENCE); set(x, Y + 1, z, B.lantern); }

// ---------- PERIMETER: spruce fence, gate south ----------
for (let i = 0; i <= 20; i++) for (const [x, z] of [[0, Math.min(i, 19)], [20, Math.min(i, 19)], [i, 0], [i, 19]]) {
  if (z === 19 && x >= 9 && x <= 11) continue;
  set(x, Y, z, FENCE);
}
for (const [x, z] of [[0, 0], [20, 0], [0, 19], [20, 19], [0, 7], [20, 7], [10, 0], [4, 19], [16, 19], [5, 0], [15, 0]]) set(x, Y + 1, z, B.lantern);
for (const x of [8, 12]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, log('y')); set(x, Y + 3, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, log('x')); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#07C');
for (const [x, z] of [[1, 5], [19, 4], [1, 9], [3, 18], [18, 18], [6, 1], [14, 1]]) if (!S.get(x, Y, z)) set(x, Y, z, B.layer);

S.resolveConnections(new Set(['stone', 'snow', 'packed_ice', 'blue_ice', 'spruce_planks', 'spruce_log', 'stripped_spruce_log', 'crafting_table', 'furnace', 'barrel', 'chest',
  'cartography_table', 'glass', 'light_blue_stained_glass']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
