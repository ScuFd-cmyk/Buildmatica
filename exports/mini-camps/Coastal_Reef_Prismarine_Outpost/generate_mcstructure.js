// Expedition Mini Camp #05A: Coastal_Reef_Prismarine_Outpost -> Bedrock .mcstructure
// 21 x 15 x 21. North (z0..8) is the sea: sand bed y0, water y1. A spruce + prismarine deck at y2 juts into it (x3..17, z2..8).
// South (z9..19) is the beach: sandstone skirt y0..1, sand floor y2. You stand at y3 everywhere. Waystone goes on the deck at block (10,3,5).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Coastal_Reef_Prismarine_Outpost';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1, SHORE = 9; // z < SHORE is sea
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  sandstone: blk('sandstone'), sand: blk('sand'), gravel: blk('gravel'), smoothSS: blk('smooth_sandstone'),
  pris: blk('prismarine'), brick: blk('prismarine_bricks'), dark: blk('dark_prismarine'), seaL: blk('sea_lantern'), glass: blk('glass'),
  spruce: blk('spruce_planks'), water: blk('water', { liquid_depth: 0 }), craft: blk('crafting_table'),
  lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  cauldron: blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }), white: blk('white_wool'), blue: blk('blue_wool'),
  darkSlab: blk('dark_prismarine_slab', { 'minecraft:vertical_half': 'bottom' }),
};
const CORAL = ['tube', 'brain', 'horn', 'fire', 'bubble'].map(c => blk(`${c}_coral_block`));
const log = (axis, kind = 'spruce_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'spruce_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const FENCE = { name: 'spruce_fence', pending: true };
const PWALL = { name: 'prismarine_wall', pending: true };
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

// deck x3..17, z2..8 (walk x4..16, z3..8; railing on x3, x17, z2)
const DX0 = 3, DX1 = 17, DZ0 = 2, DZ1 = 8;
const onDeck = (x, z) => x >= DX0 && x <= DX1 && z >= DZ0 && z <= DZ1;
const PEEK = (x, z) => x >= 13 && x <= 15 && z >= 4 && z <= 6; // glass floor

// ---------- SEA + BEACH ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  if (z >= SHORE) { set(x, 0, z, B.sandstone); set(x, 1, z, B.sandstone); set(x, FLOOR, z, B.sand); continue; }
  set(x, 0, z, hash(x, z) % 5 === 0 ? B.gravel : B.sand); set(x, 1, z, B.water);
  if (onDeck(x, z)) set(x, FLOOR, z, B.spruce);
}
for (const x of range(9, 11)) for (const z of range(SHORE, 18)) set(x, FLOOR, z, B.smoothSS); // boardwalk path gate -> deck
// stilts under the deck
for (const [x, z] of [[3, 2], [17, 2], [3, 8], [17, 8], [7, 2], [13, 2], [3, 5], [17, 5], [10, 2]]) { set(x, 0, z, log('y')); set(x, 1, z, log('y')); }
// deck trim: spruce log edge + sea lanterns set into the floor
for (let x = DX0; x <= DX1; x++) for (let z = DZ0; z <= DZ1; z++) {
  if (x === DX0 || x === DX1) set(x, FLOOR, z, log('z'));
  else if (z === DZ0) set(x, FLOOR, z, log('x'));
}
for (const [x, z] of [[6, 7], [14, 8], [6, 3], [16, 3], [16, 7]]) set(x, FLOOR, z, B.seaL);

// ---------- RAILINGS: deck sea edges + shoreline (z9) either side of the deck ----------
for (let x = DX0; x <= DX1; x++) set(x, Y, DZ0, FENCE);
for (let z = DZ0; z <= DZ1; z++) { set(DX0, Y, z, FENCE); set(DX1, Y, z, FENCE); }
for (const x of [0, 1, 2, 18, 19, 20]) set(x, Y, SHORE, FENCE);
for (const [x, z] of [[DX0, DZ0], [DX1, DZ0], [DX0, DZ1], [DX1, DZ1], [7, DZ0], [13, DZ0], [DX1, 5], [0, SHORE], [20, SHORE]]) set(x, Y + 1, z, B.lantern);

// ---------- WAYSTONE PLAZA: raised prismarine platform at the sea end of the deck (5x5, x8..12, z3..7) ----------
for (const x of range(8, 12)) for (const z of range(3, 7)) {
  const center = x >= 9 && x <= 11 && z >= 4 && z <= 6;
  set(x, FLOOR, z, center ? B.dark : ((x + z) % 2 ? B.brick : B.pris));
  set(x, 1, z, B.brick); set(x, 0, z, B.brick); // solid prismarine plinth down to the sea bed
}
for (const [x, z] of [[8, 3], [12, 3], [8, 7], [12, 7]]) { set(x, Y, z, PWALL); set(x, Y + 1, z, B.seaL); }
sign(12, Y, 8, 'south', 'WAYSTONE\nCAMP #05A');

// ---------- GLASS-FLOOR PEEK (x13..15, z4..6): glass over the water, coral + sea lanterns on the bed ----------
for (let x = 13; x <= 15; x++) for (let z = 4; z <= 6; z++) {
  set(x, FLOOR, z, B.glass);
  set(x, 0, z, (x + z) % 2 === 0 ? B.seaL : CORAL[(x * 3 + z) % CORAL.length]);
}
for (const [x, z] of [[14, 3], [14, 7]]) set(x, FLOOR, z, B.brick);
for (let x = 12; x <= 16; x++) for (const z of [3, 7]) if (!(x === 12)) set(x, 0, z, CORAL[(x + z) % CORAL.length]); // reef around it
set(16, Y, 5, stair('east')); set(16, Y, 6, stair('east')); // bench to sit and look down

// ---------- LANDMARK: tide bell tower (x3..5, z3..5 on the west deck corner) to y13 ----------
const TX0 = 4, TZ0 = 3; // tower x4..6, z3..5
for (let x = TX0; x <= TX0 + 2; x++) for (let z = TZ0; z <= TZ0 + 2; z++) {
  const corner = (x === TX0 || x === TX0 + 2) && (z === TZ0 || z === TZ0 + 2);
  for (let y = 0; y <= 8; y++) {
    if (y <= 1) { set(x, y, z, B.brick); continue; }
    if (corner) set(x, y, z, log('y'));
    else if (y === 7 && !(x === TX0 + 1 && z === TZ0 + 1)) set(x, y, z, B.seaL); // sea lantern band
    else set(x, y, z, y === FLOOR ? B.dark : B.brick);
  }
  if (corner) for (let y = 9; y <= 10; y++) set(x, y, z, log('y')); // belfry posts
  set(x, 11, z, B.dark);
}
set(TX0 + 1, 9, TZ0 + 1, blk('bell', { attachment: 'standing', direction: 0, toggle_bit: 0 }));
// roof: 5x5 dark prismarine at y11 (stair eaves all round), sea lantern + lantern on top, lanterns hanging from the eave corners
for (let x = TX0 - 1; x <= TX0 + 3; x++) for (let z = TZ0 - 1; z <= TZ0 + 3; z++) {
  const ex = x === TX0 - 1 ? 'east' : x === TX0 + 3 ? 'west' : null, ez = z === TZ0 - 1 ? 'south' : z === TZ0 + 3 ? 'north' : null;
  if (ex || ez) set(x, 11, z, stair(ez || ex, 'dark_prismarine_stairs'));
}
set(TX0 + 1, 12, TZ0 + 1, B.seaL); set(TX0 + 1, 13, TZ0 + 1, B.lantern);
for (const [x, z] of [[TX0 - 1, TZ0 - 1], [TX0 + 3, TZ0 - 1], [TX0 - 1, TZ0 + 3], [TX0 + 3, TZ0 + 3]]) set(x, 10, z, B.hanging);
banner(TX0 + 1, 6, TZ0 + 3, 'south');

// ---------- BEACH: entrance south, fence perimeter ----------
for (let z = SHORE; z <= 19; z++) { set(0, Y, z, FENCE); set(20, Y, z, FENCE); }
for (let x = 0; x <= 20; x++) if (x < 8 || x > 12) set(x, Y, 19, FENCE);
for (const x of [8, 12]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, log('y')); set(x, Y + 3, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, log('x')); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#05A');
for (const [x, z] of [[0, 14], [20, 14], [0, 19], [20, 19], [4, 19], [16, 19]]) set(x, Y + 1, z, B.lantern);

// ---------- BUNK HUT (west beach, x1..7, z11..17): spruce walls, prismarine roof, door east onto the path ----------
const HX0 = 1, HX1 = 7, HZ0 = 11, HZ1 = 17;
for (let x = HX0; x <= HX1; x++) for (let z = HZ0; z <= HZ1; z++) {
  set(x, FLOOR, z, B.spruce);
  const edge = x === HX0 || x === HX1 || z === HZ0 || z === HZ1;
  const corner = (x === HX0 || x === HX1) && (z === HZ0 || z === HZ1);
  if (edge) for (let y = Y; y <= Y + 2; y++) set(x, y, z, corner ? log('y') : B.spruce);
}
// windows
for (const [x, z] of [[1, 14], [4, 11], [4, 17]]) set(x, Y + 1, z, { name: 'glass_pane', pending: true });
// door on the east side
set(HX1, Y, 14, blk('spruce_door', { 'minecraft:cardinal_direction': 'west', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(HX1, Y + 1, 14, blk('spruce_door', { 'minecraft:cardinal_direction': 'west', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
// gable roof of dark prismarine stairs, ridge along x at z14
for (let x = HX0; x <= HX1; x++) {
  for (let k = 0; k <= 3; k++) {
    const y = Y + 3 + k;
    if (k < 3) { set(x, y, HZ0 + k, stair('south', 'dark_prismarine_stairs')); set(x, y, HZ1 - k, stair('north', 'dark_prismarine_stairs')); }
    else set(x, y, 14, B.brick);
  }
}
for (const x of [HX0, HX1]) for (let k = 1; k <= 3; k++) for (let z = HZ0 + k; z <= HZ1 - k; z++) set(x, Y + 2 + k, z, B.pris); // gable ends
bed(2, Y, 12, 'south'); bed(2, Y, 15, 'south'); // feet z12/z15, heads z13/z16
set(6, Y, 12, blk('chest', { 'minecraft:cardinal_direction': 'south' })); S.container('Chest', 6, Y, 12);
set(6, Y, 16, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 6, Y, 16);
set(4, Y + 2, 14, B.hanging); set(4, Y + 3, 14, B.spruce);
for (const z of [13, 15]) { set(8, Y, z, FENCE); set(8, Y + 1, z, B.lantern); } // lamps either side of the hut door

// ---------- WORKSHOP + CAMPFIRE (east beach, x13..19, z11..17) ----------
for (let x = 13; x <= 18; x++) for (let z = 11; z <= 13; z++) set(x, FLOOR, z, B.spruce);
for (const [x, z] of [[13, 11], [18, 11], [13, 13], [18, 13]]) for (let y = Y; y <= Y + 2; y++) set(x, y, z, FENCE);
for (let x = 13; x <= 18; x++) for (let z = 11; z <= 13; z++) set(x, Y + 3, z, z === 12 ? B.blue : B.white); // striped canvas awning
set(15, Y + 2, 12, B.hanging); set(16, Y + 2, 12, B.hanging);
set(14, Y, 11, B.craft);
set(15, Y, 11, blk('smoker', { 'minecraft:cardinal_direction': 'south' })); S.container('Smoker', 15, Y, 11);
set(16, Y, 11, blk('furnace', { 'minecraft:cardinal_direction': 'south' })); S.container('Furnace', 16, Y, 11);
set(17, Y, 11, B.cauldron);
set(17, Y, 13, B.hay); set(14, Y, 13, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 14, Y, 13);
for (const x of range(15, 17)) for (const z of range(15, 17)) set(x, FLOOR, z, B.smoothSS);
set(16, Y, 16, B.campfire);
set(15, Y, 16, stair('west')); set(17, Y, 16, stair('east')); set(16, Y, 17, stair('south')); set(16, Y, 15, stair('north'));
for (const [x, z] of [[13, 9], [7, 9], [19, 16], [13, 17]]) { set(x, Y, z, FENCE); set(x, Y + 1, z, B.lantern); } // lamp posts

// ---------- connections + write ----------
S.resolveConnections(new Set(['spruce_log', 'spruce_planks', 'sandstone', 'sand', 'smooth_sandstone', 'prismarine', 'prismarine_bricks', 'dark_prismarine', 'sea_lantern',
  'glass', 'white_wool', 'blue_wool', 'crafting_table', 'furnace', 'smoker', 'barrel', 'hay_block', 'chest']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
