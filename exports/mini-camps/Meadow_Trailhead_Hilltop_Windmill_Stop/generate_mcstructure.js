// Expedition Mini Camp #01B: Meadow_Trailhead_Hilltop_Windmill_Stop -> Bedrock .mcstructure
// 19 x 15 x 19. Foundation skirt y0..1, floor blocks at y2 (you stand at y3). Waystone goes at block (13,3,11).
const fs = require('fs');
const path = require('path');
const { blk, range, Structure } = require('../_tools/mcslib');

const NAME = 'Meadow_Trailhead_Hilltop_Windmill_Stop';
const OUT_DIR = process.argv[2] || `/home/user/Buildmatica/exports/mini-camps/${NAME}`;
fs.mkdirSync(OUT_DIR, { recursive: true });
const SX = 19, SY = 15, SZ = 19, FLOOR = 2, Y = FLOOR + 1;
const S = new Structure(SX, SY, SZ);
const set = S.set.bind(S);

const B = {
  cobble: blk('cobblestone'), mossy: blk('mossy_cobblestone'), dirt: blk('dirt'), grass: blk('grass_block'), path: blk('grass_path'),
  smooth: blk('smooth_stone'), planks: blk('oak_planks'), white: blk('white_wool'), blue: blk('blue_wool'),
  craft: blk('crafting_table'), lantern: blk('lantern', { hanging: 0 }), hanging: blk('lantern', { hanging: 1 }),
  campfire: blk('campfire', { extinguished: 0, 'minecraft:cardinal_direction': 'south' }), chain: blk('iron_chain', { pillar_axis: 'y' }),
  slab: blk('oak_slab', { 'minecraft:vertical_half': 'bottom' }), water: blk('water', { liquid_depth: 0 }),
  farmland: blk('farmland', { moisturized_amount: 7 }), carrots: blk('carrots', { growth: 7 }), potatoes: blk('potatoes', { growth: 7 }),
  wheat: blk('wheat', { growth: 7 }), beetroot: blk('beetroot', { growth: 7 }), hay: blk('hay_block', { pillar_axis: 'y', deprecated: 0 }),
};
const log = (axis, kind = 'oak_log') => blk(kind, { pillar_axis: axis });
const WEIRDO = { east: 0, west: 1, south: 2, north: 3 }; // side of the stair's tall back
const stairs = (kind, back) => blk(kind, { weirdo_direction: WEIRDO[back], upside_down_bit: 0, 'minecraft:corner': 'none' });
const SIGN_DIR = { south: 0, west: 4, north: 8, east: 12 };
const sign = (x, y, z, dir, text) => { set(x, y, z, blk('spruce_standing_sign', { ground_sign_direction: SIGN_DIR[dir] })); S.sign(x, y, z, text); };
const gate = dir => blk('fence_gate', { 'minecraft:cardinal_direction': dir, in_wall_bit: 0, open_bit: 0 });
const OFENCE = { name: 'oak_fence', pending: true };
const SFENCE = { name: 'spruce_fence', pending: true };
const PANE = { name: 'glass_pane', pending: true };
const T = { byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), str: v => ({ type: 'string', value: v }) };

// ---------- FOUNDATION SKIRT (y0..1) + FLOOR (y2) ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  const edge = x <= 1 || z <= 1 || x >= SX - 2 || z >= SZ - 2;
  const stone = edge ? ((x * 7 + z * 13) % 5 === 0 ? B.mossy : B.cobble) : B.dirt;
  set(x, 0, z, stone); set(x, 1, z, stone);
  set(x, FLOOR, z, B.grass);
}
for (const x of range(8, 10)) for (const z of range(8, 18)) set(x, FLOOR, z, B.path); // gate -> windmill door path

// ---------- PERIMETER: oak fence ring (x0, x18, z0, z17) + gate arch on the south ----------
const GZ = 17;
for (let x = 0; x < SX; x++) for (const z of [0, GZ]) set(x, Y, z, OFENCE);
for (let z = 0; z <= GZ; z++) for (const x of [0, SX - 1]) set(x, Y, z, OFENCE);
for (const x of range(8, 10)) { set(x, Y, GZ, gate('south')); set(x, Y + 2, GZ, log('x')); }
for (const x of [7, 11]) { for (const y of range(Y, Y + 2)) set(x, y, GZ, log('y')); set(x, Y + 3, GZ, B.lantern); }
set(9, Y + 2, GZ + 1, blk('wall_banner', { facing_direction: 3 })); // banner on the outside of the lintel
S.entity(9, Y + 2, GZ + 1, { id: 'Banner', nbt: { Base: T.int(15), Type: T.int(0),
  Patterns: { type: 'list', value: { type: 'compound', value: [{ Color: T.int(4), Pattern: T.str('bo') }, { Color: T.int(4), Pattern: T.str('mc') }] } } } });
for (const [x, z] of [[0,0],[18,0],[0,GZ],[18,GZ],[0,6],[18,6],[0,12],[18,12],[4,GZ],[14,GZ],[4,0],[14,0]]) set(x, Y + 1, z, B.lantern); // lanterns on fence posts
sign(12, Y, 18, 'south', 'EXPEDITION CAMP\n#01B');

// ---------- WINDMILL (x6..12, z1..7) ----------
const WX0 = 6, WX1 = 12, WZ0 = 1, WZ1 = 7, WC = [9, 4];
for (let x = WX0; x <= WX1; x++) for (let z = WZ0; z <= WZ1; z++) {
  set(x, FLOOR, z, B.planks);
  if (!(x === WX0 || x === WX1 || z === WZ0 || z === WZ1)) continue;
  for (const y of range(Y, Y + 3)) set(x, y, z, B.cobble);     // cobblestone base y3..6
  for (const y of range(Y + 4, 10)) set(x, y, z, B.planks);    // oak upper y7..10
}
for (const [x, z] of [[WX0,WZ0],[WX1,WZ0],[WX0,WZ1],[WX1,WZ1]]) for (const y of range(Y, 10)) set(x, y, z, log('y'));
for (const y of [Y + 4, Y + 5]) { set(WX0, y, WC[1], PANE); set(WX1, y, WC[1], PANE); set(WC[0], y, WZ0, PANE); }
// door (south wall, centre)
set(9, Y, WZ1, blk('wooden_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, open_bit: 0, upper_block_bit: 0 }));
set(9, Y + 1, WZ1, blk('wooden_door', { 'minecraft:cardinal_direction': 'north', door_hinge_bit: 0, open_bit: 0, upper_block_bit: 1 }));
// pyramid roof: oak stair rings y11 (on the walls) .. y13, slab cap y14, stairs climb toward the centre
for (let d = 3; d >= 1; d--) { const y = 11 + (3 - d);
  for (let dx = -d; dx <= d; dx++) for (let dz = -d; dz <= d; dz++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== d) continue;
    const back = Math.abs(dz) === d ? (dz < 0 ? 'south' : 'north') : (dx < 0 ? 'east' : 'west');
    set(WC[0] + dx, y, WC[1] + dz, stairs('oak_stairs', back)); } }
set(WC[0], 14, WC[1], B.slab);
for (const y of range(11, 13)) set(WC[0], y, WC[1], B.chain); set(WC[0], 10, WC[1], B.hanging); // lantern hangs from the cap
// inside: 2 beds along the north wall, chest between, a floor lantern by the door
for (const bx of [7, 11]) for (const [z, head] of [[2, 1], [3, 0]]) {
  set(bx, Y, z, blk('bed', { direction: 2, head_piece_bit: head, occupied_bit: 0 })); S.entity(bx, Y, z, { id: 'Bed', nbt: { color: T.byte(11) } }); }
set(9, Y, 2, blk('chest', { 'minecraft:cardinal_direction': 'south' })); S.container('Chest', 9, Y, 2);
set(7, Y, 6, B.lantern); set(11, Y, 6, B.hay);
// blades on the south face (plane z = 8), hub at (9,10,8): fence arms + white wool sails (pinwheel), lanterns on the tips
const BZ = WZ1 + 1, HUB = [9, 10];
set(HUB[0], HUB[1], BZ, log('z'));
for (const y of range(11, 13)) set(9, y, BZ, SFENCE);   // up
for (const y of range(7, 9)) set(9, y, BZ, SFENCE);     // down
for (const x of range(6, 8)) set(x, 10, BZ, SFENCE);    // left (west)
for (const x of range(10, 12)) set(x, 10, BZ, SFENCE);  // right (east)
for (const y of range(11, 13)) set(8, y, BZ, B.white);  // sails, turning the same way
for (const x of range(6, 8)) set(x, 9, BZ, B.white);
for (const y of range(7, 9)) set(10, y, BZ, B.white);
for (const x of range(10, 12)) set(x, 11, BZ, B.white);
set(9, 14, BZ, B.lantern); set(6, 11, BZ, B.lantern); set(12, 9, BZ, B.hanging); set(9, 6, BZ, B.hanging); // tip lanterns

// ---------- WAYSTONE PLAZA beside the windmill door (5x5 x11..15, z9..13; centre 3x3 x12..14 z10..12 stays AIR) ----------
const PX = 13, PZ = 11;
for (let x = PX - 2; x <= PX + 2; x++) for (let z = PZ - 2; z <= PZ + 2; z++) {
  const centre = Math.abs(x - PX) <= 1 && Math.abs(z - PZ) <= 1;
  set(x, FLOOR, z, centre ? B.smooth : ((x + z) % 2 ? B.mossy : B.cobble));
}
for (const [x, z] of [[PX-2,PZ-2],[PX+2,PZ-2],[PX-2,PZ+2],[PX+2,PZ+2]]) { set(x, Y, z, OFENCE); set(x, Y + 1, z, B.lantern); }
sign(PX - 2, Y, PZ + 3, 'south', 'WAYSTONE\nCAMP #01B');
for (const z of range(PZ - 1, PZ + 1)) set(PX + 4, Y, z, log('z', 'stripped_oak_log')); // log bench facing the plaza

// ---------- FENCED VEGGIE GARDEN (x2..7, z9..15) ----------
for (const x of range(2, 7)) for (const z of [9, 15]) set(x, Y, z, OFENCE);
for (const z of range(9, 15)) for (const x of [2, 7]) set(x, Y, z, OFENCE);
set(7, Y, 12, gate('east'));
for (const x of range(3, 6)) for (const z of range(10, 14)) {
  if (z === 12 && (x === 4 || x === 5)) { set(x, FLOOR, z, B.water); continue; }
  set(x, FLOOR, z, B.farmland);
  set(x, Y, z, z <= 11 ? (x <= 4 ? B.carrots : B.potatoes) : z === 12 ? B.wheat : (x <= 4 ? B.beetroot : B.wheat));
}
for (const [x, z] of [[2,9],[7,9],[2,15],[7,15]]) set(x, Y + 1, z, B.lantern);

// ---------- COOK CORNER (east of the windmill) + CAMPFIRE NOOK (south-east) ----------
for (const x of range(14, 16)) for (const z of range(2, 3)) set(x, FLOOR, z, B.planks);
set(14, Y, 2, B.craft); set(15, Y, 2, blk('furnace', { 'minecraft:cardinal_direction': 'south' })); S.container('Furnace', 15, Y, 2);
set(16, Y, 2, blk('barrel', { facing_direction: 1, open_bit: 0 })); S.container('Barrel', 16, Y, 2); set(16, Y + 1, 2, B.lantern);
for (const x of range(13, 15)) for (const z of range(14, 16)) set(x, FLOOR, z, B.cobble);
set(14, Y, 15, B.campfire);
set(13, Y, 15, stairs('spruce_stairs', 'west')); set(15, Y, 15, stairs('spruce_stairs', 'east')); set(14, Y, 14, stairs('spruce_stairs', 'north'));

// ---------- connections, stair corners, write ----------
S.resolveConnections(new Set(['oak_log', 'stripped_oak_log', 'cobblestone', 'mossy_cobblestone', 'grass_block', 'oak_planks', 'white_wool', 'blue_wool',
  'smooth_stone', 'crafting_table', 'furnace', 'barrel', 'hay_block', 'dirt']));
console.log('stair corners set:', S.resolveStairCorners());
const file = path.join(OUT_DIR, `${NAME}.mcstructure`);
console.log('wrote', file, S.write(file), 'bytes');
