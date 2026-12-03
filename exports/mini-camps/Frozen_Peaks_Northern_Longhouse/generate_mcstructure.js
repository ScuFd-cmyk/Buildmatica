// Expedition Mini Camp #07B: Frozen_Peaks_Northern_Longhouse -> Bedrock .mcstructure
// 21 x 15 x 21. A spruce / dark oak longhouse (walls x2..18, z3..9) on a stone brick footing with a stepped, snow-covered dark oak roof
// (ridge y10 over z6), shield banners, a sunken central fire pit; front yard (z11..18) with the Waystone Plaza between two carved posts;
// landmark: a tall carved gable post with lanterns at the east end. Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Frozen_Peaks_Northern_Longhouse';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const log = (axis, kind = 'dark_oak_log') => blk(kind, { pillar_axis: axis });
const B = {
  stone: blk('stone'), cobble: blk('cobblestone'), mossy: blk('mossy_cobblestone'), sb: blk('stone_bricks'), chisSB: blk('chiseled_stone_bricks'),
  gravel: blk('gravel'), snow: blk('snow'), grass: blk('grass_block'), spruce: blk('spruce_planks'), dark: blk('dark_oak_planks'),
  craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  carpet: blk('red_carpet'), layer: blk('snow_layer', { height: 1, covered_bit: 0 }), layer1: blk('snow_layer', { height: 0, covered_bit: 0 }),
  sbSlab: blk('stone_brick_slab', { 'minecraft:vertical_half': 'bottom' }),
};
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'spruce_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const FENCE = { name: 'spruce_fence', pending: true }, DFENCE = { name: 'dark_oak_fence', pending: true };
const SBWALL = { name: 'stone_brick_wall', pending: true }, PANE = { name: 'glass_pane', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const banner = (x, y, z, face, base = 15, pats = [[4, 'bo'], [4, 'mc']]) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(base), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: pats.map(([c, p]) => ({ Color: T.int(c), Pattern: T.str(p) })) } } } });
};
// shield banners (Bedrock colours: 1 red, 11 yellow, 0 black, 3 brown, 4 blue, 15 white, 13 green... = 15 - Java id)
const SHIELDS = [
  [1, [[11, 'mc'], [0, 'bo']]],          // red shield, gold boss, dark rim
  [11, [[1, 'cr'], [0, 'bo']]],          // gold shield, red saltire
  [4, [[15, 'mc'], [3, 'bo']]],          // blue shield, white boss
  [15, [[1, 'sc'], [3, 'bo']]],          // white shield, red cross
];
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
  set(x, 0, z, B.stone); set(x, 1, z, hash(x, z) % 4 === 0 ? B.cobble : B.stone);
  set(x, FLOOR, z, B.snow);
}
// gravel / cobble path from the gate to the door
for (let z = 10; z <= 19; z++) for (const x of range(9, 11)) set(x, FLOOR, z, hash(x, z) % 3 === 0 ? B.gravel : B.cobble);

// ---------- LONGHOUSE ----------
const X0 = 2, X1 = 18, Z0 = 3, Z1 = 9;
for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
  const wall = x === X0 || x === X1 || z === Z0 || z === Z1;
  set(x, FLOOR, z, wall ? B.sb : (x % 2 ? B.spruce : B.dark));
  if (wall) {
    set(x, Y, z, hash(x, z) % 5 === 0 ? B.mossy : B.sb);                       // stone footing course
    const post = (x === X0 || x === X1) ? (z === Z0 || z === Z1) : [6, 14].includes(x);
    for (let y = Y + 1; y <= Y + 2; y++) set(x, y, z, post || ((x === X0 || x === X1) && (z === Z0 || z === Z1)) ? log('y') : B.spruce);
    set(x, Y + 3, z, (z === Z0 || z === Z1) ? log('x') : log('z'));            // top plate
  }
}
// tie beams across the hall
for (const x of [6, 14]) for (let z = Z0 + 1; z <= Z1 - 1; z++) set(x, Y + 3, z, log('z'));
// windows: glass panes in the long walls
for (const x of [4, 8, 12, 16]) set(x, Y + 1, Z0, PANE);
for (const x of [5, 15]) set(x, Y + 1, Z1, PANE);
// door (south, x10) with a little porch roof
set(10, Y, Z1, blk('spruce_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(10, Y + 1, Z1, blk('spruce_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
set(10, Y + 2, Z1, B.dark); set(10, Y, Z1 + 1, B.sbSlab);
for (const x of [9, 11]) { set(x, Y, Z1 + 1, log('y')); set(x, Y + 1, Z1 + 1, log('y')); set(x, Y + 2, Z1 + 1, B.lantern); }

// ---------- ROOF: stepped dark oak, snow on every step, overhangs x1..19 ----------
const ROW = { 2: 6, 3: 7, 4: 8, 5: 9, 6: 10, 7: 9, 8: 8, 9: 7, 10: 6 };
for (let x = 1; x <= 19; x++) for (const [zs, y] of Object.entries(ROW)) {
  const z = +zs;
  if (z === 2 || z === 10) set(x, y, z, stair(z === 2 ? 'south' : 'north', 'dark_oak_stairs'));  // eave edge
  else { set(x, y, z, z === 6 ? B.spruce : B.dark); set(x, y + 1, z, z === 6 ? B.layer1 : B.layer); }
}
// gable ends (x2 and x18): spruce planks with a dark oak log king post
for (const gx of [X0, X1]) for (let y = Y + 4; y <= 9; y++) for (let z = Z0; z <= Z1; z++) {
  if (ROW[z] > y && !(ROW[z] - 1 === y && (z === Z0 || z === Z1))) set(gx, y, z, z === 6 ? log('y') : B.spruce);
}
// crossed bargeboards at the west gable (short carved post)
for (let y = 7; y <= 11; y++) set(1, y, 6, log('y'));
set(1, 12, 6, B.lantern);
set(1, 10, 5, stair('south', 'dark_oak_stairs', 1)); set(1, 10, 7, stair('north', 'dark_oak_stairs', 1));

// ---------- LANDMARK: tall carved gable post at the east end (x19), lanterns ----------
for (let y = Y; y <= 13; y++) set(19, y, 6, y === 7 || y === 11 ? log('y', 'stripped_dark_oak_log') : log('y'));
set(19, 14, 6, B.lantern);
for (const [z, back] of [[5, 'north'], [7, 'south']]) { set(19, 12, z, stair(back, 'dark_oak_stairs', 0)); set(19, 13, z, B.lantern); } // horns / dragon heads
for (const z of [5, 7]) { set(19, 9, z, DFENCE); set(19, 8, z, B.hanging); }
set(19, Y, 5, B.sb); set(19, Y, 7, B.sb); set(20, Y, 6, B.sb); // plinth

// ---------- SHIELD BANNERS: 4 outside on the south wall, 3 inside on the north wall ----------
[4, 7, 13, 16].forEach((x, i) => banner(x, Y + 2, Z1 + 1, 'south', SHIELDS[i][0], SHIELDS[i][1]));
[5, 10, 15].forEach((x, i) => banner(x, Y + 2, Z0 + 1, 'south', SHIELDS[(i + 1) % 4][0], SHIELDS[(i + 1) % 4][1]));

// ---------- INTERIOR ----------
// sunken central fire pit: campfire set into the floor, cobble hearth ring, spruce benches
for (const x of range(9, 11)) for (const z of range(5, 7)) set(x, FLOOR, z, B.cobble);
set(10, FLOOR, 6, B.campfire);
for (const x of range(9, 11)) set(x, Y, 4, stair('north'));
for (const x of [9, 11]) set(x, Y, 8, stair('south'));
// smoke hole: open the ridge over the fire with a fence crown
S.clear(10, 10, 6); S.clear(10, 11, 6);
// sleeping (west end)
bed(4, Y, 4, 'west'); bed(4, Y, 8, 'west');
for (const z of [5, 6, 7]) { set(3, Y, z, B.carpet); set(4, Y, z, B.carpet); }
set(3, Y, 6, blk('chest', { 'minecraft:cardinal_direction': 'east' })); S.container('Chest', 3, Y, 6);
// working end (east)
set(17, Y, 4, B.craft);
set(17, Y, 5, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 17, Y, 5);
set(17, Y, 6, blk('smoker', { 'minecraft:cardinal_direction': 'west' })); S.container('Smoker', 17, Y, 6);
set(17, Y, 7, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 17, Y, 7);
set(17, Y, 8, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 17, Y, 8);
// long table along the north side of the fire
for (const x of [13, 14, 15]) { set(x, Y, 5, blk('spruce_slab', { 'minecraft:vertical_half': 'top' })); set(x, Y, 6, stair('south')); }
set(14, Y + 1, 5, B.lantern);
// lanterns on chains from the roof
for (const x of [4, 8, 12, 16]) for (const z of [5, 7]) { if (z === 5 || x % 8 === 0) { set(x, 8, z, B.chain); set(x, 7, z, B.hanging); } }
for (const z of [5, 7]) { set(4, 8, z, B.chain); set(4, 7, z, B.hanging); }

// ---------- YARD: WAYSTONE PLAZA between two carved posts (x8..12, z12..16) ----------
for (const x of range(8, 12)) for (const z of range(12, 16)) {
  const center = x >= 9 && x <= 11 && z >= 13 && z <= 15;
  set(x, FLOOR, z, center ? B.sb : ((x + z) % 2 ? B.spruce : B.chisSB));
}
for (const [x, z] of [[8, 12], [12, 12], [8, 16], [12, 16]]) { set(x, Y, z, SBWALL); set(x, Y + 1, z, B.lantern); }
for (const px of [6, 14]) {                                    // carved posts flanking the plaza
  set(px, Y, 14, B.chisSB);
  for (let y = Y + 1; y <= 8; y++) set(px, y, 14, y === 6 ? log('y', 'stripped_dark_oak_log') : log('y'));
  set(px, 9, 14, stair(px === 6 ? 'west' : 'east', 'dark_oak_stairs'));
  set(px, 9, 13, stair('north', 'dark_oak_stairs', 1)); set(px, 9, 15, stair('south', 'dark_oak_stairs', 1));
  set(px, 10, 14, B.lantern);
  for (const z of [13, 15]) { set(px, 7, z, DFENCE); set(px, 6, z, B.hanging); }
}
sign(13, Y, 12, 'south', 'WAYSTONE\nCAMP #07B');

// ---------- YARD extras ----------
set(3, Y, 13, log('x', 'spruce_log')); set(4, Y, 13, log('x', 'spruce_log')); set(3, Y + 1, 13, log('x', 'spruce_log')); set(4, Y, 14, log('x', 'spruce_log')); // woodpile
set(17, Y, 13, B.hay); set(18, Y, 13, B.hay); set(17, Y + 1, 13, B.hay); set(17, Y, 15, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 17, Y, 15);
for (const [x, z] of [[3, 17], [17, 17], [1, 11], [19, 11], [1, 1], [19, 1], [10, 1], [5, 1], [15, 1]]) { set(x, Y, z, FENCE); set(x, Y + 1, z, B.lantern); }
for (const [x, z] of [[2, 15], [18, 17], [1, 18], [19, 15], [7, 18], [13, 18], [2, 1], [18, 0]]) if (!S.get(x, Y, z)) set(x, Y, z, B.layer1);

// ---------- PERIMETER: spruce fence on a stone brick footing, gate south ----------
for (let i = 0; i <= 20; i++) for (const [x, z] of [[0, Math.min(i, 19)], [20, Math.min(i, 19)], [i, 0], [i, 19]]) {
  if (z === 19 && x >= 9 && x <= 11) continue;
  if (x === 20 && z === 6) continue;
  set(x, Y, z, FENCE);
}
for (const [x, z] of [[0, 0], [20, 0], [0, 19], [20, 19], [0, 10], [20, 10], [4, 19], [16, 19]]) set(x, Y + 1, z, B.lantern);
for (const x of [8, 12]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, log('y')); set(x, Y + 3, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, log('x')); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#07B');

S.resolveConnections(new Set(['stone', 'cobblestone', 'mossy_cobblestone', 'stone_bricks', 'chiseled_stone_bricks', 'spruce_planks', 'dark_oak_planks', 'dark_oak_log',
  'stripped_dark_oak_log', 'spruce_log', 'crafting_table', 'furnace', 'smoker', 'barrel', 'chest', 'hay_block', 'snow', 'grass_block', 'gravel']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
