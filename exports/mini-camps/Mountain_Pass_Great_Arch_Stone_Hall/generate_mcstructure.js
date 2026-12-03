// Expedition Mini Camp #06B: Mountain_Pass_Great_Arch_Stone_Hall -> Bedrock .mcstructure
// 21 x 15 x 21. A cliff (z0..14, top y12..13) with a hall carved into it (x3..17, z2..13, y3..10) behind a great deepslate arch (x7..13 in the
// face at z14). Courtyard in front (z15..19): cobbled deepslate skirt y0..1, floor y2 (stand y3). Waystone goes just inside the arch at (10,3,11).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Mountain_Pass_Great_Arch_Stone_Hall';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1, FACE = 14;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  stone: blk('stone'), andesite: blk('andesite'), deep: blk('deepslate'), cobDeep: blk('cobbled_deepslate'), tuff: blk('tuff'), gravel: blk('gravel'),
  grass: blk('grass_block'), snowBlock: blk('snow'), pDeep: blk('polished_deepslate'), dBricks: blk('deepslate_bricks'), dTiles: blk('deepslate_tiles'),
  cracked: blk('cracked_deepslate_bricks'), chisDeep: blk('chiseled_deepslate'), pAndesite: blk('polished_andesite'), sb: blk('stone_bricks'), chisSB: blk('chiseled_stone_bricks'),
  copper: blk('waxed_copper'), cutCopper: blk('waxed_cut_copper'), spruce: blk('spruce_planks'), craft: blk('crafting_table'), smithing: blk('smithing_table'),
  lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), cLantern: blk('waxed_copper_lantern', { hanging: 0 }), cHanging: blk('waxed_copper_lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  chain: blk('iron_chain', { pillar_axis: 'y' }), cauldron: blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }), carpet: blk('red_carpet'),
  slabTop: blk('polished_deepslate_slab', { 'minecraft:vertical_half': 'top' }), slabBot: blk('polished_deepslate_slab', { 'minecraft:vertical_half': 'bottom' }),
};
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'polished_deepslate_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const DWALL = { name: 'polished_deepslate_wall', pending: true };
const CWALL = { name: 'cobbled_deepslate_wall', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const banner = (x, y, z, face) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
};
const bed = (x, y, z, dir) => {
  const D = { south: 0, west: 1, north: 2, east: 3 }[dir], [dx, dz] = { south: [0, 1], west: [-1, 0], north: [0, -1], east: [1, 0] }[dir];
  for (const [ox, oz, head] of [[0, 0, 0], [dx, dz, 1]]) {
    set(x + ox, y, z + oz, blk('bed', { direction: D, head_piece_bit: head, occupied_bit: 0 }));
    S.entity(x + ox, y, z + oz, { id: 'Bed', nbt: { color: T.byte(11) } });
  }
};
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

// ---------- COURTYARD (z15..20) ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) { set(x, 0, z, B.cobDeep); set(x, 1, z, B.cobDeep); }
for (let x = 0; x < SX; x++) for (let z = FACE + 1; z < SZ; z++) set(x, FLOOR, z, hash(x, z) % 7 === 0 ? B.gravel : hash(x, z) % 5 === 0 ? B.andesite : B.stone);
for (const x of range(9, 11)) for (const z of range(FACE, 19)) set(x, FLOOR, z, B.pDeep);

// ---------- CLIFF (z0..14): layered rock up to y12 at the face, y12..13 behind ----------
const top = (x, z) => (z >= FACE - 2 ? 12 : 12 + ((Math.floor(x / 4) + Math.floor(z / 4)) % 3 === 0 ? 1 : 0)); // blocky terraces
const rock = (x, y, z) => { const h = hash(x * 5 + y * 11, z); return y <= 5 ? (h % 4 ? B.deep : B.tuff) : y <= 9 ? (h % 5 ? B.stone : B.andesite) : (h % 6 ? B.stone : B.tuff); };
for (let x = 0; x < SX; x++) for (let z = 0; z <= FACE; z++) {
  const t = top(x, z);
  for (let y = FLOOR; y <= t; y++) set(x, y, z, y === t ? B.grass : rock(x, y, z));
  if (hash(x + 3, z * 7) % 6 === 0) set(x, t + 1, z, blk('snow_layer', { height: 1, covered_bit: 0 })); // drifts of snow
}

// ---------- HALL carved into the cliff (x3..17, z2..13, y3..10), lined with deepslate bricks ----------
const HX0 = 3, HX1 = 17, HZ0 = 2, HZ1 = 13, CEIL = 11;
for (let x = HX0; x <= HX1; x++) for (let z = HZ0; z <= HZ1; z++) {
  set(x, FLOOR, z, (x + z) % 2 ? B.pDeep : B.dTiles);
  for (let y = Y; y < CEIL; y++) S.clear(x, y, z);
  set(x, CEIL, z, B.dBricks);
}
// lining: wall cells round the hall get bricks, a polished wainscot at y3, a corbel ring of upside-down stairs at y10
for (let x = HX0 - 1; x <= HX1 + 1; x++) for (let z = HZ0 - 1; z <= HZ1 + 1; z++) {
  const inside = x >= HX0 && x <= HX1 && z >= HZ0 && z <= HZ1;
  if (inside || z > HZ1) continue;
  for (let y = Y; y <= CEIL; y++) set(x, y, z, y === Y ? B.pDeep : hash(x * 3 + y, z) % 9 === 0 ? B.cracked : B.dBricks);
}
for (let x = HX0; x <= HX1; x++) for (let z = HZ0; z <= HZ1; z++) {
  const back = x === HX0 ? 'west' : x === HX1 ? 'east' : z === HZ0 ? 'north' : null;
  if (back) set(x, 10, z, stair(back, 'deepslate_brick_stairs', 1));
}
// the cliff face (z14) around the arch: dressed deepslate bricks from y3 to y10
for (let x = HX0 - 1; x <= HX1 + 1; x++) for (let y = Y; y <= 10; y++) set(x, y, FACE, hash(x * 3 + y, FACE) % 9 === 0 ? B.cracked : B.dBricks);

// ---------- GREAT ARCH (x7..13 in the face): round top, polished deepslate voussoirs, chiseled keystone ----------
const archTop = x => ({ 7: 7, 8: 8, 9: 9, 10: 9, 11: 9, 12: 8, 13: 7 })[x];
for (let x = 7; x <= 13; x++) for (let y = Y; y <= archTop(x); y++) S.clear(x, y, FACE);
for (let x = 6; x <= 14; x++) {
  const t = x === 6 || x === 14 ? 7 : archTop(x) + 1;
  if (x === 6 || x === 14) for (let y = Y; y <= 7; y++) set(x, y, FACE, B.pDeep);
  else set(x, t, FACE, x === 10 ? B.chisDeep : B.pDeep);
}
set(6, 8, FACE, B.pDeep); set(14, 8, FACE, B.pDeep); set(7, 9, FACE, B.pDeep); set(13, 9, FACE, B.pDeep); set(8, 10, FACE, B.pDeep); set(12, 10, FACE, B.pDeep);
for (let x = 9; x <= 11; x++) set(x, 11, FACE, x === 10 ? B.chisDeep : B.pDeep);
for (let x = 7; x <= 13; x++) set(x, FLOOR, FACE, B.pDeep); // threshold
banner(6, 6, FACE + 1, 'south'); banner(14, 6, FACE + 1, 'south');

// ---------- LANDMARK: glowing lanterns on the cliff above the arch ----------
// ledges (polished deepslate slabs) stepping up the face in an arch, a copper lantern on each
for (const [x, y] of [[5, 9], [7, 11], [10, 12], [13, 11], [15, 9], [3, 7], [17, 7]]) {
  set(x, y, FACE + 1, B.slabTop); set(x, y + 1, FACE + 1, B.cLantern);
}
// railing along the cliff edge (y13) with lanterns standing on it (y14)
for (let x = 0; x <= 20; x++) set(x, 13, FACE, DWALL);
for (const x of [1, 4, 7, 10, 13, 16, 19]) set(x, 14, FACE, x === 10 ? B.cLantern : B.lantern);
// lanterns across the cliff top so it never goes dark
for (const [x, z] of [[3, 2], [8, 3], [13, 2], [18, 4], [2, 8], [10, 8], [17, 9], [6, 11], [14, 11], [10, 0], [0, 5], [20, 5]]) set(x, top(x, z) + 1, z, B.lantern);

// ---------- CARVED PILLARS (x6 and x14 at z4, z8, z12) ----------
for (const px of [6, 14]) for (const pz of [4, 8, 12]) {
  set(px, Y, pz, B.pDeep);
  for (let y = Y + 1; y <= 8; y++) set(px, y, pz, y % 2 ? B.chisDeep : B.dTiles);
  set(px, 9, pz, B.chisSB);
  for (const [dx, dz, back] of [[1, 0, 'west'], [-1, 0, 'east'], [0, 1, 'north'], [0, -1, 'south']]) set(px + dx, 10, pz + dz, stair(back, 'polished_deepslate_stairs', 1));
}
for (const px of [6, 14]) for (const pz of [4, 8, 12]) { set(px, 7, pz, B.copper); } // copper band in each pillar
// copper lanterns on chains from the ceiling
for (const [x, z] of [[10, 4], [10, 7], [4, 8], [16, 8], [4, 12], [16, 12], [10, 2]]) { set(x, 10, z, B.chain); set(x, 9, z, B.chain); set(x, 8, z, B.cHanging); }

// ---------- WAYSTONE PLAZA just inside the great doors (5x5, x8..12, z9..13), under the arch ----------
for (const x of range(8, 12)) for (const z of range(9, 13)) {
  const center = x >= 9 && x <= 11 && z >= 10 && z <= 12;
  set(x, FLOOR, z, center ? B.pDeep : ((x + z) % 2 ? B.cutCopper : B.dBricks));
}
for (const [x, z] of [[8, 9], [12, 9], [8, 13], [12, 13]]) { set(x, Y, z, DWALL); set(x, Y + 1, z, B.cLantern); }
sign(13, Y, 13, 'south', 'WAYSTONE\nCAMP #06B');

// ---------- FORGE CORNER (north-west, x3..5, z2..5) ----------
set(3, Y, 2, blk('blast_furnace', { 'minecraft:cardinal_direction': 'east' })); S.container('BlastFurnace', 3, Y, 2);
set(3, Y, 3, B.campfire); set(3, Y, 4, B.campfire); // the forge fire
for (const z of [3, 4]) { set(3, 6, z, B.dBricks); set(3, 7, z, B.dBricks); set(3, 5, z, stair('east', 'deepslate_brick_stairs', 1)); } // hood
set(3, Y, 5, B.smithing);
set(5, Y, 3, blk('anvil', { 'minecraft:cardinal_direction': 'east' }));
set(5, Y, 2, B.cauldron); // quench
set(4, Y, 2, blk('grindstone', { attachment: 'standing', direction: 1 }));
set(3, Y, 6, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 3, Y, 6);
for (const z of [2, 6]) { for (let y = 7; y <= 10; y++) set(4, y, z, B.chain); set(4, 6, z, B.hanging); }

// ---------- SLEEPING + STORES (east, x15..17) ----------
bed(16, Y, 2, 'east'); bed(16, Y, 5, 'east'); // heads at x17
set(17, Y, 4, blk('chest', { 'minecraft:cardinal_direction': 'west' })); S.container('Chest', 17, Y, 4);
set(17, Y, 7, B.craft);
set(17, Y, 8, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 17, Y, 8);
set(17, Y, 9, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 17, Y, 9);
set(17, Y, 3, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 17, Y, 3);
for (let z = 2; z <= 6; z++) set(15, Y, z, B.carpet);

// ---------- FEAST TABLE (centre, x8..12, z3..5) ----------
for (let x = 8; x <= 12; x++) { set(x, Y, 4, B.slabTop); set(x, Y, 3, stair('north', 'spruce_stairs')); set(x, Y, 5, stair('south', 'spruce_stairs')); }
for (const x of [9, 11]) set(x, Y + 1, 4, B.lantern);

// ---------- COURTYARD WALL + GATE ----------
for (let z = FACE + 1; z <= 19; z++) { set(0, Y, z, B.cobDeep); set(0, Y + 1, z, CWALL); set(20, Y, z, B.cobDeep); set(20, Y + 1, z, CWALL); }
for (let x = 0; x <= 20; x++) if (x < 8 || x > 12) { set(x, Y, 19, B.cobDeep); set(x, Y + 1, 19, CWALL); }
for (const x of [8, 12]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, B.pDeep); set(x, Y + 3, 19, B.cLantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, B.dBricks); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#06B');
for (const [x, z] of [[0, 15], [20, 15], [0, 19], [20, 19], [4, 19], [16, 19]]) set(x, Y + 2, z, B.lantern);
for (const [x, z] of [[3, 16], [17, 16], [6, 17], [14, 17]]) { set(x, Y, z, DWALL); set(x, Y + 1, z, B.lantern); } // lamp posts
set(2, Y, 17, B.hay); set(18, Y, 17, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 18, Y, 17);
for (const x of [2, 3]) set(x, Y, 18, stair('south', 'spruce_stairs')); for (const x of [17, 18]) set(x, Y, 18, stair('south', 'spruce_stairs'));

// ---------- connections + write ----------
S.resolveConnections(new Set(['stone', 'andesite', 'deepslate', 'cobbled_deepslate', 'tuff', 'gravel', 'grass_block', 'polished_deepslate', 'deepslate_bricks', 'deepslate_tiles',
  'cracked_deepslate_bricks', 'chiseled_deepslate', 'stone_bricks', 'chiseled_stone_bricks', 'waxed_copper', 'waxed_cut_copper', 'crafting_table', 'furnace', 'barrel', 'hay_block',
  'chest', 'blast_furnace', 'smithing_table']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
