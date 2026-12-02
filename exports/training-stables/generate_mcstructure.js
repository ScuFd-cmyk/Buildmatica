// Training Grounds & Stables -> Bedrock .mcstructure
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('./mcslib');

const OUT_DIR = process.argv[2] || '/home/user/Buildmatica/exports/training-stables';
fs.mkdirSync(OUT_DIR, { recursive: true });
const S = new Structure(31, 11, 31);
const set = S.set.bind(S);

const B = {
  grass_block: blk('grass_block'), mossy_stone_bricks: blk('mossy_stone_bricks'), mossy_cobblestone: blk('mossy_cobblestone'),
  gravel: blk('gravel'), cobblestone: blk('cobblestone'), spruce_planks: blk('spruce_planks'), stone_bricks: blk('stone_bricks'),
  coarse_dirt: blk('coarse_dirt'), target: blk('target'), water: blk('water', { liquid_depth: 0 }),
  hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  chain: blk('iron_chain', { pillar_axis: 'y' }), spruce_slab: blk('spruce_slab', { 'minecraft:vertical_half': 'bottom' }),
  dark_oak_slab: blk('dark_oak_slab', { 'minecraft:vertical_half': 'bottom' }),
  pumpkin: blk('carved_pumpkin', { 'minecraft:cardinal_direction': 'south' }),
};
const log = axis => blk('spruce_log', { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stairs = back => blk('dark_oak_stairs', { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const oakGate = dir => blk('fence_gate', { 'minecraft:cardinal_direction': dir, in_wall_bit: 0, open_bit: 0 });
const spruceGate = dir => blk('spruce_fence_gate', { 'minecraft:cardinal_direction': dir, in_wall_bit: 0, open_bit: 0 });
const FACE = { down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 };
const putBarrel = (x, z, f) => { set(x, 1, z, blk('barrel', { facing_direction: FACE[f], open_bit: 0 })); S.container('Barrel', x, 1, z); };
const WALL = { name: 'cobblestone_wall', pending: true };
const OFENCE = { name: 'oak_fence', pending: true };
const SFENCE = { name: 'spruce_fence', pending: true };
const PANE = { name: 'glass_pane', pending: true };

// ---------- GROUND ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  let b = B.grass_block;
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) b = ((x + z) % 3 === 0) ? B.mossy_cobblestone : B.mossy_stone_bricks;
  set(x, 0, z, b);
}
for (const x of range(14, 16)) for (const z of range(0, 27)) set(x, 0, z, B.gravel);
for (const x of range(0, 30)) for (const z of range(14, 16)) set(x, 0, z, B.gravel);

// ---------- LOW EDGE WALL ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  if (!(x === 0 || z === 0 || x === 30 || z === 30)) continue;
  if (z === 0 && x >= 14 && x <= 16) continue;
  if ((x === 0 || x === 30) && z >= 14 && z <= 16) continue;
  set(x, 1, z, WALL);
}

// ---------- STABLE (walls x 2..12, z 2..12) ----------
for (const x of range(3, 11)) for (const z of range(3, 11)) set(x, 0, z, B.spruce_planks);
for (const x of range(2, 12)) for (const z of range(2, 12)) {
  if (!(x === 2 || x === 12 || z === 2 || z === 12)) continue;
  set(x, 1, z, B.cobblestone);
  for (const y of range(2, 4)) set(x, y, z, B.spruce_planks);
}
for (const [x, z] of [[2,2],[7,2],[12,2],[2,7],[12,7],[2,12],[12,12]]) for (const y of range(1, 4)) set(x, y, z, log('y'));
for (const z of [4, 9]) { set(2, 3, z, PANE); set(12, 3, z, PANE); }
for (const x of range(6, 8)) { for (const y of range(1, 3)) S.clear(x, y, 12); set(x, 4, 12, log('x')); }
// roof: ridge along x7; x1 at y4 up to x6 at y9, slab cap x7 y10, mirrored down to x13 y4; z 1..13
const roofY = x => 4 + Math.min(x - 1, 13 - x);
for (const x of range(1, 13)) for (const z of range(1, 13)) {
  if (x === 7) set(x, 10, z, B.dark_oak_slab);
  else set(x, roofY(x), z, stairs(x < 7 ? 'east' : 'west'));
}
for (const z of [2, 12]) {
  for (const x of range(3, 11)) for (let y = 5; y < (x === 7 ? 10 : roofY(x)); y++) set(x, y, z, B.spruce_planks);
  set(7, 8, z, PANE); // gable window near the top, planks on both sides
}
for (const z of [5, 9]) { for (const y of range(7, 9)) set(7, y, z, B.chain); set(7, 6, z, B.hanging); }
// stalls: spruce fence dividers + fronts, gates facing the aisle
for (const x of [...range(3, 5), ...range(9, 11)]) { set(x, 1, 6, SFENCE); set(x, 1, 10, SFENCE); }
for (const z of [...range(3, 5), ...range(7, 9)]) { set(5, 1, z, SFENCE); set(9, 1, z, SFENCE); }
for (const z of [4, 8]) { set(5, 1, z, spruceGate('east')); set(9, 1, z, spruceGate('west')); }
for (const [x, z] of [[3,3],[3,7],[11,3],[11,7]]) set(x, 1, z, B.hay);
putBarrel(3, 11, 'up'); putBarrel(4, 11, 'up'); putBarrel(10, 11, 'up'); putBarrel(11, 11, 'up');
for (const x of [4, 10]) { set(x, 1, 13, SFENCE); set(x, 2, 13, SFENCE); } // hitching posts

// ---------- ARCHERY RANGE (x 17..28, z 3..12) ----------
for (const x of range(18, 27)) for (const y of range(1, 4)) set(x, y, 3, B.stone_bricks);
for (const x of [19, 22, 25]) { set(x, 1, 4, B.hay); set(x, 2, 4, B.target); }
for (const z of range(3, 12)) { set(17, 1, z, OFENCE); set(28, 1, z, OFENCE); }
for (const x of range(18, 27)) set(x, 1, 11, B.spruce_slab);
putBarrel(18, 12, 'up'); putBarrel(27, 12, 'up');

// ---------- SPARRING RING (x 2..13, z 18..28) ----------
for (const x of range(3, 12)) for (const z of range(19, 27)) set(x, 0, z, B.coarse_dirt);
for (const x of range(2, 13)) for (const z of [18, 28]) set(x, 1, z, OFENCE);
for (const z of range(18, 28)) for (const x of [2, 13]) set(x, 1, z, OFENCE);
set(13, 1, 22, oakGate('east'));
for (const x of [5, 8, 11]) { set(x, 1, 21, SFENCE); set(x, 2, 21, B.hay); set(x, 3, 21, B.pumpkin); }
for (const x of [3, 4, 5]) putBarrel(x, 27, 'up');

// ---------- HORSE PADDOCK (x 17..28, z 18..28) ----------
for (const x of range(17, 28)) for (const z of [18, 28]) set(x, 1, z, OFENCE);
for (const z of range(18, 28)) for (const x of [17, 28]) set(x, 1, z, OFENCE);
set(17, 1, 22, oakGate('west'));
for (const x of range(19, 21)) set(x, 1, 23, B.hay);
for (const x of range(24, 26)) { set(x, 1, 20, B.hay); set(x, 1, 26, B.hay); }
set(27, 0, 24, B.water); set(27, 0, 25, B.water);

// ---------- LANTERN POSTS ----------
for (const [x, z] of [[13,13],[17,13],[13,17],[17,17],[6,17],[24,17]]) { set(x, 1, z, SFENCE); set(x, 2, z, SFENCE); set(x, 3, z, B.lantern); }

// ---------- connections, stair corners, write ----------
S.resolveConnections(new Set(['grass_block','mossy_stone_bricks','mossy_cobblestone','gravel','cobblestone','spruce_planks','spruce_log',
  'stone_bricks','hay_block','barrel','coarse_dirt','target']));
console.log('stair corners set:', S.resolveStairCorners());
const file = path.join(OUT_DIR, 'training_stables.mcstructure');
console.log('wrote', file, S.write(file), 'bytes');
