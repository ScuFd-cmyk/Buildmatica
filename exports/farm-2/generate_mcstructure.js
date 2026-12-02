// Farm 2 (chickens, pigs, carrots, potatoes, beetroots) -> Bedrock .mcstructure
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('./mcslib');

const OUT_DIR = process.argv[2] || '/home/user/Buildmatica/exports/farm-2';
fs.mkdirSync(OUT_DIR, { recursive: true });
const S = new Structure(31, 5, 31);
const set = S.set.bind(S);

const B = {
  grass_block: blk('grass_block'), mossy_stone_bricks: blk('mossy_stone_bricks'), mossy_cobblestone: blk('mossy_cobblestone'),
  gravel: blk('gravel'), grass_path: blk('grass_path'), spruce_planks: blk('spruce_planks'),
  farmland: blk('farmland', { moisturized_amount: 7 }),
  water: blk('water', { liquid_depth: 0 }), mud: blk('mud'),
  carrots: blk('carrots', { growth: 7 }), potatoes: blk('potatoes', { growth: 7 }), beetroot: blk('beetroot', { growth: 7 }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  composter: blk('composter', { composter_fill_level: 0 }), slab: blk('dark_oak_slab', { 'minecraft:vertical_half': 'bottom' }),
  post: blk('spruce_log', { pillar_axis: 'y' }), lantern: blk('lantern', { hanging: 0 }),
  pumpkin: blk('carved_pumpkin', { 'minecraft:cardinal_direction': 'east' }),
};
const barrel = () => blk('barrel', { facing_direction: 5, open_bit: 0 }); // 5 = east
const gate = dir => blk('fence_gate', { 'minecraft:cardinal_direction': dir, in_wall_bit: 0, open_bit: 0 });
const WALL = { name: 'cobblestone_wall', pending: true };
const OFENCE = { name: 'oak_fence', pending: true };
const SFENCE = { name: 'spruce_fence', pending: true };

// ---------- GROUND ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  let b = B.grass_block;
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) b = ((x + z) % 3 === 0) ? B.mossy_cobblestone : B.mossy_stone_bricks;
  set(x, 0, z, b);
}
for (const x of range(14, 16)) for (const z of range(0, 27)) set(x, 0, z, B.gravel);
for (const x of range(14, 30)) for (const z of range(14, 16)) set(x, 0, z, B.gravel);

// ---------- LOW EDGE WALL ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  if (!(x === 0 || z === 0 || x === 30 || z === 30)) continue;
  if (z === 0 && x >= 14 && x <= 16) continue;
  if (x === 30 && z >= 14 && z <= 16) continue;
  set(x, 1, z, WALL);
}

// ---------- VEGETABLE FIELD (x 2..12, z 2..28) ----------
for (const x of range(2, 12)) for (const z of [2, 28]) set(x, 1, z, OFENCE);
for (const z of range(2, 28)) for (const x of [2, 12]) set(x, 1, z, OFENCE);
set(12, 1, 11, gate('east')); set(12, 1, 19, gate('east'));
for (const x of range(3, 11)) for (const z of range(3, 27)) {
  if (z === 11 || z === 19) { set(x, 0, z, B.grass_path); continue; }
  if (x === 7) { set(x, 0, z, B.water); continue; }
  set(x, 0, z, B.farmland); set(x, 1, z, z <= 10 ? B.carrots : z <= 18 ? B.potatoes : B.beetroot);
}
set(4, 1, 19, SFENCE); set(4, 2, 19, B.hay); set(4, 3, 19, B.pumpkin);
set(13, 1, 4, B.composter); set(13, 1, 26, B.composter); set(13, 1, 5, B.hay);
for (const z of [24, 25]) { set(13, 1, z, barrel()); S.container('Barrel', 13, 1, z); }

// ---------- PENS ----------
function pen(z1, z2, wallZ, postZ, gateZ, roofZ, hayAt, troughZ, troughX = range(24, 26)) {
  for (const x of range(18, 28)) for (const z of [z1, z2]) set(x, 1, z, OFENCE);
  for (const z of range(z1, z2)) for (const x of [18, 28]) set(x, 1, z, OFENCE);
  for (const x of range(19, 27)) for (const y of range(1, 3)) set(x, y, wallZ, B.spruce_planks);
  for (const x of [19, 23, 27]) for (const y of range(1, 3)) set(x, y, postZ, B.post);
  for (const x of range(18, 28)) for (const z of roofZ) set(x, 4, z, B.slab);
  set(18, 1, gateZ, gate('west'));
  for (const [x, z] of hayAt) set(x, 1, z, B.hay);
  for (const x of range(24, 26)) set(x, 0, troughZ, B.water);
}
pen(3, 12, 3, 5, 8, range(3, 5), [[20, 4], [21, 4], [22, 4]], 11); // chickens: hen house on the north side, hay nesting boxes
pen(18, 27, 27, 25, 22, range(25, 27), [], 24);                  // pigs: shelter on the south side
for (const x of range(21, 25)) for (const z of range(20, 22)) set(x, 0, z, B.mud); // mud wallow

// ---------- LANTERN POSTS ----------
for (const [x, z] of [[13,8],[13,22],[17,13],[17,17],[24,13],[24,17]]) { set(x, 1, z, SFENCE); set(x, 2, z, SFENCE); set(x, 3, z, B.lantern); }

// ---------- connections + write ----------
S.resolveConnections(new Set(['grass_block','mossy_stone_bricks','mossy_cobblestone','gravel','spruce_planks','spruce_log','hay_block','barrel','mud']));
const file = path.join(OUT_DIR, 'farm_2.mcstructure');
console.log('wrote', file, S.write(file), 'bytes');
