// Expedition Mini Camp #04C: Desert_Oasis_Canyon_Cliff_Dwelling -> Bedrock .mcstructure
// 21 x 15 x 21. Foundation skirt y0..1 (red sandstone), red sand terrace floor y2 (stand y3). Waystone goes on the terrace at block (10,3,14).
// North: a banded badlands cliff (z0..9) with 2 rooms carved in at ground level, a railed ledge at y7 (stand y8) and a sleeping room carved
// into the upper cliff. A railed stair climbs the cliff face (no ladders). South: the terrace with the plaza and the painted totem pole.
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Desert_Oasis_Canyon_Cliff_Dwelling';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  rss: blk('red_sandstone'), cutR: blk('cut_red_sandstone'), chisR: blk('chiseled_red_sandstone'), smoothR: blk('smooth_red_sandstone'), redSand: blk('red_sand'),
  coarse: blk('coarse_dirt'), smoothSS: blk('smooth_sandstone'), cut: blk('cut_sandstone'), smooth: blk('smooth_stone'),
  tc: blk('hardened_clay'), orangeT: blk('orange_terracotta'), yellowT: blk('yellow_terracotta'), whiteT: blk('white_terracotta'), redT: blk('red_terracotta'),
  brownT: blk('brown_terracotta'), lgrayT: blk('light_gray_terracotta'),
  craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), loom: blk('loom', { direction: 0 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  cauldron: blk('cauldron', { fill_level: 6, cauldron_liquid: 'water' }), pane: { name: 'glass_pane', pending: true },
};
const glazed = (color, f = 3) => blk(`${color}_glazed_terracotta`, { facing_direction: f });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stair = (back, kind = 'red_sandstone_stairs') => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const RWALL = { name: 'red_sandstone_wall', pending: true };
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
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

// badlands strata: horizontal bands with a little wobble
const BANDS = [B.tc, B.orangeT, B.orangeT, B.yellowT, B.tc, B.whiteT, B.orangeT, B.redT, B.tc, B.brownT, B.orangeT, B.lgrayT, B.yellowT, B.tc, B.orangeT, B.redT];
const strata = (x, y, z) => BANDS[(y + ((Math.floor(x / 5) + Math.floor(z / 4)) % 3 === 1 ? 1 : 0)) % BANDS.length]; // bands step up by 1 in blocky runs

// ---------- FOUNDATION + TERRACE FLOOR ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  set(x, 0, z, B.rss); set(x, 1, z, B.rss);
  set(x, FLOOR, z, x > 0 && x < 20 && z < 19 && hash(x, z) % 9 === 0 ? B.coarse : B.redSand);
}
for (const x of range(9, 11)) for (const z of range(17, 19)) set(x, FLOOR, z, B.smoothR); // gate -> plaza

// ---------- CLIFF: lower tier z0..9 up to y7 (ledge top), upper tier z0..5 up to y11..13 ----------
const upperTop = x => (x <= 4 ? 11 : x >= 16 ? 12 : 13);
for (let x = 0; x < SX; x++) {
  for (let z = 0; z <= 9; z++) for (let y = FLOOR; y <= 7; y++) set(x, y, z, strata(x, y, z));
  for (let z = 0; z <= 5; z++) for (let y = 8; y <= upperTop(x); y++) set(x, y, z, strata(x, y, z));
  for (let z = 6; z <= 9; z++) set(x, 7, z, B.smoothR); // ledge walking surface
}

// ---------- GROUND ROOMS carved into the lower cliff (interior y3..5, ceiling y6) ----------
const carve = (x0, x1, z0, z1, y0, y1, floor) => {
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { set(x, y0 - 1, z, floor); for (let y = y0; y <= y1; y++) S.clear(x, y, z); }
};
// west room: storehouse (x2..8, z2..8), door at (5,·,9)
carve(2, 8, 2, 8, Y, 5, B.smoothSS);
for (const y of [Y, Y + 1]) S.clear(5, y, 9);
set(5, Y + 2, 9, B.chisR);
for (const x of [3, 7]) set(x, 4, 9, B.pane);
set(2, Y, 2, blk('chest', { 'minecraft:cardinal_direction': 'south' })); S.container('Chest', 2, Y, 2);
set(3, Y, 2, B.craft); set(4, Y, 2, B.loom);
set(8, Y, 2, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 8, Y, 2);
set(8, Y, 3, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 8, Y, 3);
set(2, Y, 7, B.hay); set(2, Y, 8, B.hay); set(2, Y + 1, 8, B.hay);
set(5, Y, 5, blk('decorated_pot', { direction: 0 }));
set(7, Y, 7, stair('east', 'sandstone_stairs')); set(7, Y, 6, stair('east', 'sandstone_stairs'));
for (const [x, z] of [[4, 4], [7, 4], [4, 7]]) set(x, 5, z, B.hanging);
// east room: kitchen (x11..17, z2..8), door at (12,·,9)
carve(11, 17, 2, 8, Y, 5, B.smoothSS);
for (const y of [Y, Y + 1]) S.clear(12, y, 9);
set(12, Y + 2, 9, B.chisR);
set(11, 4, 9, B.pane);
set(17, Y, 2, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 17, Y, 2);
set(17, Y, 3, blk('smoker', { 'minecraft:cardinal_direction': 'west' })); S.container('Smoker', 17, Y, 3);
set(17, Y, 4, B.cauldron);
set(17, Y, 5, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 17, Y, 5);
for (const x of [13, 14, 15]) set(x, Y, 5, B.cut); // table
set(13, Y, 4, stair('north', 'sandstone_stairs')); set(15, Y, 4, stair('north', 'sandstone_stairs')); set(14, Y, 6, stair('south', 'sandstone_stairs'));
for (const [x, z] of [[14, 3], [14, 7], [11, 5]]) set(x, 5, z, B.hanging);

// ---------- STAIR up the cliff face (no ladders): z10, rising east x14..17, landing x18; railing wall on z11 ----------
const STEPS = [[14, 3], [15, 4], [16, 5], [17, 6]];
for (const [x, y] of STEPS) {
  for (let yy = Y; yy < y; yy++) set(x, yy, 10, B.rss);
  set(x, y, 10, stair('east'));
  for (let yy = Y; yy <= y; yy++) set(x, yy, 11, B.cutR); // solid balustrade
  set(x, y + 1, 11, RWALL);
}
for (let y = Y; y <= 7; y++) for (const [x, z] of [[18, 10], [18, 11], [19, 10], [19, 11]]) set(x, y, z, y === 7 && z === 10 && x === 18 ? B.smoothR : B.cutR);
for (const [x, z] of [[18, 11], [19, 11], [19, 10]]) set(x, 8, z, RWALL);
set(19, 9, 11, B.lantern); set(13, Y, 11, RWALL); set(13, Y + 1, 11, B.lantern); // lamp at the foot of the stair

// ---------- LEDGE railing (y8): front edge z9 (open at the stair landing x18) and the two ends ----------
for (let x = 0; x <= 20; x++) if (x !== 18) set(x, 8, 9, RWALL);
for (const z of [6, 7, 8]) { set(0, 8, z, RWALL); set(20, 8, z, RWALL); }
for (const [x, z] of [[0, 9], [6, 9], [12, 9], [20, 9], [0, 6], [20, 6], [3, 9], [15, 9]]) set(x, 9, z, B.lantern);
set(2, 8, 7, B.hay); set(3, 8, 7, stair('north', 'sandstone_stairs')); // ledge bench

// ---------- UPPER ROOM carved into the upper cliff (x7..13, z1..4, interior y8..10): 2 beds ----------
carve(7, 13, 1, 4, 8, 10, B.smoothSS);
for (const y of [8, 9]) S.clear(10, y, 5);
set(10, 10, 5, B.chisR);
for (const x of [8, 12]) set(x, 9, 5, B.pane);
bed(8, 8, 2, 'north'); bed(12, 8, 2, 'north');
set(10, 8, 1, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 10, 8, 1);
for (const [x, z] of [[8, 3], [12, 3], [10, 2]]) set(x, 10, z, B.hanging);
for (const x of [8, 12]) set(x, 8, 6, B.lantern); // lamps either side of the upper door, on the ledge

// cliff top lanterns (keep the mesa top lit)
for (const [x, z] of [[2, 1], [2, 4], [6, 1], [10, 0], [14, 1], [6, 5], [14, 5], [10, 5], [18, 1], [18, 4]]) set(x, upperTop(x) + 1, z, B.lantern);

// ---------- PERIMETER (terrace): red sandstone + red sandstone wall, chiseled gate south ----------
const perim = (x, z) => { set(x, Y, z, B.rss); set(x, Y + 1, z, RWALL); };
for (let z = 10; z <= 19; z++) { perim(0, z); perim(20, z); }
for (let x = 1; x < 20; x++) if (x < 8 || x > 12) perim(x, 19);
for (const x of [8, 12]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, B.chisR); set(x, Y + 3, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, B.cutR); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#04C');
for (const [x, z] of [[0, 19], [20, 19], [0, 14], [20, 14], [4, 19], [16, 19]]) set(x, Y + 2, z, B.lantern);

// ---------- WAYSTONE PLAZA on the ground-level terrace (5x5, x8..12, z12..16; centre AIR, open sky) ----------
for (const x of range(8, 12)) for (const z of range(12, 16)) {
  const center = x >= 9 && x <= 11 && z >= 13 && z <= 15;
  set(x, FLOOR, z, center ? B.smooth : ((x + z) % 2 ? B.cutR : B.orangeT));
}
for (const [x, z] of [[8, 12], [12, 12], [8, 16], [12, 16]]) { set(x, Y, z, RWALL); set(x, Y + 1, z, B.lantern); }
sign(13, Y, 17, 'south', 'WAYSTONE\nCAMP #04C');
for (const z of [10, 11]) for (const x of range(5, 12)) set(x, FLOOR, z, B.smoothR); // path along the cliff to both doors

// ---------- LANDMARK: painted terracotta totem pole (x4, z14) to y14 ----------
const TX = 4, TZ = 14;
for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) set(TX + dx, FLOOR, TZ + dz, B.chisR);
const POLE = ['red', 'red', 'yellow', 'yellow', 'light_blue', 'white', 'orange', 'orange', 'red', 'light_blue']; // y3..12, faces painted on all sides
POLE.forEach((c, i) => set(TX, Y + i, TZ, glazed(c, 3)));
for (const dx of [-1, 1]) { set(TX + dx, 10, TZ, glazed('yellow', 3)); set(TX + 2 * dx, 10, TZ, glazed('orange', 3)); set(TX + dx, 11, TZ, glazed('red', 3)); } // spread wings
set(TX, 13, TZ, B.chisR); set(TX, 14, TZ, B.lantern);
for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { set(TX + dx, Y, TZ + dz, RWALL); set(TX + dx, Y + 1, TZ + dz, B.lantern); }

// ---------- TERRACE: campfire ring (east), lamp posts ----------
for (const x of range(15, 17)) for (const z of range(14, 16)) set(x, FLOOR, z, B.cutR);
set(16, Y, 15, B.campfire);
set(15, Y, 15, stair('west')); set(17, Y, 15, stair('east')); set(16, Y, 16, stair('south')); set(16, Y, 14, stair('north'));
for (const [x, z] of [[2, 11], [2, 17], [18, 17], [18, 13], [7, 18]]) { set(x, Y, z, RWALL); set(x, Y + 1, z, B.lantern); }

// ---------- connections + write ----------
S.resolveConnections(new Set(['red_sandstone', 'cut_red_sandstone', 'chiseled_red_sandstone', 'smooth_red_sandstone', 'red_sand', 'coarse_dirt', 'smooth_sandstone', 'cut_sandstone',
  'smooth_stone', 'hardened_clay', 'orange_terracotta', 'yellow_terracotta', 'white_terracotta', 'red_terracotta', 'brown_terracotta', 'light_gray_terracotta',
  'crafting_table', 'furnace', 'smoker', 'barrel', 'hay_block', 'chest', 'loom']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
