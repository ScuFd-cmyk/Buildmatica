// Expedition Mini Camp #02C: Riverside_Ferry_Raft_Island_Camp -> Bedrock .mcstructure
// 17 x 15 x 21. North strip (z0..4) is the shore; the rest is water: dirt bed y0, water y1.
// Shore: skirt y0..1, grass floor y2. Walkway + raft decks at y2 floating on the water. You stand at y3.
// Waystone goes on the raft floor at block (8,3,14).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Riverside_Ferry_Raft_Island_Camp';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 17, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1, SHORE = 5; // z >= SHORE is water
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  cobble: blk('cobblestone'), dirt: blk('dirt'), mossy: blk('mossy_cobblestone'), grass: blk('grass_block'), path: blk('grass_path'),
  smooth: blk('smooth_stone'), planks: blk('oak_planks'), spruce: blk('spruce_planks'), white: blk('white_wool'), blue: blk('blue_wool'),
  water: blk('water', { liquid_depth: 0 }), craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
};
const log = (axis, kind = 'oak_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'spruce_stairs') => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const OFENCE = { name: 'oak_fence', pending: true };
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

// raft x1..15, z9..19 (log ring + plank core); walkway x6..10 z5..8 (walk x7..9)
const RX0 = 1, RX1 = 15, RZ0 = 9, RZ1 = 19;
const onRaft = (x, z) => x >= RX0 && x <= RX1 && z >= RZ0 && z <= RZ1;
const onWalk = (x, z) => x >= 6 && x <= 10 && z >= SHORE && z < RZ0;

// ---------- SHORE + WATER ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  if (z < SHORE) {
    const edge = x === 0 || x === SX - 1 || z === 0 || z === SHORE - 1;
    const stone = edge ? ((x * 7 + z * 13) % 5 === 0 ? B.mossy : B.cobble) : B.dirt;
    set(x, 0, z, stone); set(x, 1, z, stone); set(x, FLOOR, z, B.grass);
    continue;
  }
  set(x, 0, z, B.dirt); set(x, 1, z, B.water);
  if (onRaft(x, z)) {
    const ringX = x === RX0 || x === RX1, ringZ = z === RZ0 || z === RZ1;
    set(x, FLOOR, z, ringX ? log('z', 'spruce_log') : ringZ ? log('x', 'spruce_log') : B.planks);
  } else if (onWalk(x, z)) set(x, FLOOR, z, x === 6 || x === 10 ? log('z', 'spruce_log') : B.spruce);
}
for (const x of range(7, 9)) for (const z of range(0, SHORE - 1)) set(x, FLOOR, z, B.path); // shore path to the gate

// ---------- WALKWAY: gate arch at the shore end + railings ----------
for (const x of range(7, 9)) { set(x, Y, SHORE, blk('fence_gate', { 'minecraft:cardinal_direction': 'north', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, SHORE, log('x')); }
for (const x of [6, 10]) {
  for (const y of range(Y, Y + 2)) set(x, y, SHORE, log('y'));
  set(x, Y + 3, SHORE, B.lantern);
  for (const z of range(SHORE + 1, RZ0)) set(x, Y, z, OFENCE);
  set(x, Y + 1, RZ0 - 1, B.lantern);
}
banner(8, Y + 2, SHORE - 1, 'north');
sign(11, Y, SHORE - 1, 'north', 'EXPEDITION CAMP\n#02C');
// shore lamp posts (the shore is outside the camp but lit)
for (const x of [3, 13]) { set(x, Y, 2, SFENCE); set(x, Y + 1, 2, B.lantern); }

// ---------- RAFT RAILINGS (all the way round; the walkway joins at x7..9) ----------
for (let x = RX0; x <= RX1; x++) { if (x < 7 || x > 9) set(x, Y, RZ0, OFENCE); set(x, Y, RZ1, OFENCE); }
for (let z = RZ0; z <= RZ1; z++) { set(RX0, Y, z, OFENCE); set(RX1, Y, z, OFENCE); }
for (const [x, z] of [[RX0, RZ0], [RX1, RZ0], [RX0, RZ1], [RX1, RZ1], [RX0, 14], [RX1, 14], [4, RZ1], [12, RZ1], [4, RZ0], [12, RZ0]]) set(x, Y + 1, z, B.lantern);

// ---------- WAYSTONE PLAZA (5x5, x6..10, z12..16; centre 3x3 x7..9 z13..15 stays AIR) ----------
for (const x of range(6, 10)) for (const z of range(12, 16)) {
  const center = x >= 7 && x <= 9 && z >= 13 && z <= 15;
  set(x, FLOOR, z, center ? B.smooth : B.spruce);
}
for (const [x, z] of [[6, 12], [10, 12], [6, 16], [10, 16]]) { set(x, Y, z, OFENCE); set(x, Y + 1, z, B.lantern); }
sign(10, Y, 11, 'north', 'WAYSTONE\nCAMP #02C');

// ---------- TENT (west, x2..5 z11..16): wool A-frame, 2 beds, open to the south ----------
for (const z of range(11, 16)) {
  for (const y of [Y, Y + 1]) { set(2, y, z, B.white); set(5, y, z, B.white); }
  set(3, Y + 2, z, z % 2 ? B.blue : B.white); set(4, Y + 2, z, z % 2 ? B.white : B.blue);
}
for (const x of [3, 4]) for (const y of [Y, Y + 1]) set(x, y, 11, B.white); // closed back
bed(3, Y, 13, 'north'); bed(4, Y, 13, 'north');
set(3, Y + 1, 15, B.hanging);
// supplies south of the tent
set(2, Y, 18, B.hay); set(3, Y, 18, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 3, Y, 18);
set(2, Y + 1, 18, B.lantern);

// ---------- COOK + CAMPFIRE CORNER (east) ----------
set(14, Y, 11, B.craft);
set(14, Y, 12, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 14, Y, 12);
set(14, Y, 13, blk('chest', { 'minecraft:cardinal_direction': 'west' })); S.container('Chest', 14, Y, 13);
set(14, Y, 14, B.hay);
for (const x of range(12, 14)) for (const z of range(16, 18)) set(x, FLOOR, z, B.cobble); // stone hearth on the raft
set(13, Y, 17, B.campfire);
set(12, Y, 17, stair('west')); set(14, Y, 17, stair('east')); set(13, Y, 16, stair('north'));

// ---------- LANDMARK: mast with a wool banner sail (behind the plaza, seen straight down the walkway) ----------
const MX = 8, MZ = 18, SZ_ = 17;
for (let y = Y; y <= 13; y++) set(MX, y, MZ, log('y', 'stripped_spruce_log'));
set(MX, 14, MZ, B.lantern);
for (let x = 4; x <= 12; x++) set(x, 12, SZ_, SFENCE); // yard
for (const x of [4, 12]) set(x, 11, SZ_, B.hanging);
// sail x5..11, y5..11 (7x7, bottom edge above head height): white field, blue border, blue roundel - the expedition banner
for (let x = 5; x <= 11; x++) for (let y = 5; y <= 11; y++) {
  const border = x === 5 || x === 11 || y === 5 || y === 11;
  const roundel = (x === 8 && y >= 7 && y <= 9) || (y === 8 && x >= 7 && x <= 9);
  set(x, y, SZ_, border || roundel ? B.blue : B.white);
}
banner(MX, 9, MZ + 1, 'south'); // real banner on the back of the mast, seen from the water

// ---------- connections + write ----------
S.resolveConnections(new Set(['oak_log', 'spruce_log', 'stripped_spruce_log', 'cobblestone', 'mossy_cobblestone', 'grass_block', 'oak_planks', 'spruce_planks',
  'white_wool', 'blue_wool', 'smooth_stone', 'crafting_table', 'furnace', 'barrel', 'hay_block', 'chest']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
