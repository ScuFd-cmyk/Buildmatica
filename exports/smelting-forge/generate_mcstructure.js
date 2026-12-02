// Smelting Forge -> Bedrock .mcstructure
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('./mcslib');

const OUT_DIR = process.argv[2] || '/home/user/Buildmatica/exports/smelting-forge';
fs.mkdirSync(OUT_DIR, { recursive: true });
const S = new Structure(31, 18, 31);
const set = S.set.bind(S);

const B = {
  cobblestone: blk('cobblestone'), stone: blk('stone'), mossy_stone_bricks: blk('mossy_stone_bricks'),
  mossy_cobblestone: blk('mossy_cobblestone'), gravel: blk('gravel'), stone_bricks: blk('stone_bricks'),
  smooth_stone: blk('smooth_stone'), spruce_planks: blk('spruce_planks'), sand: blk('sand'), coal_block: blk('coal_block'),
};
const WALL = { name: 'cobblestone_wall', pending: true };
const FENCE = { name: 'spruce_fence', pending: true };
const PANE = { name: 'glass_pane', pending: true };
const BARS = { name: 'iron_bars', pending: true };
const log = (wood, axis) => blk(`${wood}_log`, { pillar_axis: axis });
const slab = wood => blk(`${wood}_slab`, { 'minecraft:vertical_half': 'bottom' });
const stairs = weirdo => blk('dark_oak_stairs', { weirdo_direction: weirdo, upside_down_bit: 0, 'minecraft:corner': 'none' }); // ascends toward 0 E 1 W 2 S 3 N
const lantern = hanging => blk('lantern', { hanging: hanging ? 1 : 0 });
const FACE = { down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 };
const barrel = f => blk('barrel', { facing_direction: FACE[f], open_bit: 0 });
const hopper = f => blk('hopper', { facing_direction: FACE[f], toggle_bit: 0 });
const furnace = (kind, dir) => blk(kind, { 'minecraft:cardinal_direction': dir });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = dir => blk('standing_sign', { ground_sign_direction: SIGN_DIR[dir] });

// ---------- GROUND ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  let b = ((x * 7 + z * 13) % 11 === 0) ? B.stone : B.cobblestone;
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) b = ((x + z) % 3 === 0) ? B.mossy_cobblestone : B.mossy_stone_bricks;
  set(x, 0, z, b);
}
for (const x of range(14, 16)) for (const z of range(18, 30)) set(x, 0, z, B.gravel);
for (const x of range(0, 5)) for (const z of range(14, 16)) set(x, 0, z, B.gravel);
for (const z of range(6, 13)) set(28, 0, z, B.gravel);
for (const x of range(6, 24)) for (const z of range(5, 17)) {
  const inner = x >= 7 && x <= 23 && z >= 6 && z <= 16;
  set(x, 0, z, inner ? B.smooth_stone : B.stone_bricks);
}

// ---------- LOW EDGE WALL ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  if (!(x === 0 || z === 0 || x === 30 || z === 30)) continue;
  if (z === 30 && x >= 14 && x <= 16) continue;
  if (x === 0 && z >= 14 && z <= 16) continue;
  set(x, 1, z, WALL);
}

// ---------- FORGE HALL ----------
const pillars = [[6,5],[12,5],[18,5],[24,5],[6,17],[12,17],[18,17],[24,17],[6,11],[24,11]];
for (const x of range(6, 24)) for (const y of range(1, 4)) set(x, y, 5, B.cobblestone); // back wall
for (const [x, z] of pillars) for (const y of range(1, 5)) set(x, y, z, B.stone_bricks);
for (const x of range(6, 24)) { set(x, 6, 5, log('spruce', 'x')); set(x, 6, 17, log('spruce', 'x')); }
for (const z of range(6, 16)) { set(6, 6, z, log('spruce', 'z')); set(24, 6, z, log('spruce', 'z')); }

// roof: z 4..18 rising from y7 to y13, ridge slab at z11 y14, x 5..25
const roofY = z => 7 + Math.min(z - 4, 18 - z);
for (const x of range(5, 25)) for (const z of range(4, 18)) {
  if (z === 11) set(x, 14, z, slab('dark_oak'));
  else set(x, roofY(z), z, stairs(z < 11 ? 2 : 3)); // north slope ascends south, south slope ascends north
}
for (const x of [6, 24]) {
  for (const z of range(5, 17)) for (let y = 7; y < roofY(z); y++) set(x, y, z, B.spruce_planks);
  set(x, 12, 11, PANE); // gable window near the top (planks on both sides)
}
for (const x of [9, 21]) { for (const y of range(9, 13)) set(x, y, 11, blk('iron_chain', { pillar_axis: 'y' })); set(x, 8, 11, lantern(true)); }

// ---------- CHIMNEY + HEARTH ----------
for (const x of range(14, 16)) for (const z of range(10, 12)) for (const y of range(1, 17)) set(x, y, z, B.stone_bricks);
for (const y of range(1, 17)) S.clear(15, y, 11);
set(15, 1, 11, blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }));
set(15, 1, 12, BARS); set(15, 2, 12, BARS);

// ---------- INSIDE ----------
for (const x of [...range(8, 12), ...range(18, 22)]) for (const y of [1, 2]) { set(x, y, 6, furnace('furnace', 'south')); S.container('Furnace', x, y, 6); }
const labels = ['Fuel', 'Raw Ore', 'Ingots', 'Sand', 'Glass'];
range(13, 17).forEach((x, i) => {
  for (const y of [1, 2]) { set(x, y, 6, barrel('south')); S.container('Barrel', x, y, 6); }
  set(x, 3, 6, sign('south')); S.sign(x, 3, 6, labels[i]);
});
for (const x of [...range(8, 10), ...range(20, 22)]) { set(x, 1, 15, furnace('blast_furnace', 'north')); S.container('BlastFurnace', x, 1, 15); }

// ---------- AUTO-SMELTER ----------
S.chestPairsZ(27, 8, 11, [1], 'east');   // output
for (const z of range(8, 11)) {
  set(27, 2, z, hopper('down')); S.container('Hopper', 27, 2, z);
  set(27, 3, z, furnace('furnace', 'east')); S.container('Furnace', 27, 3, z);
  set(27, 4, z, hopper('down')); S.container('Hopper', 27, 4, z);
  set(26, 3, z, hopper('east')); S.container('Hopper', 26, 3, z);
}
S.chestPairsZ(27, 8, 11, [5], 'east');   // ore input
S.chestPairsZ(26, 8, 11, [4], 'west');   // fuel input
set(25, 1, 7, sign('west')); S.sign(25, 1, 7, 'Ore on top\nFuel on side\nIngots below');

// ---------- MATERIAL BINS ----------
for (const x of [3, 7, 11]) for (const z of range(21, 25)) set(x, 1, z, WALL);
for (const z of [21, 25]) for (const x of range(3, 11)) set(x, 1, z, WALL);
for (const z of range(22, 24)) { for (const x of range(4, 6)) set(x, 1, z, B.sand); for (const x of range(8, 10)) set(x, 1, z, B.gravel); }

// ---------- COAL SHED ----------
for (const x of range(20, 24)) for (const z of range(21, 24)) { set(x, 0, z, B.spruce_planks); set(x, 4, z, slab('dark_oak')); }
for (const [x, z] of [[20,21],[24,21],[20,24],[24,24]]) for (const y of range(1, 3)) set(x, y, z, log('spruce', 'y'));
for (const x of range(21, 23)) for (const y of [1, 2]) { set(x, y, 21, barrel('south')); S.container('Barrel', x, y, 21); }
set(21, 1, 23, B.coal_block); set(23, 1, 23, B.coal_block);

// ---------- LANTERN POSTS ----------
for (const [x, z] of [[13,20],[17,20],[13,26],[17,26],[3,13],[3,17]]) { set(x, 1, z, FENCE); set(x, 2, z, FENCE); set(x, 3, z, lantern(false)); }

// ---------- connections + write ----------
S.resolveConnections(new Set(['stone_bricks','cobblestone','stone','smooth_stone','mossy_stone_bricks','mossy_cobblestone','gravel','sand',
  'spruce_planks','spruce_log','coal_block','furnace','blast_furnace','barrel']));
const file = path.join(OUT_DIR, 'smelting_forge.mcstructure');
console.log('wrote', file, S.write(file), 'bytes');
