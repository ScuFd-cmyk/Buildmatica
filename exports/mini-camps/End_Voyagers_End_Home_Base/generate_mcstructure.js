// Expedition Mini Camp #10C: End_Voyagers_End_Home_Base_<Part> -> 4 Bedrock .mcstructure modules (SIZE OVERRIDE, End islands)
// Whole base 48 x 24 x 48 (x east, z south, shared origin = north-west bottom corner), built as one grid and sliced into 4 modules of 24 x 24 x 24:
//   Storage_Workshop (0,0,0)  Trophy_Observatory (24,0,0)  Gatehouse (0,0,24)  Garden_Spire (24,0,24)
// Rooms: arrival gatehouse + Waystone Plaza (SW), storage hall + crafting & enchanting room (NW), observation gallery + boss trophy hall (NE),
// open-air chorus garden with the purpur / end rod BEACON SPIRE (SE). Fully enclosed, glass only at y3 (below eye level), railing round the
// void edge, NO beds / respawn anchor. Skirt y0..1, floor y2 (stand y3), walls y3..8, ceiling y9, roof y10.
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const BASE = 'End_Voyagers_End_Home_Base';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${BASE}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 48, SY = 24, SZ = 48, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

const B = {
  endStone: blk('end_stone'), eb: blk('end_bricks'), purpur: blk('purpur_block'), pillar: blk('purpur_pillar', { pillar_axis: 'y' }),
  obs: blk('obsidian'), cry: blk('crying_obsidian'), glass: blk('purple_stained_glass'), iron: blk('iron_block'), shelf: blk('bookshelf'),
  pSlab: blk('purpur_slab', { 'minecraft:vertical_half': 'bottom' }), ebSlab: blk('end_stone_brick_slab', { 'minecraft:vertical_half': 'bottom' }),
  pSlabTop: blk('purpur_slab', { 'minecraft:vertical_half': 'top' }),
  rodUp: blk('end_rod', { facing_direction: 1 }), rodDown: blk('end_rod', { facing_direction: 0 }),
  lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }),
  craft: blk('crafting_table'), carpet: blk('purple_carpet'), mCarpet: blk('magenta_carpet'), wCarpet: blk('white_carpet'),
};
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'purpur_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }), float: v => ({ type: 'float', value: v }) };
const spruceSign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const wallSign = (x, y, z, face, text) => { set(x, y, z, blk('spruce_wall_sign', { facing_direction: FACING[face] })); S.sign(x, y, z, text); };
const frame = (x, y, z, face) => {                                   // EMPTY item frame: a marked trophy spot
  set(x, y, z, blk('frame', { facing_direction: FACING[face], item_frame_map_bit: 0, item_frame_photo_bit: 0 }));
  S.entity(x, y, z, { id: 'ItemFrame', nbt: { ItemDropChance: T.float(1), ItemRotation: T.float(0) } });
};
const EWALL = { name: 'end_stone_brick_wall', pending: true };
const banner = (x, y, z, face) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
};
const lampPost = (x, y0, z, h) => { set(x, y0, z, B.pillar); for (let y = y0 + 1; y < y0 + h; y++) set(x, y, z, EWALL); set(x, y0 + h, z, B.rodUp); };
const chestPair = (x1, z1, x2, z2, face) => {
  for (const [x, z] of [[x1, z1], [x2, z2]]) set(x, Y, z, blk('chest', { 'minecraft:cardinal_direction': face }));
  S.container('Chest', x1, Y, z1, { pairx: x2, pairz: z2, pairlead: 1 }); S.container('Chest', x2, Y, z2, { pairx: x1, pairz: z1, pairlead: 0 });
};

// ---------- layout ----------
const inGarden = (x, z) => x >= 24 && x <= 44 && z >= 24 && z <= 44;
const OUTER = (x, z) => x === 2 || x === 45 || z === 2 || z === 45;
const PART = (x, z) => (x === 23 && z > 2 && z < 45) || (z === 23 && x > 2 && x < 45) || (z === 12 && x > 2 && x < 45);
const ARCHES = [ // [x0,x1,z0,z1] openings y3..5
  [11, 13, 23, 23], [11, 13, 12, 12], [33, 35, 12, 12], [23, 23, 16, 18], [23, 23, 33, 35], [33, 35, 23, 23]];
const inArch = (x, z) => ARCHES.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);

// ---------- skirt + platform + railing ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  set(x, 0, z, B.endStone); set(x, 1, z, B.endStone);
  set(x, FLOOR, z, hash(x, z) % 4 === 0 ? B.endStone : B.eb);
  const edge = x === 0 || x === 47 || z === 0 || z === 47;
  if (!edge || (z === 47 && x >= 11 && x <= 13)) continue;
  const post = x % 6 === 0 && z % 6 === 0 || (x === 47 || z === 47) && (x % 6 === 5 || x === 47) && (z % 6 === 5 || z === 47);
  set(x, Y, z, post ? B.pillar : EWALL);
  if (post) set(x, Y + 1, z, B.rodUp);
}
for (const x of [10, 14]) lampPost(x, Y, 47, 3);

// ---------- walls, floors, ceiling, roof ----------
for (let x = 2; x <= 45; x++) for (let z = 2; z <= 45; z++) {
  const garden = inGarden(x, z), outer = OUTER(x, z), part = PART(x, z);
  if (garden) { for (let y = Y; y < SY; y++) S.clear(x, y, z); continue; }
  if (!outer && !part) {                                              // room interior
    for (let y = Y; y <= 8; y++) S.clear(x, y, z);
    set(x, FLOOR, z, (x + z) % 2 ? B.purpur : B.eb);
    set(x, 9, z, B.eb);
    set(x, 10, z, B.pSlab);
    continue;
  }
  const corner = (x === 2 || x === 45) && (z === 2 || z === 45);
  const gardenWall = (x === 45 && z >= 24) || (z === 45 && x >= 24);
  const pil = corner || (outer ? ((z === 2 || z === 45) ? x % 4 === 3 : z % 4 === 3) : (x === 23 && (z === 12 || z === 23)) || (z === 23 && x === 23));
  for (let y = Y; y <= 8; y++) {
    let b = outer ? (pil ? B.pillar : y === 8 ? B.eb : B.purpur) : (pil ? B.pillar : y === 8 ? B.purpur : B.eb);
    if (outer && y === Y && !pil && !gardenWall) b = B.glass;          // low windows, rooms only
    set(x, y, z, b);
  }
  set(x, 9, z, outer ? B.eb : B.purpur);
  const nearGarden = inGarden(x + 1, z) || inGarden(x - 1, z) || inGarden(x, z + 1) || inGarden(x, z - 1);
  set(x, 10, z, outer || nearGarden ? EWALL : B.pSlab);
  if (inArch(x, z)) { for (let y = Y; y <= 5; y++) S.clear(x, y, z); set(x, FLOOR, z, B.purpur); }
}
for (const [x, z] of [[2, 2], [45, 2], [2, 45], [45, 45], [23, 2], [2, 23], [45, 23], [23, 45]]) set(x, 11, z, B.rodUp);
for (let x = 7; x <= 40; x += 11) for (let z = 7; z <= 18; z += 11) set(x, 11, z, B.lantern);       // roof lanterns over the north wing
for (const [x, z] of [[7, 29], [18, 29], [7, 40], [18, 40]]) set(x, 11, z, B.lantern);

// ---------- ENTRANCE (south, x12) ----------
set(12, Y, 45, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(12, Y + 1, 45, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
for (const x of [11, 13]) for (let y = Y; y <= 6; y++) set(x, y, 45, B.obs);
set(12, Y + 2, 45, B.cry); set(12, 6, 45, B.obs);
set(13, Y + 1, 46, blk('stone_button', { facing_direction: 3, button_pressed_bit: 0 }));
set(11, Y + 1, 44, blk('stone_button', { facing_direction: 2, button_pressed_bit: 0 }));
banner(12, Y + 2, 46, 'south');
spruceSign(8, Y, 46, 'south', 'EXPEDITION CAMP\n#10C\nEND HOME BASE');
for (const z of [46, 47]) set(12, FLOOR, z, B.purpur);

// ---------- ARRIVAL GATEHOUSE (x3..22, z24..44) + WAYSTONE PLAZA ----------
for (const x of range(10, 14)) for (const z of range(33, 37)) {
  const center = x >= 11 && x <= 13 && z >= 34 && z <= 36, corner = (x === 10 || x === 14) && (z === 33 || z === 37);
  set(x, FLOOR, z, center ? B.purpur : corner ? B.obs : B.pillar);
}
for (const [x, z] of [[10, 33], [14, 33], [10, 37], [14, 37]]) { set(x, Y, z, EWALL); set(x, Y + 1, z, B.rodUp); }
spruceSign(15, Y, 37, 'south', 'WAYSTONE\nCAMP #10C');
for (let z = 38; z <= 44; z++) set(12, FLOOR, z, B.purpur);           // entry runner
for (const [x, z] of [[7, 30], [17, 30], [7, 40], [17, 40]]) { for (let y = Y; y <= 7; y++) set(x, y, z, B.pillar); set(x, 8, z, B.eb); set(x, FLOOR, z, B.obs); }
// campfire nook (north-west of the gatehouse)
set(5, FLOOR, 27, B.eb); set(5, Y, 27, B.campfire);
set(4, Y, 27, stair('west')); set(6, Y, 27, stair('east')); set(5, Y, 26, stair('north')); set(5, Y, 28, stair('south'));
for (const [x, z] of [[4, 26], [6, 26], [4, 28], [6, 28]]) set(x, Y, z, B.carpet);
set(5, 8, 27, B.purpur); set(5, 7, 27, stair('south', 'end_brick_stairs', 1));
spruceSign(3, Y, 30, 'east', 'NO BEDS HERE!\nBeds explode in\nthe End: respawn\nat the hub');
wallSign(12, 6, 24, 'south', 'END HOME BASE\nN: workshop+store\nE: garden+spire\nNE: trophy hall');
wallSign(22, 6, 34, 'west', 'CHORUS GARDEN\n& BEACON SPIRE');
wallSign(12, 6, 44, 'north', 'Aces End\nfinal bosses\nexpedition');
// gatehouse side benches
for (const z of [41, 42, 43]) { set(3, Y, z, stair('west')); set(21, Y, z, stair('east')); }

// ---------- STORAGE HALL (x3..22, z3..11) ----------
const labels = ['ORES', 'BLOCKS', 'FOOD', 'TOOLS', 'MOB DROPS', 'END LOOT', 'NETHER', 'BREWING'];
[[3, 4], [5, 6], [7, 8], [9, 10], [14, 15], [16, 17], [18, 19], [20, 21]].forEach(([a, b], i) => { chestPair(a, 3, b, 3, 'south'); wallSign(a, 5, 3, 'south', labels[i]); });
set(12, Y, 3, blk('ender_chest', { 'minecraft:cardinal_direction': 'south' })); S.entity(12, Y, 3, { id: 'EnderChest' });
set(11, Y, 3, B.pillar); set(13, Y, 3, B.pillar); set(11, Y + 1, 3, B.rodUp); set(13, Y + 1, 3, B.rodUp);
wallSign(12, 5, 3, 'south', 'ENDER CHEST\nyour stuff from\nthe hub is here');
[[3, 4], [5, 6], [7, 8], [16, 17], [18, 19], [20, 21]].forEach(([a, b]) => chestPair(a, 11, b, 11, 'north'));
for (const x of [9, 15]) { set(x, Y, 11, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', x, Y, 11); }
set(22, Y, 6, blk('ender_chest', { 'minecraft:cardinal_direction': 'west' })); S.entity(22, Y, 6, { id: 'EnderChest' });
for (const z of [5, 7]) { set(22, Y, z, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 22, Y, z); }
for (const x of [3]) for (const z of [5, 6, 7]) { set(x, Y, z, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', x, Y, z); }
for (let x = 6; x <= 18; x++) set(x, Y, 7, x % 2 ? B.wCarpet : B.carpet);

// ---------- CRAFTING & ENCHANTING ROOM (x3..22, z13..22) ----------
set(3, Y, 14, B.craft);
set(3, Y, 15, blk('furnace', { 'minecraft:cardinal_direction': 'east' })); S.container('Furnace', 3, Y, 15);
set(3, Y, 16, blk('blast_furnace', { 'minecraft:cardinal_direction': 'east' })); S.container('BlastFurnace', 3, Y, 16);
set(3, Y, 17, blk('smoker', { 'minecraft:cardinal_direction': 'east' })); S.container('Smoker', 3, Y, 17);
set(3, Y, 18, blk('smithing_table'));
set(3, Y, 19, blk('stonecutter_block', { 'minecraft:cardinal_direction': 'east' }));
set(3, Y, 20, blk('grindstone', { attachment: 'standing', direction: 1 }));
set(5, Y, 22, blk('anvil', { 'minecraft:cardinal_direction': 'north' }));
set(6, Y, 22, blk('loom', { direction: 2 }));
set(7, Y, 22, blk('cartography_table'));
set(8, Y, 22, blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }));
set(9, Y, 22, blk('brewing_stand', { brewing_stand_slot_a_bit: 0, brewing_stand_slot_b_bit: 0, brewing_stand_slot_c_bit: 0 })); S.container('BrewingStand', 9, Y, 22);
chestPair(3, 21, 3, 22, 'east');
// enchanting: table at (17,3,17), 30 bookshelves on a 5x5 ring (y3, y4) with a 1-block air gap; opening on the west side
set(17, Y, 17, blk('enchanting_table')); S.entity(17, Y, 17, { id: 'EnchantTable' });
for (let x = 15; x <= 19; x++) for (let z = 15; z <= 19; z++) {
  const ring = Math.max(Math.abs(x - 17), Math.abs(z - 17)) === 2;
  if (!ring || (x === 15 && z === 17)) continue;
  set(x, Y, z, B.shelf); set(x, Y + 1, z, B.shelf);
}
set(20, Y, 14, blk('lectern', { 'minecraft:cardinal_direction': 'west', powered_bit: 0 })); S.entity(20, Y, 14, { id: 'Lectern' });
wallSign(17, 6, 13, 'south', 'CRAFTING &\nENCHANTING');
for (let x = 11; x <= 13; x++) for (let z = 13; z <= 22; z++) if (x === 12) set(x, FLOOR, z, B.purpur);

// ---------- OBSERVATION GALLERY (x24..44, z3..11), facing north (the main island) ----------
for (let x = 25; x <= 43; x++) { if (x === 34) continue; set(x, Y, 5, stair('south')); }
for (let x = 25; x <= 43; x++) set(x, Y, 4, x % 2 ? B.mCarpet : B.carpet);
for (let x = 26; x <= 42; x += 4) set(x, Y, 8, B.lantern);
wallSign(34, 6, 11, 'north', 'OBSERVATION DECK\nplace the base so\nthis side faces\nthe main island');
set(34, Y, 8, blk('lectern', { 'minecraft:cardinal_direction': 'north', powered_bit: 0 })); S.entity(34, Y, 8, { id: 'Lectern' });
frame(34, 5, 3, 'south'); // spyglass spot
wallSign(34, 4, 3, 'south', 'SPYGLASS\n(frame above)');

// ---------- BOSS TROPHY HALL (x24..44, z13..22): marked item-frame spots ----------
const north = [['ENDER DRAGON', 'dragon breath'], ['ELYTRA', ''], ['SHULKER', 'shell'], ['END CITY', 'loot'],
  ['WITHER', 'nether star'], ['WITHER', 'skeleton skull'], ['RAVAGER', 'saddle'], ['EVOKER', 'totem']];
const south = [['ELDER GUARDIAN', 'wet sponge'], ['GUARDIAN', 'trident'], ['OCEAN', 'heart of the sea'], ['PIGLIN BRUTE', 'gold axe'],
  ['WARDEN', 'echo shard'], ['ANCIENT CITY', 'disc fragment'], ['BREEZE', 'breeze rod'], ['TRIAL VAULT', 'heavy core']];
const fx = [25, 27, 29, 31, 37, 39, 41, 43];
fx.forEach((x, i) => {
  frame(x, 5, 13, 'south'); wallSign(x, 4, 13, 'south', `${north[i][0]}\n${north[i][1]}\nTROPHY SPOT`);
  frame(x, 5, 22, 'north'); wallSign(x, 4, 22, 'north', `${south[i][0]}\n${south[i][1]}\nTROPHY SPOT`);
});
for (const [x, label] of [[29, 'DRAGON EGG\ngoes on top'], [39, 'DRAGON HEAD\ngoes on top']]) {
  set(x, FLOOR, 17, B.obs); set(x, Y, 17, B.cry); set(x, Y, 16, B.pSlab); set(x, Y, 18, B.pSlab);
  set(x - 1, Y, 17, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR.west })); S.sign(x - 1, Y, 17, label);
}
for (let z = 13; z <= 22; z++) set(34, Y, z, B.mCarpet);
for (let x = 24; x <= 44; x++) if (x !== 29 && x !== 39 && x !== 28 && x !== 38) set(x, Y, 17, x === 34 ? B.mCarpet : B.carpet);
wallSign(34, 7, 13, 'south', 'BOSS TROPHY HALL\nhang each trophy\nin its frame');

// ---------- CHORUS GARDEN (x24..44, z24..44, open to the sky) ----------
for (let x = 24; x <= 44; x++) for (let z = 24; z <= 44; z++) {
  const path = (x >= 33 && x <= 35) || (z >= 33 && z <= 35) || x === 29 && z >= 29 || z === 29 && x >= 29;
  set(x, FLOOR, z, path ? (hash(x, z) % 3 ? B.eb : B.purpur) : B.endStone);
}
const chorus = new Set(), flower = new Set();
const tree = (x, z, h, branches) => {
  for (let y = Y; y < Y + h; y++) chorus.add(`${x},${y},${z}`);
  flower.add(`${x},${Y + h},${z}`);
  for (const [dx, dz, by, up] of branches) {
    for (let k = 0; k < up; k++) chorus.add(`${x + dx},${by + k},${z + dz}`);
    flower.add(`${x + dx},${by + up},${z + dz}`);
  }
};
tree(39, 27, 4, [[1, 0, 5, 1], [0, 1, 6, 1], [-1, 0, 4, 2]]);
tree(42, 31, 3, [[-1, 0, 4, 1], [0, -1, 5, 1]]);
tree(38, 40, 4, [[0, 1, 5, 1], [1, 0, 4, 2]]);
tree(42, 38, 2, [[0, -1, 4, 1]]);
tree(27, 39, 4, [[1, 0, 5, 1], [-1, 0, 4, 1]]);
tree(31, 42, 2, [[0, -1, 4, 1]]);
tree(25, 31, 3, [[1, 0, 4, 1]]);
for (const [x, z] of [[43, 25], [37, 31], [25, 43], [43, 43], [31, 37], [37, 37]]) tree(x, z, 1, []);
const has = (s, x, y, z) => s.has(`${x},${y},${z}`);
for (const k of chorus) {
  const [x, y, z] = k.split(',').map(Number);
  const c = (dx, dy, dz) => (has(chorus, x + dx, y + dy, z + dz) || has(flower, x + dx, y + dy, z + dz)) ? 1 : 0;
  set(x, y, z, blk('chorus_plant', { 'minecraft:connection_up': c(0, 1, 0), 'minecraft:connection_down': y === Y ? 1 : c(0, -1, 0),
    'minecraft:connection_east': c(1, 0, 0), 'minecraft:connection_west': c(-1, 0, 0), 'minecraft:connection_north': c(0, 0, -1), 'minecraft:connection_south': c(0, 0, 1) }));
}
for (const k of flower) { const [x, y, z] = k.split(',').map(Number); set(x, y, z, blk('chorus_flower', { age: 5 })); }
for (const [x, z] of [[32, 32], [36, 32], [32, 36], [36, 36], [44, 34], [34, 44], [41, 29], [29, 41], [44, 44], [44, 24], [24, 44]]) lampPost(x, Y, z, 4);
set(26, FLOOR, 41, B.endStone);
wallSign(34, 6, 24, 'south', 'CHORUS GARDEN\nchorus fruit for\nquick escapes');

// ---------- LANDMARK: purpur + end rod BEACON SPIRE (x24..28, z24..28) ----------
for (let x = 24; x <= 28; x++) for (let z = 24; z <= 28; z++) {
  const corner = (x === 24 || x === 28) && (z === 24 || z === 28);
  for (let y = Y; y <= 12; y++) set(x, y, z, corner ? B.pillar : y === 8 || y === 12 ? B.eb : B.purpur);
  set(x, 13, z, corner ? B.rodUp : (x >= 25 && x <= 27 && z >= 25 && z <= 27) ? B.purpur : B.ebSlab);
}
for (let x = 25; x <= 27; x++) for (let z = 25; z <= 27; z++) {
  const corner = (x === 25 || x === 27) && (z === 25 || z === 27);
  for (let y = 13; y <= 21; y++) set(x, y, z, corner ? B.pillar : y === 17 ? B.eb : B.purpur);
  set(x, 22, z, B.iron);                                               // beacon base (1-level pyramid, 9 iron blocks)
}
set(26, 23, 26, blk('beacon')); S.entity(26, 23, 26, { id: 'Beacon', nbt: { Primary: T.int(0), Secondary: T.int(0) } });
for (const [x, z] of [[25, 25], [27, 25], [25, 27], [27, 27]]) set(x, 23, z, B.rodUp);
for (const [x, z] of [[29, 26], [26, 29]]) lampPost(x, Y, z, 2);
wallSign(26, 5, 29, 'south', 'BEACON SPIRE\nbeacon on top,\n9 iron blocks');

// ---------- light: end rods down from the ceiling ----------
const rods = [];
for (let x = 5; x <= 42; x += 5) for (const z of [6, 9, 15, 20, 27, 32, 38, 42]) rods.push([x, z]);
for (const [x, z] of rods) {
  if (inGarden(x, z) || OUTER(x, z) || PART(x, z)) continue;
  if (x >= 10 && x <= 14 && z >= 33 && z <= 37) continue;
  const g = S.get(x, 8, z); if (!g || g.name === 'air') set(x, 8, z, B.rodDown);
}
for (const [x, z] of [[21, 25], [21, 39], [3, 33], [22, 44], [3, 44], [22, 9], [3, 9], [22, 20], [10, 20], [44, 14], [24, 14], [44, 20], [24, 21], [44, 9], [24, 9]]) { const g = S.get(x, Y, z); if (!g || g.name === 'air') set(x, Y, z, B.lantern); }

S.resolveConnections(new Set(['end_stone', 'end_bricks', 'purpur_block', 'purpur_pillar', 'obsidian', 'crying_obsidian', 'purple_stained_glass', 'iron_block', 'bookshelf',
  'crafting_table', 'furnace', 'blast_furnace', 'smoker', 'chest', 'barrel', 'cauldron', 'smithing_table', 'cartography_table']));

// ---------- write: assembled (for checking) + 4 modules ----------
const asm = path.join(OUT_DIR, `${BASE}_ASSEMBLED_check.mcstructure`);
console.log('assembled', S.write(asm), 'bytes');
const MODULES = [['Storage_Workshop', 0, 0], ['Trophy_Observatory', 24, 0], ['Gatehouse', 0, 24], ['Garden_Spire', 24, 24]];
for (const [part, ox, oz] of MODULES) {
  const f = path.join(OUT_DIR, `${BASE}_${part}.mcstructure`);
  console.log(part, `offset (${ox},0,${oz})`, S.slice(ox, oz, 24, 24).write(f), 'bytes');
}
