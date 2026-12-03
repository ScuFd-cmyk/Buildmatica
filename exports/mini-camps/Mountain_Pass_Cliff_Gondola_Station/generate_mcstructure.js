// Expedition Mini Camp #06C: Mountain_Pass_Cliff_Gondola_Station -> Bedrock .mcstructure
// 21 x 15 x 21. Cliff wall behind (z0..3, up to y12, railed along its top). Ledge (z4..20): stone skirt y0..1, floor y2 (stand y3).
// Wooden station house (x2..10, z5..12), cable of iron chains at y12 (z7) from the roof anchor out to the pylon on the east edge,
// a gondola car parked under it at the boarding platform. Waystone goes on the railed platform at block (15,3,13).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Mountain_Pass_Cliff_Gondola_Station';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1, CLIFF = 3;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  stone: blk('stone'), andesite: blk('andesite'), deep: blk('deepslate'), cobDeep: blk('cobbled_deepslate'), tuff: blk('tuff'), gravel: blk('gravel'),
  grass: blk('grass_block'), pDeep: blk('polished_deepslate'), dBricks: blk('deepslate_bricks'), dTiles: blk('deepslate_tiles'), pAndesite: blk('polished_andesite'),
  copper: blk('waxed_copper'), cutCopper: blk('waxed_cut_copper'), grate: blk('waxed_copper_grate'), chisCopper: blk('waxed_chiseled_copper'),
  spruce: blk('spruce_planks'), dark: blk('dark_oak_planks'), craft: blk('crafting_table'),
  lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), cLantern: blk('waxed_copper_lantern', { hanging: 0 }), cHanging: blk('waxed_copper_lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  chainX: blk('iron_chain', { pillar_axis: 'x' }), chainY: blk('iron_chain', { pillar_axis: 'y' }), carpet: blk('blue_carpet'),
  copperSlab: blk('waxed_cut_copper_slab', { 'minecraft:vertical_half': 'bottom' }), snow: blk('snow_layer', { height: 1, covered_bit: 0 }),
};
const log = (axis, kind = 'spruce_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'spruce_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const DWALL = { name: 'polished_deepslate_wall', pending: true };
const FENCE = { name: 'dark_oak_fence', pending: true };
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
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

// ---------- LEDGE + CLIFF WALL ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const edge = x === 0 || x === SX - 1 || z === SZ - 1;
  const skirt = edge ? (hash(x, z) % 3 ? B.stone : B.andesite) : B.stone;
  set(x, 0, z, skirt); set(x, 1, z, skirt);
  if (z > CLIFF) { set(x, FLOOR, z, hash(x, z) % 6 === 0 ? B.gravel : hash(x, z) % 7 === 1 ? B.andesite : B.grass); continue; }
  for (let y = FLOOR; y <= 12; y++) {
    const h = hash(x * 5 + y * 11, z);
    set(x, y, z, y === 12 ? B.grass : y <= 5 ? (h % 4 ? B.deep : B.tuff) : (h % 5 ? B.stone : B.andesite));
  }
  if (hash(x + 3, z * 7) % 5 === 0) set(x, 13, z, B.snow);
}
for (let x = 0; x <= 20; x++) set(x, 13, CLIFF, DWALL); // railing on the cliff top edge
for (const x of [2, 6, 10, 14, 18]) set(x, 14, CLIFF, B.lantern);
for (const [x, z] of [[4, 1], [12, 0], [16, 2], [8, 2], [1, 0], [19, 0]]) { S.clear(x, 13, z); set(x, 13, z, B.lantern); }

// ---------- STATION HOUSE (x2..10, z5..12): stone footing, spruce + dark oak frame, deepslate tile gable roof ----------
const HX0 = 2, HX1 = 10, HZ0 = 5, HZ1 = 12;
for (let x = HX0; x <= HX1; x++) for (let z = HZ0; z <= HZ1; z++) {
  set(x, FLOOR, z, B.spruce);
  const edge = x === HX0 || x === HX1 || z === HZ0 || z === HZ1;
  const corner = (x === HX0 || x === HX1) && (z === HZ0 || z === HZ1);
  if (edge) for (let y = Y; y <= 5; y++) set(x, y, z, corner ? log('y', 'dark_oak_log') : y === Y ? B.pAndesite : B.spruce);
}
for (const [x, z] of [[HX0, 7], [HX0, 10], [5, HZ1], [7, HZ1], [5, HZ0], [8, HZ0]]) set(x, 4, z, PANE);
set(HX1, Y, 10, blk('spruce_door', { 'minecraft:cardinal_direction': 'west', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(HX1, Y + 1, 10, blk('spruce_door', { 'minecraft:cardinal_direction': 'west', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
// gable roof, ridge along x (z8..9)
for (let x = HX0 - 1; x <= HX1 + 1; x++) {
  for (let k = 0; k <= 3; k++) {
    set(x, 6 + k, HZ0 - 1 + k, stair('south', 'deepslate_tile_stairs'));
    set(x, 6 + k, HZ1 + 1 - k, stair('north', 'deepslate_tile_stairs'));
  }
  set(x, 9, 8, B.dTiles); set(x, 9, 9, B.dTiles);
}
for (const x of [HX0, HX1]) for (let k = 1; k <= 3; k++) for (let z = HZ0 - 1 + k; z <= HZ1 + 1 - k; z++) set(x, 5 + k, z, B.spruce); // gable ends
for (let x = HX0 + 1; x < HX1; x++) for (let z = HZ0 + 1; z < HZ1; z++) set(x, 6, z, B.dark); // ceiling
// inside
bed(3, Y, 6, 'south'); bed(4, Y, 6, 'south');
set(3, Y, 11, blk('chest', { 'minecraft:cardinal_direction': 'north' })); S.container('Chest', 3, Y, 11);
set(4, Y, 11, B.craft);
set(5, Y, 11, blk('furnace', { 'minecraft:cardinal_direction': 'north' })); S.container('Furnace', 5, Y, 11);
for (let z = 6; z <= 8; z++) set(9, Y, z, blk('spruce_slab', { 'minecraft:vertical_half': 'top' })); // ticket counter
set(8, Y, 6, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 8, Y, 6);
set(9, Y + 1, 7, B.cLantern);
for (let x = 5; x <= 7; x++) for (let z = 8; z <= 10; z++) set(x, Y, z, B.carpet);
for (const [x, z] of [[4, 8], [7, 7], [6, 10]]) set(x, 5, z, B.hanging);
// cable anchor on the roof ridge (east end)
set(HX1, 10, 7, B.copper); set(HX1, 11, 7, B.chisCopper); set(HX1, 12, 7, B.grate);
set(HX1 - 1, 10, 8, B.cLantern);

// ---------- CABLE (iron chains along x at y12, z7) from the anchor to the pylon and off the edge ----------
for (let x = HX1 + 1; x <= 20; x++) set(x, 12, 7, B.chainX);

// ---------- PYLON (landmark) on the east edge (x18, z7): deepslate base, copper-banded mast, crossarm, lanterns ----------
const PX = 18, PZ = 7;
for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) set(PX + dx, Y, PZ + dz, (dx || dz) ? B.dBricks : B.pDeep);
for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) set(PX + dx, Y + 1, PZ + dz, B.cLantern);
for (let y = Y + 1; y <= 11; y++) set(PX, y, PZ, y % 3 === 0 ? B.cutCopper : B.pDeep);
set(PX, 12, PZ, B.copper); // cable saddle
for (let z = PZ - 2; z <= PZ + 2; z++) if (z !== PZ) set(PX, 13, z, B.cutCopper); // crossarm
set(PX, 13, PZ, B.chisCopper); set(PX, 14, PZ, B.cLantern);
for (const z of [PZ - 2, PZ + 2]) { set(PX, 12, z, B.cHanging); }
for (const z of [PZ - 1, PZ + 1]) set(PX, 14, z, B.lantern);

// ---------- GONDOLA CAR parked at the dock (x13..16, z6..8): dark oak frame, glass, copper roof, hung from the cable ----------
const GX0 = 13, GX1 = 16, GZ0 = 6, GZ1 = 8;
for (let x = GX0; x <= GX1; x++) for (let z = GZ0; z <= GZ1; z++) {
  set(x, Y, z, B.dark); // car floor (stand y4), clear of the ground
  const corner = (x === GX0 || x === GX1) && (z === GZ0 || z === GZ1);
  const side = x === GX0 || x === GX1 || z === GZ0 || z === GZ1;
  const doorway = z === GZ1 && (x === 14 || x === 15);
  if (side && !doorway) for (let y = Y + 1; y <= Y + 2; y++) set(x, y, z, corner ? log('y', 'dark_oak_log') : y === Y + 1 ? B.dark : PANE);
  set(x, Y + 3, z, B.cutCopper); // roof
}
for (let x = GX0; x <= GX1; x++) set(x, Y + 4, 7, B.copperSlab);
for (const x of [14, 15]) for (let y = Y + 5; y <= 11; y++) set(x, y, 7, B.chainY); // hangers up to the cable
set(14, Y + 1, 7, stair('north', 'dark_oak_stairs')); set(15, Y + 1, 7, stair('north', 'dark_oak_stairs')); // bench inside
for (const x of [13, 16]) set(x, Y + 2, 7, B.cHanging); // lamps in the car's end windows
// running board / dock edge under the car
for (let x = GX0; x <= GX1; x++) set(x, FLOOR, 9, B.pDeep);

// ---------- BOARDING PLATFORM (x12..18, z9..16) with railings all round; Waystone Plaza x13..17, z11..15 ----------
for (let x = 12; x <= 18; x++) for (let z = 9; z <= 16; z++) set(x, FLOOR, z, (x + z) % 2 ? B.spruce : B.dark);
for (const x of range(13, 17)) for (const z of range(11, 15)) {
  const center = x >= 14 && x <= 16 && z >= 12 && z <= 14;
  set(x, FLOOR, z, center ? B.pDeep : ((x + z) % 2 ? B.cutCopper : B.dTiles));
}
const openings = new Set(['12,10', '14,16', '15,16', '16,16', '14,9', '15,9']); // station path, approach, car door
for (let z = 9; z <= 16; z++) for (const x of [12, 18]) if (!openings.has(`${x},${z}`)) set(x, Y, z, FENCE);
for (let x = 12; x <= 18; x++) for (const z of [9, 16]) if (!openings.has(`${x},${z}`)) set(x, Y, z, FENCE);
for (const [x, z] of [[13, 11], [17, 11], [13, 15], [17, 15]]) { set(x, Y, z, DWALL); set(x, Y + 1, z, B.cLantern); }
for (const [x, z] of [[12, 9], [18, 9], [12, 16], [18, 16]]) set(x, Y + 1, z, B.lantern);
sign(17, Y, 10, 'south', 'WAYSTONE\nCAMP #06C');
set(11, FLOOR, 10, B.pAndesite);

// ---------- PERIMETER: dark oak fence on the ledge edges, gate south ----------
for (let z = CLIFF + 1; z <= 19; z++) { set(0, Y, z, FENCE); set(20, Y, z, FENCE); }
for (let x = 0; x <= 20; x++) if (x < 13 || x > 17) set(x, Y, 19, FENCE);
for (const x of [13, 17]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, log('y', 'dark_oak_log')); set(x, Y + 3, 19, B.cLantern); }
for (const x of range(14, 16)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, log('x', 'dark_oak_log')); }
for (const x of range(14, 16)) for (const z of range(17, 18)) set(x, FLOOR, z, B.pAndesite);
banner(15, Y + 2, 20, 'south');
sign(12, Y, 20, 'south', 'EXPEDITION CAMP\n#06C');
for (const [x, z] of [[0, 4], [20, 4], [0, 19], [20, 19], [0, 12], [20, 12], [5, 19], [9, 19], [20, 16]]) set(x, Y + 1, z, B.lantern);

// ---------- YARD (south-west): campfire, benches, woodpile, lamp posts ----------
for (const x of range(4, 6)) for (const z of range(15, 17)) set(x, FLOOR, z, B.cobDeep);
set(5, Y, 16, B.campfire);
set(4, Y, 16, stair('west')); set(6, Y, 16, stair('east')); set(5, Y, 17, stair('south')); set(5, Y, 15, stair('north'));
for (let x = 1; x <= 3; x++) set(x, Y, 18, log('x')); set(2, Y + 1, 18, log('x')); // woodpile
set(1, Y, 14, B.hay); set(1, Y, 13, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 1, Y, 13);
for (const [x, z] of [[9, 15], [2, 16], [11, 6], [11, 13], [8, 17], [1, 4]]) { set(x, Y, z, DWALL); set(x, Y + 1, z, B.lantern); }

// ---------- connections + write ----------
S.resolveConnections(new Set(['stone', 'andesite', 'deepslate', 'cobbled_deepslate', 'tuff', 'gravel', 'grass_block', 'polished_deepslate', 'deepslate_bricks', 'deepslate_tiles',
  'polished_andesite', 'waxed_copper', 'waxed_cut_copper', 'spruce_log', 'dark_oak_log', 'spruce_planks', 'dark_oak_planks', 'crafting_table', 'furnace', 'barrel', 'hay_block', 'chest']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
