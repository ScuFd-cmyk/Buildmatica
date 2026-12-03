// Expedition Mini Camp #10B: End_Voyagers_Chorus_Garden_Shelter -> Bedrock .mcstructure  (built on the End islands)
// 21 x 15 x 21. End stone brick shelter (north, x2..18 / z2..8, ceiling y8) with windows only at y3 (below eye level), opening through a
// 3-wide arch into a chorus garden courtyard walled in purpur (x2..18 / z8..18, walls y3..7) with an iron-door gate. Railing round the
// whole void-edge platform. Waystone Plaza in the courtyard. Landmark: end rod lamp posts. NO beds / respawn anchor.
// Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'End_Voyagers_Chorus_Garden_Shelter';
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
  lantern: blk('lantern', { hanging: 0 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }),
  craft: blk('crafting_table'), carpet: blk('purple_carpet'),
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
// end rod lamp post: purpur pillar base, end stone brick wall shaft, end rod on top
const lampPost = (x, y0, z, h) => { set(x, y0, z, B.pillar); for (let y = y0 + 1; y < y0 + h; y++) set(x, y, z, EWALL); set(x, y0 + h, z, B.rodUp); };

// ---------- SKIRT + platform ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  set(x, 0, z, B.endStone); set(x, 1, z, B.endStone);
  set(x, FLOOR, z, hash(x, z) % 4 === 0 ? B.endStone : B.eb);
}
// ---------- RAILING round the void edge, gap x9..11 south ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const edge = x === 0 || x === 20 || z === 0 || z === 20;
  if (!edge || (z === 20 && x >= 9 && x <= 11)) continue;
  const post = x % 5 === 0 && z % 5 === 0;
  set(x, Y, z, post ? B.pillar : EWALL);
  if (post) set(x, Y + 1, z, B.rodUp);
}
for (const x of [8, 12]) lampPost(x, Y, 20, 3);                        // gate lamp posts at the railing gap

// ---------- SHELTER x2..18, z2..8 (end stone bricks) ----------
const SX0 = 2, SX1 = 18, SZ0 = 2, SZ1 = 8;
for (let x = SX0; x <= SX1; x++) for (let z = SZ0; z <= SZ1; z++) {
  const wall = x === SX0 || x === SX1 || z === SZ0 || z === SZ1;
  const corner = (x === SX0 || x === SX1) && (z === SZ0 || z === SZ1);
  for (let y = Y; y <= 7; y++) {
    if (!wall) { S.clear(x, y, z); continue; }
    const pil = corner || ((z === SZ0 || z === SZ1) ? (x - 2) % 4 === 0 : false);
    let b = pil ? B.pillar : y === 7 ? B.purpur : B.eb;
    if (y === Y && !pil) b = B.glass;
    set(x, y, z, b);
  }
  set(x, 8, z, wall ? B.purpur : B.eb);
  set(x, 9, z, wall ? EWALL : B.ebSlab);
  if (!wall) set(x, FLOOR, z, (x + z) % 2 ? B.purpur : B.eb);
}
// arch from the shelter into the garden (x9..11, z8, y3..5)
for (const x of [9, 10, 11]) for (let y = Y; y <= 5; y++) S.clear(x, y, 8);
for (const x of [9, 10, 11]) set(x, FLOOR, 8, B.purpur);
set(9, 6, 8, stair('west', 'purpur_stairs', 1)); set(11, 6, 8, stair('east', 'purpur_stairs', 1)); set(10, 6, 8, B.purpur);
for (const x of [8, 12]) for (let y = Y; y <= 7; y++) set(x, y, 8, B.pillar);

// ---------- GARDEN COURTYARD walls (purpur) x2..18, z8..18 ----------
for (let x = SX0; x <= SX1; x++) for (let z = 9; z <= 18; z++) {
  const wall = x === SX0 || x === SX1 || z === 18;
  if (!wall) continue;
  const corner = z === 18 && (x === SX0 || x === SX1);
  const pil = corner || (z === 18 ? (x - 2) % 4 === 0 : (z - 8) % 5 === 0);
  for (let y = Y; y <= 6; y++) set(x, y, z, pil ? B.pillar : B.purpur);
  set(x, 7, z, EWALL);                                                     // coping
}
// courtyard floor: end stone bricks + purpur path
for (let x = 3; x <= 17; x++) for (let z = 9; z <= 17; z++) set(x, FLOOR, z, B.eb);
for (let z = 9; z <= 17; z++) set(10, FLOOR, z, B.purpur);

// ---------- GATE: iron door in the south garden wall ----------
set(10, Y, 18, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(10, Y + 1, 18, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
for (const x of [9, 11]) for (let y = Y; y <= 6; y++) set(x, y, 18, B.obs);
set(10, Y + 2, 18, B.obs); set(10, 6, 18, B.obs);
set(11, Y + 1, 19, blk('stone_button', { facing_direction: 3, button_pressed_bit: 0 }));
set(9, Y + 1, 17, blk('stone_button', { facing_direction: 2, button_pressed_bit: 0 }));
banner(10, Y + 2, 19, 'south');
spruceSign(13, Y, 19, 'south', 'EXPEDITION CAMP\n#10B');
for (let z = 19; z <= 19; z++) set(10, FLOOR, z, B.purpur);

// ---------- WAYSTONE PLAZA in the courtyard (x8..12, z11..15) ----------
for (const x of range(8, 12)) for (const z of range(11, 15)) {
  const center = x >= 9 && x <= 11 && z >= 12 && z <= 14;
  const corner = (x === 8 || x === 12) && (z === 11 || z === 15);
  set(x, FLOOR, z, center ? B.purpur : corner ? B.obs : B.pillar);
}
for (const [x, z] of [[8, 11], [12, 11], [8, 15], [12, 15]]) { set(x, Y, z, EWALL); set(x, Y + 1, z, B.rodUp); }
spruceSign(13, Y, 15, 'south', 'WAYSTONE\nCAMP #10B');

// ---------- CHORUS GARDEN beds (west x3..6, east x14..17; z9..17) ----------
const chorus = new Set();
const cp = (x, y, z) => chorus.add(`${x},${y},${z}`);
const flower = new Set();
const fl = (x, y, z) => flower.add(`${x},${y},${z}`);
for (const x0 of [3, 14]) {
  for (let x = x0; x <= x0 + 3; x++) for (let z = 10; z <= 16; z++) set(x, FLOOR, z, B.endStone);
  for (let x = x0; x <= x0 + 3; x++) { set(x, Y, 9, B.pSlab); set(x, Y, 17, B.pSlab); }   // bed edging
}
// tree A (west, x4 z12): stem y3..5, branch east at y5 -> up to y6 flower; top flower y7? keep under the wall coping (y7)
function tree(x, z, h, branches) {
  for (let y = Y; y < Y + h; y++) cp(x, y, z);
  fl(x, Y + h, z);
  for (const [dx, dz, by, up] of branches) {
    cp(x + dx, by, z + dz);
    for (let k = 1; k < up; k++) cp(x + dx, by + k, z + dz);
    fl(x + dx, by + up, z + dz);
  }
}
tree(4, 12, 3, [[1, 0, 4, 1], [0, -1, 5, 1]]);
tree(5, 15, 2, [[-1, 0, 4, 1]]);
tree(16, 12, 3, [[-1, 0, 4, 1], [0, 1, 5, 1]]);
tree(15, 15, 2, [[1, 0, 4, 1]]);
tree(3, 10, 1, []); tree(17, 10, 1, []); tree(6, 11, 1, []); tree(14, 16, 1, []);
const has = (s, x, y, z) => s.has(`${x},${y},${z}`);
for (const k of chorus) {
  const [x, y, z] = k.split(',').map(Number);
  const c = (dx, dy, dz) => (has(chorus, x + dx, y + dy, z + dz) || has(flower, x + dx, y + dy, z + dz)) ? 1 : 0;
  set(x, y, z, blk('chorus_plant', { 'minecraft:connection_up': c(0, 1, 0), 'minecraft:connection_down': y === Y ? 1 : c(0, -1, 0),
    'minecraft:connection_east': c(1, 0, 0), 'minecraft:connection_west': c(-1, 0, 0), 'minecraft:connection_north': c(0, 0, -1), 'minecraft:connection_south': c(0, 0, 1) }));
}
for (const k of flower) { const [x, y, z] = k.split(',').map(Number); set(x, y, z, blk('chorus_flower', { age: 5 })); }

// ---------- LANDMARK: end rod lamp posts ----------
for (const [x, z] of [[7, 10], [13, 10], [7, 16], [13, 16]]) lampPost(x, Y, z, 4);             // garden lamp posts (y3..7)
for (const [x, z] of [[2, 2], [18, 2]]) { set(x, 10, z, EWALL); set(x, 11, z, B.rodUp); }
for (const [x, z] of [[2, 18], [18, 18]]) { set(x, 7, z, B.pillar); for (let y = 8; y <= 10; y++) set(x, y, z, EWALL); set(x, 11, z, B.rodUp); }
for (const [x, z] of [[2, 13], [18, 13], [6, 18], [14, 18]]) set(x, 8, z, B.rodUp);          // on the garden wall coping posts
// big lamp post on the shelter roof
for (let y = 9; y <= 12; y++) set(10, y, 5, B.pillar);
for (const [x, z] of [[9, 5], [11, 5], [10, 4], [10, 6]]) { set(x, 9, z, B.purpur); set(x, 10, z, B.rodUp); }
set(10, 13, 5, B.rodUp);
for (const [x, z] of [[6, 5], [14, 5]]) lampPost(x, 9, z, 3);

// ---------- SHELTER INTERIOR (x3..17, z3..7) ----------
set(5, FLOOR, 5, B.eb); set(5, Y, 5, B.campfire);
set(4, Y, 5, stair('west')); set(6, Y, 5, stair('east')); set(5, Y, 4, stair('north')); set(5, Y, 6, stair('south'));
for (const [x, z] of [[4, 4], [6, 4], [4, 6], [6, 6]]) set(x, Y, z, B.carpet);
set(5, 7, 5, B.purpur); set(5, 6, 5, stair('south', 'end_brick_stairs', 1));
spruceSign(3, Y, 7, 'east', 'NO BEDS HERE!\nBeds explode in\nthe End: respawn\nat the hub');
set(17, Y, 4, B.craft);
set(17, Y, 5, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 17, Y, 5);
set(17, Y, 6, blk('smoker', { 'minecraft:cardinal_direction': 'west' })); S.container('Smoker', 17, Y, 6);
set(14, Y, 3, blk('ender_chest', { 'minecraft:cardinal_direction': 'south' })); S.entity(14, Y, 3, { id: 'EnderChest' });
set(15, Y, 3, blk('chest', { 'minecraft:cardinal_direction': 'south' })); set(16, Y, 3, blk('chest', { 'minecraft:cardinal_direction': 'south' }));
S.container('Chest', 15, Y, 3, { pairx: 16, pairz: 3, pairlead: 1 }); S.container('Chest', 16, Y, 3, { pairx: 15, pairz: 3, pairlead: 0 });
set(13, Y, 3, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 13, Y, 3);
set(8, Y, 3, blk('brewing_stand', { brewing_stand_slot_a_bit: 0, brewing_stand_slot_b_bit: 0, brewing_stand_slot_c_bit: 0 })); S.container('BrewingStand', 8, Y, 3);
set(7, Y, 3, blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }));
set(3, Y, 3, blk('composter', { composter_fill_level: 0 }));
wallSign(10, 5, 3, 'south', 'CHORUS GARDEN\nSHELTER\nAces End');
wallSign(14, Y + 2, 3, 'south', 'ENDER CHEST\nyour stuff from\nthe hub is here');
for (const [x, z] of [[4, 4], [10, 5], [15, 5], [8, 6]]) set(x, 7, z, B.rodDown);
for (const [x, z] of [[3, 6], [17, 7], [12, 7]]) set(x, Y, z, B.lantern);
// courtyard extra light
for (const [x, z] of [[3, 13], [17, 13]]) set(x, Y, z, B.lantern);

S.resolveConnections(new Set(['end_stone', 'end_bricks', 'purpur_block', 'purpur_pillar', 'obsidian', 'purple_stained_glass', 'crafting_table', 'furnace',
  'smoker', 'chest', 'barrel', 'composter', 'cauldron']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
