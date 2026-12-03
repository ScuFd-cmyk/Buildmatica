// Expedition Mini Camp #06A: Mountain_Pass_Stone_AFrame_Lodge -> Bedrock .mcstructure
// 21 x 15 x 21. Terrace (z10..20): stone skirt y0..1, grass floor y2 (stand y3). North (z0..9): the mountainside rising to y9,
// railed along its foot so nothing walks down off it. The A-frame lodge (x6..14, z3..11) is dug into the slope; big fireplace at the back.
// Entrance from the east (gate x19, z16..18). Waystone goes on the overlook balcony at block (10,3,17).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Mountain_Pass_Stone_AFrame_Lodge';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  stone: blk('stone'), cobble: blk('cobblestone'), andesite: blk('andesite'), pAndesite: blk('polished_andesite'), gravel: blk('gravel'), dirt: blk('dirt'),
  grass: blk('grass_block'), coarse: blk('coarse_dirt'), path: blk('grass_path'), sb: blk('stone_bricks'), smooth: blk('smooth_stone'),
  pDeep: blk('polished_deepslate'), dBricks: blk('deepslate_bricks'), dTiles: blk('deepslate_tiles'), cobDeep: blk('cobbled_deepslate'),
  copper: blk('waxed_copper'), cutCopper: blk('waxed_cut_copper'), chisCopper: blk('waxed_chiseled_copper'), grate: blk('waxed_copper_grate'),
  spruce: blk('spruce_planks'), craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  cLantern: blk('waxed_copper_lantern', { hanging: 0 }), cHanging: blk('waxed_copper_lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  chain: blk('iron_chain', { pillar_axis: 'y' }), leaves: blk('spruce_leaves', { persistent_bit: 1, update_bit: 0 }), carpet: blk('red_carpet'),
  rod: blk('lightning_rod', { facing_direction: 1, powered_bit: 0 }), snow: blk('snow_layer', { height: 0, covered_bit: 0 }),
};
const log = (axis, kind = 'spruce_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'deepslate_tile_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const DWALL = { name: 'polished_deepslate_wall', pending: true };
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

// ---------- TERRACE + MOUNTAINSIDE ----------
const HILL = [9, 9, 8, 8, 7, 7, 6, 5, 5, 4]; // top block y for z0..9 (z9 is a 2-high face above the terrace)
const hillTop = (x, z) => HILL[z] + (z < 9 && z > 0 && hash(x, z) % 4 === 0 ? 1 : 0);
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const edge = x === 0 || x === SX - 1 || z === SZ - 1;
  const skirt = edge ? (hash(x, z) % 3 === 0 ? B.andesite : B.stone) : B.dirt;
  set(x, 0, z, skirt); set(x, 1, z, skirt);
  if (z >= 10) { set(x, FLOOR, z, hash(x, z) % 9 === 0 ? B.coarse : hash(x, z) % 13 === 1 ? B.gravel : B.grass); continue; }
  const top = hillTop(x, z);
  for (let y = FLOOR; y <= top; y++) set(x, y, z, y === top ? (hash(x + y, z) % 5 === 0 ? B.coarse : B.grass) : (hash(x * 7 + y, z) % 6 === 0 ? B.andesite : B.stone));
}
// boulders, snow patches and spruce on the slope
for (const [x, z] of [[2, 4], [17, 6], [18, 2], [3, 1]]) set(x, hillTop(x, z) + 1, z, B.cobble);
for (const [x, z] of [[1, 2], [4, 0], [16, 1], [19, 4], [2, 7], [19, 8]]) set(x, hillTop(x, z) + 1, z, B.snow);
const spruceTree = (x, z) => {
  const base = hillTop(x, z) + 1;
  for (let y = base; y <= Math.min(base + 3, 13); y++) set(x, y, z, log('y'));
  for (let dy = 1; dy <= 3; dy++) { const r = dy === 3 ? 1 : 2 - (dy === 2 ? 1 : 0); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if ((dx || dz) && Math.abs(dx) + Math.abs(dz) <= r + 1) set(x + dx, base + dy, z + dz, B.leaves); }
  set(x, Math.min(base + 4, 14), z, B.leaves);
};
spruceTree(2, 3); spruceTree(18, 4);
// railing along the foot of the slope (top of the 2-high face at z9) so nothing comes down onto the terrace
for (let x = 0; x <= 20; x++) if (x < 6 || x > 14) set(x, 5, 9, DWALL);
for (const x of [5, 15]) for (let z = 0; z <= 9; z++) set(x, hillTop(x, z) + 1, z, DWALL); // and along both sides of the dug-out lodge
for (const [x, z] of [[1, 9], [5, 9], [15, 9], [19, 9]]) set(x, 6, z, B.lantern);
for (const [x, z] of [[4, 2], [16, 3], [1, 6], [19, 6], [4, 5], [16, 7], [10, 0], [7, 1], [13, 1], [3, 8], [17, 8]]) set(x, hillTop(x, z) + 1, z, B.lantern); // hillside lamps

// ---------- A-FRAME LODGE (x6..14, z3..11): steep deepslate tile roof, copper ridge, stone gables ----------
const LX0 = 6, LX1 = 14, LZ0 = 3, LZ1 = 11, CX = 10;
const roofLow = x => 3 + 2 * (Math.abs(x - CX) <= 4 ? 4 - Math.abs(x - CX) : 0); // lowest roof y over column x (x6 -> 3, x7 -> 5, x8 -> 7, x9 -> 9, x10 -> 11)
// clear the dug-out room
for (let x = LX0; x <= LX1; x++) for (let z = LZ0 - 1; z <= LZ1 + 1; z++) for (let y = FLOOR; y <= 14; y++) S.clear(x, y, z);
for (let x = LX0; x <= LX1; x++) for (let z = LZ0; z <= LZ1 + 1; z++) set(x, FLOOR, z, z > LZ1 ? B.pDeep : (x === LX0 || x === LX1 ? B.pDeep : B.spruce));
for (let x = LX0; x <= LX1; x++) for (let y = FLOOR; y <= hillTop(x, LZ0 - 1); y++) set(x, y, LZ0 - 1, B.stone); // the hill closes in behind the back gable
for (let z = LZ0 - 1; z <= LZ1 + 1; z++) for (let x = LX0; x <= LX1; x++) {
  const k = Math.abs(x - CX);
  if (k === 0) { set(x, 11, z, B.cutCopper); continue; } // copper ridge
  const lo = 3 + 2 * (4 - k);
  set(x, lo, z, B.dTiles);
  set(x, lo + 1, z, stair(x < CX ? 'east' : 'west'));
}
// gables: back (z3) solid deepslate bricks, front (z11) polished andesite with a big window and the door
for (let x = LX0 + 1; x <= LX1 - 1; x++) for (let y = Y; y < roofLow(x); y++) {
  set(x, y, LZ0, B.dBricks);
  set(x, y, LZ1, B.pAndesite);
}
for (const [x, y] of [[9, 6], [10, 6], [11, 6], [9, 7], [10, 7], [11, 7], [9, 8], [10, 8], [11, 8], [10, 9], [10, 10], [8, 4], [12, 4]]) set(x, y, LZ1, PANE);
for (const x of [9, 11]) set(x, 5, LZ1, B.pDeep); set(10, 5, LZ1, B.pDeep); // transom
set(CX, Y, LZ1, blk('spruce_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(CX, Y + 1, LZ1, blk('spruce_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
for (const x of [8, 12]) set(x, Y, LZ1 + 1, B.cLantern); // porch lamps under the eave

// big fireplace on the back wall: deepslate brick surround, 3 campfires, mantel, chimney through the roof
for (let x = 8; x <= 12; x++) for (let y = Y; y <= 6; y++) if (x === 8 || x === 12 || y >= 5) set(x, y, LZ0 + 1, B.dBricks);
for (const x of [9, 10, 11]) { set(x, Y, LZ0 + 1, B.campfire); S.clear(x, Y + 1, LZ0 + 1); }
for (let x = 8; x <= 12; x++) set(x, 5, LZ0 + 2, blk('polished_deepslate_slab', { 'minecraft:vertical_half': 'top' })); // mantel shelf
for (let x = 8; x <= 12; x++) set(x, FLOOR, LZ0 + 2, B.pDeep); // hearth
for (let y = 7; y <= 12; y++) for (const x of [9, 10, 11]) if (x === 10 || y <= 9) set(x, y, LZ0 + 1, B.dBricks);
set(10, 13, LZ0 + 1, B.grate); // chimney cap
for (const x of [9, 11]) set(x, 6, LZ0 + 2, B.cLantern); // lanterns on the mantel

// ---------- INSIDE ----------
bed(7, Y, 6, 'north'); bed(13, Y, 6, 'north'); // heads against z5, under the low eaves
set(7, Y, 9, blk('chest', { 'minecraft:cardinal_direction': 'east' })); S.container('Chest', 7, Y, 9);
set(13, Y, 9, B.craft);
set(13, Y, 8, blk('blast_furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('BlastFurnace', 13, Y, 8);
set(13, Y, 10, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 13, Y, 10);
set(7, Y, 8, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 7, Y, 8);
set(9, Y, 7, stair('south', 'spruce_stairs')); set(11, Y, 7, stair('south', 'spruce_stairs')); // armchairs facing the fire
for (let x = 9; x <= 11; x++) for (let z = 6; z <= 8; z++) if (!(z === 7 && x !== 10)) set(x, Y, z, B.carpet);
for (const [x, z] of [[10, 7], [10, 10]]) { set(x, 10, z, B.chain); set(x, 9, z, B.chain); set(x, 8, z, B.cHanging); }
for (const [x, z] of [[8, 9], [12, 9], [8, 6], [12, 6]]) set(x, 6, z, B.hanging);

// ---------- WAYSTONE PLAZA: overlook balcony on the south edge (5x5, x8..12, z15..19; railing on z20) ----------
for (const x of range(8, 12)) for (const z of range(15, 19)) {
  const center = x >= 9 && x <= 11 && z >= 16 && z <= 18;
  set(x, FLOOR, z, center ? B.pDeep : ((x + z) % 2 ? B.pAndesite : B.dTiles));
}
for (const [x, z] of [[8, 15], [12, 15], [8, 19], [12, 19]]) { set(x, Y, z, DWALL); set(x, Y + 1, z, B.cLantern); }
sign(12, Y, 14, 'east', 'WAYSTONE\nCAMP #06A');
for (let x = 9; x <= 11; x++) for (let z = 12; z <= 14; z++) set(x, FLOOR, z, B.pAndesite); // lodge porch -> balcony
// brackets on the cliff face under the balcony (outer skirt face is z20)
for (let x = 7; x <= 13; x++) set(x, 1, 20, stair('north', 'deepslate_brick_stairs', 1));
for (let x = 7; x <= 13; x++) set(x, FLOOR, 20, B.pDeep);

// ---------- PERIMETER: overlook railing (south, west), east wall with the gate ----------
for (let x = 0; x <= 20; x++) set(x, Y, 20, DWALL);
for (let z = 10; z <= 20; z++) set(0, Y, z, DWALL);
for (let z = 10; z <= 20; z++) if (z < 16 || z > 18) set(19, Y, z, DWALL);
for (const z of [15, 19]) { for (let y = Y; y <= Y + 2; y++) set(19, y, z, B.pDeep); set(19, Y + 3, z, B.cLantern); }
for (const z of range(16, 18)) { set(19, Y, z, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'east', in_wall_bit: 0, open_bit: 0 })); set(19, Y + 2, z, B.dBricks); }
banner(20, Y + 2, 17, 'east');
sign(20, Y, 14, 'east', 'EXPEDITION CAMP\n#06A');
for (const z of range(16, 18)) for (const x of range(13, 18)) set(x, FLOOR, z, B.pAndesite); // gate -> balcony
for (const [x, z] of [[0, 10], [0, 15], [0, 20], [5, 20], [15, 20], [20, 20], [19, 10], [19, 12]]) set(x, Y + 1, z, B.lantern);
set(20, Y, 20, DWALL); set(20, Y + 1, 20, B.lantern);

// ---------- TERRACE: woodshed (west) and a stone cairn + benches (east) ----------
for (let z = 11; z <= 14; z++) for (let x = 1; x <= 4; x++) {
  if (x === 1 || z === 11) for (let y = Y; y <= Y + 1; y++) set(x, y, z, log('z', 'spruce_log'));
}
for (let z = 11; z <= 14; z++) for (let x = 1; x <= 4; x++) set(x, Y + 2, z, blk('spruce_slab', { 'minecraft:vertical_half': 'bottom' }));
for (let z = 12; z <= 14; z++) for (let x = 2; x <= 3; x++) if (z < 14) set(x, Y, z, log('x'));
set(4, Y, 13, blk('anvil', { 'minecraft:cardinal_direction': 'south' })); set(4, Y, 12, blk('grindstone', { attachment: 'standing', direction: 0 }));
set(3, Y, 14, B.hay); set(3, Y + 1, 14, B.lantern);
for (const [x, z] of [[2, 17], [5, 16], [15, 12], [17, 14], [6, 13]]) { set(x, Y, z, DWALL); set(x, Y + 1, z, B.lantern); } // lamp posts
// cairn and benches looking out over the valley
set(16, Y, 11, B.cobble); set(16, Y + 1, 11, B.stone); set(16, Y + 2, 11, B.cobble); set(16, Y + 3, 11, B.lantern);
for (const x of [3, 4, 5]) set(x, Y, 19, stair('north', 'spruce_stairs'));
for (const x of [15, 16, 17]) set(x, Y, 19, stair('north', 'spruce_stairs'));
set(6, Y, 19, B.lantern); set(14, Y, 19, B.lantern);

// ---------- LANDMARK: copper lightning-rod spire on the ridge ----------
set(CX, 12, 7, B.copper); set(CX, 13, 7, B.chisCopper); set(CX, 14, 7, B.rod);
for (const z of [5, 9]) set(CX, 12, z, B.cLantern);
set(CX, 12, LZ1 + 1, B.cutCopper); set(CX, 13, LZ1 + 1, B.cLantern); // copper finial over the front gable

// ---------- connections + write ----------
S.resolveConnections(new Set(['stone', 'cobblestone', 'andesite', 'polished_andesite', 'grass_block', 'coarse_dirt', 'gravel', 'dirt', 'stone_bricks', 'polished_deepslate',
  'deepslate_bricks', 'deepslate_tiles', 'spruce_log', 'spruce_planks', 'waxed_cut_copper', 'waxed_copper', 'crafting_table', 'barrel', 'hay_block', 'chest', 'blast_furnace']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
