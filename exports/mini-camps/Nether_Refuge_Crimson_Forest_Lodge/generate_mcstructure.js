// Expedition Mini Camp #09B: Nether_Refuge_Crimson_Forest_Lodge -> Bedrock .mcstructure  (built for INSIDE the Nether)
// 21 x 15 x 21. A ghast-proof blackstone / nether brick shell (x0..20, z0..19): low side aisles (walls y3..7, plank ceiling y8, slab roof y9) and a
// high vaulted nave down the middle (x7..13, vault to y9, ceiling y10, roof y11) where the Waystone Plaza sits. Crimson and warped planks line the
// inside only; shroomlights light everything; bottom-slab floors (no spawns); iron door; NO beds / respawn anchor. Landmark: shroomlight lantern
// tower on the south-east corner (to y14). Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Nether_Refuge_Crimson_Forest_Lodge';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

const B = {
  black: blk('blackstone'), pb: blk('polished_blackstone'), pbb: blk('polished_blackstone_bricks'), cracked: blk('cracked_polished_blackstone_bricks'),
  chis: blk('chiseled_polished_blackstone'), gilded: blk('gilded_blackstone'), nb: blk('nether_brick'), rnb: blk('red_nether_brick'), chisNB: blk('chiseled_nether_bricks'),
  basalt: blk('basalt', { pillar_axis: 'y' }), soulSoil: blk('soul_soil'),
  crimson: blk('crimson_planks'), warped: blk('warped_planks'), cStem: blk('stripped_crimson_stem', { pillar_axis: 'y' }), wStem: blk('stripped_warped_stem', { pillar_axis: 'y' }),
  wartBlock: blk('nether_wart_block'), wWart: blk('warped_wart_block'), shroom: blk('shroomlight'),
  craft: blk('crafting_table'), smithing: blk('smithing_table'), carpet: blk('red_carpet'), cyanCarpet: blk('cyan_carpet'),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }),
  slab: blk('polished_blackstone_brick_slab', { 'minecraft:vertical_half': 'bottom' }), pSlab: blk('polished_blackstone_slab', { 'minecraft:vertical_half': 'bottom' }),
  cSlab: blk('crimson_slab', { 'minecraft:vertical_half': 'bottom' }), wSlab: blk('warped_slab', { 'minecraft:vertical_half': 'bottom' }),
  wSlabTop: blk('warped_slab', { 'minecraft:vertical_half': 'top' }), cSlabTop: blk('crimson_slab', { 'minecraft:vertical_half': 'top' }),
};
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'nether_brick_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const sign = (x, y, z, dir, text, wood = 'warped') => { set(x, y, z, blk(`${wood}_standing_sign`, { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const wallSign = (x, y, z, face, text) => { set(x, y, z, blk('crimson_wall_sign', { facing_direction: FACING[face] })); S.sign(x, y, z, text); };
const BWALL = { name: 'polished_blackstone_brick_wall', pending: true }, NBF = { name: 'nether_brick_fence', pending: true }, CFENCE = { name: 'crimson_fence', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
const banner = (x, y, z, face) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
};
const shellBlock = (x, y, z) => { const h = hash(x * 3 + y * 7, z * 5) % 9; return h < 1 ? B.cracked : h < 3 ? B.black : h < 4 ? B.nb : B.pbb; };

// ---------- SKIRT + apron ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  set(x, 0, z, B.basalt); set(x, 1, z, hash(x, z) % 4 ? B.black : B.soulSoil); set(x, FLOOR, z, B.black);
}

// ---------- SHELL + LINING (aisles everywhere first) ----------
for (let x = 0; x <= 20; x++) for (let z = 0; z <= 19; z++) {
  const outer = x === 0 || x === 20 || z === 0 || z === 19;
  const lining = !outer && (x === 1 || x === 19 || z === 1 || z === 18);
  for (let y = Y; y <= 7; y++) {
    if (outer) set(x, y, z, (x % 5 === 0 && (z === 0 || z === 19)) || (z % 6 === 0 && (x === 0 || x === 20)) ? B.chis : y === 7 ? B.rnb : shellBlock(x, y, z));
    else if (lining) set(x, y, z, (x + z) % 4 === 0 ? B.cStem : y === Y ? B.crimson : (Math.floor((x + z) / 2) % 2 ? B.crimson : B.warped));
    else S.clear(x, y, z);
  }
  set(x, 8, z, outer ? B.nb : ((x + z) % 2 ? B.warped : B.crimson));       // aisle ceiling (planks inside, nether brick at the edge)
  set(x, 9, z, outer ? BWALL : B.slab);                                     // aisle roof deck + parapet
  if (!outer && !lining) set(x, FLOOR, z, (x + z) % 2 ? B.cSlab : B.wSlab);
}
// shroomlights set into the aisle ceilings
for (const x of [3, 17]) for (const z of [3, 7, 11, 15]) set(x, 8, z, B.shroom);

// ---------- NAVE (x7..13): arcades on x6 / x14, vault, clerestory, high ceiling ----------
for (let z = 1; z <= 18; z++) {
  for (let x = 7; x <= 13; x++) {
    if (z >= 2 && z <= 17) set(x, FLOOR, z, (x + z) % 2 ? B.slab : B.pSlab);
    for (let y = 8; y <= 9; y++) S.clear(x, y, z);
    set(x, 10, z, B.nb);                                                    // nave ceiling
    set(x, 11, z, B.slab);                                                  // nave roof deck
  }
  for (const x of [6, 14]) { for (let y = 8; y <= 10; y++) set(x, y, z, shellBlock(x, y, z)); set(x, 11, z, BWALL); } // clerestory walls + parapet
  if (z >= 2 && z <= 17) {
    set(7, 8, z, stair('west', 'nether_brick_stairs', 1)); set(13, 8, z, stair('east', 'nether_brick_stairs', 1));
    set(7, 9, z, B.nb); set(13, 9, z, B.nb);
    set(8, 9, z, stair('west', 'nether_brick_stairs', 1)); set(12, 9, z, stair('east', 'nether_brick_stairs', 1));
  }
}
for (const gz of [0, 19]) for (let x = 7; x <= 13; x++) { for (let y = 8; y <= 10; y++) set(x, y, gz, shellBlock(x, y, gz)); set(x, 11, gz, BWALL); }
for (const gz of [1, 18]) for (let x = 7; x <= 13; x++) for (let y = 8; y <= 9; y++) set(x, y, gz, x === 10 ? B.cStem : B.crimson);
for (const z of [3, 6, 9, 12, 15]) set(10, 10, z, B.shroom);              // shroomlights in the vault
// arcade: columns at z2,5,8,11,14,17 on x6 / x14, arches (upside-down stairs) at y7, beam over the openings
for (const x of [6, 14]) for (let z = 2; z <= 17; z++) {
  const col = (z - 2) % 3 === 0;
  if (col) { for (let y = Y; y <= 6; y++) set(x, y, z, y === Y ? B.pbb : B.wStem); set(x, 7, z, B.chis); }
  else set(x, 7, z, stair((z - 2) % 3 === 1 ? 'north' : 'south', 'polished_blackstone_brick_stairs', 1));
}

// ---------- ENTRANCE: iron door (south, x10) through shell + lining ----------
set(10, Y, 19, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(10, Y + 1, 19, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
for (const x of [9, 11]) for (let y = Y; y <= Y + 2; y++) set(x, y, 19, B.chis);
set(10, Y + 2, 19, B.gilded);
for (let y = Y; y <= Y + 1; y++) S.clear(10, y, 18);
set(10, FLOOR, 18, B.slab);
set(11, Y + 1, 20, blk('polished_blackstone_button', { facing_direction: 3, button_pressed_bit: 0 }));
set(9, Y + 1, 17, blk('polished_blackstone_button', { facing_direction: 2, button_pressed_bit: 0 }));
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#09B', 'spruce');
for (const x of [4, 7, 16]) { set(x, Y, 20, BWALL); set(x, Y + 1, 20, B.shroom); }

// ---------- WAYSTONE PLAZA under the vault (x8..12, z9..13) ----------
for (const x of range(8, 12)) for (const z of range(9, 13)) {
  const center = x >= 9 && x <= 11 && z >= 10 && z <= 12;
  set(x, FLOOR, z, center ? B.pSlab : (x === 8 || x === 12) && (z === 9 || z === 13) ? B.gilded : (x + z) % 2 ? B.cSlab : B.wSlab);
}
for (const [x, z] of [[8, 9], [12, 9], [8, 13], [12, 13]]) { set(x, Y, z, BWALL); set(x, Y + 1, z, B.shroom); }
sign(13, Y, 13, 'south', 'WAYSTONE\nCAMP #09B');
for (let z = 14; z <= 17; z++) set(10, Y, z, B.carpet);                    // red runner from the door

// ---------- WEST AISLE: campfire nook, stores, brewing ----------
set(3, FLOOR, 4, B.pbb); set(3, Y, 4, B.campfire);
set(2, Y, 4, stair('west', 'crimson_stairs')); set(4, Y, 4, stair('east', 'crimson_stairs')); set(3, Y, 3, stair('north', 'warped_stairs')); set(3, Y, 5, stair('south', 'warped_stairs'));
for (const z of [7]) for (let x = 2; x <= 4; x++) set(x, Y, z, CFENCE);
set(2, Y, 9, blk('chest', { 'minecraft:cardinal_direction': 'east' })); set(2, Y, 10, blk('chest', { 'minecraft:cardinal_direction': 'east' }));
S.container('Chest', 2, Y, 9, { pairx: 2, pairz: 10, pairlead: 1 }); S.container('Chest', 2, Y, 10, { pairx: 2, pairz: 9, pairlead: 0 });
for (const z of [11, 12]) { set(2, Y, z, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 2, Y, z); }
set(2, Y, 15, blk('brewing_stand', { brewing_stand_slot_a_bit: 0, brewing_stand_slot_b_bit: 0, brewing_stand_slot_c_bit: 0 })); S.container('BrewingStand', 2, Y, 15);
set(2, Y, 16, blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }));
for (const z of [13, 14]) { set(4, Y, z, B.wSlabTop); set(5, Y, z, stair('east', 'crimson_stairs')); }
wallSign(3, Y + 2, 2, 'south', 'CRIMSON LODGE\nBetterNether\nexpedition');
wallSign(5, Y + 2, 2, 'south', 'NO BEDS HERE!\nRespawn at hub,\nthen waystone');

// ---------- EAST AISLE: workshop ----------
set(18, Y, 3, B.craft);
set(18, Y, 4, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 18, Y, 4);
set(18, Y, 5, blk('smoker', { 'minecraft:cardinal_direction': 'west' })); S.container('Smoker', 18, Y, 5);
set(18, Y, 6, blk('blast_furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('BlastFurnace', 18, Y, 6);
set(18, Y, 8, B.smithing);
set(16, Y, 9, blk('anvil', { 'minecraft:cardinal_direction': 'west' }));
set(18, Y, 11, blk('chest', { 'minecraft:cardinal_direction': 'west' })); S.container('Chest', 18, Y, 11);
set(18, Y, 13, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 18, Y, 13);
for (const [x, z] of [[17, 15], [18, 16]]) set(x, Y, z, B.wartBlock); set(18, Y, 15, B.wWart);  // "forest" corner: wart blocks
for (const z of [3, 4, 5, 6]) set(16, Y, z, B.cyanCarpet);

// ---------- LANDMARK: shroomlight lantern tower (SE corner x17..20, z16..19) ----------
for (let x = 17; x <= 20; x++) for (let z = 16; z <= 19; z++) {
  const edge = x === 17 || x === 20 || z === 16 || z === 19, corner = (x === 17 || x === 20) && (z === 16 || z === 19);
  for (let y = 9; y <= 10; y++) set(x, y, z, edge ? (corner ? B.chis : B.pbb) : B.nb);
  for (let y = 11; y <= 13; y++) set(x, y, z, corner ? B.nb : edge ? NBF : B.shroom);
  set(x, 14, z, corner ? B.chisNB : B.slab);
}

S.resolveConnections(new Set(['blackstone', 'polished_blackstone', 'polished_blackstone_bricks', 'cracked_polished_blackstone_bricks', 'chiseled_polished_blackstone',
  'gilded_blackstone', 'nether_brick', 'red_nether_brick', 'chiseled_nether_bricks', 'basalt', 'soul_soil', 'crimson_planks', 'warped_planks', 'stripped_crimson_stem',
  'stripped_warped_stem', 'nether_wart_block', 'warped_wart_block', 'shroomlight', 'crafting_table', 'furnace', 'smoker', 'blast_furnace', 'smithing_table', 'chest', 'barrel']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
