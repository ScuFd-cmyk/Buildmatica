// Nether Portal Temple -> Bedrock .mcstructure
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('./mcslib');

const OUT_DIR = process.argv[2] || '/home/user/Buildmatica/exports/nether-portal';
fs.mkdirSync(OUT_DIR, { recursive: true });
const S = new Structure(31, 11, 31);
const set = S.set.bind(S);

const B = {
  stone_bricks: blk('stone_bricks'), cracked: blk('cracked_stone_bricks'), chiseled: blk('chiseled_stone_bricks'),
  mossy_stone_bricks: blk('mossy_stone_bricks'), mossy_cobblestone: blk('mossy_cobblestone'), gravel: blk('gravel'),
  polished_andesite: blk('polished_andesite'), obsidian: blk('obsidian'),
  roof: blk('stone_brick_slab', { 'minecraft:vertical_half': 'top' }),
  lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }),
  sign: blk('wall_sign', { facing_direction: 3 }), // 3 = faces south (mounted on the north wall)
};
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const bench = blk('stone_brick_stairs', { weirdo_direction: WEIRDO.south, upside_down_bit: 0, 'minecraft:corner': 'none' }); // back to the south wall, seat faces north
const FACE = { down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 };
const CWALL = { name: 'cobblestone_wall', pending: true };
const SBWALL = { name: 'stone_brick_wall', pending: true };
const BARS = { name: 'iron_bars', pending: true };

// ---------- GROUND ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  let b = ((x * 7 + z * 13) % 11 === 0) ? B.cracked : B.stone_bricks;
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) b = ((x + z) % 3 === 0) ? B.mossy_cobblestone : B.mossy_stone_bricks;
  set(x, 0, z, b);
}
for (const x of range(14, 16)) for (const z of range(0, 7)) set(x, 0, z, B.gravel);
for (const x of range(0, 7)) for (const z of range(14, 16)) set(x, 0, z, B.gravel);
for (const x of range(9, 21)) for (const z of range(9, 21)) set(x, 0, z, B.stone_bricks);
for (const x of range(14, 16)) for (const z of range(9, 17)) set(x, 0, z, B.polished_andesite);
for (const x of range(9, 13)) for (const z of range(14, 16)) set(x, 0, z, B.polished_andesite);

// ---------- LOW EDGE WALL ----------
for (let x = 0; x < 31; x++) for (let z = 0; z < 31; z++) {
  if (!(x === 0 || z === 0 || x === 30 || z === 30)) continue;
  if (z === 0 && x >= 14 && x <= 16) continue;
  if (x === 0 && z >= 14 && z <= 16) continue;
  set(x, 1, z, CWALL);
}

// ---------- TEMPLE (walls x 8..22, z 8..22) ----------
const edge = (x, z) => x === 8 || x === 22 || z === 8 || z === 22;
for (const x of range(8, 22)) for (const z of range(8, 22)) {
  if (edge(x, z)) for (const y of range(1, 6)) set(x, y, z, B.stone_bricks);
  set(x, 7, z, B.roof);
}
for (const [x, z] of [[8,8],[22,8],[8,22],[22,22]]) { for (const y of range(1, 9)) set(x, y, z, B.stone_bricks); set(x, 10, z, B.lantern); }
for (const i of range(14, 16)) {
  for (const y of range(1, 4)) { S.clear(i, y, 8); S.clear(8, y, i); }
  set(i, 5, 8, B.chiseled); set(8, 5, i, B.chiseled);
}
for (const y of [3, 4]) { set(22, y, 11, BARS); set(22, y, 19, BARS); set(11, y, 22, BARS); set(19, y, 22, BARS); }
// battlements: every other edge block at y8 (corner pillars carry on up to y9)
for (const x of range(8, 22)) for (const z of range(8, 22)) {
  if (!edge(x, z) || (x + z) % 2 !== 0) continue;
  if ((x === 8 || x === 22) && (z === 8 || z === 22)) continue;
  set(x, 8, z, SBWALL);
}
for (const [x, z] of [[11,11],[19,11],[11,19],[19,19]]) { set(x, 6, z, B.chain); set(x, 5, z, B.hanging); }

// ---------- NETHER PORTAL (plane z = 18, x 13..17) ----------
for (const y of range(1, 5)) { set(13, y, 18, B.obsidian); set(17, y, 18, B.obsidian); set(12, y, 18, B.chiseled); set(18, y, 18, B.chiseled); }
for (const x of range(14, 16)) { set(x, 1, 18, B.obsidian); set(x, 5, 18, B.obsidian); }

// ---------- INSIDE ----------
for (const z of range(10, 13)) for (const y of [1, 2]) { set(21, y, z, blk('barrel', { facing_direction: FACE.west, open_bit: 0 })); S.container('Barrel', 21, y, z); }
for (const x of [10, 11, 19, 20]) set(x, 1, 21, bench);
set(11, 3, 9, B.sign); S.sign(11, 3, 9, 'Nether tips\nWear gold armor\nBring food + blocks\nFire resistance');

// ---------- OUTSIDE ----------
for (const [x, z] of [[4,4],[26,4],[4,26],[26,26]]) { set(x, 1, z, B.stone_bricks); set(x, 2, z, B.stone_bricks); set(x, 3, z, B.campfire); }
for (const [x, z] of [[13,4],[17,4],[4,13],[4,17]]) { set(x, 1, z, SBWALL); set(x, 2, z, SBWALL); set(x, 3, z, B.lantern); }

// ---------- connections + write ----------
S.resolveConnections(new Set(['stone_bricks','cracked_stone_bricks','chiseled_stone_bricks','mossy_stone_bricks','mossy_cobblestone','gravel',
  'polished_andesite','obsidian','barrel']));
console.log('stair corners set:', S.resolveStairCorners());
const file = path.join(OUT_DIR, 'nether_portal.mcstructure');
console.log('wrote', file, S.write(file), 'bytes');
