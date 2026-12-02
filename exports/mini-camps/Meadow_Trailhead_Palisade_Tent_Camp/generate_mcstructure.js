// Expedition Mini Camp #01A: Meadow_Trailhead_Palisade_Tent_Camp -> Bedrock .mcstructure
// 21 x 14 x 21. Foundation skirt y0..1, floor blocks at y2 (you stand at y3). Waystone goes on the floor at block (10,3,10).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Meadow_Trailhead_Palisade_Tent_Camp';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 14, SZ = 21, C = 10, FLOOR = 2, Y = FLOOR + 1; // Y = standing layer
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

// ---------- shape: rounded "superellipse" palisade ----------
const shape = (r, p = 3) => (x, z) => Math.pow(Math.abs(x - C) / r, p) + Math.pow(Math.abs(z - C) / r, p) <= 1;
const IN = shape(9.4);   // inside the palisade line (palisade = boundary cells of this)
const OUT = shape(10.4); // floor + 1-block apron outside the palisade
const SKIRT0 = shape(9.9);
const CORE = shape(8.4);
const isWall = (x, z) => IN(x, z) && [[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dz]) => !IN(x + dx, z + dz));

const B = {
  cobble: blk('cobblestone'), dirt: blk('dirt'), mossy: blk('mossy_cobblestone'), grass: blk('grass_block'), path: blk('grass_path'),
  smooth: blk('smooth_stone'), planks: blk('oak_planks'), white: blk('white_wool'), blue: blk('blue_wool'),
  craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }),
};
const log = (axis, kind = 'oak_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const seat = back => blk('spruce_stairs', { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const OFENCE = { name: 'oak_fence', pending: true };
const SFENCE = { name: 'spruce_fence', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };

// ---------- FOUNDATION SKIRT (y0..1) + FLOOR (y2) ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  if (!OUT(x, z)) continue;
  // visible skirt: cobblestone (some mossy) on the outer 2 rings; hidden core: dirt (cheap, fills dips just as well)
  const stone = !CORE(x, z) ? ((x * 7 + z * 13) % 5 === 0 ? B.mossy : B.cobble) : B.dirt;
  set(x, 1, z, stone);
  if (SKIRT0(x, z)) set(x, 0, z, stone);
  set(x, FLOOR, z, B.grass);
}
// path: gate -> plaza
for (const x of range(9, 11)) for (const z of range(13, 20)) set(x, FLOOR, z, B.path);

// ---------- PALISADE (oak logs y3..5, spruce fence stakes y6) ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  if (!isWall(x, z)) continue;
  for (const y of range(Y, Y + 2)) set(x, y, z, log('y'));
  set(x, Y + 3, z, SFENCE);
}
// gate: south, x9..11 at z19 - fence gates at y3, open y4, log lintel y5
const GZ = 19;
for (const x of range(9, 11)) {
  if (!isWall(x, GZ)) throw new Error('gate not on the palisade line');
  set(x, Y, GZ, blk('fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 }));
  S.clear(x, Y + 1, GZ);
  set(x, Y + 2, GZ, log('x'));
}
// blue-and-white banner on the outside of the lintel (white base, blue border + blue roundel)
set(10, Y + 2, GZ + 1, blk('wall_banner', { facing_direction: 3 }));
S.entity(10, Y + 2, GZ + 1, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
  Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
// lanterns on top of the palisade stakes: gate posts + 7 points around the ring
for (const [x, z] of [[8, GZ], [12, GZ]]) set(x, Y + 4, z, B.lantern);
const ringLamps = [];
for (const ang of [0, 45, 90, 135, 180, 225, 315]) { // 270 = south is the gate
  const a = ang * Math.PI / 180; let best = null, bd = 1e9;
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) if (isWall(x, z)) {
    const d = Math.abs(Math.atan2(-(z - C), x - C) - (a > Math.PI ? a - 2 * Math.PI : a)); if (d < bd) { bd = d; best = [x, z]; } }
  ringLamps.push(best); set(best[0], Y + 4, best[1], B.lantern);
}

// ---------- WAYSTONE PLAZA (5x5, x8..12, z8..12; center 3x3 x9..11 z9..11 stays AIR) ----------
for (const x of range(8, 12)) for (const z of range(8, 12)) {
  const center = x >= 9 && x <= 11 && z >= 9 && z <= 11;
  set(x, FLOOR, z, center ? B.smooth : ((x + z) % 2 ? B.mossy : B.cobble));
}
for (const [x, z] of [[8,8],[12,8],[8,12],[12,12]]) { set(x, Y, z, OFENCE); set(x, Y + 1, z, B.lantern); } // corner lamp posts
sign(12, Y, 13, 'south', 'WAYSTONE\nCAMP #01A');
// log benches ringing the plaza (west, north, east; south left open to the gate path)
for (const z of range(9, 11)) { set(6, Y, z, log('z', 'stripped_oak_log')); set(14, Y, z, log('z', 'stripped_oak_log')); }
for (const x of range(9, 11)) set(x, Y, 6, log('x', 'stripped_oak_log'));

// ---------- TENTS (wool A-frames, x0..4 of each tent, z3..7, door facing south) ----------
function tent(x0, bedColor, extra) {
  const xs = range(x0, x0 + 4), zs = range(3, 7), mid = x0 + 2;
  for (const x of xs) for (const z of zs) set(x, FLOOR, z, B.planks);
  for (const z of zs) {
    for (const y of [Y, Y + 1]) { set(x0, y, z, B.white); set(x0 + 4, y, z, B.white); }
    set(x0 + 1, Y + 2, z, B.white); set(x0 + 3, Y + 2, z, B.white);
    set(mid, Y + 3, z, B.blue); // blue ridge stripe
  }
  for (const x of range(x0 + 1, x0 + 3)) for (const y of [Y, Y + 1]) set(x, y, 3, B.white); // closed back gable
  set(mid, Y + 2, 3, B.white);
  // bed: head north at z4, foot z5
  for (const [z, head] of [[4, 1], [5, 0]]) {
    set(mid, Y, z, blk('bed', { direction: 2, head_piece_bit: head, occupied_bit: 0 }));
    S.entity(mid, Y, z, { id: 'Bed', nbt: { color: T.byte(bedColor) } });
  }
  set(mid, Y + 2, 6, B.hanging); // lantern hangs from the ridge
  extra(x0);
}
tent(3, 11, x0 => { set(x0 + 1, Y, 4, blk('chest', { 'minecraft:cardinal_direction': 'east' })); S.container('Chest', x0 + 1, Y, 4); });
tent(13, 11, x0 => { set(x0 + 3, Y, 4, blk('barrel', { facing_direction: 4, open_bit: 0 })); S.container('Barrel', x0 + 3, Y, 4); });

// ---------- CAMPFIRE CIRCLE (SW) ----------
for (const x of range(4, 6)) for (const z of range(13, 15)) set(x, FLOOR, z, B.cobble);
set(5, Y, 14, B.campfire);
set(5, Y, 12, seat('north')); set(5, Y, 16, seat('south')); set(3, Y, 14, seat('west')); set(7, Y, 14, seat('east'));

// ---------- COOK CORNER (SE) ----------
for (const x of range(14, 16)) for (const z of range(13, 14)) set(x, FLOOR, z, B.planks);
set(14, Y, 13, B.craft); set(15, Y, 13, blk('furnace', { 'minecraft:cardinal_direction': 'south' })); S.container('Furnace', 15, Y, 13);
set(16, Y, 13, log('x')); set(16, Y + 1, 13, B.lantern); // woodpile with a lantern on it
set(16, Y, 14, log('z'));

// ---------- LANDMARK: tall lantern post (north, between the tents) ----------
const LX = 10, LZ = 3;
for (const y of range(Y, 11)) set(LX, y, LZ, log('y'));
set(LX, 12, LZ, SFENCE); set(LX, 13, LZ, B.lantern);
for (const x of [LX - 1, LX + 1]) { set(x, 11, LZ, SFENCE); set(x, 10, LZ, B.hanging); }
set(LX, 9, LZ + 1, B.blue); set(LX, 8, LZ + 1, B.white); // blue-over-white trail flag on the post

// ---------- OUTSIDE THE GATE: series sign + signpost home ----------
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#01A');
set(7, Y, 20, SFENCE); sign(7, Y + 1, 20, 'south', 'BASE CAMP\nback down\nthe trail');

// ---------- connections + write ----------
S.resolveConnections(new Set(['oak_log', 'stripped_oak_log', 'cobblestone', 'mossy_cobblestone', 'grass_block', 'oak_planks', 'white_wool', 'blue_wool',
  'smooth_stone', 'crafting_table', 'furnace', 'barrel']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('ring lamps', JSON.stringify(ringLamps));
console.log('wrote', file, S.write(file), 'bytes');
