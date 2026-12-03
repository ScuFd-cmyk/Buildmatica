// Expedition Mini Camp #04B: Desert_Oasis_Mini_Pyramid_Rest -> Bedrock .mcstructure
// 21 x 15 x 21. Foundation skirt y0..1 (sandstone), sand floor y2 (stand y3). Waystone goes on the floor at block (10,3,15).
// North: stepped sandstone pyramid hall (x3..17, z1..11) with a cool blue-terracotta interior. South: courtyard with the plaza between two obelisks.
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Desert_Oasis_Mini_Pyramid_Rest';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  sandstone: blk('sandstone'), cut: blk('cut_sandstone'), smoothSS: blk('smooth_sandstone'), chiseled: blk('chiseled_sandstone'), sand: blk('sand'),
  smooth: blk('smooth_stone'), orangeT: blk('orange_terracotta'), blueT: blk('cyan_terracotta'), lblueT: blk('light_blue_terracotta'), whiteT: blk('white_terracotta'),
  water: blk('water', { liquid_depth: 0 }), craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  cauldron: blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }), bush: blk('deadbush'),
};
const glazed = (color, f) => blk(`${color}_glazed_terracotta`, { facing_direction: f });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'sandstone_stairs') => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const SWALL = { name: 'sandstone_wall', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const banner = (x, y, z, face, base = 15, patterns = [[4, 'bo'], [4, 'mc']]) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(base), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: patterns.map(([c, p]) => ({ Color: T.int(c), Pattern: T.str(p) })) } } } });
};
const bed = (x, y, z, dir) => {
  const D = { south: 0, west: 1, north: 2, east: 3 }[dir], [dx, dz] = { south: [0, 1], west: [-1, 0], north: [0, -1], east: [1, 0] }[dir];
  for (const [ox, oz, head] of [[0, 0, 0], [dx, dz, 1]]) {
    set(x + ox, y, z + oz, blk('bed', { direction: D, head_piece_bit: head, occupied_bit: 0 }));
    S.entity(x + ox, y, z + oz, { id: 'Bed', nbt: { color: T.byte(11) } });
  }
};

// ---------- FOUNDATION + SAND FLOOR ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) { set(x, 0, z, B.sandstone); set(x, 1, z, B.sandstone); set(x, FLOOR, z, B.sand); }
for (const x of range(9, 11)) for (const z of range(12, 19)) set(x, FLOOR, z, B.smoothSS); // gate -> plaza -> pyramid door

// ---------- PERIMETER: sandstone + sandstone wall cap, chiseled gate south ----------
const perim = (x, z) => { set(x, Y, z, B.sandstone); set(x, Y + 1, z, SWALL); };
for (let x = 0; x < SX; x++) { perim(x, 0); if (x < 8 || x > 12) perim(x, 19); }
for (let z = 0; z <= 19; z++) { perim(0, z); perim(20, z); }
for (const x of [8, 12]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, B.chiseled); set(x, Y + 3, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, B.cut); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#04B');
for (const [x, z] of [[0, 0], [20, 0], [0, 19], [20, 19], [0, 6], [20, 6], [0, 13], [20, 13], [4, 19], [16, 19], [10, 0]]) set(x, Y + 2, z, B.lantern);

// ---------- STEPPED PYRAMID HALL (x3..17, z1..11) ----------
const PX0 = 3, PX1 = 17, PZ0 = 1, PZ1 = 11;
// walls y3..6 with a terracotta band at y5 (orange / blue / orange stripes with glazed accents), ceiling y7
for (let x = PX0; x <= PX1; x++) for (let z = PZ0; z <= PZ1; z++) {
  const edge = x === PX0 || x === PX1 || z === PZ0 || z === PZ1;
  if (edge) for (let y = Y; y <= 6; y++) {
    const corner = (x === PX0 || x === PX1) && (z === PZ0 || z === PZ1);
    let b = corner ? B.chiseled : y === 5 ? ((x + z) % 4 === 0 ? glazed('blue', 3) : (x + z) % 2 ? B.orangeT : B.blueT) : y === 6 ? B.cut : B.sandstone;
    set(x, y, z, b);
  }
  set(x, 7, z, edge ? B.cut : B.sandstone);
}
// steps: each layer 1 high, shrinking by 1 on every side; solid sandstone with smooth sandstone rims
for (let k = 1; k <= 5; k++) {
  const x0 = PX0 + k, x1 = PX1 - k, z0 = PZ0 + k, z1 = Math.max(PZ1 - k, z0);
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) set(x, 7 + k, z, (x === x0 || x === x1 || z === z0 || z === z1) ? B.smoothSS : B.sandstone);
}
set(10, 13, 6, B.chiseled); set(10, 14, 6, B.lantern); // capstone with a lantern
// lanterns on the step corners so the steps stay lit
for (const k of [0, 2, 4]) {
  const x0 = PX0 + k, x1 = PX1 - k, z0 = PZ0 + k, z1 = PZ1 - k;
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) set(x, 8 + k, z, B.lantern);
}
for (const x of [6, 10, 14]) { set(x, 8, PZ0, B.lantern); set(x, 8, PZ1, B.lantern); }
for (const z of [6]) { set(PX0, 8, z, B.lantern); set(PX1, 8, z, B.lantern); }
for (const x of [8, 12]) { set(x, 10, 3, B.lantern); set(x, 10, 9, B.lantern); }
set(10, 12, 5, B.lantern); set(10, 12, 7, B.lantern); set(7, 12, 6, B.lantern); set(13, 12, 6, B.lantern);
// doorway: 3 wide, 3 high in the south face, chiseled frame, banner + lanterns over it
for (const x of range(9, 11)) for (let y = Y; y <= Y + 2; y++) S.clear(x, y, PZ1);
for (const x of [8, 12]) for (let y = Y; y <= Y + 2; y++) set(x, y, PZ1, B.chiseled);
for (const x of range(9, 11)) set(x, 6, PZ1, B.chiseled);
banner(10, 6, PZ1 + 1, 'south', 14, [[15, 'ss'], [4, 'bo']]);
// lanterns standing on the doorway's flanking pillars (outside)
for (const x of [7, 13]) { set(x, Y, PZ1 + 1, SWALL); set(x, Y + 1, PZ1 + 1, B.lantern); }

// ---------- COOL INTERIOR (x4..16, z2..10, y3..6) ----------
for (let x = 4; x <= 16; x++) for (let z = 2; z <= 10; z++) {
  // terracotta floor: blue field, light blue border band, white/orange central medallion
  const bandX = x === 4 || x === 16, bandZ = z === 2 || z === 10;
  const d = Math.abs(x - 10) + Math.abs(z - 6);
  set(x, FLOOR, z, bandX || bandZ ? B.lblueT : d === 0 ? glazed('blue', 2) : d <= 2 ? (d % 2 ? B.whiteT : B.orangeT) : x === 10 || z === 6 ? B.whiteT : B.blueT);
}
// pillars at the 4 inner corners of the medallion area
for (const [x, z] of [[7, 4], [13, 4], [7, 8], [13, 8]]) { for (let y = Y; y <= 6; y++) set(x, y, z, y === 5 ? B.blueT : B.cut); }
// hanging lanterns from the ceiling
for (const [x, z] of [[6, 3], [14, 3], [10, 4], [6, 9], [14, 9], [10, 8], [5, 6], [15, 6]]) set(x, 6, z, B.hanging);
// sleeping alcove (west): 2 blue beds
bed(5, Y, 3, 'north'); bed(6, Y, 3, 'north'); // feet z3, heads z2
set(4, Y, 4, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 4, Y, 4);
// cool corner: 1-deep water basin in the floor with a cauldron, west wall
for (const z of [8, 9]) for (const x of [4, 5]) set(x, FLOOR, z, B.water);
set(4, Y, 10, B.cauldron); set(6, Y, 10, stair('south')); // bench by the basin
// stores (east): chest, crafting table, furnace
set(16, Y, 3, blk('chest', { 'minecraft:cardinal_direction': 'west' })); S.container('Chest', 16, Y, 3);
set(16, Y, 4, B.craft);
set(16, Y, 5, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 16, Y, 5);
set(16, Y, 9, B.hay); set(16, Y, 10, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 16, Y, 10);
set(15, Y, 10, stair('south')); set(14, Y, 10, stair('south'));

// ---------- WAYSTONE PLAZA in the front courtyard (5x5, x8..12, z13..17; centre AIR, open sky) ----------
for (const x of range(8, 12)) for (const z of range(13, 17)) {
  const center = x >= 9 && x <= 11 && z >= 14 && z <= 16;
  set(x, FLOOR, z, center ? B.smooth : ((x + z) % 2 ? B.orangeT : B.cut));
}
for (const [x, z] of [[8, 13], [12, 13], [8, 17], [12, 17]]) { set(x, Y, z, SWALL); set(x, Y + 1, z, B.lantern); }
sign(13, Y, 18, 'south', 'WAYSTONE\nCAMP #04B');

// ---------- LANDMARK: lantern-topped obelisk pair flanking the plaza (x5 and x15, z15) ----------
for (const ox of [5, 15]) {
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) set(ox + dx, Y, 15 + dz, (dx || dz) ? B.smoothSS : B.chiseled); // plinth
  for (const [dx, dz, back] of [[0, -2, 'south'], [0, 2, 'north'], [-2, 0, 'east'], [2, 0, 'west']]) set(ox + dx, Y, 15 + dz, stair(back, 'smooth_sandstone_stairs'));
  for (let y = Y + 1; y <= 11; y++) set(ox, y, 15, y === 6 || y === 9 ? B.orangeT : y === 10 ? B.blueT : B.cut);
  set(ox, 12, 15, B.chiseled); set(ox, 13, 15, B.lantern);
  for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) set(ox + dx, Y + 1, 15 + dz, B.lantern); // plinth corner lamps
}

// ---------- COURTYARD: campfire (south-west corner), dead bushes, shade benches ----------
for (const x of range(2, 4)) for (const z of range(16, 18)) set(x, FLOOR, z, B.cut);
set(3, Y, 17, B.campfire);
set(2, Y, 17, stair('west')); set(4, Y, 17, stair('east')); set(3, Y, 18, stair('south'));
for (const [x, z] of [[2, 13], [18, 17], [17, 13], [1, 12], [19, 15]]) set(x, Y, z, B.bush);
set(16, Y, 18, stair('south')); set(17, Y, 18, stair('south')); set(18, Y, 18, B.hay);
for (const [x, z] of [[2, 12], [18, 12], [18, 15]]) { set(x, Y, z, SWALL); set(x, Y + 1, z, B.lantern); } // lamp posts

// ---------- connections + write ----------
S.resolveConnections(new Set(['sandstone', 'cut_sandstone', 'smooth_sandstone', 'chiseled_sandstone', 'sand', 'smooth_stone', 'orange_terracotta', 'cyan_terracotta',
  'light_blue_terracotta', 'white_terracotta', 'crafting_table', 'furnace', 'barrel', 'hay_block', 'chest']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
