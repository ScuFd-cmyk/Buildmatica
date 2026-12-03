// Expedition Mini Camp #09A: Nether_Refuge_Basalt_Hideout -> Bedrock .mcstructure  (built for INSIDE the Nether)
// 21 x 15 x 21. One fully enclosed, ghast-proof hall (walls x0..20 / z0..19, y3..7, ceiling y8, slab roof y9): blackstone + basalt + nether brick,
// no glass anywhere, iron door with buttons, soul-lantern lighting, interior floored with bottom slabs so nothing spawns, NO beds / respawn anchor.
// Waystone Plaza in the middle of the hall (5 blocks of headroom). Landmark: soul-fire beacon pillar rising through the roof (NE corner).
// Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Nether_Refuge_Basalt_Hideout';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

const pil = (axis, kind = 'polished_basalt') => blk(kind, { pillar_axis: axis });
const B = {
  black: blk('blackstone'), pb: blk('polished_blackstone'), pbb: blk('polished_blackstone_bricks'), cracked: blk('cracked_polished_blackstone_bricks'),
  chis: blk('chiseled_polished_blackstone'), gilded: blk('gilded_blackstone'), smoothB: blk('smooth_basalt'), basalt: pil('y', 'basalt'), pBasalt: pil('y'),
  nb: blk('nether_brick'), rnb: blk('red_nether_brick'), chisNB: blk('chiseled_nether_bricks'), soulSoil: blk('soul_soil'), soulSand: blk('soul_sand'),
  craft: blk('crafting_table'), smithing: blk('smithing_table'), lodestone: blk('lodestone'),
  sLantern: blk('soul_lantern', { hanging: 0 }), sHanging: blk('soul_lantern', { hanging: 1 }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }), soulFire: blk('soul_campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }),
  slab: blk('polished_blackstone_brick_slab', { 'minecraft:vertical_half': 'bottom' }), pSlab: blk('polished_blackstone_slab', { 'minecraft:vertical_half': 'bottom' }),
  bSlab: blk('blackstone_slab', { 'minecraft:vertical_half': 'bottom' }), wart: blk('nether_wart', { age: 3 }), carpet: blk('red_carpet'),
};
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'polished_blackstone_brick_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('crimson_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const spruceSign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const wallSign = (x, y, z, face, text) => { set(x, y, z, blk('crimson_wall_sign', { facing_direction: FACING[face] })); S.sign(x, y, z, text); };
const BWALL = { name: 'polished_blackstone_brick_wall', pending: true }, NBF = { name: 'nether_brick_fence', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
const banner = (x, y, z, face) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
};

// ---------- SKIRT + apron ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const h = hash(x, z) % 5;
  set(x, 0, z, B.basalt); set(x, 1, z, h === 0 ? B.soulSoil : h === 1 ? B.basalt : B.black);
  set(x, FLOOR, z, z === 20 ? (h < 2 ? B.smoothB : B.black) : B.black);
}

// ---------- SHELL: walls x0/x20/z0/z19 y3..8, ceiling y9, roof slabs y10, parapet ----------
const X0 = 0, X1 = 20, Z0 = 0, Z1 = 19;
for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
  const wall = x === X0 || x === X1 || z === Z0 || z === Z1;
  for (let y = Y; y <= 7; y++) {
    if (!wall) { S.clear(x, y, z); continue; }
    const pilaster = (z === Z0 || z === Z1) ? x % 5 === 0 : z % 5 === 0 || z === Z1;
    set(x, y, z, pilaster ? B.pBasalt : y === 7 ? B.rnb : y === Y ? B.pbb : hash(x * 3 + y, z) % 7 === 0 ? B.cracked : hash(x + y, z * 5) % 5 === 0 ? B.black : B.pbb);
  }
  set(x, 8, z, wall ? B.nb : B.pbb);                     // ceiling (nether brick rim)
  set(x, 9, z, wall ? BWALL : B.slab);                               // roof: slab deck + blackstone brick wall parapet
  if (!wall) set(x, FLOOR, z, (x + z) % 2 ? B.slab : B.pSlab);        // interior floor: bottom slabs (no spawns)
}
// roof lighting
for (const x of [4, 10, 16]) for (const z of [5, 10, 15]) set(x, 10, z, B.sLantern);
for (const [x, z] of [[0, 0], [20, 0], [0, 19], [20, 19], [10, 0], [0, 10], [20, 10], [10, 19], [5, 19], [15, 19]]) set(x, 10, z, B.sLantern);

// ---------- ENTRANCE: iron door (south, x10), buttons, vestibule ----------
set(10, Y, Z1, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(10, Y + 1, Z1, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
for (const x of [9, 11]) for (let y = Y; y <= Y + 2; y++) set(x, y, Z1, B.chis);
set(10, Y + 2, Z1, B.gilded);
set(11, Y + 1, Z1 + 1, blk('polished_blackstone_button', { facing_direction: 3, button_pressed_bit: 0 }));
set(9, Y + 1, Z1 - 1, blk('polished_blackstone_button', { facing_direction: 2, button_pressed_bit: 0 }));
banner(10, Y + 2, Z1 + 1, 'south');
spruceSign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#09A');
for (const x of [4, 8, 16]) { set(x, Y, 20, BWALL); set(x, Y + 1, 20, B.sLantern); }
for (const x of [7, 13]) for (let z = 16; z <= 18; z++) for (let y = Y; y <= 7; y++) set(x, y, z, y === Y ? B.pbb : B.pb); // vestibule walls
for (const x of [7, 13]) set(x, Y + 2, 16, B.chis);
for (const x of range(8, 12)) set(x, FLOOR, 17, B.slab);

// ---------- WAYSTONE PLAZA in the middle of the hall (x8..12, z11..15) ----------
for (const x of range(8, 12)) for (const z of range(11, 15)) {
  const center = x >= 9 && x <= 11 && z >= 12 && z <= 14;
  set(x, FLOOR, z, center ? B.pSlab : (x === 8 || x === 12) && (z === 11 || z === 15) ? B.gilded : B.slab);
}
for (const [x, z] of [[8, 11], [12, 11], [8, 15], [12, 15]]) { set(x, Y, z, BWALL); set(x, Y + 1, z, B.sLantern); }
sign(13, Y, 15, 'south', 'WAYSTONE\nCAMP #09A');
// basalt columns round the plaza holding the ceiling
for (const [x, z] of [[6, 5], [14, 5], [6, 10], [14, 10]]) { for (let y = Y; y <= 6; y++) set(x, y, z, B.pBasalt); set(x, 7, z, B.chis); set(x, FLOOR, z, B.pbb); }

// ---------- SEATING NOOK by the campfire (north-west, x1..5, z1..7) ----------
set(3, FLOOR, 4, B.pbb); set(3, Y, 4, B.campfire);
set(2, Y, 4, stair('west')); set(4, Y, 4, stair('east')); set(3, Y, 3, stair('north')); set(3, Y, 5, stair('south'));
for (const [x, z] of [[2, 3], [4, 3], [2, 5], [4, 5]]) set(x, Y, z, B.carpet);
for (let x = 1; x <= 4; x++) set(x, Y, 8, NBF);                     // low nether brick fence round the nook
for (let z = 1; z <= 2; z++) set(6, Y, z, NBF);
// hood over the fire
for (const [x, z] of [[3, 4]]) { set(x, 7, z, B.nb); set(x, 6, z, stair('south', 'nether_brick_stairs', 1)); }
spruceSign(1, Y, 6, 'east', 'NO BEDS HERE!\nRespawn is at\nthe hub; take\nthe waystone back');

// ---------- WART GARDEN (north centre, x8..12, z1..2) on soul sand, nether brick fence front ----------
for (let x = 8; x <= 12; x++) { set(x, FLOOR, 1, B.soulSand); set(x, Y, 1, B.wart); set(x, Y, 2, NBF); }
set(10, Y, 2, BWALL); set(10, Y + 1, 2, B.sLantern);

// ---------- WORKSHOP (east, x15..19) ----------
set(19, Y, 6, B.craft);
set(19, Y, 7, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 19, Y, 7);
set(19, Y, 8, blk('blast_furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('BlastFurnace', 19, Y, 8);
set(19, Y, 9, blk('smoker', { 'minecraft:cardinal_direction': 'west' })); S.container('Smoker', 19, Y, 9);
set(19, Y, 11, B.smithing);
set(17, Y, 13, blk('anvil', { 'minecraft:cardinal_direction': 'west' }));
set(19, Y, 13, B.lodestone);
set(19, Y, 15, blk('chest', { 'minecraft:cardinal_direction': 'west' })); set(19, Y, 16, blk('chest', { 'minecraft:cardinal_direction': 'west' }));
S.container('Chest', 19, Y, 15, { pairx: 19, pairz: 16, pairlead: 1 }); S.container('Chest', 19, Y, 16, { pairx: 19, pairz: 15, pairlead: 0 });
set(19, Y, 17, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 19, Y, 17);
// storage + brewing (south-west)
set(1, Y, 12, blk('chest', { 'minecraft:cardinal_direction': 'east' })); S.container('Chest', 1, Y, 12);
for (const z of [13, 14]) { set(1, Y, z, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 1, Y, z); }
set(2, Y, 17, blk('brewing_stand', { brewing_stand_slot_a_bit: 0, brewing_stand_slot_b_bit: 0, brewing_stand_slot_c_bit: 0 })); S.container('BrewingStand', 2, Y, 17);
set(1, Y, 17, blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }));
for (let x = 1; x <= 3; x++) set(x, Y, 10, blk('polished_blackstone_brick_slab', { 'minecraft:vertical_half': 'top' }));
wallSign(3, Y + 2, 1, 'south', 'BASALT HIDEOUT\nBetterNether\nexpedition');

// ---------- LANDMARK: soul-fire beacon pillar (x17..19, z1..3) up through the roof ----------
for (let x = 17; x <= 19; x++) for (let z = 1; z <= 3; z++) for (let y = Y; y <= 13; y++) {
  const ring = (x === 18 && z === 2) ? false : true;
  set(x, y, z, y === 13 ? B.chis : y === 11 || y === 9 || y === 6 ? B.gilded : (ring ? pil('y') : B.basalt));
}
set(18, 14, 2, B.soulFire);
for (const [x, z] of [[17, 1], [19, 1], [17, 3], [19, 3]]) set(x, 14, z, B.sLantern);
for (const [x, z] of [[16, 2], [18, 4]]) set(x, Y + 1, z, B.sLantern);          // glow at the base inside

// ---------- hanging soul lanterns under the ceiling ----------
for (const [x, z] of [[3, 11], [3, 15], [10, 5], [10, 9], [16, 7], [16, 12], [16, 17], [4, 17], [10, 17], [8, 4], [12, 4]]) set(x, 7, z, B.sHanging);
for (const [x, z] of [[2, 7], [17, 10], [5, 14], [18, 18], [2, 18], [14, 7]]) set(x, Y, z, B.sLantern);

S.resolveConnections(new Set(['blackstone', 'polished_blackstone', 'polished_blackstone_bricks', 'cracked_polished_blackstone_bricks', 'chiseled_polished_blackstone',
  'gilded_blackstone', 'smooth_basalt', 'basalt', 'polished_basalt', 'nether_brick', 'red_nether_brick', 'soul_soil', 'soul_sand', 'crafting_table', 'furnace', 'blast_furnace',
  'smoker', 'smithing_table', 'lodestone', 'chest', 'barrel']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
