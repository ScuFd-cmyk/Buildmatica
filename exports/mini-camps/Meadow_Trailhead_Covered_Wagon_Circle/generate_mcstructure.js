// Expedition Mini Camp #01C: Meadow_Trailhead_Covered_Wagon_Circle -> Bedrock .mcstructure
// 21 x 15 x 21. Foundation skirt y0..1, floor blocks at y2 (you stand at y3). Waystone goes on the floor at block (10,3,10).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Meadow_Trailhead_Covered_Wagon_Circle';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, C = 10, FLOOR = 2, Y = FLOOR + 1; // Y = standing layer
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

// ---------- shape: rounded "superellipse" fence circle ----------
const shape = (r, p = 3) => (x, z) => Math.pow(Math.abs(x - C) / r, p) + Math.pow(Math.abs(z - C) / r, p) <= 1;
const IN = shape(9.4);   // inside the fence line (fence = boundary cells of this)
const OUT = shape(10.4); // floor + 1-block apron outside the fence
const SKIRT0 = shape(9.9);
const CORE = shape(8.4);
const isWall = (x, z) => IN(x, z) && [[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dz]) => !IN(x + dx, z + dz));

const B = {
  cobble: blk('cobblestone'), dirt: blk('dirt'), mossy: blk('mossy_cobblestone'), grass: blk('grass_block'), path: blk('grass_path'),
  smooth: blk('smooth_stone'), planks: blk('oak_planks'), white: blk('white_wool'), blue: blk('blue_wool'),
  craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }),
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
// white banner with a blue border + blue roundel (the expedition colours)
const banner = (x, y, z, face) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
};
const bed = (x, y, z, dir) => { // dir = where the head points
  const D = { south: 0, west: 1, north: 2, east: 3 }[dir], [dx, dz] = { south: [0, 1], west: [-1, 0], north: [0, -1], east: [1, 0] }[dir];
  for (const [ox, oz, head] of [[0, 0, 0], [dx, dz, 1]]) {
    set(x + ox, y, z + oz, blk('bed', { direction: D, head_piece_bit: head, occupied_bit: 0 }));
    S.entity(x + ox, y, z + oz, { id: 'Bed', nbt: { color: T.byte(11) } });
  }
};

// ---------- FOUNDATION SKIRT (y0..1) + FLOOR (y2) ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  if (!OUT(x, z)) continue;
  const stone = !CORE(x, z) ? ((x * 7 + z * 13) % 5 === 0 ? B.mossy : B.cobble) : B.dirt;
  set(x, 1, z, stone);
  if (SKIRT0(x, z)) set(x, 0, z, stone);
  set(x, FLOOR, z, B.grass);
}
for (const x of range(9, 11)) for (const z of range(13, 20)) set(x, FLOOR, z, B.path); // gate -> plaza

// ---------- FENCE CIRCLE (oak fence y3, lanterns on posts) ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) if (isWall(x, z)) set(x, Y, z, OFENCE);
const ringLamps = [];
for (const ang of [0, 45, 90, 135, 180, 225, 315, 247, 293]) { // 270 = south is the gate
  const a = ang * Math.PI / 180; let best = null, bd = 1e9;
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) if (isWall(x, z) && !(x >= 8 && x <= 12 && z >= 18)) {
    let d = Math.abs(Math.atan2(-(z - C), x - C) - (a > Math.PI ? a - 2 * Math.PI : a)); if (d < bd) { bd = d; best = [x, z]; } }
  ringLamps.push(best); set(best[0], Y + 1, best[1], B.lantern);
}

// ---------- GATE ARCH (south): fence gates x9..11 z19, log posts x8/x12, lintel y5 ----------
const GZ = 19;
for (const x of range(9, 11)) {
  if (!isWall(x, GZ)) throw new Error('gate not on the fence line');
  set(x, Y, GZ, blk('fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 }));
  set(x, Y + 2, GZ, log('x'));
}
for (const x of [8, 12]) { for (const y of range(Y, Y + 2)) set(x, y, GZ, log('y')); set(x, Y + 3, GZ, B.lantern); }
banner(10, Y + 2, GZ + 1, 'south');

// ---------- WAYSTONE PLAZA (5x5, x8..12, z8..12; centre 3x3 x9..11 z9..11 stays AIR) ----------
for (const x of range(8, 12)) for (const z of range(8, 12)) {
  const center = x >= 9 && x <= 11 && z >= 9 && z <= 11;
  set(x, FLOOR, z, center ? B.smooth : ((x + z) % 2 ? B.mossy : B.cobble));
}
for (const [x, z] of [[8,8],[12,8],[8,12],[12,12]]) { set(x, Y, z, OFENCE); set(x, Y + 1, z, B.lantern); }
sign(12, Y, 13, 'south', 'WAYSTONE\nCAMP #01C');

// ---------- COVERED WAGONS ----------
// A wagon is 3 wide x 5 long: plank bed at y3 (stand on it at y4), open deck at each end,
// white wool canopy (2 high sides + ridge) over the middle 3, log wheels (end grain out) on the sides.
// Along z: x0..x0+2, z0..z0+4, front deck at z0+4 (south). Along x: z0..z0+2, x0..x0+4, front deck at x0+4 (east).
function wagon(axis, a0, b0, fill) {
  // a = across (width 3), b = along (length 5). P(a,b) -> [x,z]
  const P = axis === 'z' ? (a, b) => [a, b] : (a, b) => [b, a];
  const put = (a, y, b, block) => { const [x, z] = P(a, b); set(x, y, z, block); };
  const across = axis === 'z' ? 'x' : 'z';
  for (const a of range(a0, a0 + 2)) for (const b of range(b0, b0 + 4)) put(a, Y, b, B.planks);
  for (const b of range(b0 + 1, b0 + 3)) {
    for (const y of [Y + 1, Y + 2]) { put(a0, y, b, B.white); put(a0 + 2, y, b, B.white); }
    put(a0 + 1, Y + 3, b, b === b0 + 2 ? B.blue : B.white); // blue band across the canopy
  }
  put(a0 + 1, Y + 2, b0 + 1, B.white); // closed rear bonnet above the rear interior cell
  for (const b of [b0 + 1, b0 + 3]) for (const a of [a0 - 1, a0 + 3]) put(a, Y, b, log(across, 'spruce_log')); // wheels
  for (const a of [a0, a0 + 2]) { put(a, Y + 1, b0 + 4, SFENCE); put(a, Y + 2, b0 + 4, B.lantern); } // driver's posts + lamps
  put(a0 + 1, Y, b0 + 5, stair(axis === 'z' ? 'north' : 'west')); // step up onto the front deck
  fill(put, a0 + 1);
}
// west wagon: bed
wagon('z', 3, 7, (put, m) => { const [x, z] = [m, 8]; bed(x, Y + 1, z + 1, 'north'); put(m, Y + 1, 7, B.hay); });
// east wagon: bed + barrel
wagon('z', 15, 7, (put, m) => { bed(m, Y + 1, 9, 'north'); put(m, Y + 1, 7, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', m, Y + 1, 7); });
// north supply wagon (along x, front deck east): chest + barrel
wagon('x', 3, 8, (put, m) => {
  set(10, Y + 1, 4, blk('chest', { 'minecraft:cardinal_direction': 'east' })); S.container('Chest', 10, Y + 1, 4);
  set(9, Y + 1, 4, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 9, Y + 1, 4);
  set(8, Y + 1, 4, B.hay);
});

// ---------- CAMPFIRE CIRCLE (SW) ----------
for (const x of range(4, 6)) for (const z of range(14, 16)) set(x, FLOOR, z, B.cobble);
set(5, Y, 15, B.campfire);
set(5, Y, 13, stair('north')); set(5, Y, 17, stair('south')); set(3, Y, 15, stair('west')); set(7, Y, 15, stair('east'));

// ---------- COOK CORNER (SE) ----------
for (const x of range(14, 16)) for (const z of range(14, 15)) set(x, FLOOR, z, B.planks);
set(14, Y, 14, B.craft); set(15, Y, 14, blk('furnace', { 'minecraft:cardinal_direction': 'south' })); S.container('Furnace', 15, Y, 14);
set(16, Y, 14, log('x')); set(16, Y + 1, 14, B.lantern);

// ---------- LANDMARK: flagpole (NE) with two banners and a wool flag ----------
const FX = 15, FZ = 4;
for (const y of range(Y, 13)) set(FX, y, FZ, log('y', 'stripped_spruce_log'));
set(FX, 14, FZ, B.lantern);
banner(FX, 11, FZ + 1, 'south'); banner(FX, 11, FZ - 1, 'north');
for (const x of [FX + 1, FX + 2]) { set(x, 13, FZ, B.blue); set(x, 12, FZ, B.white); }

// ---------- OUTSIDE THE GATE: series sign ----------
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#01C');

// ---------- connections + write ----------
S.resolveConnections(new Set(['oak_log', 'spruce_log', 'stripped_spruce_log', 'cobblestone', 'mossy_cobblestone', 'grass_block', 'oak_planks',
  'white_wool', 'blue_wool', 'smooth_stone', 'crafting_table', 'furnace', 'barrel', 'hay_block']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('ring lamps', JSON.stringify(ringLamps));
console.log('wrote', file, S.write(file), 'bytes');
