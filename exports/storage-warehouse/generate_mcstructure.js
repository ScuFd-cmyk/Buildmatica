// Storage Warehouse -> Bedrock .mcstructure (little-endian NBT, no header)
const fs = require('fs');
const path = require('path');
const nbt = require('prismarine-nbt');

const OUT_DIR = process.argv[2] || '/home/user/Buildmatica/exports/storage-warehouse';
fs.mkdirSync(OUT_DIR, { recursive: true });

const BS = require('./node_modules/minecraft-data/minecraft-data/data/bedrock/1.26.60/blockStates.json');
const SX = 31, SY = 20, SZ = 31;

// ---------- block-state validation against Mojang data ----------
const byName = new Map();
for (const b of BS) { if (!byName.has(b.name)) byName.set(b.name, []); byName.get(b.name).push(b); }
function blk(name, states = {}) {
  const list = byName.get(name);
  if (!list) throw new Error('unknown block ' + name);
  const proto = list[0];
  const full = {};
  for (const [k, v] of Object.entries(proto.states)) {
    full[k] = { type: v.type, value: k in states ? states[k] : v.value };
  }
  for (const k of Object.keys(states)) if (!(k in proto.states)) throw new Error(`${name}: no state ${k}`);
  const ok = list.some(e => Object.entries(full).every(([k, v]) => e.states[k].value === v.value));
  if (!ok) throw new Error(`${name}: invalid state combo ${JSON.stringify(states)}`);
  return { name, states: full, version: proto.version };
}
const key = b => b.name + JSON.stringify(Object.entries(b.states).map(([k, v]) => [k, v.value]).sort());

// ---------- world grid ----------
const grid = new Array(SX * SY * SZ).fill(null);
const be = new Map(); // index -> block entity data
const idx = (x, y, z) => (x * SY + y) * SZ + z;
const inb = (x, y, z) => x >= 0 && x < SX && y >= 0 && y < SY && z >= 0 && z < SZ;
const set = (x, y, z, b) => { if (!inb(x, y, z)) throw new Error(`out of bounds ${x},${y},${z}`); grid[idx(x, y, z)] = b; };
const get = (x, y, z) => inb(x, y, z) ? grid[idx(x, y, z)] : null;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const AIR = blk('air');
// simple blocks
const B = {
  stone_bricks: blk('stone_bricks'), cobblestone: blk('cobblestone'),
  mossy_stone_bricks: blk('mossy_stone_bricks'), mossy_cobblestone: blk('mossy_cobblestone'),
  gravel: blk('gravel'), spruce_planks: blk('spruce_planks'), grass_block: blk('grass_block'),
  poppy: blk('poppy'), dandelion: blk('dandelion'), cornflower: blk('cornflower'),
};
const log = (wood, axis) => blk(`${wood}_log`, { pillar_axis: axis });
const lantern = (hanging) => blk('lantern', { hanging: hanging ? 1 : 0 });
const slab = (wood) => blk(`${wood}_slab`, { 'minecraft:vertical_half': 'bottom' });
const barrel = (facing) => blk('barrel', { facing_direction: facing, open_bit: 0 }); // 0 down 1 up 2 N 3 S 4 W 5 E
const chest = (dir) => blk('chest', { 'minecraft:cardinal_direction': dir });
const stairs = (weirdo) => blk('dark_oak_stairs', { weirdo_direction: weirdo, upside_down_bit: 0, 'minecraft:corner': 'none' }); // 0 E 1 W 2 S 3 N (ascending toward)
const PLACEHOLDER_WALL = { name: 'cobblestone_wall', pending: true };
const PLACEHOLDER_FENCE = { name: 'spruce_fence', pending: true };
const PLACEHOLDER_PANE = { name: 'glass_pane', pending: true };

// ---------- GROUND (y=0) ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  let b = ((x * 7 + z * 13) % 11 === 0) ? B.cobblestone : B.stone_bricks;
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) b = ((x + z) % 3 === 0) ? B.mossy_cobblestone : B.mossy_stone_bricks;
  set(x, 0, z, b);
}
for (const x of range(14, 16)) for (const z of range(23, 30)) set(x, 0, z, B.gravel);
for (const x of [2, 28]) for (const z of range(2, 28)) set(x, 0, z, B.gravel);
for (const z of range(14, 16)) for (const x of [...range(0, 3), ...range(27, 30)]) set(x, 0, z, B.gravel);
for (const x of range(5, 25)) for (const z of range(5, 21)) set(x, 0, z, B.spruce_planks);

// ---------- LOW EDGE WALL (y=1) ----------
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  if (!(x === 0 || z === 0 || x === 30 || z === 30)) continue;
  if (z === 30 && x >= 14 && x <= 16) continue;
  if ((x === 0 || x === 30) && z >= 14 && z <= 16) continue;
  set(x, 1, z, PLACEHOLDER_WALL);
}

// ---------- STORAGE HALL ----------
const posts = [[4,4],[10,4],[15,4],[20,4],[26,4],[4,22],[10,22],[20,22],[26,22],[4,9],[4,13],[4,17],[26,9],[26,13],[26,17]];
const isWall = (x, z) => (x >= 4 && x <= 26 && (z === 4 || z === 22)) || (z >= 4 && z <= 22 && (x === 4 || x === 26));
for (let x = 4; x <= 26; x++) for (let z = 4; z <= 22; z++) {
  if (!isWall(x, z)) continue;
  set(x, 1, z, B.cobblestone);
  for (let y = 2; y <= 6; y++) set(x, y, z, B.spruce_planks);
}
for (const [x, z] of posts) for (let y = 1; y <= 6; y++) set(x, y, z, log('spruce', 'y'));
for (const x of [7, 12, 18, 23]) for (const z of [4, 22]) for (const y of [3, 4]) set(x, y, z, PLACEHOLDER_PANE);
for (const z of [7, 11, 15, 19]) for (const x of [4, 26]) for (const y of [3, 4]) set(x, y, z, PLACEHOLDER_PANE);
// entrance
for (const x of range(14, 16)) { for (let y = 1; y <= 4; y++) set(x, y, 22, AIR); set(x, 5, 22, log('spruce', 'x')); }

// roof: x 3..27, stairs rise 1 per block inward from y7, ridge slab at x15, z 3..23
const roofY = x => 7 + Math.min(x - 3, 27 - x);
for (let z = 3; z <= 23; z++) {
  for (let x = 3; x <= 27; x++) {
    if (x === 15) set(x, roofY(x), z, slab('dark_oak'));
    else set(x, roofY(x), z, stairs(x < 15 ? 0 : 1));
  }
}
// gable ends
for (const z of [4, 22]) {
  for (let x = 4; x <= 26; x++) for (let y = 7; y < roofY(x); y++) set(x, y, z, B.spruce_planks);
  set(15, 16, z, PLACEHOLDER_PANE);
}
// chain lanterns along center aisle
const lanternZ = [7, 11, 15, 19];
for (const z of lanternZ) {
  for (let y = 9; y <= 18; y++) set(15, y, z, blk('iron_chain', { pillar_axis: 'y' }));
  set(15, 8, z, lantern(true));
}

// ---------- INSIDE ----------
const containerBE = (id, x, y, z, extra = {}) => be.set(idx(x, y, z), { id, x, y, z, extra });
for (const x of range(5, 25)) for (const y of [1, 2]) { set(x, y, 5, barrel(3)); containerBE('Barrel', x, y, 5); }
function chestColumn(x, z0, z1, dir) {
  for (let z = z0; z <= z1; z += 2) for (const y of [1, 2]) {
    set(x, y, z, chest(dir)); set(x, y, z + 1, chest(dir));
    containerBE('Chest', x, y, z, { pairx: x, pairz: z + 1, pairlead: 1 });
    containerBE('Chest', x, y, z + 1, { pairx: x, pairz: z, pairlead: 0 });
  }
}
chestColumn(5, 7, 18, 'east');
chestColumn(25, 7, 18, 'west');
const islands = [[8, 9], [12, 13], [17, 18], [21, 22]];
const labels = ['Wood', 'Stone', 'Ores', 'Food', 'Mob Drops', 'Tools', 'Building', 'Misc'];
let li = 0;
for (const [w, e] of islands) {
  chestColumn(w, 8, 17, 'west');
  chestColumn(e, 8, 17, 'east');
  for (const x of [w, e]) {
    for (let z = 8; z <= 17; z++) set(x, 3, z, slab('spruce'));
    set(x, 1, 18, blk('standing_sign', { ground_sign_direction: 0 })); // 0 = faces south
    be.set(idx(x, 1, 18), { id: 'Sign', x, y: 1, z: 18, text: labels[li++] });
  }
}
for (const x of [5, 6, 7, 23, 24, 25]) for (const y of [1, 2]) { set(x, y, 21, barrel(2)); containerBE('Barrel', x, y, 21); }

// ---------- OUTSIDE ----------
for (const x of [12, 18]) for (let y = 1; y <= 4; y++) set(x, y, 23, log('spruce', 'y'));
for (const x of range(12, 18)) for (const z of [23, 24]) set(x, 5, z, slab('dark_oak'));
set(15, 4, 23, lantern(true));
for (const [x, z] of [[13, 25], [17, 25], [13, 28], [17, 28]]) { set(x, 1, z, PLACEHOLDER_FENCE); set(x, 2, z, PLACEHOLDER_FENCE); set(x, 3, z, lantern(false)); }
for (const x of [...range(5, 9), ...range(21, 25)]) {
  set(x, 0, 23, B.grass_block);
  set(x, 1, 23, [B.poppy, B.dandelion, B.cornflower][x % 3]);
}
for (const x of range(4, 10)) for (const z of range(25, 27)) {
  const h = z === 26 ? 3 : 2;
  for (let y = 1; y <= h; y++) set(x, y, z, log((x + y + z) % 2 === 0 ? 'oak' : 'spruce', 'x'));
}
for (const x of range(20, 26)) for (const z of range(25, 27)) for (const y of [1, 2]) {
  if ((x + z) % 4 === 0) { set(x, y, z, barrel(1)); containerBE('Barrel', x, y, z); }
  else set(x, y, z, blk('hay_block', { pillar_axis: 'y', deprecated: 0 }));
}

// ---------- resolve connections (walls, fences, panes) ----------
const SOLID = new Set(['stone_bricks','cobblestone','mossy_stone_bricks','mossy_cobblestone','gravel','spruce_planks','grass_block','spruce_log','oak_log','hay_block','barrel']);
const nameOf = b => b ? b.name : null;
const DIRS = [['north', 0, -1], ['south', 0, 1], ['west', -1, 0], ['east', 1, 0]];
for (let x = 0; x < SX; x++) for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) {
  const b = get(x, y, z);
  if (!b || !b.pending) continue;
  const conn = {};
  for (const [d, dx, dz] of DIRS) {
    const n = nameOf(get(x + dx, y, z + dz));
    if (b.name === 'cobblestone_wall') conn[d] = n === 'cobblestone_wall' || SOLID.has(n);
    if (b.name === 'spruce_fence') conn[d] = n === 'spruce_fence' || SOLID.has(n);
    if (b.name === 'glass_pane') conn[d] = n === 'glass_pane' || SOLID.has(n);
  }
  if (b.name === 'cobblestone_wall') {
    const above = get(x, y + 1, z);
    const straight = (conn.north && conn.south && !conn.east && !conn.west) || (conn.east && conn.west && !conn.north && !conn.south);
    const s = {};
    for (const [d] of DIRS) s['wall_connection_type_' + d] = conn[d] ? (above ? 'tall' : 'short') : 'none';
    s.wall_post_bit = (straight && !above) ? 0 : 1;
    grid[idx(x, y, z)] = blk('cobblestone_wall', s);
  } else {
    const s = {};
    for (const [d] of DIRS) s['minecraft:connection_' + d] = conn[d] ? 1 : 0;
    grid[idx(x, y, z)] = blk(b.name, s);
  }
}

// ---------- NBT ----------
const palette = [], palIndex = new Map();
const indices = grid.map(b => {
  b = b || AIR;
  const k = key(b);
  if (!palIndex.has(k)) { palIndex.set(k, palette.length); palette.push(b); }
  return palIndex.get(k);
});
const T = {
  byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }),
  str: v => ({ type: 'string', value: v }), list: (type, value) => ({ type: 'list', value: { type, value } }),
  comp: v => ({ type: 'compound', value: v }),
};
const textBlock = (text) => ({
  Text: T.str(text), TextOwner: T.str(''), SignTextColor: T.int(-16777216),
  IgnoreLighting: T.byte(0), HideGlowOutline: T.byte(0), PersistFormatting: T.byte(1),
});
const posData = {};
for (const [i, e] of be) {
  const d = { id: T.str(e.id), isMovable: T.byte(1), x: T.int(e.x), y: T.int(e.y), z: T.int(e.z) };
  if (e.id === 'Chest' || e.id === 'Barrel') {
    d.Items = T.list('compound', []); d.Findable = T.byte(0);
    if (e.extra.pairx !== undefined) { d.pairx = T.int(e.extra.pairx); d.pairz = T.int(e.extra.pairz); d.pairlead = T.byte(e.extra.pairlead); }
  }
  if (e.id === 'Sign') { d.FrontText = T.comp(textBlock(e.text)); d.BackText = T.comp(textBlock('')); d.IsWaxed = T.byte(0); }
  posData[String(i)] = T.comp({ block_entity_data: T.comp(d) });
}
const root = {
  type: 'compound', name: '', value: {
    format_version: T.int(1),
    size: T.list('int', [SX, SY, SZ]),
    structure: T.comp({
      block_indices: T.list('list', [{ type: 'int', value: indices }, { type: 'int', value: indices.map(() => -1) }]),
      entities: T.list('compound', []),
      palette: T.comp({ default: T.comp({
        block_palette: T.list('compound', palette.map(p => ({
          name: T.str('minecraft:' + p.name),
          states: T.comp(Object.fromEntries(Object.entries(p.states).map(([k, v]) => [k, { type: v.type, value: v.value }]))),
          version: T.int(p.version),
        }))),
        block_position_data: T.comp(posData),
      }) }),
    }),
    structure_world_origin: T.list('int', [0, 0, 0]),
  },
};
const file = path.join(OUT_DIR, 'storage_warehouse.mcstructure');
fs.writeFileSync(file, nbt.writeUncompressed(root, 'little'));
console.log('wrote', file, fs.statSync(file).size, 'bytes');
