// Expedition Mini Camp #05B: Coastal_Reef_Lighthouse_Keepers_Camp -> Bedrock .mcstructure
// 21 x 15 x 21. North strip (z0..2) is rocky shallows: gravel bed y0, water y1. The rest: stone skirt y0..1, grass floor y2 (stand y3).
// Striped lighthouse centred on (10,7) with a spiral stair inside, a railed gallery at y11 (stand y12), glass lamp room y12..13, roof y14.
// Waystone goes on the floor at block (10,3,13), right at the lighthouse base.
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Coastal_Reef_Lighthouse_Keepers_Camp';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1, SHORE = 3;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  stone: blk('stone'), cobble: blk('cobblestone'), mossy: blk('mossy_cobblestone'), sb: blk('stone_bricks'), mossySB: blk('mossy_stone_bricks'), gravel: blk('gravel'),
  dirt: blk('dirt'), grass: blk('grass_block'), path: blk('grass_path'), smooth: blk('smooth_stone'), andesite: blk('polished_andesite'),
  white: blk('white_concrete'), red: blk('red_concrete'), glow: blk('glowstone'), bricks: blk('brick_block'), spruce: blk('spruce_planks'),
  water: blk('water', { liquid_depth: 0 }), craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  cauldron: blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }), poppy: blk('poppy'), daisy: blk('oxeye_daisy'), corn: blk('cornflower'),
};
const log = (axis, kind = 'spruce_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'stone_brick_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const SBWALL = { name: 'stone_brick_wall', pending: true };
const BARS = { name: 'iron_bars', pending: true };
const PANE = { name: 'glass_pane', pending: true };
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
const door = (x, z, facing, kind = 'spruce_door') => {
  set(x, Y, z, blk(kind, { 'minecraft:cardinal_direction': facing, door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
  set(x, Y + 1, z, blk(kind, { 'minecraft:cardinal_direction': facing, door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
};
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

// ---------- SHALLOWS + HEADLAND ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  if (z < SHORE) {
    set(x, 0, z, hash(x, z) % 3 ? B.gravel : B.stone);
    if (hash(x, z) % 7 === 0) { set(x, 1, z, B.mossy); } else set(x, 1, z, B.water); // a few rocks break the surface
    continue;
  }
  const edge = x === 0 || x === SX - 1 || z === SZ - 1 || z === SHORE;
  const skirt = edge ? (hash(x, z) % 4 === 0 ? B.mossy : B.cobble) : B.dirt;
  set(x, 0, z, skirt); set(x, 1, z, skirt);
  set(x, FLOOR, z, hash(x, z) % 17 === 0 ? B.gravel : B.grass);
}
for (const x of range(9, 11)) for (const z of range(10, 18)) set(x, FLOOR, z, B.path);

// ---------- PERIMETER: stone bricks + stone brick wall cap; gate south ----------
const perim = (x, z) => { set(x, Y, z, hash(x, z) % 5 === 0 ? B.mossySB : B.sb); set(x, Y + 1, z, SBWALL); };
for (let x = 0; x < SX; x++) { perim(x, SHORE); if (x < 8 || x > 12) perim(x, 19); }
for (let z = SHORE; z <= 19; z++) { perim(0, z); perim(20, z); }
for (const x of [8, 12]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, B.sb); set(x, Y + 3, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, B.sb); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#05B');
for (const [x, z] of [[0, 3], [20, 3], [0, 19], [20, 19], [0, 11], [20, 11], [4, 19], [16, 19], [4, 3], [16, 3]]) set(x, Y + 2, z, B.lantern);

// ---------- LIGHTHOUSE (centre 10,7) ----------
const CX = 10, CZ = 7;
const inShaft = (x, z) => { const dx = Math.abs(x - CX), dz = Math.abs(z - CZ); return dx <= 2 && dz <= 2 && dx + dz <= 3; };
const shaftWall = (x, z) => inShaft(x, z) && Math.max(Math.abs(x - CX), Math.abs(z - CZ)) === 2;
// base plinth: stone brick ring one wider than the shaft at floor level
for (let x = CX - 3; x <= CX + 3; x++) for (let z = CZ - 3; z <= CZ + 3; z++) {
  const dx = Math.abs(x - CX), dz = Math.abs(z - CZ);
  if (dx + dz <= 4) set(x, FLOOR, z, inShaft(x, z) ? B.smooth : B.andesite);
}
// striped shaft y3..10 (2-high white / red bands), iron-bar windows
for (let x = CX - 2; x <= CX + 2; x++) for (let z = CZ - 2; z <= CZ + 2; z++) if (shaftWall(x, z))
  for (let y = Y; y <= 10; y++) set(x, y, z, Math.floor((y - Y) / 2) % 2 ? B.red : B.white);
for (const [x, z] of [[CX, CZ - 2], [CX + 2, CZ], [CX - 2, CZ]]) for (const y of [5, 8]) set(x, y, z, BARS);
// door facing the plaza
door(CX, CZ + 2, 'north');
// centre pillar with glowstone lamps lighting the stairwell
for (let y = Y; y <= 11; y++) set(CX, y, CZ, [4, 7, 10].includes(y) ? B.glow : B.sb);
// spiral stair (stone brick stairs) round the pillar, one step per cell, y3..10, then a 9th step set into the lamp room floor
const RING = [[9, 8, 'north'], [9, 7, 'north'], [9, 6, 'east'], [10, 6, 'east'], [11, 6, 'south'], [11, 7, 'south'], [11, 8, 'west'], [10, 8, 'west']];
RING.forEach(([x, z, back], i) => set(x, Y + i, z, stair(back)));

// ---------- GALLERY (y11, stand y12): tight octagon x6..14, z3..11 with iron-bar railing; lamp room inside ----------
for (let x = CX - 4; x <= CX + 4; x++) for (let z = CZ - 4; z <= CZ + 4; z++) {
  const dx = Math.abs(x - CX), dz = Math.abs(z - CZ);
  if (dx + dz > 5) continue;
  const outer = dx === 4 || dz === 4 || dx + dz === 5;
  set(x, 11, z, inShaft(x, z) ? B.sb : outer ? B.sb : B.smooth);
  if (outer) set(x, 12, z, BARS);
}
// brackets under the gallery overhang
for (let x = CX - 3; x <= CX + 3; x++) for (let z = CZ - 3; z <= CZ + 3; z++) {
  const dx = Math.abs(x - CX), dz = Math.abs(z - CZ);
  if (dx + dz <= 4 && !inShaft(x, z) && (dx === 3 || dz === 3 || dx + dz === 4)) {
    const back = dz >= dx ? (z < CZ ? 'south' : 'north') : (x < CX ? 'east' : 'west');
    set(x, 10, z, stair(back, 'stone_brick_stairs', 1));
  }
}
// lamp room: stairwell opening + 9th step, glass walls y12..13, glowstone lamp, door south onto the gallery, red roof y14
S.clear(10, 11, 8); S.clear(11, 11, 8);
set(9, 11, 8, stair('north'));
for (let x = CX - 2; x <= CX + 2; x++) for (let z = CZ - 2; z <= CZ + 2; z++) if (shaftWall(x, z)) {
  const doorway = x === CX - 2 && z === CZ; // west, beside the stair arrival
  for (const y of [12, 13]) if (!doorway) set(x, y, z, PANE);
}
set(CX, 12, CZ, B.glow); set(CX, 13, CZ, B.glow); // the lamp
for (let x = CX - 2; x <= CX + 2; x++) for (let z = CZ - 2; z <= CZ + 2; z++) if (inShaft(x, z)) set(x, 14, z, x === CX && z === CZ ? B.glow : B.red);
for (const [x, z] of [[CX - 4, CZ], [CX + 4, CZ], [CX, CZ - 4], [CX, CZ + 4]]) set(x, 13, z, B.lantern); // gallery corner lamps standing on the bars

// ---------- WAYSTONE PLAZA at the lighthouse base (5x5, x8..12, z11..15; centre AIR, open sky) ----------
for (const x of range(8, 12)) for (const z of range(11, 15)) {
  const center = x >= 9 && x <= 11 && z >= 12 && z <= 14;
  set(x, FLOOR, z, center ? B.smooth : ((x + z) % 2 ? B.sb : B.andesite));
}
for (const [x, z] of [[8, 11], [12, 11], [8, 15], [12, 15]]) { set(x, Y, z, SBWALL); set(x, Y + 1, z, B.lantern); }
sign(13, Y, 16, 'south', 'WAYSTONE\nCAMP #05B');

// ---------- KEEPER'S COTTAGE (east, x14..19, z9..16): stone brick, spruce frame, brick roof, door west ----------
const KX0 = 14, KX1 = 19, KZ0 = 9, KZ1 = 16;
for (let x = KX0; x <= KX1; x++) for (let z = KZ0; z <= KZ1; z++) {
  set(x, FLOOR, z, B.spruce);
  const edge = x === KX0 || x === KX1 || z === KZ0 || z === KZ1;
  const corner = (x === KX0 || x === KX1) && (z === KZ0 || z === KZ1);
  if (edge) for (let y = Y; y <= Y + 2; y++) set(x, y, z, corner ? log('y') : y === Y ? B.cobble : B.sb);
}
for (const [x, z] of [[KX1, 11], [KX1, 14], [16, KZ0], [16, KZ1], [KX0, 11]]) set(x, Y + 1, z, PANE);
door(KX0, 13, 'east');
// brick gable roof, ridge along z at x16..17
for (let z = KZ0; z <= KZ1; z++) {
  set(KX0, Y + 3, z, stair('east', 'brick_stairs')); set(KX1, Y + 3, z, stair('west', 'brick_stairs'));
  set(KX0 + 1, Y + 4, z, stair('east', 'brick_stairs')); set(KX1 - 1, Y + 4, z, stair('west', 'brick_stairs'));
  set(16, Y + 5, z, B.bricks); set(17, Y + 5, z, B.bricks);
}
for (const z of [KZ0, KZ1]) { for (const x of [15, 18]) set(x, Y + 3, z, B.sb); for (const x of [16, 17]) { set(x, Y + 3, z, B.sb); set(x, Y + 4, z, B.sb); } }
// chimney (north end) with a campfire hearth on top
for (let y = Y; y <= Y + 5; y++) set(KX1, y, KZ0 + 1, B.bricks);
set(KX1, Y + 6, KZ0 + 1, B.campfire); // smoke rises from the chimney top
bed(15, Y, 15, 'east'); bed(15, Y, 14, 'east'); // heads east, side by side at the south end
set(18, Y, 10, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 18, Y, 10);
set(18, Y, 11, B.craft);
set(18, Y, 12, blk('chest', { 'minecraft:cardinal_direction': 'west' })); S.container('Chest', 18, Y, 12);
set(15, Y, 10, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 15, Y, 10);
for (const [x, z] of [[16, 11], [16, 14]]) set(x, Y + 2, z, B.hanging);
for (const [x, z] of [[16, 11], [16, 14]]) set(x, Y + 3, z, B.spruce); // ceiling beams the lanterns hang from
for (const z of [12, 14]) { set(KX0 - 1, Y, z, SBWALL); set(KX0 - 1, Y + 1, z, B.lantern); } // lamps by the door

// ---------- WEST YARD: campfire hearth, fishing gear, flowers ----------
for (const x of range(3, 5)) for (const z of range(13, 15)) set(x, FLOOR, z, B.cobble);
set(4, Y, 14, B.campfire);
set(3, Y, 14, stair('west')); set(5, Y, 14, stair('east')); set(4, Y, 15, stair('south'));
set(2, Y, 7, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 2, Y, 7);
set(3, Y, 7, B.cauldron); set(2, Y, 8, B.hay); set(2, Y + 1, 8, B.lantern);
for (const [x, z, f] of [[2, 17, B.poppy], [3, 17, B.daisy], [5, 17, B.corn], [6, 17, B.poppy], [17, 18, B.daisy], [15, 18, B.corn], [2, 11, B.poppy], [6, 10, B.daisy]]) set(x, Y, z, f);
for (const [x, z] of [[2, 12], [6, 16], [14, 18], [18, 18], [3, 5], [17, 5], [7, 12]]) { set(x, Y, z, SBWALL); set(x, Y + 1, z, B.lantern); } // lamp posts

// ---------- connections + write ----------
S.resolveConnections(new Set(['stone', 'cobblestone', 'mossy_cobblestone', 'stone_bricks', 'mossy_stone_bricks', 'polished_andesite', 'smooth_stone', 'white_concrete', 'red_concrete',
  'glowstone', 'brick_block', 'spruce_log', 'spruce_planks', 'grass_block', 'crafting_table', 'furnace', 'barrel', 'hay_block', 'chest']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
