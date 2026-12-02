// Expedition Mini Camp #02A: Riverside_Ferry_Stilt_Dock_Camp -> Bedrock .mcstructure
// 17 x 14 x 21. North half is the bank (z0..8), south half is the lake (z9..20).
// Bank: foundation skirt y0..1, grass floor y2. Lake: dirt bed y0, water y1, plank deck y2 on log stilts.
// You stand at y3 everywhere. Waystone goes on the plaza floor at block (8,3,17).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Riverside_Ferry_Stilt_Dock_Camp';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 17, SY = 14, SZ = 21, FLOOR = 2, Y = FLOOR + 1, SHORE = 9; // z >= SHORE is lake
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  cobble: blk('cobblestone'), dirt: blk('dirt'), mossy: blk('mossy_cobblestone'), grass: blk('grass_block'), path: blk('grass_path'),
  smooth: blk('smooth_stone'), planks: blk('oak_planks'), spruce: blk('spruce_planks'), white: blk('white_wool'), blue: blk('blue_wool'),
  water: blk('water', { liquid_depth: 0 }), craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  slabTop: blk('spruce_slab', { 'minecraft:vertical_half': 'top' }), slab: blk('spruce_slab', { 'minecraft:vertical_half': 'bottom' }),
};
const log = (axis, kind = 'oak_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'spruce_stairs') => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const OFENCE = { name: 'oak_fence', pending: true };
const SFENCE = { name: 'spruce_fence', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const banner = (x, y, z, face) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
};
const bed = (x, y, z, dir) => { // (x,z) = foot, head one block toward dir
  const D = { south: 0, west: 1, north: 2, east: 3 }[dir], [dx, dz] = { south: [0, 1], west: [-1, 0], north: [0, -1], east: [1, 0] }[dir];
  for (const [ox, oz, head] of [[0, 0, 0], [dx, dz, 1]]) {
    set(x + ox, y, z + oz, blk('bed', { direction: D, head_piece_bit: head, occupied_bit: 0 }));
    S.entity(x + ox, y, z + oz, { id: 'Bed', nbt: { color: T.byte(11) } });
  }
};
const stilt = (x, z, top = Y) => { for (let y = 1; y <= top; y++) set(x, y, z, log('y')); };

// ---------- deck plan (lake half) ----------
const inRect = (x, z, x1, x2, z1, z2) => x >= x1 && x <= x2 && z >= z1 && z <= z2;
const DECKS = [
  [0, 16, 9, 12, 'planks'],   // shore deck: covered deck (west) + pier root + fishing corner (east)
  [0, 5, 13, 13, 'planks'],   // covered deck, last row
  [6, 10, 13, 14, 'planks'],  // pier
  [5, 11, 15, 20, 'spruce'],  // plaza deck at the end of the pier
  [14, 14, 13, 18, 'spruce'], // finger pier between the two boat slips (outside the railing)
];
const deckOf = (x, z) => DECKS.find(([x1, x2, z1, z2]) => inRect(x, z, x1, x2, z1, z2));

// ---------- BANK: skirt y0..1 + grass floor y2 ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SHORE; z++) {
  const edge = x <= 1 || x >= SX - 2 || z <= 1;
  const stone = edge ? ((x * 7 + z * 13) % 5 === 0 ? B.mossy : B.cobble) : B.dirt;
  set(x, 0, z, stone); set(x, 1, z, z === SHORE - 1 ? B.cobble : stone); // cobble bank face toward the water
  set(x, FLOOR, z, B.grass);
}
// ---------- LAKE: dirt bed y0, water y1, deck y2 ----------
for (let x = 0; x < SX; x++) for (let z = SHORE; z < SZ; z++) {
  set(x, 0, z, B.dirt); set(x, 1, z, B.water);
  const d = deckOf(x, z); if (d) set(x, FLOOR, z, d[4] === 'spruce' ? B.spruce : B.planks);
}
// path from the gate down the pier to the plaza
for (const x of range(7, 9)) for (const z of range(0, 8)) set(x, FLOOR, z, B.path);

// ---------- WAYSTONE PLAZA (5x5, x6..10, z15..19; centre 3x3 x7..9 z16..18 stays AIR) ----------
for (const x of range(6, 10)) for (const z of range(15, 19)) {
  const center = x >= 7 && x <= 9 && z >= 16 && z <= 18;
  set(x, FLOOR, z, center ? B.smooth : B.spruce);
}
for (const [x, z] of [[6,15],[10,15],[6,19],[10,19]]) { set(x, Y, z, OFENCE); set(x, Y + 1, z, B.lantern); }
sign(10, Y, 16, 'north', 'WAYSTONE\nCAMP #02A'); // on the plaza border, facing you as you walk out

// ---------- RAILINGS + PERIMETER ----------
const rail = (x, z) => set(x, Y, z, OFENCE);
for (let x = 0; x < SX; x++) if (x < 7 || x > 9) rail(x, 1);           // bank: north fence (gate at x7..9)
for (const z of range(1, 8)) { rail(0, z); rail(16, z); }              // bank: west + east fence
for (const z of range(9, 13)) rail(0, z);                              // covered deck west edge
for (const x of range(0, 5)) rail(x, 13);                              // covered deck south edge
for (const z of range(9, 12)) rail(16, z);                             // fishing deck east edge
for (const x of range(11, 16)) rail(x, 12);                            // fishing deck south edge (slip gates below)
for (const z of [13, 14]) rail(10, z);                                 // pier east edge
rail(6, 14);                                                           // pier west edge (z13 joins the covered deck)
for (const z of range(15, 20)) { rail(5, z); rail(11, z); }             // plaza: 3 sides
for (const x of range(5, 11)) rail(x, 20);
// boat-slip gates in the fishing-deck railing (step from the gate straight down into your boat)
for (const x of [13, 15]) set(x, Y, 12, blk('fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 }));

// ---------- STILTS (log posts from the lake bed up through the deck) ----------
for (const [x, z] of [[5, 15], [11, 15], [5, 20], [11, 20], [16, 12], [11, 12], [6, 14], [10, 14], [14, 18]]) {
  stilt(x, z); set(x, Y + 1, z, B.lantern);
}
// covered deck roof posts
for (const [x, z] of [[0, 9], [0, 13], [5, 13], [5, 9]]) stilt(x, z, Y + 2);

// ---------- GATE ARCH (north): fence gates x7..9 z1, log posts x6/x10, lintel y5 ----------
for (const x of range(7, 9)) { set(x, Y, 1, blk('fence_gate', { 'minecraft:cardinal_direction': 'north', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 1, log('x')); }
for (const x of [6, 10]) { for (const y of range(Y, Y + 2)) set(x, y, 1, log('y')); set(x, Y + 3, 1, B.lantern); }
banner(8, Y + 2, 0, 'north');
sign(11, Y, 0, 'north', 'EXPEDITION CAMP\n#02A');

// lanterns on the bank fence posts
for (const [x, z] of [[0, 1], [16, 1], [3, 1], [13, 1], [0, 5], [16, 5], [0, 11], [16, 9]]) set(x, Y + 1, z, B.lantern);

// ---------- COVERED DECK (west, x0..5 z9..13): gable roof along x, 2 beds, chest ----------
for (const x of range(0, 5)) {
  set(x, Y + 3, 9, stair('south', 'spruce_stairs')); set(x, Y + 3, 13, stair('north', 'spruce_stairs'));
  set(x, Y + 4, 10, stair('south', 'spruce_stairs')); set(x, Y + 4, 12, stair('north', 'spruce_stairs'));
  set(x, Y + 5, 11, B.spruce);
}
for (const x of [0, 5]) { // closed gable ends
  for (const z of [10, 11, 12]) set(x, Y + 3, z, B.spruce);
  set(x, Y + 4, 11, B.spruce);
}
for (const x of [2, 3]) set(x, Y + 4, 11, B.hanging);
bed(1, Y, 11, 'north'); bed(4, Y, 11, 'north');
set(2, Y, 12, blk('chest', { 'minecraft:cardinal_direction': 'north' })); S.container('Chest', 2, Y, 12);
set(3, Y, 12, B.hay);

// ---------- FISHING CORNER (east deck, x11..15 z9..11) ----------
for (const x of [12, 14]) set(x, Y, 11, stair('north')); // seats facing the water
set(15, Y, 9, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 15, Y, 9);
set(15, Y, 10, B.hay); set(11, Y, 9, SFENCE); set(11, Y + 1, 9, B.lantern); // rod rack post

// ---------- BANK: campfire (NW) + cook corner (NE) ----------
for (const x of range(2, 4)) for (const z of range(3, 5)) set(x, FLOOR, z, B.cobble);
set(3, Y, 4, B.campfire);
set(3, Y, 6, stair('south')); set(1, Y, 4, stair('west')); set(5, Y, 4, stair('east'));
for (const x of range(12, 15)) set(x, FLOOR, 3, B.planks);
set(12, Y, 3, B.craft); set(13, Y, 3, blk('furnace', { 'minecraft:cardinal_direction': 'south' })); S.container('Furnace', 13, Y, 3);
set(14, Y, 3, log('x')); set(14, Y + 1, 3, B.lantern); set(15, Y, 3, B.hay);

// ---------- LANDMARK: lighthouse lamp pole at the far end of the plaza ----------
const LX = 8, LZ = 20;
stilt(LX, LZ, Y);                      // stone-capped stilt base through the deck
set(LX, Y, LZ, B.cobble);
for (let y = Y + 1; y <= 10; y++) set(LX, y, LZ, Math.floor((y - Y - 1) / 2) % 2 ? B.blue : B.white); // white/blue bands
set(LX, 11, LZ, OFENCE); set(LX, 12, LZ, B.lantern); set(LX, 13, LZ, B.slab);

// ---------- connections + write ----------
S.resolveConnections(new Set(['oak_log', 'cobblestone', 'mossy_cobblestone', 'grass_block', 'oak_planks', 'spruce_planks', 'white_wool', 'blue_wool',
  'smooth_stone', 'crafting_table', 'furnace', 'barrel', 'hay_block', 'chest']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
