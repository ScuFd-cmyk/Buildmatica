// Expedition Mini Camp #05C: Coastal_Reef_Shipwreck_Haven -> Bedrock .mcstructure
// 21 x 15 x 21. North strip (z0..1) is the surf: sand bed y0, water y1. The rest: sandstone skirt y0..1, sand floor y2 (stand y3).
// A beached dark-oak hull (bow south, centre line x6, z3..17) repaired into a camp: stern cabin with beds under a railed quarterdeck,
// open mid-deck with the mast, a wool sail and a lantern crow's nest. Waystone goes on the sand beside the bow at block (14,3,15).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Coastal_Reef_Shipwreck_Haven';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  sandstone: blk('sandstone'), sand: blk('sand'), smoothSS: blk('smooth_sandstone'), cut: blk('cut_sandstone'), gravel: blk('gravel'),
  dark: blk('dark_oak_planks'), spruce: blk('spruce_planks'), oak: blk('oak_planks'), white: blk('white_wool'), blue: blk('blue_wool'),
  water: blk('water', { liquid_depth: 0 }), craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  cauldron: blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }),
};
const log = (axis, kind = 'spruce_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'spruce_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const FENCE = { name: 'spruce_fence', pending: true };
const DFENCE = { name: 'dark_oak_fence', pending: true };
const PANE = { name: 'glass_pane', pending: true };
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

// ---------- SURF + BEACH ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  if (z < 2) { set(x, 0, z, B.sand); set(x, 1, z, B.water); continue; }
  set(x, 0, z, B.sandstone); set(x, 1, z, B.sandstone); set(x, FLOOR, z, hash(x, z) % 11 === 0 ? B.gravel : B.sand);
}
for (const x of range(13, 15)) for (const z of range(18, 18)) set(x, FLOOR, z, B.smoothSS);

// ---------- HULL (centre x6): half-width per z, walls where the hull meets the outside ----------
const CX = 6, HZ0 = 3, HZ1 = 17;
const W = z => (z < HZ0 || z > HZ1) ? -1 : z === 3 ? 3 : z <= 13 ? 4 : z === 14 ? 3 : z === 15 ? 2 : z === 16 ? 1 : 0;
const inHull = (x, z) => W(z) >= 0 && Math.abs(x - CX) <= W(z);
const hullWall = (x, z) => inHull(x, z) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => !inHull(x + dx, z + dz));
for (let x = 0; x < SX; x++) for (let z = HZ0; z <= HZ1; z++) if (inHull(x, z)) {
  set(x, FLOOR, z, hullWall(x, z) ? log('z', 'dark_oak_log') : B.spruce);
  if (hullWall(x, z)) for (let y = Y; y <= 5; y++) {
    // dark oak hull with a spruce rubbing strake at y4 and a few repair patches
    const patch = hash(x * 3 + y, z) % 9 === 0;
    set(x, y, z, y === 4 ? B.spruce : patch ? B.oak : B.dark);
  }
}
// rail on the open mid-deck and bow (y6), quarterdeck handled below
for (let x = 0; x < SX; x++) for (let z = 10; z <= HZ1; z++) if (hullWall(x, z)) set(x, 6, z, DFENCE);
// breach in the east side, made into the way in (facing the plaza)
for (const z of [11, 12]) { for (const y of [Y, Y + 1]) S.clear(10, y, z); set(10, 5, z, log('z')); S.clear(10, 6, z); set(10, 6, z, DFENCE); }
for (const z of [10, 13]) { set(10, 5, z, B.spruce); }
for (const z of [10, 13]) { set(11, Y, z, FENCE); set(11, Y + 1, z, B.lantern); } // lamps either side of the breach
// bowsprit
for (const z of [17, 18]) set(CX, 6, z, log('z')); set(CX, 7, 18, B.lantern);

// ---------- STERN CABIN (x3..9, z4..8, y3..5) under the QUARTERDECK (y6, stand y7) ----------
for (let x = 2; x <= 10; x++) for (let z = HZ0; z <= 9; z++) if (inHull(x, z)) set(x, 6, z, hullWall(x, z) ? B.dark : B.spruce);
for (let x = 3; x <= 9; x++) for (let y = Y; y <= 5; y++) set(x, y, 9, y === 4 ? B.spruce : B.dark); // cabin front wall
set(CX, Y, 9, blk('spruce_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(CX, Y + 1, 9, blk('spruce_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
for (const x of [4, 8]) set(x, 4, 9, PANE);
for (const x of [5, 7]) set(x, 4, 3, PANE); // stern windows
bed(3, Y, 4, 'south'); bed(4, Y, 4, 'south'); // heads at z5
set(9, Y, 4, blk('chest', { 'minecraft:cardinal_direction': 'west' })); S.container('Chest', 9, Y, 4);
set(9, Y, 5, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 9, Y, 5);
set(9, Y, 8, B.cauldron);
for (const [x, z] of [[5, 6], [8, 6]]) set(x, 5, z, B.hanging);
// quarterdeck railing (y7) on the rim and along the front edge, open where the stair arrives (x3, z9)
for (let x = 2; x <= 10; x++) for (let z = HZ0; z <= 9; z++) if (inHull(x, z) && (hullWall(x, z) || z === 9) && !(x === 3 && z === 9)) set(x, 7, z, DFENCE);
for (const [x, z] of [[3, 3], [9, 3], [2, 6], [10, 6], [10, 9], [6, 9]]) set(x, 8, z, B.lantern);
set(6, 7, 5, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 6, 7, 5); set(6, 8, 5, B.lantern); // helm barrel
for (let y = 7; y <= 10; y++) set(CX, y, HZ0, log('y')); banner(CX, 9, HZ0 - 1, 'north'); set(CX, 11, HZ0, B.lantern); // stern flagstaff
// stair up from the mid-deck along the port (west) side
[[3, 3, 13], [3, 4, 12], [3, 5, 11], [3, 6, 10]].forEach(([x, y, z]) => set(x, y, z, stair('north')));
for (const [y, z] of [[3, 12], [3, 11], [4, 11], [3, 10], [4, 10], [5, 10]]) set(3, y, z, B.dark); // stair stringer
set(4, 7, 10, DFENCE); set(4, 6, 11, DFENCE); // stair handrail
set(4, 5, 12, DFENCE);

// ---------- MID-DECK (z10..14): mast, sail, crow's nest, work gear ----------
const MZ = 12;
for (let y = Y; y <= 13; y++) set(CX, y, MZ, log('y'));
set(CX, 14, MZ, B.lantern);
for (let x = 2; x <= 10; x++) if (x !== CX) set(x, 11, MZ, log('x')); // yard
for (let x = 4; x <= 8; x++) if (x !== CX) for (let y = 6; y <= 10; y++) {
  set(x, y, MZ, y === 8 ? B.blue : B.white); // white sail with a blue band
}
// furled sail rolls hanging under the yard ends
for (const x of [2, 3, 9, 10]) set(x, 10, MZ, B.white);
// crow's nest: 3x3 platform at y12 round the mast, fence ring y13, lanterns on its corners and hanging beneath
for (let x = CX - 1; x <= CX + 1; x++) for (let z = MZ - 1; z <= MZ + 1; z++) if (!(x === CX && z === MZ)) {
  set(x, 12, z, B.spruce);
  const corner = x !== CX && z !== MZ;
  set(x, 13, z, corner ? B.lantern : FENCE);
}
for (const [x, z] of [[CX - 1, MZ - 1], [CX + 1, MZ - 1], [CX - 1, MZ + 1], [CX + 1, MZ + 1]]) set(x, 11, z, B.hanging);
// work gear on the starboard side
set(9, Y, 10, B.craft);
set(9, Y, 13, blk('smoker', { 'minecraft:cardinal_direction': 'west' })); S.container('Smoker', 9, Y, 13);
set(8, Y, 14, blk('furnace', { 'minecraft:cardinal_direction': 'north' })); S.container('Furnace', 8, Y, 14);
set(4, Y, 14, B.hay); set(5, Y, 14, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 5, Y, 14);
for (const [x, z] of [[7, 10], [4, 13], [8, 13], [6, 15]]) set(x, Y, z, B.lantern);
set(6, Y, 16, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 6, Y, 16);

// ---------- CAMP FENCE + GATE (south, x13..15) ----------
for (let x = 0; x <= 20; x++) set(x, Y, 2, FENCE); // shoreline
for (let z = 2; z <= 19; z++) { set(0, Y, z, FENCE); set(20, Y, z, FENCE); }
for (let x = 0; x <= 20; x++) if (x < 12 || x > 16) set(x, Y, 19, FENCE);
for (const x of [12, 16]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, log('y')); set(x, Y + 3, 19, B.lantern); }
for (const x of range(13, 15)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, log('x')); }
banner(14, Y + 2, 20, 'south');
sign(17, Y, 20, 'south', 'EXPEDITION CAMP\n#05C');
for (const [x, z] of [[0, 2], [20, 2], [0, 10], [20, 10], [0, 19], [20, 19], [5, 19], [10, 2], [15, 2], [5, 2], [20, 15], [0, 15]]) set(x, Y + 1, z, B.lantern);

// ---------- WAYSTONE PLAZA on the sand beside the bow (5x5, x12..16, z13..17) ----------
for (const x of range(12, 16)) for (const z of range(13, 17)) {
  const center = x >= 13 && x <= 15 && z >= 14 && z <= 16;
  set(x, FLOOR, z, center ? B.smoothSS : ((x + z) % 2 ? B.dark : B.spruce));
}
for (const [x, z] of [[12, 13], [16, 13], [12, 17], [16, 17]]) { set(x, Y, z, FENCE); set(x, Y + 1, z, B.lantern); }
sign(17, Y, 18, 'south', 'WAYSTONE\nCAMP #05C');
for (const z of range(11, 12)) for (const x of range(11, 13)) set(x, FLOOR, z, B.smoothSS); // stepping stones from the plaza to the breach

// ---------- BEACH CAMP (north-east): campfire ring, driftwood benches, woodpile, cauldron ----------
for (const x of range(15, 17)) for (const z of range(6, 8)) set(x, FLOOR, z, B.cut);
set(16, Y, 7, B.campfire);
set(15, Y, 7, stair('west')); set(17, Y, 7, stair('east')); set(16, Y, 8, stair('south')); set(16, Y, 6, stair('north'));
for (let z = 4; z <= 6; z++) set(19, Y, z, log('z', 'dark_oak_log')); set(19, Y + 1, 5, log('z', 'dark_oak_log')); // woodpile
set(13, Y, 4, B.hay); set(12, Y, 4, B.cauldron);
for (const [x, z] of [[13, 8], [19, 8], [18, 12], [12, 6]]) { set(x, Y, z, FENCE); set(x, Y + 1, z, B.lantern); } // lamp posts
// west beach strip lamps
for (const [x, z] of [[1, 8], [1, 14]]) set(x, Y, z, B.lantern);

// ---------- connections + write ----------
S.resolveConnections(new Set(['spruce_log', 'dark_oak_log', 'spruce_planks', 'dark_oak_planks', 'oak_planks', 'sandstone', 'sand', 'smooth_sandstone', 'cut_sandstone',
  'white_wool', 'blue_wool', 'crafting_table', 'furnace', 'smoker', 'barrel', 'hay_block', 'chest']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
