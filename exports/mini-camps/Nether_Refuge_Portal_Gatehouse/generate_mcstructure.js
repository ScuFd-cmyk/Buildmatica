// Expedition Mini Camp #09C: Nether_Refuge_Portal_Gatehouse -> Bedrock .mcstructure  (built INSIDE the Nether, round the arrival portal)
// 21 x 15 x 21. Ghast-proof blackstone keep (walls x0..20 / z0..19, y3..7, ceiling y8, slab roof y9), no glass, iron-door gate between
// twin soul-lantern towers. A marked 4x5 "PORTAL HERE" spot (x5..8, y2..6, z4) is left as STRUCTURE VOID so loading keeps the existing portal.
// Waystone Plaza right beside the portal (x10..14, z2..6). NO beds / respawn anchor. Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Nether_Refuge_Portal_Gatehouse';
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
  obs: blk('obsidian'), cry: blk('crying_obsidian'),
  craft: blk('crafting_table'), smithing: blk('smithing_table'), lodestone: blk('lodestone'),
  sLantern: blk('soul_lantern', { hanging: 0 }), sHanging: blk('soul_lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }),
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

// ---------- SHELL ----------
const X0 = 0, X1 = 20, Z0 = 0, Z1 = 19;
for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
  const wall = x === X0 || x === X1 || z === Z0 || z === Z1;
  for (let y = Y; y <= 7; y++) {
    if (!wall) { S.clear(x, y, z); continue; }
    const pilaster = (z === Z0 || z === Z1) ? x % 5 === 0 : z % 5 === 0;
    set(x, y, z, pilaster ? B.pBasalt : y === Y ? B.obs : y === 7 ? B.rnb : hash(x * 3 + y, z) % 7 === 0 ? B.cracked : hash(x + y, z * 5) % 5 === 0 ? B.black : B.pbb);
  }
  set(x, 8, z, wall ? B.nb : B.pbb);
  set(x, 9, z, wall ? BWALL : B.slab);
  if (!wall) set(x, FLOOR, z, (x + z) % 2 ? B.slab : B.pSlab);
}
for (const x of [4, 10, 16]) for (const z of [5, 11]) set(x, 10, z, B.sLantern);
for (const [x, z] of [[0, 0], [20, 0], [0, 19], [20, 19], [10, 0], [0, 10], [20, 10], [3, 19], [17, 19]]) set(x, 10, z, B.sLantern);

// ---------- TWIN SOUL-LANTERN TOWERS flanking the gate (x6..8 and x12..14, z16..19), up to y14 ----------
for (const tx of [6, 12]) {
  for (let x = tx; x <= tx + 2; x++) for (let z = 16; z <= 19; z++) {
    const corner = (x === tx || x === tx + 2) && (z === 16 || z === 19);
    for (let y = Y; y <= 11; y++) set(x, y, z, corner ? B.pBasalt : y === 11 || y === 6 ? B.gilded : y === Y ? B.obs : hash(x + y * 7, z) % 6 === 0 ? B.cracked : B.pbb);
  }
  // lantern cage y12 (on the 3x3 north/south-centred top x tx..tx+2, z17..19): corner posts, soul lantern in the middle, open sides
  for (let x = tx; x <= tx + 2; x++) for (let z = 17; z <= 19; z++) {
    const corner = (x === tx || x === tx + 2) && (z === 17 || z === 19);
    set(x, 12, z, corner ? B.pBasalt : (x === tx + 1 && z === 18) ? B.sLantern : S.AIR);
    set(x, 13, z, corner ? B.chis : B.pbb);
  }
  set(tx + 1, 11, 18, B.chis);
  set(tx + 1, 14, 18, B.sLantern);
  for (const [x, z] of [[tx, 17], [tx + 2, 17], [tx, 19], [tx + 2, 19]]) set(x, 14, z, BWALL);
  for (let x = tx; x <= tx + 2; x++) set(x, 12, 16, S.AIR);
  set(tx + 1, 10, 15, B.sLantern);                                     // on the roof deck in front of each tower
  wallSign(tx + 1, Y + 1, 15, 'north', tx === 6 ? 'WEST TOWER' : 'EAST TOWER');
}
// lanterns hung on the outside faces of the towers, by the gate
for (const x of [7, 13]) { set(x, Y + 3, 20, B.sHanging); set(x, Y + 4, 20, blk('iron_chain', { pillar_axis: 'y' })); }

// ---------- GATE: iron door (south, x10) in a gatehouse passage x9..11, z16..18 ----------
set(10, Y, Z1, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(10, Y + 1, Z1, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
for (const x of [9, 11]) for (let y = Y; y <= Y + 2; y++) set(x, y, Z1, B.cry);
set(10, Y + 2, Z1, B.gilded);
for (const x of [9, 10, 11]) set(x, Y + 3, Z1, B.obs);
set(11, Y + 1, Z1 + 1, blk('polished_blackstone_button', { facing_direction: 3, button_pressed_bit: 0 }));
set(9, Y + 1, Z1 - 1, blk('polished_blackstone_button', { facing_direction: 2, button_pressed_bit: 0 }));
banner(10, Y + 2, Z1 + 1, 'south');
spruceSign(15, Y, 20, 'south', 'EXPEDITION CAMP\n#09C');
for (const x of [3, 17]) { set(x, Y, 20, BWALL); set(x, Y + 1, 20, B.sLantern); }
for (let z = 16; z <= 18; z++) set(10, FLOOR, z, B.pSlab);
set(10, 7, 17, B.sHanging);

// ---------- PORTAL HERE: 4x5 frame spot x5..8, y2..6, z4 (structure void), crying obsidian pillars + lintel ----------
for (const x of [4, 9]) { set(x, FLOOR, 4, B.obs); for (let y = Y; y <= 6; y++) set(x, y, 4, B.cry); }
for (let x = 4; x <= 9; x++) set(x, 7, 4, x === 4 || x === 9 ? B.obs : B.chis);
for (const x of range(5, 8)) for (const z of [3, 5]) set(x, FLOOR, z, B.bSlab);           // blackstone-slab landing both sides
wallSign(4, Y + 1, 5, 'south', 'PORTAL HERE\nkeep this 4x5\nframe spot clear');
wallSign(9, Y + 1, 3, 'north', 'PORTAL HERE\nback to the\nOverworld');
wallSign(6, 7, 5, 'south', 'ARRIVAL GATE');
set(2, Y, 2, B.lodestone);
wallSign(2, Y + 1, 1, 'south', 'LODESTONE\nlink a compass\nto find home');
for (const [x, z] of [[6, 2], [7, 6], [2, 5]]) set(x, 7, z, B.sHanging);

// ---------- WAYSTONE PLAZA right beside the portal (x10..14, z2..6) ----------
for (const x of range(10, 14)) for (const z of range(2, 6)) {
  const center = x >= 11 && x <= 13 && z >= 3 && z <= 5;
  set(x, FLOOR, z, center ? B.pSlab : B.slab);
}
for (const [x, z] of [[10, 2], [14, 2], [10, 6], [14, 6]]) { set(x, Y, z, BWALL); set(x, Y + 1, z, B.sLantern); }
for (const [x, z] of [[11, 2], [13, 2]]) set(x, Y, z, blk('polished_blackstone_brick_slab', { 'minecraft:vertical_half': 'top' }));
sign(15, Y, 6, 'south', 'WAYSTONE\nCAMP #09C');

// ---------- WART GARDEN (north-east, x16..19, z1..2) ----------
for (let x = 16; x <= 19; x++) { set(x, FLOOR, 1, B.soulSand); set(x, Y, 1, B.wart); set(x, Y, 2, NBF); }

// ---------- columns ----------
for (const [x, z] of [[6, 9], [15, 9], [6, 13], [15, 13]]) { for (let y = Y; y <= 6; y++) set(x, y, z, B.pBasalt); set(x, 7, z, B.chis); set(x, FLOOR, z, B.pbb); }

// ---------- SEATING NOOK by the campfire (west, x1..5, z9..12) ----------
set(3, FLOOR, 11, B.pbb); set(3, Y, 11, B.campfire);
set(2, Y, 11, stair('west')); set(4, Y, 11, stair('east')); set(3, Y, 10, stair('north')); set(3, Y, 12, stair('south'));
for (const [x, z] of [[2, 10], [4, 10], [2, 12], [4, 12]]) set(x, Y, z, B.carpet);
set(3, 7, 11, B.nb); set(3, 6, 11, stair('south', 'nether_brick_stairs', 1));
for (let x = 1; x <= 4; x++) set(x, Y, 8, NBF);
spruceSign(1, Y, 9, 'east', 'NO BEDS HERE!\nRespawn is at\nthe hub; take\nthe waystone back');

// ---------- STORAGE (south-west) ----------
set(1, Y, 14, blk('chest', { 'minecraft:cardinal_direction': 'east' })); set(1, Y, 15, blk('chest', { 'minecraft:cardinal_direction': 'east' }));
S.container('Chest', 1, Y, 14, { pairx: 1, pairz: 15, pairlead: 1 }); S.container('Chest', 1, Y, 15, { pairx: 1, pairz: 14, pairlead: 0 });
for (const z of [16, 17]) { set(1, Y, z, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 1, Y, z); }
set(3, Y, 18, blk('brewing_stand', { brewing_stand_slot_a_bit: 0, brewing_stand_slot_b_bit: 0, brewing_stand_slot_c_bit: 0 })); S.container('BrewingStand', 3, Y, 18);
set(2, Y, 18, blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }));

// ---------- WORKSHOP (east, x15..19) ----------
set(19, Y, 7, B.craft);
set(19, Y, 8, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 19, Y, 8);
set(19, Y, 9, blk('blast_furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('BlastFurnace', 19, Y, 9);
set(19, Y, 10, blk('smoker', { 'minecraft:cardinal_direction': 'west' })); S.container('Smoker', 19, Y, 10);
set(19, Y, 12, B.smithing);
set(17, Y, 14, blk('anvil', { 'minecraft:cardinal_direction': 'west' }));
set(19, Y, 15, blk('chest', { 'minecraft:cardinal_direction': 'west' })); set(19, Y, 16, blk('chest', { 'minecraft:cardinal_direction': 'west' }));
S.container('Chest', 19, Y, 15, { pairx: 19, pairz: 16, pairlead: 1 }); S.container('Chest', 19, Y, 16, { pairx: 19, pairz: 15, pairlead: 0 });
set(19, Y, 17, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 19, Y, 17);
wallSign(18, Y + 2, 18, 'north', 'PORTAL\nGATEHOUSE\nBetterNether\nexpedition');

// ---------- light ----------
for (const [x, z] of [[3, 6], [17, 5], [10, 10], [10, 14], [3, 15], [17, 11], [17, 17], [4, 17], [16, 15], [3, 1]]) set(x, 7, z, B.sHanging);
for (const [x, z] of [[1, 7], [19, 6], [5, 18], [15, 18], [8, 7], [12, 8], [19, 3]]) set(x, Y, z, B.sLantern);

// ---------- the portal spot itself: structure void (keeps the world's portal / whatever is there) ----------
for (let x = 5; x <= 8; x++) for (let y = FLOOR; y <= 6; y++) S.void(x, y, 4);

S.resolveConnections(new Set(['blackstone', 'polished_blackstone', 'polished_blackstone_bricks', 'cracked_polished_blackstone_bricks', 'chiseled_polished_blackstone',
  'gilded_blackstone', 'smooth_basalt', 'basalt', 'polished_basalt', 'nether_brick', 'red_nether_brick', 'soul_soil', 'soul_sand', 'obsidian', 'crying_obsidian',
  'crafting_table', 'furnace', 'blast_furnace', 'smoker', 'smithing_table', 'lodestone', 'chest', 'barrel']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
