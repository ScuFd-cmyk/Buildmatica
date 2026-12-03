// Expedition Mini Camp #02B: Riverside_Ferry_Covered_Bridge_Mill -> Bedrock .mcstructure
// 21 x 14 x 21. A 5-wide river runs north-south through the middle (x8..12): dirt/clay bed y0, water y1.
// Banks: foundation skirt y0..1, floor y2 (you stand at y3). Bridge deck y2. Waystone goes on the floor at block (4,3,10).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Riverside_Ferry_Covered_Bridge_Mill';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 14, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const RX0 = 8, RX1 = 12; // river
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  cobble: blk('cobblestone'), dirt: blk('dirt'), clay: blk('clay'), mossy: blk('mossy_cobblestone'), grass: blk('grass_block'), path: blk('grass_path'),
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
const PANE = { name: 'glass_pane', pending: true };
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
const isRiver = x => x >= RX0 && x <= RX1;

// ---------- GROUND: banks (skirt y0..1 + grass y2) and river (bed y0 + water y1) ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  if (isRiver(x)) { set(x, 0, z, (x * 3 + z * 5) % 4 === 0 ? B.clay : B.dirt); set(x, 1, z, B.water); continue; }
  const edge = x <= 1 || x >= SX - 2 || z <= 1 || z >= SZ - 2 || x === RX0 - 1 || x === RX1 + 1; // outer ring + river bank faces
  const stone = edge ? ((x * 7 + z * 13) % 5 === 0 ? B.mossy : B.cobble) : B.dirt;
  set(x, 0, z, stone); set(x, 1, z, stone); set(x, FLOOR, z, B.grass);
}
for (let x = 13; x <= 20; x++) for (const z of range(9, 11)) set(x, FLOOR, z, B.path); // gate -> bridge

// ---------- PERIMETER FENCE (banks only; the river runs out under nothing at z0 / z20, behind the bank railings) ----------
const rail = (x, z) => set(x, Y, z, OFENCE);
for (const z of range(0, 20)) rail(0, z);                                    // west
for (const z of range(0, 20)) if (z < 9 || z > 11) rail(19, z);               // east (gate z9..11)
for (const x of [...range(0, 7), ...range(13, 19)]) { rail(x, 0); rail(x, 20); } // north + south, banks only
// river railings along both banks (bridge z8..12 and mill z13..19 on the east bank are walls of their own)
for (const z of [...range(1, 7), ...range(13, 19)]) rail(7, z);
for (const z of range(1, 7)) rail(13, z);
// boat landing: a fence gate in the west-bank railing
set(7, Y, 16, blk('fence_gate', { 'minecraft:cardinal_direction': 'east', in_wall_bit: 0, open_bit: 0 }));
// lanterns on fence posts: perimeter + river railings
for (const [x, z] of [[0, 0], [0, 5], [0, 15], [0, 20], [4, 0], [4, 20], [7, 0], [7, 20], [13, 0], [13, 20], [16, 0], [19, 0], [19, 4], [19, 16], [19, 20],
  [7, 3], [7, 6], [7, 14], [7, 18], [13, 3], [13, 6]]) set(x, Y + 1, z, B.lantern);

// ---------- GATE ARCH (east): fence gates x19 z9..11, log posts z8/z12, lintel y5 ----------
for (const z of range(9, 11)) { set(19, Y, z, blk('fence_gate', { 'minecraft:cardinal_direction': 'east', in_wall_bit: 0, open_bit: 0 })); set(19, Y + 2, z, log('z')); }
for (const z of [8, 12]) { for (const y of range(Y, Y + 2)) set(19, y, z, log('y')); set(19, Y + 3, z, B.lantern); }
banner(20, Y + 2, 10, 'east');
sign(20, Y, 13, 'east', 'EXPEDITION CAMP\n#02B');

// ---------- COVERED BRIDGE (x7..13, z8..12): walk z9..11, walls z8/z12, gable roof along x ----------
for (let x = 7; x <= 13; x++) {
  for (const z of range(8, 12)) set(x, FLOOR, z, B.spruce); // deck (over the water for x8..12)
  for (const z of [8, 12]) {
    const post = x === 7 || x === 10 || x === 13;
    if (post) for (const y of range(Y, Y + 2)) set(x, y, z, log('y'));
    else { set(x, Y, z, OFENCE); set(x, Y + 2, z, log('x', 'stripped_oak_log')); } // rail, open window at y4, beam at y5
  }
  set(x, Y + 3, 8, stair('south')); set(x, Y + 3, 12, stair('north'));
  set(x, Y + 4, 9, stair('south')); set(x, Y + 4, 11, stair('north'));
  set(x, Y + 5, 10, B.spruce);
}
for (const x of [7, 13]) { // portal gables: 3-high openings
  for (const z of range(9, 11)) set(x, Y + 3, z, B.spruce);
  set(x, Y + 4, 10, B.spruce);
  set(x, Y + 2, 10, B.hanging); // portal lantern (y5, above head height)
  set(x, Y + 6, 10, B.lantern); // ridge-end lamps
}
set(10, Y + 4, 10, B.hanging); // inside, under the ridge

// ---------- WAYSTONE PLAZA on the west bank deck (5x5, x2..6, z8..12; centre 3x3 x3..5 z9..11 stays AIR) ----------
for (const x of range(2, 6)) for (const z of range(8, 12)) {
  const center = x >= 3 && x <= 5 && z >= 9 && z <= 11;
  set(x, FLOOR, z, center ? B.smooth : B.spruce);
}
for (const [x, z] of [[2, 8], [6, 8], [2, 12], [6, 12]]) { set(x, Y, z, OFENCE); set(x, Y + 1, z, B.lantern); }
sign(6, Y, 13, 'east', 'WAYSTONE\nCAMP #02B');

// ---------- MILL (east bank, x13..18 z13..19) ----------
const MX0 = 13, MX1 = 18, MZ0 = 13, MZ1 = 19;
for (let x = MX0; x <= MX1; x++) for (let z = MZ0; z <= MZ1; z++) {
  const wall = x === MX0 || x === MX1 || z === MZ0 || z === MZ1;
  const corner = (x === MX0 || x === MX1) && (z === MZ0 || z === MZ1);
  if (!wall) { set(x, FLOOR, z, B.planks); continue; }
  for (let y = Y; y <= Y + 3; y++) set(x, y, z, corner ? log('y') : y <= Y + 1 ? B.cobble : x === MX0 ? log('z', 'stripped_oak_log') : B.planks); // light river face behind the wheel
}
// gable roof, ridge along x at z16, overhanging one block west over the wheel (x12)
const ROOF = [[13, Y + 4, 'south'], [14, Y + 5, 'south'], [15, Y + 6, 'south'], [17, Y + 6, 'north'], [18, Y + 5, 'north'], [19, Y + 4, 'north']];
for (let x = MX0 - 1; x <= MX1; x++) {
  for (const [z, y, back] of ROOF) set(x, y, z, stair(back, 'oak_stairs'));
  set(x, Y + 7, 16, B.planks);
}
for (const x of [MX0, MX1]) { // gable walls
  for (const z of range(14, 18)) set(x, Y + 4, z, log('z', 'stripped_oak_log'));
  for (const z of range(15, 17)) set(x, Y + 5, z, log('z', 'stripped_oak_log'));
  set(x, Y + 6, 16, log('z', 'stripped_oak_log'));
}
// lantern-lit gable over the wheel + weathervane lamp on the ridge end
set(12, Y + 6, 16, B.hanging); set(12, Y + 5, 15, B.hanging); set(12, Y + 5, 17, B.hanging);
set(MX0, Y + 8, 16, SFENCE); set(MX0, Y + 9, 16, B.lantern);
// door (north wall, facing the path) + windows
set(16, Y, MZ0, blk('wooden_door', { 'minecraft:cardinal_direction': 'south', door_hinge_bit: 0, open_bit: 0, upper_block_bit: 0 }));
set(16, Y + 1, MZ0, blk('wooden_door', { 'minecraft:cardinal_direction': 'south', door_hinge_bit: 0, open_bit: 0, upper_block_bit: 1 }));
for (const [x, z] of [[14, MZ0], [MX1, 16], [16, MZ1], [MX0, 14], [MX0, 18]]) set(x, Y + 1, z, PANE);
// inside: 2 beds, chest, barrel, hay; tie beam with a hanging lantern
bed(17, Y, 15, 'north'); bed(17, Y, 17, 'south');
set(14, Y, 18, blk('chest', { 'minecraft:cardinal_direction': 'east' })); S.container('Chest', 14, Y, 18);
set(15, Y, 18, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 15, Y, 18);
set(14, Y, 14, B.hay);
for (const z of range(14, 18)) set(15, Y + 4, z, log('z'));
set(15, Y + 3, 16, B.hanging);

// ---------- WATERWHEEL in the river beside the mill (plane x12, hub y7 z16, radius 3; bottom paddles dip into the water) ----------
const WX = 12, HY = Y + 1, HZ = 16;
const RIM = [[3, 0], [3, 1], [3, -1], [-3, 0], [-3, 1], [-3, -1], [0, 3], [1, 3], [-1, 3], [0, -3], [1, -3], [-1, -3], [2, 2], [2, -2], [-2, 2], [-2, -2]];
for (const [dy, dz] of RIM) set(WX, HY + dy, HZ + dz, (dy + dz) % 2 ? B.spruce : blk('dark_oak_planks'));
for (const d of [1, 2]) { set(WX, HY, HZ + d, log('z', 'stripped_spruce_log')); set(WX, HY, HZ - d, log('z', 'stripped_spruce_log'));
  set(WX, HY + d, HZ, log('y', 'stripped_spruce_log')); set(WX, HY - d, HZ, log('y', 'stripped_spruce_log')); }
set(WX, HY, HZ, log('x')); set(MX0, HY, HZ, log('x')); // hub + axle through the mill wall

// ---------- WEST BANK: campfire (north) + quiet corner (south) ----------
for (const x of range(2, 4)) for (const z of range(2, 4)) set(x, FLOOR, z, B.cobble);
set(3, Y, 3, B.campfire);
set(3, Y, 5, stair('south')); set(5, Y, 3, stair('east')); set(1, Y, 3, stair('west'));
for (const z of range(15, 17)) set(2, Y, z, log('z', 'stripped_oak_log')); // bench facing the river
set(4, Y, 18, B.hay); set(5, Y, 18, B.hay); set(4, Y + 1, 18, B.lantern);

// ---------- EAST BANK: cook corner (north) ----------
for (const x of range(14, 18)) set(x, FLOOR, 3, B.planks);
set(15, Y, 3, B.craft); set(16, Y, 3, blk('furnace', { 'minecraft:cardinal_direction': 'south' })); S.container('Furnace', 16, Y, 3);
set(17, Y, 3, log('x')); set(17, Y + 1, 3, B.lantern); set(14, Y, 3, B.hay);
for (const x of [15, 17]) set(x, Y, 5, stair('south')); // seats

// ---------- connections + write ----------
S.resolveConnections(new Set(['oak_log', 'stripped_oak_log', 'cobblestone', 'mossy_cobblestone', 'grass_block', 'oak_planks', 'spruce_planks',
  'smooth_stone', 'crafting_table', 'furnace', 'barrel', 'hay_block', 'chest', 'dark_oak_planks', 'stripped_spruce_log']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
