// Crafting & Cooking -> Bedrock .mcstructure
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('./mcslib');

const OUT_DIR = process.argv[2] || '/home/user/Buildmatica/exports/crafting-cooking';
fs.mkdirSync(OUT_DIR, { recursive: true });
const S = new Structure(31, 14, 31);
const set = S.set.bind(S);

const B = {
  grass_block: blk('grass_block'), mossy_stone_bricks: blk('mossy_stone_bricks'), mossy_cobblestone: blk('mossy_cobblestone'),
  gravel: blk('gravel'), cobblestone: blk('cobblestone'), spruce_planks: blk('spruce_planks'), stone_bricks: blk('stone_bricks'),
  oak_planks: blk('oak_planks'), smooth_stone: blk('smooth_stone'), crafting_table: blk('crafting_table'),
  smithing_table: blk('smithing_table'), cartography_table: blk('cartography_table'), fletching_table: blk('fletching_table'),
  pressure_plate: blk('wooden_pressure_plate', { redstone_signal: 0 }),
};
const WALL = { name: 'cobblestone_wall', pending: true };
const SFENCE = { name: 'spruce_fence', pending: true };
const OFENCE = { name: 'oak_fence', pending: true };
const PANE = { name: 'glass_pane', pending: true };
const log = (wood, axis) => blk(`${wood}_log`, { pillar_axis: axis });
const slab = wood => blk(`${wood}_slab`, { 'minecraft:vertical_half': 'bottom' });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // direction the stair ascends (its tall back)
const stairs = (wood, back) => blk(`${wood}_stairs`, { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const lantern = hanging => blk('lantern', { hanging: hanging ? 1 : 0 });
const FACE = { down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 };
const barrel = f => blk('barrel', { facing_direction: FACE[f], open_bit: 0 });
const DIR4 = { south: 0, west: 1, north: 2, east: 3 }; // legacy 'direction' int
const campfire = () => blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' });
const chain = () => blk('iron_chain', { pillar_axis: 'y' });
const barrels = (x, z, ys, f) => { for (const y of ys) { set(x, y, z, barrel(f)); S.container('Barrel', x, y, z); } };

// ---------- GROUND ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  let b = B.grass_block;
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) b = ((x + z) % 3 === 0) ? B.mossy_cobblestone : B.mossy_stone_bricks;
  set(x, 0, z, b);
}
for (const x of range(14, 16)) for (const z of range(14, 30)) set(x, 0, z, B.gravel);
for (const z of range(14, 16)) for (const x of range(11, 30)) set(x, 0, z, B.gravel);
for (const x of range(2, 12)) for (const z of range(18, 28)) set(x, 0, z, B.cobblestone);
for (const x of range(5, 19)) for (const z of range(5, 12)) set(x, 0, z, B.spruce_planks);
for (const x of range(17, 27)) for (const z of range(18, 26)) set(x, 0, z, B.stone_bricks);

// ---------- LOW EDGE WALL ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  if (!(x === 0 || z === 0 || x === 30 || z === 30)) continue;
  if (z === 30 && x >= 14 && x <= 16) continue;
  if (x === 30 && z >= 14 && z <= 16) continue;
  set(x, 1, z, WALL);
}

// ---------- WORKSHOP (walls x 4..20, z 4..13) ----------
for (const x of range(4, 20)) for (const z of range(4, 13)) {
  if (!(x === 4 || x === 20 || z === 4 || z === 13)) continue;
  set(x, 1, z, B.cobblestone);
  for (const y of range(2, 6)) set(x, y, z, B.oak_planks);
}
for (const [x, z] of [[4,4],[8,4],[12,4],[16,4],[20,4],[4,13],[8,13],[16,13],[20,13],[4,8],[20,8]]) for (const y of range(1, 6)) set(x, y, z, log('oak', 'y'));
for (const y of [3, 4]) {
  for (const x of [6, 10, 14, 18]) set(x, y, 4, PANE);
  for (const x of [6, 18]) set(x, y, 13, PANE);
  for (const z of [6, 10]) { set(4, y, z, PANE); set(20, y, z, PANE); }
}
for (const x of range(11, 13)) { for (const y of range(1, 3)) S.clear(x, y, 13); set(x, 4, 13, log('oak', 'x')); }
// roof: z 3..14 from y7, z8/z9 meet at y12, slab cap y13 on both ridge rows; x 3..21
const wRoofY = z => 7 + Math.min(z - 3, 14 - z);
for (const x of range(3, 21)) for (const z of range(3, 14)) {
  set(x, wRoofY(z), z, stairs('spruce', z <= 8 ? 'south' : 'north'));
  if (z === 8 || z === 9) set(x, 13, z, slab('spruce'));
}
for (const x of [4, 20]) {
  for (const z of range(4, 13)) for (let y = 7; y < wRoofY(z); y++) set(x, y, z, B.oak_planks);
  set(x, 10, 8, PANE);
}
for (const x of [8, 16]) { for (const y of range(9, 11)) set(x, y, 9, chain()); set(x, 8, 9, lantern(true)); }
// north wall job blocks (z 5, y 1), all facing south
set(6, 1, 5, B.crafting_table); set(7, 1, 5, B.crafting_table);
set(9, 1, 5, blk('stonecutter_block', { 'minecraft:cardinal_direction': 'south' }));
set(11, 1, 5, B.smithing_table);
set(13, 1, 5, blk('grindstone', { attachment: 'standing', direction: DIR4.south }));
set(15, 1, 5, blk('anvil', { 'minecraft:cardinal_direction': 'south' }));
set(17, 1, 5, blk('loom', { direction: DIR4.south }));
set(18, 1, 5, B.cartography_table);
set(5, 1, 7, B.fletching_table);
for (const z of range(9, 11)) barrels(5, z, [1, 2], 'east');
for (const z of range(6, 11)) barrels(19, z, [1, 2], 'west');
for (const x of range(10, 14)) for (const z of [8, 9]) { set(x, 1, z, OFENCE); set(x, 2, z, B.pressure_plate); }

// ---------- COOKHOUSE (x 17..27, z 18..26) ----------
const kPosts = [[17,18],[22,18],[27,18],[17,26],[22,26],[27,26],[17,22],[27,22]];
for (const x of range(17, 27)) { set(x, 1, 18, B.cobblestone); for (const y of range(2, 4)) set(x, y, 18, B.oak_planks); }
for (const z of range(18, 26)) { set(27, 1, z, B.cobblestone); for (const y of range(2, 4)) set(27, y, z, B.oak_planks); }
for (const x of range(18, 26)) set(x, 1, 26, OFENCE);
for (const [x, z] of kPosts) for (const y of range(1, 4)) set(x, y, z, log('oak', 'y'));
for (const x of [20, 25]) set(x, 3, 18, PANE);
for (const z of [20, 24]) set(27, 3, z, PANE);
for (const x of range(17, 27)) { set(x, 5, 18, log('oak', 'x')); set(x, 5, 26, log('oak', 'x')); }
for (const z of range(19, 25)) { set(17, 5, z, log('oak', 'z')); set(27, 5, z, log('oak', 'z')); }
// roof: z 17..27 from y6, ridge slab z22 y11; x 16..28
const kRoofY = z => 6 + Math.min(z - 17, 27 - z);
for (const x of range(16, 28)) for (const z of range(17, 27)) {
  if (z === 22) set(x, 11, z, slab('spruce'));
  else set(x, kRoofY(z), z, stairs('spruce', z < 22 ? 'south' : 'north'));
}
for (const x of [17, 27]) for (const z of range(18, 26)) for (let y = 6; y < kRoofY(z); y++) set(x, y, z, B.oak_planks);
for (const [x, z] of [[19, 21], [25, 23]]) { for (const y of range(6, 9)) set(x, y, z, chain()); set(x, 5, z, lantern(true)); }
for (const x of range(19, 21)) { set(x, 1, 19, blk('smoker', { 'minecraft:cardinal_direction': 'south' })); S.container('Smoker', x, 1, 19); }
barrels(23, 19, [1], 'south');
set(25, 1, 19, blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }));
for (const z of range(21, 24)) barrels(26, z, [1, 2], 'west');
for (const x of range(20, 23)) set(x, 1, 22, B.smooth_stone);
set(22, 2, 22, blk('cake', { bite_counter: 0 }));
set(20, 2, 22, lantern(false));
set(19, 1, 24, campfire()); set(21, 1, 24, campfire());

// ---------- OUTDOOR DINING ----------
for (const x of range(4, 6)) for (const z of range(19, 21)) { if (x === 5 && z === 20) continue; set(x, 1, z, B.cobblestone); set(x, 4, z, slab('oak')); }
set(5, 4, 20, slab('oak'));
set(5, 0, 20, blk('water', { liquid_depth: 0 }));
for (const [x, z] of [[4,19],[6,19],[4,21],[6,21]]) for (const y of [2, 3]) set(x, y, z, OFENCE);
for (const tz of [20, 25]) for (const x of [9, 10]) {
  set(x, 1, tz, OFENCE); set(x, 2, tz, B.pressure_plate);
  set(x, 1, tz - 1, stairs('spruce', 'north')); // north bench: back to the north, seat faces the table
  set(x, 1, tz + 1, stairs('spruce', 'south'));
}
set(5, 1, 25, campfire());
set(3, 1, 25, stairs('spruce', 'west')); set(7, 1, 25, stairs('spruce', 'east'));
set(5, 1, 23, stairs('spruce', 'north')); set(5, 1, 27, stairs('spruce', 'south'));

// ---------- WOOD YARD ----------
for (const x of range(23, 27)) for (const z of range(4, 6)) for (const y of [1, 2]) set(x, y, z, log((x + y + z) % 2 === 0 ? 'oak' : 'spruce', 'x'));
for (const y of range(1, 5)) set(25, y, 10, log('oak', 'y'));
const LEAF = blk('oak_leaves', { persistent_bit: 1, update_bit: 0 });
const leaf = (x, y, z) => { const b = S.get(x, y, z); if (!b || b.name === 'air') set(x, y, z, LEAF); };
for (const y of [4, 5]) for (const dx of range(-2, 2)) for (const dz of range(-2, 2)) {
  if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue; // round the corners
  leaf(25 + dx, y, 10 + dz);
}
for (const dx of range(-1, 1)) for (const dz of range(-1, 1)) leaf(25 + dx, 6, 10 + dz);
for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) leaf(25 + dx, 7, 10 + dz);

// ---------- LANTERN POSTS ----------
for (const [x, z] of [[13,19],[13,26],[17,28],[21,13],[27,13]]) { set(x, 1, z, SFENCE); set(x, 2, z, SFENCE); set(x, 3, z, lantern(false)); }

// ---------- connections + write ----------
S.resolveConnections(new Set(['grass_block','mossy_stone_bricks','mossy_cobblestone','gravel','cobblestone','spruce_planks','stone_bricks',
  'oak_planks','oak_log','spruce_log','smooth_stone','crafting_table','smithing_table','cartography_table','fletching_table','barrel','smoker']));
const file = path.join(OUT_DIR, 'crafting_cooking.mcstructure');
console.log('wrote', file, S.write(file), 'bytes');
