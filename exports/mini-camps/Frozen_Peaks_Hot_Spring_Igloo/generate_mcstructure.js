// Expedition Mini Camp #07A: Frozen_Peaks_Hot_Spring_Igloo -> Bedrock .mcstructure
// 21 x 15 x 21. A big snow igloo (dome radius 7 centred x10 z7, spruce-lined inside) holding a hot spring pool, beds and stores;
// a walled snow courtyard in front (z15..18) with the Waystone Plaza, a fire pit and an ice pillar landmark. Skirt y0..1, floor y2 (stand y3).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Frozen_Peaks_Hot_Spring_Igloo';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 21, SY = 15, SZ = 21, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  stone: blk('stone'), snow: blk('snow'), pIce: blk('packed_ice'), bIce: blk('blue_ice'), spruce: blk('spruce_planks'), stripped: blk('stripped_spruce_log', { pillar_axis: 'y' }),
  sLog: blk('spruce_log', { pillar_axis: 'y' }), craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  chain: blk('iron_chain', { pillar_axis: 'y' }), glass: blk('light_blue_stained_glass'), water: blk('water', { liquid_depth: 0 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'east' }), carpet: blk('light_blue_carpet'), wCarpet: blk('white_carpet'),
  slabTop: blk('spruce_slab', { 'minecraft:vertical_half': 'top' }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
  layer: blk('snow_layer', { height: 0, covered_bit: 0 }),
};
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 };
const stair = (back, kind = 'spruce_stairs', up = 0) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: up, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const FENCE = { name: 'spruce_fence', pending: true };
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

// ---------- GROUND: stone / packed ice skirt, snow floor ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  set(x, 0, z, B.stone); set(x, 1, z, hash(x, z) % 5 === 0 ? B.pIce : B.stone);
  set(x, FLOOR, z, B.snow);
}
// packed ice path from the gate to the igloo door
for (let z = 15; z <= 19; z++) set(10, FLOOR, z, B.pIce);

// ---------- PERIMETER WALL: snow block + packed ice cap, gate south ----------
const wallCell = (x, z) => { set(x, Y, z, B.snow); set(x, Y + 1, z, B.pIce); };
for (let i = 0; i <= 20; i++) { wallCell(0, Math.min(i, 19)); wallCell(20, Math.min(i, 19)); wallCell(i, 0); if (i < 9 || i > 11) wallCell(i, 19); }
for (const [x, z] of [[0, 0], [20, 0], [0, 19], [20, 19], [0, 6], [20, 6], [0, 12], [20, 12], [4, 0], [16, 0], [4, 19], [16, 19]]) set(x, Y + 2, z, B.lantern);
// gate: spruce log posts, lintel, banner
for (const x of [8, 12]) { for (let y = Y; y <= Y + 2; y++) set(x, y, 19, B.sLog); set(x, Y + 3, 19, B.lantern); }
for (const x of range(9, 11)) { set(x, Y, 19, blk('spruce_fence_gate', { 'minecraft:cardinal_direction': 'south', in_wall_bit: 0, open_bit: 0 })); set(x, Y + 2, 19, B.spruce); }
banner(10, Y + 2, 20, 'south');
sign(13, Y, 20, 'south', 'EXPEDITION CAMP\n#07A');

// ---------- IGLOO DOME: radius 7 around (10, 3, 7); outer snow skin, inner spruce lining ----------
const CX = 10, CZ = 7, R = 7;
const dist = (x, y, z) => Math.sqrt((x - CX) ** 2 + (y - Y) ** 2 + (z - CZ) ** 2);
for (let x = CX - R; x <= CX + R; x++) for (let y = Y; y <= Y + R; y++) for (let z = CZ - R; z <= CZ + R; z++) {
  const d = dist(x, y, z);
  if (d > R) continue;
  if (d > R - 1) set(x, y, z, y === Y + 3 || y === Y + 5 ? B.pIce : B.snow);
  else if (d > R - 2) set(x, y, z, B.spruce);
  else S.clear(x, y, z);
}
// interior floor: spruce planks
for (let x = CX - R; x <= CX + R; x++) for (let z = CZ - R; z <= CZ + R; z++) if (Math.hypot(x - CX, z - CZ) <= R - 1.01) set(x, FLOOR, z, B.spruce);
// spruce log ribs inside at the 4 diagonals (y3..5)
for (const [x, z] of [[7, 3], [13, 3], [7, 11], [13, 11]]) for (let y = Y; y <= Y + 2; y++) if (dist(x, y, z) > R - 2 && dist(x, y, z) <= R - 1) set(x, y, z, B.stripped);
// light-blue glass windows punched through both layers (east, west, north) at y5
for (const [x, z, dx, dz] of [[5, 7, -1, 0], [15, 7, 1, 0], [10, 2, 0, -1]]) for (let k = 0; k < 3; k++) {
  const px = x + dx * k, pz = z + dz * k;
  if (dist(px, 5, pz) > R - 2 && dist(px, 5, pz) <= R) set(px, 5, pz, B.glass);
}

// ---------- ENTRANCE TUNNEL (south) + door ----------
for (let z = 11; z <= 14; z++) for (let y = Y; y <= Y + 1; y++) S.clear(10, y, z);
for (let z = 12; z <= 15; z++) for (const x of [9, 11]) for (let y = Y; y <= Y + 2; y++) set(x, y, z, z === 15 ? B.pIce : dist(x, y, z) <= R ? (dist(x, y, z) > R - 1 || z >= 14 ? B.pIce : B.spruce) : B.pIce);
for (let z = 12; z <= 15; z++) set(10, Y + 2, z, z >= 14 ? B.pIce : get(10, Y + 2, z));
function get(x, y, z) { return S.get(x, y, z); }
for (let z = 12; z <= 15; z++) set(10, FLOOR, z, B.spruce);
set(10, Y, 15, blk('spruce_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 0, open_bit: 0 }));
set(10, Y + 1, 15, blk('spruce_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, upper_block_bit: 1, open_bit: 0 }));
set(10, Y + 3, 15, B.pIce); set(10, Y + 3, 14, B.pIce);
for (const x of [9, 11]) set(x, Y + 3, 15, B.lantern);
set(10, Y + 1, 12, B.hanging);

// ---------- HOT SPRING POOL (x8..12, z5..9 rounded), water at y2 on the stone skirt, spruce rim seats ----------
const pool = (x, z) => x >= 8 && x <= 12 && z >= 5 && z <= 9 && !((x === 8 || x === 12) && (z === 5 || z === 9));
for (let x = 7; x <= 13; x++) for (let z = 4; z <= 10; z++) if (pool(x, z)) { set(x, FLOOR, z, B.water); set(x, 1, z, B.stone); }
// lanterns hanging over the pool on chains from the dome top
for (const [x, z] of [[10, 7]]) { set(x, 9, z, B.chain); set(x, 8, z, B.chain); set(x, 7, z, B.hanging); }

// ---------- FURNISHING round the pool ----------
bed(7, Y, 4, 'west'); bed(7, Y, 10, 'west'); // heads at x6
for (const z of [5, 6, 7, 8, 9]) set(6, Y, z, B.carpet);
set(14, Y, 4, blk('chest', { 'minecraft:cardinal_direction': 'west' })); S.container('Chest', 14, Y, 4);
set(15, Y, 6, B.craft);
set(15, Y, 7, blk('furnace', { 'minecraft:cardinal_direction': 'west' })); S.container('Furnace', 15, Y, 7);
set(15, Y, 8, blk('smoker', { 'minecraft:cardinal_direction': 'west' })); S.container('Smoker', 15, Y, 8);
set(14, Y, 10, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 14, Y, 10);
set(10, Y, 2, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 10, Y, 2);
for (const x of [9, 11]) set(x, Y, 2, stair('north'));
// warm light: lanterns on the floor in the ring and hanging from the lining
for (const [x, z] of [[8, 2], [12, 2], [6, 3], [14, 11], [6, 11], [13, 5]]) set(x, Y, z, B.lantern);
for (const [x, z] of [[7, 4], [13, 4], [7, 10], [13, 10]]) { const y = (() => { let y = Y + 1; while (!S.get(x, y + 1, z)) y++; return y; })(); set(x, y, z, B.hanging); }

// ---------- WAYSTONE PLAZA: walled snow courtyard west of the path (x1..5, z14..18) ----------
for (const x of range(1, 5)) for (const z of range(14, 18)) {
  const center = x >= 2 && x <= 4 && z >= 15 && z <= 17;
  set(x, FLOOR, z, center ? B.snow : (x + z) % 2 ? B.pIce : B.spruce);
  for (let y = Y; y <= Y + 4; y++) if (!(x === 1 || z === 14 || x === 5 || z === 18) || center) S.clear(x, y, z);
}
for (const [x, z] of [[1, 14], [5, 14], [1, 18], [5, 18]]) { set(x, Y, z, B.pIce); set(x, Y + 1, z, B.lantern); }
sign(6, Y, 14, 'south', 'WAYSTONE\nCAMP #07A');

// ---------- FIRE PIT + LANDMARK ICE PILLAR (east courtyard) ----------
set(14, Y, 16, B.campfire);
set(13, Y, 16, stair('west')); set(15, Y, 16, stair('east')); set(14, Y, 17, stair('south'));
for (const x of range(15, 17)) for (const z of range(15, 17)) set(x, FLOOR, z, B.pIce);
for (const x of range(16, 18)) for (const z of range(15, 17)) set(x, Y, z, B.pIce);
for (let y = Y + 1; y <= 13; y++) set(17, y, 16, y % 3 === 0 ? B.bIce : B.pIce);
for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(17 + dx, 12, 16 + dz, B.pIce);
set(17, 14, 16, B.lantern);
for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(17 + dx, 13, 16 + dz, B.lantern);
set(18, Y + 1, 17, B.lantern); set(16, Y + 1, 15, B.lantern);
// courtyard extras: hay + barrel by the gate, lamp posts
set(19, Y, 18, B.hay); set(18, Y, 18, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 18, Y, 18);
for (const [x, z] of [[7, 15], [12, 17], [12, 14]]) { set(x, Y, z, FENCE); set(x, Y + 1, z, B.lantern); }
// a few lanterns in the snowy corners behind the dome
for (const [x, z] of [[2, 2], [18, 2], [2, 9], [18, 9], [3, 12], [17, 12]]) set(x, Y, z, B.lantern);
set(10, 11, 7, B.lantern); // lantern crowning the dome
// snow drifts on the yard edges
for (const [x, z] of [[1, 1], [19, 1], [1, 5], [19, 4], [1, 11], [19, 13], [7, 1], [13, 1]]) if (!S.get(x, Y, z)) set(x, Y, z, B.layer);

S.resolveConnections(new Set(['stone', 'snow', 'packed_ice', 'blue_ice', 'spruce_planks', 'spruce_log', 'stripped_spruce_log', 'crafting_table', 'furnace', 'smoker', 'barrel', 'chest', 'hay_block']));
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
