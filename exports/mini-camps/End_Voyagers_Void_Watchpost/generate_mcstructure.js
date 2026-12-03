// Expedition Mini Camp #10A: End_Voyagers_Void_Watchpost -> Bedrock .mcstructure  (built on the End islands)
// 21 x 15 x 21. Purpur + end stone brick watchpost (walls x2..18 / z2..17, y3..7, ceiling y8, slab roof y9), fully enclosed,
// windows ONLY in the bottom row (y3, below eye level: no enderman stares), iron door with buttons, railing round the whole void-edge platform.
// Waystone Plaza in the middle of the hall. Landmark: purpur spire with end rods on the roof above the plaza. NO beds / respawn anchor.
// Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'End_Voyagers_Void_Watchpost';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

const B = {
  endStone: blk('end_stone'), eb: blk('end_bricks'), purpur: blk('purpur_block'), pillar: blk('purpur_pillar', { pillar_axis: 'y' }),
  obs: blk('obsidian'), glass: blk('purple_stained_glass'),
  pSlab: blk('purpur_slab', { 'minecraft:vertical_half': 'bottom' }), ebSlab: blk('end_stone_brick_slab', { 'minecraft:vertical_half': 'bottom' }),
  pSlabTop: blk('purpur_slab', { 'minecraft:vertical_half': 'top' }),
  rodUp: blk('end_rod', { facing_direction: 1 }), rodDown: blk('end_rod', { facing_direction: 0 }),
  lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }),
  craft: blk('crafting_table'), carpet: blk('purple_carpet'), mCarpet: blk('magenta_carpet'),
};
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'purpur_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const spruceSign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const wallSign = (x, y, z, face, text) => { set(x, y, z, blk('spruce_wall_sign', { facing_direction: FACING[face] })); S.sign(x, y, z, text); };
const EWALL = { name: 'end_stone_brick_wall', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
const banner = (x, y, z, face) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
};

// ---------- SKIRT (end stone island chunk) + platform ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const edge = x === 0 || x === 20 || z === 0 || z === 20;
  set(x, 0, z, B.endStone); set(x, 1, z, B.endStone);
  set(x, FLOOR, z, edge ? B.eb : hash(x, z) % 4 === 0 ? B.endStone : B.eb);
}
// ---------- RAILING round the void edge (x0/x20/z0/z20), gap x9..11 on the south ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const edge = x === 0 || x === 20 || z === 0 || z === 20;
  if (!edge || (z === 20 && x >= 9 && x <= 11)) continue;
  const post = (x % 5 === 0) && (z % 5 === 0);
  set(x, Y, z, post ? B.pillar : EWALL);
  if (post) set(x, Y + 1, z, B.rodUp);
}
for (const x of [8, 12]) { set(x, Y, 20, B.obs); set(x, Y + 1, 20, B.obs); set(x, Y + 2, 20, B.rodUp); }   // gate posts at the gap

// ---------- WATCHPOST SHELL x2..18, z2..17 ----------
const X0 = 2, X1 = 18, Z0 = 2, Z1 = 17;
for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
  const wall = x === X0 || x === X1 || z === Z0 || z === Z1;
  const corner = (x === X0 || x === X1) && (z === Z0 || z === Z1);
  for (let y = Y; y <= 7; y++) {
    if (!wall) { S.clear(x, y, z); continue; }
    const pil = corner || ((z === Z0 || z === Z1) ? (x - 2) % 4 === 0 : (z - 2) % 5 === 0);
    let b = pil ? B.pillar : y === 7 ? B.eb : B.purpur;
    if (y === Y && !pil) b = B.glass;                                   // low window band: below eye level
    set(x, y, z, b);
  }
  set(x, 8, z, wall ? B.eb : B.purpur);
  set(x, 9, z, wall ? EWALL : B.pSlab);
  if (!wall) set(x, FLOOR, z, (x + z) % 2 ? B.purpur : B.eb);
}
for (const [x, z] of [[2, 2], [18, 2], [2, 17], [18, 17]]) set(x, 10, z, B.rodUp);
for (const [x, z] of [[6, 2], [14, 2], [2, 7], [18, 7], [2, 12], [18, 12], [6, 17], [14, 17]]) set(x, 10, z, B.lantern);
for (const [x, z] of [[5, 5], [15, 5], [5, 14], [15, 14]]) set(x, 10, z, B.lantern);

// ---------- ENTRANCE (south, x10): iron door, obsidian frame, buttons, banner ----------
set(10, Y, Z1, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(10, Y + 1, Z1, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
for (const x of [9, 11]) for (let y = Y; y <= Y + 2; y++) set(x, y, Z1, B.obs);
set(10, Y + 2, Z1, B.obs);
set(11, Y + 1, Z1 + 1, blk('stone_button', { facing_direction: 3, button_pressed_bit: 0 }));
set(9, Y + 1, Z1 - 1, blk('stone_button', { facing_direction: 2, button_pressed_bit: 0 }));
banner(10, Y + 2, Z1 + 1, 'south');
spruceSign(13, Y, 19, 'south', 'EXPEDITION CAMP\n#10A');
for (let z = 18; z <= 19; z++) set(10, FLOOR, z, B.purpur);

// ---------- WAYSTONE PLAZA (centre, x8..12, z7..11), border lit by end rods on posts ----------
for (const x of range(8, 12)) for (const z of range(7, 11)) {
  const center = x >= 9 && x <= 11 && z >= 8 && z <= 10;
  const corner = (x === 8 || x === 12) && (z === 7 || z === 11);
  set(x, FLOOR, z, center ? B.purpur : corner ? B.obs : B.pillar);
}
for (const [x, z] of [[8, 7], [12, 7], [8, 11], [12, 11]]) { set(x, Y, z, EWALL); set(x, Y + 1, z, B.rodUp); }
spruceSign(13, Y, 11, 'south', 'WAYSTONE\nCAMP #10A');
for (const [x, z] of [[6, 6], [14, 6], [6, 12], [14, 12]]) { for (let y = Y; y <= 6; y++) set(x, y, z, B.pillar); set(x, 7, z, B.eb); set(x, FLOOR, z, B.obs); }

// ---------- SEATING NOOK (north-west) ----------
set(5, FLOOR, 5, B.eb); set(5, Y, 5, B.campfire);
set(4, Y, 5, stair('west')); set(6, Y, 5, stair('east')); set(5, Y, 4, stair('north')); set(5, Y, 6, stair('south'));
for (const [x, z] of [[4, 4], [6, 4], [4, 6], [6, 6]]) if (!S.get(x, Y, z)) set(x, Y, z, B.carpet);
set(5, 7, 5, B.eb); set(5, 6, 5, stair('south', 'end_brick_stairs', 1));
spruceSign(3, Y, 7, 'east', 'NO BEDS HERE!\nBeds explode in\nthe End: respawn\nat the hub');

// ---------- STORAGE (north-east): ender chest, double chest, barrels ----------
set(17, Y, 4, blk('ender_chest', { 'minecraft:cardinal_direction': 'west' })); S.entity(17, Y, 4, { id: 'EnderChest' });
set(17, Y, 5, blk('chest', { 'minecraft:cardinal_direction': 'west' })); set(17, Y, 6, blk('chest', { 'minecraft:cardinal_direction': 'west' }));
S.container('Chest', 17, Y, 5, { pairx: 17, pairz: 6, pairlead: 1 }); S.container('Chest', 17, Y, 6, { pairx: 17, pairz: 5, pairlead: 0 });
for (const x of [15, 16]) { set(x, Y, 3, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', x, Y, 3); }
set(17, Y, 3, B.pillar); set(17, Y + 1, 3, B.lantern);
wallSign(17, Y + 2, 4, 'west', 'ENDER CHEST\nyour stuff from\nthe hub is here');

// ---------- WORKSHOP (west wall) ----------
set(3, Y, 9, B.craft);
set(3, Y, 10, blk('furnace', { 'minecraft:cardinal_direction': 'east' })); S.container('Furnace', 3, Y, 10);
set(3, Y, 11, blk('smoker', { 'minecraft:cardinal_direction': 'east' })); S.container('Smoker', 3, Y, 11);
set(3, Y, 13, blk('brewing_stand', { brewing_stand_slot_a_bit: 0, brewing_stand_slot_b_bit: 0, brewing_stand_slot_c_bit: 0 })); S.container('BrewingStand', 3, Y, 13);
set(3, Y, 14, blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }));
set(4, Y, 16, blk('anvil', { 'minecraft:cardinal_direction': 'north' }));

// ---------- LOOKOUT (east wall): chart table, map wall ----------
set(17, Y, 9, blk('cartography_table'));
set(17, Y, 10, blk('lectern', { 'minecraft:cardinal_direction': 'west', powered_bit: 0 }));
for (const z of [12, 13, 14]) set(17, Y, z, B.pSlabTop);
wallSign(17, Y + 2, 13, 'west', 'VOID WATCHPOST\nwindows are low:\nnever look an\nenderman in the eye');
for (const [x, z] of [[15, 15], [16, 16]]) set(x, Y, z, B.mCarpet);

// ---------- light: end rods pointing down from the ceiling, standing lanterns ----------
for (const [x, z] of [[4, 4], [10, 4], [16, 8], [4, 12], [16, 13], [10, 14], [7, 16], [13, 16], [4, 8], [13, 4]]) if (!S.get(x, 7, z)) set(x, 7, z, B.rodDown);
for (const [x, z] of [[7, 3], [3, 16], [17, 16], [8, 14], [14, 9]]) set(x, Y, z, B.lantern);

// ---------- LANDMARK: purpur spire with end rods over the plaza ----------
for (let x = 9; x <= 11; x++) for (let z = 8; z <= 10; z++) {
  set(x, 9, z, (x === 10 || z === 9) ? B.purpur : B.pillar);
  set(x, 10, z, x === 10 && z === 9 ? B.pillar : (x === 10 || z === 9) ? B.pSlab : B.pillar);
}
for (const [x, z] of [[9, 8], [11, 8], [9, 10], [11, 10]]) set(x, 11, z, B.rodUp);
for (let y = 11; y <= 13; y++) set(10, y, 9, B.pillar);
set(10, 14, 9, B.rodUp);
for (const [x, z] of [[8, 9], [12, 9], [10, 7], [10, 11]]) set(x, 10, z, B.rodUp);

S.resolveConnections(new Set(['end_stone', 'end_bricks', 'purpur_block', 'purpur_pillar', 'obsidian', 'purple_stained_glass', 'crafting_table', 'furnace',
  'smoker', 'chest', 'barrel', 'cartography_table']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
