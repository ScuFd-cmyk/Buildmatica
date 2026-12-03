// Expedition Mini Camp #08A: Dungeon_Delvers_Ruins_Bunker -> Bedrock .mcstructure
// 21 x 15 x 21. Crumbling stone brick ruin walls round a torch-lit courtyard; a half-sunk bunker (x3..17, z1..8) buried in an earth berm with a
// turf roof, behind an iron door (buttons both sides); inside a map wall and a boss-trophy wall. Watchtower landmark (SE). Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Dungeon_Delvers_Ruins_Bunker';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);
const hash = (x, z) => ((x * 73856093) ^ (z * 19349663)) >>> 0;

const B = {
  stone: blk('stone'), cobble: blk('cobblestone'), mossyC: blk('mossy_cobblestone'), dirt: blk('dirt'), grass: blk('grass_block'), gravel: blk('gravel'),
  sb: blk('stone_bricks'), mossy: blk('mossy_stone_bricks'), cracked: blk('cracked_stone_bricks'), chis: blk('chiseled_stone_bricks'), iron: blk('iron_block'),
  craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }), torch: blk('torch', { torch_facing_direction: 'top' }),
  web: blk('web'), carpet: blk('red_carpet'), moss: blk('moss_carpet'),
  sbSlab: blk('stone_brick_slab', { 'minecraft:vertical_half': 'bottom' }), sbSlabTop: blk('stone_brick_slab', { 'minecraft:vertical_half': 'top' }),
};
const brick = (x, y, z) => { const h = hash(x * 7 + y * 13, z * 3) % 10; return h < 2 ? B.mossy : h < 3 ? B.cracked : B.sb; };
const wtorch = face => blk('torch', { torch_facing_direction: face });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'stone_brick_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const FACING = { north: 2, south: 3, west: 4, east: 5 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const wallSign = (x, y, z, face, text) => { set(x, y, z, blk('spruce_wall_sign', { facing_direction: FACING[face] })); S.sign(x, y, z, text); };
const SBW = { name: 'stone_brick_wall', pending: true }, MSBW = { name: 'mossy_stone_brick_wall', pending: true }, BARS = { name: 'iron_bars', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), short: v => ({ type: 'short', value: v }), int: v => ({ type: 'int', value: v }), float: v => ({ type: 'float', value: v }),
  str: v => ({ type: 'string', value: v }), comp: v => ({ type: 'compound', value: v }) };
const banner = (x, y, z, face) => {
  set(x, y, z, blk('wall_banner', { facing_direction: FACING[face] }));
  S.entity(x, y, z, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
    Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
};
const frame = (x, y, z, face, item) => {
  set(x, y, z, blk('frame', { facing_direction: FACING[face], item_frame_map_bit: 0, item_frame_photo_bit: 0 }));
  S.entity(x, y, z, { id: 'ItemFrame', nbt: { Item: T.comp({ Name: T.str('minecraft:' + item), Count: T.byte(1), Damage: T.short(0), WasPickedUp: T.byte(0) }),
    ItemDropChance: T.float(1), ItemRotation: T.float(0) } });
};
const skull = (x, y, z, kind, face) => {
  set(x, y, z, blk(kind, { facing_direction: face ? FACING[face] : 1 }));
  S.entity(x, y, z, { id: 'Skull', nbt: { Rotation: T.float(0), MouthMoving: T.byte(0), MouthTickCount: T.int(0) } });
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
  const h = hash(x + 5, z) % 9;
  set(x, FLOOR, z, h === 0 ? B.gravel : h === 1 ? B.mossyC : h < 4 ? B.cobble : B.grass);
}
for (let z = 9; z <= 19; z++) for (const x of [9, 10, 11]) set(x, FLOOR, z, hash(x, z) % 4 === 0 ? B.cracked : B.sb); // old paved road

// ---------- RUIN WALLS round the courtyard (x0, x20, z0, z19), 2..4 high, crumbling ----------
for (let i = 0; i <= 20; i++) for (const [x, z] of [[0, Math.min(i, 19)], [20, Math.min(i, 19)], [i, 0], [i, 19]]) {
  if (z === 19 && x >= 9 && x <= 11) continue;
  const top = Y + 1 + (hash(x * 3, z * 5) % 3);                 // y4..y6
  for (let y = Y; y <= top; y++) set(x, y, z, brick(x, y, z));
  if (hash(x, z * 11) % 4 === 0 && top < Y + 3) set(x, top + 1, z, MSBW);
}
// gate: chiseled jambs, cracked lintel, dark oak gates, torches
for (const x of [8, 12]) { for (let y = Y; y <= Y + 3; y++) set(x, y, 19, y === Y + 3 ? B.chis : B.sb); set(x, Y + 4, 19, B.torch); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('dark_oak_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, x === 10 ? B.chis : B.cracked); set(x, Y + 3, 19, B.sbSlab); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#08A');
// torches on the ruin walls
for (const [x, z] of [[0, 4], [0, 10], [0, 15], [20, 4], [20, 10], [5, 19], [15, 19], [4, 0], [16, 0], [10, 0]]) {
  let y = Y; while (S.get(x, y + 1, z) && S.get(x, y + 1, z).name !== 'air') y++;
  set(x, y + 1, z, B.torch);
}

// ---------- BUNKER (x3..17, z1..8), walls y3..6, ceiling y7, turf roof y8 ----------
const X0 = 3, X1 = 17, Z0 = 1, Z1 = 8;
for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
  const wall = x === X0 || x === X1 || z === Z0 || z === Z1;
  set(x, FLOOR, z, wall ? B.sb : ((x + z) % 2 ? B.sb : B.cracked));
  for (let y = Y; y <= 6; y++) wall ? set(x, y, z, brick(x, y, z)) : S.clear(x, y, z);
  set(x, 7, z, brick(x, 7, z));
  set(x, 8, z, z === Z1 ? B.mossy : B.grass);                      // turf roof, front parapet course
}
for (let x = X0; x <= X1; x++) set(x, 9, Z1, MSBW);                  // railing on the roof edge
for (const z of range(Z0, Z1)) { set(X0, 9, z, MSBW); set(X1, 9, z, MSBW); }
for (const [x, z] of [[6, 4], [10, 3], [14, 5], [10, 6]]) set(x, 9, z, B.lantern);
for (const [x, z] of [[4, 2], [8, 6], [12, 2], [16, 3], [7, 3]]) set(x, 9, z, B.moss);
// earth berm against the sides (half-sunk look)
for (let z = Z0; z <= Z1; z++) for (const [x, top] of [[2, 7], [1, 5], [18, 7], [19, 5]]) {
  const t = z === Z1 ? top - 1 : top;
  for (let y = Y; y <= t; y++) set(x, y, z, y === t ? B.grass : B.dirt);
}
for (const [x, z] of [[1, 3], [19, 6], [2, 8], [18, 2]]) { let y = Y; while (S.get(x, y + 1, z) && S.get(x, y + 1, z).name !== 'air') y++; set(x, y + 1, z, B.lantern); }
// front face: chiseled frame round the iron door, a buttress either side
for (let y = Y; y <= 6; y++) { set(9, y, Z1, y === 6 ? B.chis : B.sb); set(11, y, Z1, y === 6 ? B.chis : B.sb); }
set(10, 5, Z1, B.chis); set(10, 6, Z1, B.chis);
set(10, Y, Z1, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(10, Y + 1, Z1, blk('iron_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
set(11, Y + 1, Z1 + 1, blk('stone_button', { facing_direction: 3, button_pressed_bit: 0 }));   // outside button
set(9, Y + 1, Z1 - 1, blk('stone_button', { facing_direction: 2, button_pressed_bit: 0 }));    // inside button
for (const x of [8, 12]) set(x, Y + 2, Z1 + 1, wtorch('south'));
// arrow-slit windows with iron bars
for (const x of [5, 15]) set(x, Y + 1, Z1, BARS);

// ---------- INSIDE ----------
// map wall (north, x4..8): item frames with maps and a compass, cartography table, sign
for (const [x, y, item] of [[4, 5, 'empty_map'], [5, 5, 'empty_map'], [6, 5, 'compass'], [7, 5, 'empty_map'], [8, 5, 'empty_map'], [5, 4, 'empty_map'], [7, 4, 'empty_map']])
  frame(x, y, Z0 + 1, 'south', item);
wallSign(6, Y + 1, Z0 + 1, 'south', "DUNGEON MAPS\nAlylica's\n& Nico's");
set(4, Y, 2, blk('cartography_table')); set(8, Y, 2, blk('lectern', { 'minecraft:cardinal_direction': 'south', powered_bit: 0 }));
// boss-trophy wall (north, x12..16): skulls on the wall, weapons in frames, heavy core on an iron pedestal
for (const [x, kind] of [[12, 'skeleton_skull'], [14, 'wither_skeleton_skull'], [16, 'skeleton_skull']]) skull(x, 5, Z0 + 1, kind, 'south');
for (const [x, item] of [[13, 'iron_sword'], [15, 'bow']]) frame(x, 5, Z0 + 1, 'south', item);
for (const [x, item] of [[12, 'shield'], [16, 'iron_axe']]) frame(x, 4, Z0 + 1, 'south', item);
wallSign(14, Y + 1, Z0 + 1, 'south', 'BOSS\nTROPHIES');
set(14, Y, 2, B.iron); set(13, Y, 2, B.chis); set(15, Y, 2, B.chis);
set(13, Y + 1, 2, blk('wither_skeleton_skull', { facing_direction: 1 })); S.entity(13, Y + 1, 2, { id: 'Skull', nbt: { Rotation: T.float(0), MouthMoving: T.byte(0), MouthTickCount: T.int(0) } });
set(15, Y + 1, 2, blk('skeleton_skull', { facing_direction: 1 })); S.entity(15, Y + 1, 2, { id: 'Skull', nbt: { Rotation: T.float(0), MouthMoving: T.byte(0), MouthTickCount: T.int(0) } });
// sleeping (west), stores (east)
bed(5, Y, 5, 'west'); bed(5, Y, 7, 'west');
set(4, Y, 6, B.carpet); set(5, Y, 6, B.carpet);
set(16, Y, 4, blk('chest', { 'minecraft:cardinal_direction': 'west' })); S.container('Chest', 16, Y, 4);
set(16, Y, 5, B.craft);
set(16, Y, 6, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 16, Y, 6);
set(16, Y, 7, blk('anvil', { 'minecraft:cardinal_direction': 'west' }));
set(13, Y, 7, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 13, Y, 7);
// planning table in the middle
for (const x of [9, 10, 11]) set(x, Y, 4, B.sbSlabTop);
for (const x of [9, 11]) set(x, Y, 5, stair('south', 'spruce_stairs'));
set(10, Y + 1, 4, B.lantern);
// light: lanterns on chains, wall torches
for (const [x, z] of [[6, 4], [14, 4], [10, 6]]) set(x, 6, z, B.hanging);
set(4, 5, 7, wtorch('east')); set(16, 5, 3, wtorch('west'));
// cobwebs in the ceiling corners (dungeon feel, out of reach)
for (const [x, z] of [[4, 2], [16, 2], [4, 7]]) set(x, 6, z, B.web);

// ---------- COURTYARD: WAYSTONE PLAZA (x8..12, z12..16), torch-lit ----------
for (const x of range(8, 12)) for (const z of range(12, 16)) {
  const center = x >= 9 && x <= 11 && z >= 13 && z <= 15;
  set(x, FLOOR, z, center ? B.sb : (x + z) % 2 ? B.mossy : B.chis);
}
for (const [x, z] of [[8, 12], [12, 12], [8, 16], [12, 16]]) { set(x, Y, z, SBW); set(x, Y + 1, z, B.torch); }
sign(7, Y, 12, 'south', 'WAYSTONE\nCAMP #08A');

// ---------- WATCHTOWER (x15..18, z12..15), hollow stone brick, battlements at y13, beacon fire on top ----------
for (let x = 15; x <= 18; x++) for (let z = 12; z <= 15; z++) {
  const edge = x === 15 || x === 18 || z === 12 || z === 15;
  for (let y = Y; y <= 11; y++) if (edge) set(x, y, z, (x === 15 || x === 18) && (z === 12 || z === 15) ? (y % 3 === 0 ? B.chis : B.sb) : brick(x, y, z));
  set(x, 12, z, B.sb);
  if (edge) set(x, 13, z, (x + z) % 2 ? B.sb : MSBW);
}
for (const [x, z] of [[15, 13], [18, 14], [16, 15], [17, 12]]) for (const y of [6, 9]) set(x, y, z, BARS);
for (const [x, z] of [[16, 13]]) set(x, 13, z, B.campfire);
for (const [x, z] of [[15, 12], [18, 12], [15, 15], [18, 15]]) set(x, 14, z, B.lantern);
for (const [x, z] of [[17, 14]]) set(x, 13, z, B.lantern);
set(16, Y + 2, 16, wtorch('south')); set(14, Y + 2, 13, wtorch('west'));
// interior of the tower closed off (no way up); a lantern inside so nothing spawns
set(16, Y, 13, B.lantern);

// ---------- YARD: campfire + seats (west), weapon rack, broken column ----------
set(4, Y, 14, B.campfire);
set(3, Y, 14, stair('west')); set(5, Y, 14, stair('east')); set(4, Y, 15, stair('south'));
for (const [x, z] of [[2, 11], [5, 11], [3, 17], [17, 17], [14, 10], [6, 17]]) { set(x, Y, z, SBW); set(x, Y + 1, z, B.torch); }
for (let y = Y; y <= Y + 2; y++) set(2, y, 16, y === Y + 2 ? B.cracked : B.chis); // broken column
set(1, Y, 13, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 1, Y, 13);
set(19, Y, 17, B.mossyC); set(18, Y, 18, B.cobble);

S.resolveConnections(new Set(['stone', 'cobblestone', 'mossy_cobblestone', 'dirt', 'grass_block', 'gravel', 'stone_bricks', 'mossy_stone_bricks', 'cracked_stone_bricks',
  'chiseled_stone_bricks', 'iron_block', 'crafting_table', 'furnace', 'barrel', 'chest', 'cartography_table']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
