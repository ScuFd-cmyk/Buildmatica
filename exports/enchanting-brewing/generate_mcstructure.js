// Enchanting & Brewing -> Bedrock .mcstructure
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('./mcslib');

const OUT_DIR = process.argv[2] || '/home/user/Buildmatica/exports/enchanting-brewing';
fs.mkdirSync(OUT_DIR, { recursive: true });
const S = new Structure(31, 19, 31);
const set = S.set.bind(S);

const B = {
  grass_block: blk('grass_block'), mossy_stone_bricks: blk('mossy_stone_bricks'), mossy_cobblestone: blk('mossy_cobblestone'),
  gravel: blk('gravel'), cobblestone: blk('cobblestone'), stone_bricks: blk('stone_bricks'), chiseled: blk('chiseled_stone_bricks'),
  dark_oak_planks: blk('dark_oak_planks'), bookshelf: blk('bookshelf'), enchanting_table: blk('enchanting_table'),
  purple_carpet: blk('purple_carpet'), soul_sand: blk('soul_sand'), sand: blk('sand'), melon: blk('melon_block'),
  water: blk('water', { liquid_depth: 0 }), allium: blk('allium'), cornflower: blk('cornflower'), azure_bluet: blk('azure_bluet'),
};
const WALL = { name: 'cobblestone_wall', pending: true };
const SFENCE = { name: 'spruce_fence', pending: true };
const OFENCE = { name: 'oak_fence', pending: true };
const PPANE = { name: 'purple_stained_glass_pane', pending: true };
const log = (wood, axis) => blk(`${wood}_log`, { pillar_axis: axis });
const slab = wood => blk(`${wood}_slab`, { 'minecraft:vertical_half': 'bottom' });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back (the way it climbs)
const stairs = (wood, back) => blk(`${wood}_stairs`, { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const lantern = hanging => blk('lantern', { hanging: hanging ? 1 : 0 });
const chain = () => blk('iron_chain', { pillar_axis: 'y' });
const FACE = { down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 };
const barrel = f => blk('barrel', { facing_direction: FACE[f], open_bit: 0 });
const T = { byte: v => ({ type: 'byte', value: v }), short: v => ({ type: 'short', value: v }), int: v => ({ type: 'int', value: v }), float: v => ({ type: 'float', value: v }) };
const putBarrel = (x, y, z, f) => { set(x, y, z, barrel(f)); S.container('Barrel', x, y, z); };

// ---------- GROUND ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  let b = B.grass_block;
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) b = ((x + z) % 3 === 0) ? B.mossy_cobblestone : B.mossy_stone_bricks;
  set(x, 0, z, b);
}
for (const x of range(0, 9)) for (const z of range(14, 16)) set(x, 0, z, B.gravel);
for (const x of range(14, 16)) for (const z of range(0, 9)) set(x, 0, z, B.gravel);
for (const x of range(14, 16)) for (const z of range(21, 30)) set(x, 0, z, B.gravel);
for (const x of range(11, 19)) for (const z of range(11, 19)) set(x, 0, z, B.dark_oak_planks);
for (const x of range(18, 27)) for (const z of range(23, 27)) set(x, 0, z, B.stone_bricks);

// ---------- LOW EDGE WALL ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  if (!(x === 0 || z === 0 || x === 30 || z === 30)) continue;
  if (x === 0 && z >= 14 && z <= 16) continue;
  if ((z === 0 || z === 30) && x >= 14 && x <= 16) continue;
  set(x, 1, z, WALL);
}

// ---------- ENCHANTING TOWER (x 10..20, z 10..20) ----------
const onTowerEdge = (x, z) => x === 10 || x === 20 || z === 10 || z === 20;
for (const x of range(10, 20)) for (const z of range(10, 20)) {
  if (!onTowerEdge(x, z)) continue;
  for (const y of range(1, 10)) set(x, y, z, B.stone_bricks);
}
for (const [x, z] of [[10,10],[20,10],[10,20],[20,20]]) for (const y of range(1, 10)) set(x, y, z, log('dark_oak', 'y'));
for (const x of range(10, 20)) { set(x, 11, 10, log('dark_oak', 'x')); set(x, 11, 20, log('dark_oak', 'x')); }
for (const z of range(11, 19)) { set(10, 11, z, log('dark_oak', 'z')); set(20, 11, z, log('dark_oak', 'z')); }
// doorways + chiseled lintels
for (const i of range(14, 16)) {
  for (const y of range(1, 3)) { S.clear(10, y, i); S.clear(i, y, 10); S.clear(i, y, 20); }
  set(10, 4, i, B.chiseled); set(i, 4, 10, B.chiseled); set(i, 4, 20, B.chiseled);
}
// purple window bands y 3..5 and y 7..8
for (const y of [3, 4, 5, 7, 8]) {
  for (const x of [12, 18]) { set(x, y, 10, PPANE); set(x, y, 20, PPANE); }
  for (const z of [12, 18]) set(10, y, z, PPANE);
  for (const z of [12, 15, 18]) set(20, y, z, PPANE);
}
// pyramid roof: rings at Chebyshev distance 6..1 from (15,15), y 11..16; stairs climb toward the centre
for (let d = 6; d >= 1; d--) {
  const y = 11 + (6 - d);
  for (let dx = -d; dx <= d; dx++) for (let dz = -d; dz <= d; dz++) {
    if (Math.max(Math.abs(dx), Math.abs(dz)) !== d) continue;
    // sides climb inward; corners take the north/south side's direction and get their corner shape below
    const back = Math.abs(dz) === d ? (dz < 0 ? 'south' : 'north') : (dx < 0 ? 'east' : 'west');
    set(15 + dx, y, 15 + dz, stairs('dark_oak', back));
  }
}
set(15, 17, 15, slab('dark_oak'));
set(15, 18, 15, blk('lightning_rod', { facing_direction: FACE.up, powered_bit: 0 }));
for (const y of range(10, 16)) set(15, y, 15, chain());
set(15, 9, 15, lantern(true));
// enchanting table + 15 bookshelves at distance 2 (gap at (13,15) for the west carpet)
set(15, 1, 15, B.enchanting_table); S.entity(15, 1, 15, { id: 'EnchantTable', nbt: { rott: T.float(0) } });
for (const x of range(13, 17)) for (const z of range(13, 17)) {
  if (!(x === 13 || x === 17 || z === 13 || z === 17)) continue;
  if (x === 13 && z === 15) continue;
  set(x, 1, z, B.bookshelf);
}
for (const [x, z] of [[11,15],[12,15],[13,15],[15,11],[15,12],[15,18],[15,19]]) set(x, 1, z, B.purple_carpet);
for (const z of range(12, 18)) for (const y of range(1, 4)) set(19, y, z, B.bookshelf);
set(11, 1, 11, blk('anvil', { 'minecraft:cardinal_direction': 'east' }));
set(11, 1, 19, blk('grindstone', { attachment: 'standing', direction: 3 })); // 3 = east
set(19, 1, 11, blk('lectern', { 'minecraft:cardinal_direction': 'west', powered_bit: 0 }));
S.entity(19, 1, 11, { id: 'Lectern', nbt: { hasBook: T.byte(0), page: T.int(0), totalPages: T.int(0) } });
putBarrel(19, 1, 19, 'west');

// ---------- BREWING HUT (x 17..28, z 22..28) ----------
const onHutEdge = (x, z) => x === 17 || x === 28 || z === 22 || z === 28;
for (const x of range(17, 28)) for (const z of range(22, 28)) {
  if (!onHutEdge(x, z)) continue;
  set(x, 1, z, B.cobblestone);
  for (const y of range(2, 4)) set(x, y, z, B.dark_oak_planks);
}
for (const [x, z] of [[17,22],[28,22],[17,28],[28,28]]) for (const y of range(1, 4)) set(x, y, z, log('dark_oak', 'y'));
for (const z of range(24, 26)) { for (const y of range(1, 3)) S.clear(17, y, z); set(17, 4, z, log('dark_oak', 'z')); }
for (const y of [2, 3]) { for (const x of [20, 25]) { set(x, y, 22, PPANE); set(x, y, 28, PPANE); } set(28, y, 25, PPANE); }
const hRoofY = z => 4 + Math.min(z - 21, 29 - z);
for (const x of range(16, 29)) for (const z of range(21, 29)) {
  if (z === 25) set(x, 8, z, slab('dark_oak'));
  else set(x, hRoofY(z), z, stairs('dark_oak', z < 25 ? 'south' : 'north'));
}
for (const x of [17, 28]) for (const z of range(22, 28)) for (let y = 5; y < hRoofY(z); y++) set(x, y, z, B.dark_oak_planks);
const cauldron = () => blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' });
set(19, 1, 23, cauldron()); set(23, 1, 23, cauldron());
for (const x of [20, 21, 25, 26]) putBarrel(x, 1, 23, 'south');
for (const x of [20, 22, 24, 26]) {
  set(x, 1, 25, blk('brewing_stand', { brewing_stand_slot_a_bit: 0, brewing_stand_slot_b_bit: 0, brewing_stand_slot_c_bit: 0 }));
  S.entity(x, 1, 25, { id: 'BrewingStand', kind: 'container', nbt: { CookTime: T.short(0), FuelAmount: T.short(0), FuelTotal: T.short(0) } });
}
for (const x of range(20, 25)) putBarrel(x, 1, 27, 'north');
for (const x of [21, 25]) { for (const y of [5, 6]) set(x, y, 24, chain()); set(x, 4, 24, lantern(true)); }

// ---------- POTION GARDEN (x 2..13, z 22..28) ----------
for (const x of range(2, 13)) for (const z of range(22, 28)) if (x === 2 || x === 13 || z === 22 || z === 28) set(x, 1, z, OFENCE);
set(13, 1, 26, blk('fence_gate', { 'minecraft:cardinal_direction': 'east', in_wall_bit: 0, open_bit: 0 }));
for (const x of range(3, 6)) for (const z of [23, 24]) { set(x, 0, z, B.soul_sand); set(x, 1, z, blk('nether_wart', { age: 3 })); }
for (const x of range(8, 11)) {
  set(x, 0, 24, B.water);
  for (const z of [23, 25]) { set(x, 0, z, B.sand); set(x, 1, z, blk('reeds', { age: 0 })); set(x, 2, z, blk('reeds', { age: 0 })); }
}
for (const x of [3, 4]) for (const z of [26, 27]) set(x, 1, z, B.melon);

// ---------- DECORATION ----------
const flowers = [B.allium, B.cornflower, B.azure_bluet];
for (const x of range(3, 8)) for (const z of range(3, 8)) set(x, 1, z, flowers[(x + z) % 3]);
for (const x of range(23, 27)) for (const z of range(12, 18)) set(x, 1, z, flowers[(x + z) % 3]);
for (const x of [25, 26]) for (const z of [4, 5]) for (const y of range(1, 6)) set(x, y, z, log('dark_oak', 'y'));
const LEAF = blk('dark_oak_leaves', { persistent_bit: 1, update_bit: 0 });
for (let x = 21; x <= 30; x++) for (let y = 4; y <= 10; y++) for (let z = 0; z <= 9; z++) {
  const dx = (x - 25.5) / 3.6, dy = (y - 6.5) / 2.6, dz = (z - 4.5) / 3.6;
  if (dx * dx + dy * dy + dz * dz > 1) continue;
  const b = S.get(x, y, z); if (b && b.name !== 'air') continue;
  set(x, y, z, LEAF);
}
for (const [x, z] of [[8,12],[8,18],[12,8],[18,8],[13,21],[17,21]]) { set(x, 1, z, SFENCE); set(x, 2, z, SFENCE); set(x, 3, z, lantern(false)); }

// ---------- connections, stair corners, write ----------
S.resolveConnections(new Set(['grass_block','mossy_stone_bricks','mossy_cobblestone','gravel','cobblestone','stone_bricks','chiseled_stone_bricks',
  'dark_oak_planks','dark_oak_log','bookshelf','soul_sand','sand','melon_block','barrel']));
console.log('stair corners set:', S.resolveStairCorners());
const file = path.join(OUT_DIR, 'enchanting_brewing.mcstructure');
console.log('wrote', file, S.write(file), 'bytes');
