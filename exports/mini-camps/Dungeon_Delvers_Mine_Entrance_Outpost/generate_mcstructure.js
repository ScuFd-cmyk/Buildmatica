// Expedition Mini Camp #08C: Dungeon_Delvers_Mine_Entrance_Outpost -> Bedrock .mcstructure
// 21 x 15 x 21. A rocky hill (z0..7, top y10..11) with a timbered mine tunnel (x8..12, z1..7) behind a gate of spruce fence gates; ore display wall
// at the back of the tunnel, decorative rails (plain rails, no redstone). Fortified yard in front (log palisade): timber bunkhouse (west), the
// Waystone Plaza inside the fence in front of the mine gate, and a wooden headframe tower with a lantern (east). Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Dungeon_Delvers_Mine_Entrance_Outpost';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1, FACE = 7;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

const log = (axis, kind = 'spruce_log') => blk(kind, { pillar_axis: axis });
const B = {
  stone: blk('stone'), andesite: blk('andesite'), tuff: blk('tuff'), cobble: blk('cobblestone'), gravel: blk('gravel'), grass: blk('grass_block'), coarse: blk('coarse_dirt'),
  spruce: blk('spruce_planks'), oak: blk('oak_planks'), craft: blk('crafting_table'), iron: blk('iron_block'), rawIron: blk('raw_iron_block'),
  lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  railNS: blk('rail', { rail_direction: 0 }), railEW: blk('rail', { rail_direction: 1 }), carpet: blk('brown_carpet'),
  cobSlab: blk('cobblestone_slab', { 'minecraft:vertical_half': 'bottom' }), sprSlabTop: blk('spruce_slab', { 'minecraft:vertical_half': 'top' }),
};
const ORES = ['coal_ore', 'iron_ore', 'copper_ore', 'gold_ore', 'lapis_ore', 'diamond_ore', 'emerald_ore', 'deepslate_iron_ore', 'deepslate_gold_ore', 'deepslate_diamond_ore',
  'deepslate_coal_ore', 'raw_iron_block'].map(n => blk(n));
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'spruce_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const wallSign = (x, y, z, face, text) => { set(x, y, z, blk('spruce_wall_sign', { facing_direction: FACING[face] })); S.sign(x, y, z, text); };
const FENCE = { name: 'spruce_fence', pending: true }, DFENCE = { name: 'dark_oak_fence', pending: true }, CWALL = { name: 'cobblestone_wall', pending: true };
const BARS = { name: 'iron_bars', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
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

// ---------- GROUND ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  set(x, 0, z, B.stone); set(x, 1, z, hash(x, z) % 4 === 0 ? B.cobble : B.stone);
  const h = hash(x + 3, z) % 7;
  set(x, FLOOR, z, h === 0 ? B.gravel : h === 1 ? B.coarse : B.grass);
}
for (let z = FACE + 1; z <= 19; z++) for (const x of [9, 10, 11]) set(x, FLOOR, z, hash(x, z) % 3 ? B.gravel : B.cobble); // cart road

// ---------- HILL (z0..7): layered rock to y10 at the face, y11 behind ----------
const top = (x, z) => (z >= FACE - 1 ? 10 : 11);
const rock = (x, y, z) => { const h = hash(x * 5 + y * 11, z) % 9; return h < 2 ? B.andesite : h < 3 ? B.tuff : h === 3 ? ORES[hash(x, y * 3 + z) % 2] : B.stone; };
for (let x = 0; x < SX; x++) for (let z = 0; z <= FACE; z++) { const t = top(x, z); for (let y = FLOOR; y <= t; y++) set(x, y, z, y === t ? B.grass : rock(x, y, z)); }
for (let x = 0; x <= 20; x++) set(x, 11, FACE, FENCE);                         // fence along the cliff top
for (const x of [2, 6, 10, 14, 18]) set(x, 12, FACE, B.lantern);
for (const [x, z] of [[3, 2], [9, 1], [15, 3], [19, 1], [1, 5], [12, 4]]) set(x, 12, z, B.lantern);

// ---------- MINE TUNNEL (x8..12, z1..7), timber sets at z7, z5, z3 ----------
for (let x = 8; x <= 12; x++) for (let z = 1; z <= FACE; z++) {
  set(x, FLOOR, z, hash(x, z) % 3 ? B.gravel : B.cobble);
  for (let y = Y; y <= 6; y++) S.clear(x, y, z);
}
for (const z of [7, 5, 3]) {
  for (const x of [8, 12]) for (let y = Y; y <= 5; y++) set(x, y, z, log('y'));
  for (let x = 8; x <= 12; x++) set(x, 6, z, log('x'));
  for (const x of [9, 11]) set(x, 5, z, stair(x === 9 ? 'west' : 'east', 'spruce_stairs', 1));   // knee braces
}
for (let z = 1; z <= 6; z++) for (let x = 8; x <= 12; x++) set(x, 7, z, log('z', 'stripped_spruce_log')); // lagging over the roof
// portal: heavy timber face with a sign, mine gate of spruce fence gates across the mouth
for (const x of [7, 13]) for (let y = Y; y <= 7; y++) set(x, y, FACE, log('y'));
for (let x = 7; x <= 13; x++) set(x, 7, FACE, log('x', 'dark_oak_log'));
for (const x of range(9, 11)) set(x, Y, FACE, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 }));
wallSign(10, 6, FACE + 1, 'south', 'DELVERS MINE\nKeep out of\nthe deep end!');
for (const x of [7, 13]) set(x, 6, FACE + 1, blk('torch', { torch_facing_direction: 'south' }));
// rails down the middle of the tunnel and out to the gate
for (let z = 2; z <= 6; z++) set(10, Y, z, B.railNS);
set(10, Y, 1, B.hay);  // buffer
// ore display wall at the back (z1), framed in timber
for (let x = 8; x <= 12; x++) for (let y = Y; y <= 6; y++) set(x, y, 0, B.stone);
const oreCells = [[9, 3], [10, 3], [11, 3], [9, 4], [10, 4], [11, 4], [9, 5], [10, 5], [11, 5]];
for (const [i, [x, y]] of oreCells.entries()) set(x, y + 0, 0, ORES[(i + 2) % ORES.length]);
for (const y of range(Y, 5)) for (const x of [8, 12]) set(x, y, 1, ORES[(x + y) % ORES.length]);
for (let x = 8; x <= 12; x++) set(x, 6, 1, log('x'));
wallSign(9, 4, 1, 'south', 'ORE WALL\nfrom the\ndeep levels');
// stores in the tunnel
set(9, Y, 2, blk('chest', { 'minecraft:cardinal_direction': 'east' })); S.container('Chest', 9, Y, 2);
set(11, Y, 2, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 11, Y, 2);
set(9, Y, 4, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 9, Y, 4);
set(11, Y, 6, B.iron); set(11, Y, 4, B.rawIron);
// lanterns hanging from the timber sets
for (const z of [6, 4, 2]) set(10, 6, z, B.hanging);

// ---------- PALISADE: spruce log stockade 2 high + fence, gate south ----------
for (let i = 0; i <= 20; i++) for (const [x, z] of [[0, FACE + 1 + Math.min(i, 11)], [20, FACE + 1 + Math.min(i, 11)], [i, 19]]) {
  if (z > 19) continue;
  if (z === 19 && x >= 9 && x <= 11) continue;
  set(x, Y, z, log('y')); set(x, Y + 1, z, log('y')); set(x, Y + 2, z, FENCE);
}
for (const [x, z] of [[0, 8], [20, 8], [0, 13], [20, 13], [0, 19], [20, 19], [5, 19], [15, 19]]) set(x, Y + 3, z, B.lantern);
for (const x of [8, 12]) { for (let y = Y; y <= Y + 3; y++) set(x, y, 19, log('y', 'dark_oak_log')); set(x, Y + 4, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, log('x', 'dark_oak_log')); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#08C');

// ---------- WAYSTONE PLAZA in front of the mine gate (x8..12, z10..14) ----------
for (const x of range(8, 12)) for (const z of range(10, 14)) {
  const center = x >= 9 && x <= 11 && z >= 11 && z <= 13;
  set(x, FLOOR, z, center ? B.stone : (x + z) % 2 ? B.cobble : B.spruce);
}
for (const [x, z] of [[8, 10], [12, 10], [8, 14], [12, 14]]) { set(x, Y, z, log('y')); set(x, Y + 1, z, B.lantern); }
sign(13, Y, 10, 'south', 'WAYSTONE\nCAMP #08C');
// low fence round the plaza (inside the stockade), openings on the road
for (const z of [11, 12, 13]) { set(7, Y, z, FENCE); set(13, Y, z, FENCE); }

// ---------- BUNKHOUSE (west, x1..6, z9..15): cobble footing, log frame, plank walls, spruce gable roof ----------
const CX0 = 1, CX1 = 6, CZ0 = 9, CZ1 = 15;
for (let x = CX0; x <= CX1; x++) for (let z = CZ0; z <= CZ1; z++) {
  const wall = x === CX0 || x === CX1 || z === CZ0 || z === CZ1, corner = (x === CX0 || x === CX1) && (z === CZ0 || z === CZ1);
  set(x, FLOOR, z, wall ? B.cobble : B.spruce);
  if (wall) { set(x, Y, z, B.cobble); for (let y = Y + 1; y <= Y + 2; y++) set(x, y, z, corner ? log('y') : B.oak); set(x, Y + 3, z, corner ? log('y') : log(z === CZ0 || z === CZ1 ? 'x' : 'z')); }
  else for (let y = Y; y <= Y + 3; y++) S.clear(x, y, z);
}
for (const [x, z] of [[1, 11], [1, 13], [3, 15]]) set(x, Y + 1, z, { name: 'glass_pane', pending: true });
// roof along z, ridge over x3.5: stairs at x0/x7 y6, x1/x6 y7, x2/x5 y8, x3..4 y9 slab-top ridge
for (let z = CZ0 - 1; z <= CZ1 + 1; z++) {
  for (const [x, y, back] of [[0, 6, 'east'], [1, 7, 'east'], [2, 8, 'east'], [7, 6, 'west'], [6, 7, 'west'], [5, 8, 'west']]) set(x, y, z, stair(back));
  set(3, 9, z, blk('spruce_slab', { 'minecraft:vertical_half': 'bottom' })); set(4, 9, z, blk('spruce_slab', { 'minecraft:vertical_half': 'bottom' }));
  if (z >= CZ0 && z <= CZ1) { set(3, 8, z, B.spruce); set(4, 8, z, B.spruce); set(2, 7, z, B.spruce); set(5, 7, z, B.spruce); }
}
for (const gz of [CZ0, CZ1]) { for (let x = 2; x <= 5; x++) set(x, 7, gz, B.oak); for (const x of [3, 4]) set(x, 8, gz, B.oak); }
set(CX1, Y, 12, blk('spruce_door', { 'minecraft:cardinal_direction': 'west', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(CX1, Y + 1, 12, blk('spruce_door', { 'minecraft:cardinal_direction': 'west', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
set(7, Y + 2, 11, blk('torch', { torch_facing_direction: 'east' })); 
bed(3, Y, 10, 'west'); bed(3, Y, 14, 'west');     // heads at x2
set(2, Y, 12, B.craft);
set(2, Y, 11, blk('furnace', { 'minecraft:cardinal_direction': 'east' })); S.container('Furnace', 2, Y, 11);
set(2, Y, 13, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 2, Y, 13);
for (const z of [11, 12, 13]) set(4, Y, z, B.carpet);
set(5, Y, 10, B.lantern); set(5, Y, 14, B.lantern); set(3, Y + 3, 12, B.hanging);

// ---------- HEADFRAME TOWER (east, x14..18, z10..14) ----------
const HX0 = 14, HX1 = 18, HZ0 = 10, HZ1 = 14, HC = 16, HZC = 12;
for (const [x, z] of [[HX0, HZ0], [HX1, HZ0], [HX0, HZ1], [HX1, HZ1]]) { set(x, FLOOR, z, B.cobble); for (let y = Y; y <= 10; y++) set(x, y, z, log('y')); }
for (const y of [6, 10]) { for (let x = HX0; x <= HX1; x++) { set(x, y, HZ0, log('x')); set(x, y, HZ1, log('x')); } for (let z = HZ0; z <= HZ1; z++) { set(HX0, y, z, log('z')); set(HX1, y, z, log('z')); } }
for (let x = HX0; x <= HX1; x++) set(x, 10, HZC, log('x', 'dark_oak_log'));              // headgear beam
for (const [x, z] of [[15, 10], [17, 10], [15, 14], [17, 14]]) for (const y of [4, 8]) set(x, y, z, DFENCE); // braces
for (const [x, z] of [[14, 11], [14, 13], [18, 11], [18, 13]]) for (const y of [4, 8]) set(x, y, z, DFENCE);
// sheave wheel (a ring of stripped logs) standing on the beam, lantern on top
for (const [x, y] of [[16, 11], [15, 12], [17, 12], [16, 13]]) set(x, y, HZC, log('z', 'dark_oak_log'));
set(15, 11, HZC, stair('east', 'dark_oak_stairs', 1)); set(17, 11, HZC, stair('west', 'dark_oak_stairs', 1));
set(15, 13, HZC, stair('east', 'dark_oak_stairs')); set(17, 13, HZC, stair('west', 'dark_oak_stairs'));
set(16, 12, HZC, B.iron);
set(16, 14, HZC, B.lantern);
for (const [x, z] of [[HX0, HZ0], [HX1, HZ0], [HX0, HZ1], [HX1, HZ1]]) set(x, 11, z, B.lantern);
// hoist cable with a lantern "bucket" over the shaft collar
for (let y = 6; y <= 9; y++) set(HC, y, HZC, B.chain);
set(HC, 5, HZC, B.hanging);
for (const [x, z] of [[15, 11], [16, 11], [17, 11], [15, 12], [17, 12], [15, 13], [16, 13], [17, 13]]) set(x, Y, z, B.cobSlab);
set(HC, Y, HZC, BARS);
// rail spur from the headframe to the ore heap
for (let x = 14; x <= 18; x++) set(x, Y, 16, B.railEW);
set(19, Y, 16, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 19, Y, 16);
set(19, Y, 17, B.gravel); set(18, Y, 17, B.cobble); set(19, Y, 15, B.coarse);

// ---------- YARD: campfire + seats (south-west), crates, lamp posts ----------
set(4, Y, 17, B.campfire);
set(3, Y, 17, stair('west')); set(5, Y, 17, stair('east')); set(4, Y, 18, stair('south'));
set(1, Y, 17, B.hay); set(1, Y, 18, B.hay);
for (const [x, z] of [[7, 9], [13, 9], [7, 16], [13, 17], [2, 8], [18, 8]]) { set(x, Y, z, FENCE); set(x, Y + 1, z, B.lantern); }

S.resolveConnections(new Set(['stone', 'andesite', 'tuff', 'cobblestone', 'gravel', 'grass_block', 'coarse_dirt', 'spruce_planks', 'oak_planks', 'spruce_log', 'dark_oak_log',
  'stripped_spruce_log', 'stripped_oak_log', 'crafting_table', 'furnace', 'barrel', 'chest', 'iron_block', 'raw_iron_block', 'hay_block', ...ORES.map(o => o.name)]));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
