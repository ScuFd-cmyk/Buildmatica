// Shared Bedrock .mcstructure builder: validated block states, grid, connections, LE NBT writer.
const fs = require('fs');
const nbt = require('prismarine-nbt');
const BS = require('./node_modules/minecraft-data/minecraft-data/data/bedrock/1.26.60/blockStates.json');

const byName = new Map();
for (const b of BS) { if (!byName.has(b.name)) byName.set(b.name, []); byName.get(b.name).push(b); }

function blk(name, states = {}) {
  const list = byName.get(name);
  if (!list) throw new Error('unknown block ' + name);
  const proto = list[0];
  for (const k of Object.keys(states)) if (!(k in proto.states)) throw new Error(`${name}: no state ${k}`);
  const full = {};
  for (const [k, v] of Object.entries(proto.states)) full[k] = { type: v.type, value: k in states ? states[k] : v.value };
  const ok = list.some(e => Object.entries(full).every(([k, v]) => e.states[k].value === v.value));
  if (!ok) throw new Error(`${name}: invalid state combo ${JSON.stringify(states)}`);
  return { name, states: full, version: proto.version };
}
const keyOf = b => b.name + JSON.stringify(Object.entries(b.states).map(([k, v]) => [k, v.value]).sort());
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

class Structure {
  constructor(SX, SY, SZ) {
    Object.assign(this, { SX, SY, SZ });
    this.grid = new Array(SX * SY * SZ).fill(null);
    this.be = new Map();
    this.AIR = blk('air');
    this.voids = new Set();
  }
  idx(x, y, z) { return (x * this.SY + y) * this.SZ + z; }
  inb(x, y, z) { return x >= 0 && x < this.SX && y >= 0 && y < this.SY && z >= 0 && z < this.SZ; }
  set(x, y, z, b) { if (!this.inb(x, y, z)) throw new Error(`out of bounds ${x},${y},${z}`); const i = this.idx(x, y, z); this.grid[i] = b; this.be.delete(i); this.voids.delete(i); }
  clear(x, y, z) { this.set(x, y, z, this.AIR); this.be.delete(this.idx(x, y, z)); }
  // structure void: written as index -1, so loading keeps whatever the world already has in that cell
  void(x, y, z) { this.set(x, y, z, this.AIR); this.voids.add(this.idx(x, y, z)); }
  get(x, y, z) { return this.inb(x, y, z) ? this.grid[this.idx(x, y, z)] : null; }
  // copy a box (x0..x0+w-1, all y, z0..z0+d-1) into a new Structure: blocks, voids and block entities (coords made local)
  slice(x0, z0, w, d) {
    const R = new Structure(w, this.SY, d);
    for (let x = 0; x < w; x++) for (let y = 0; y < this.SY; y++) for (let z = 0; z < d; z++) {
      const i = this.idx(x0 + x, y, z0 + z), j = R.idx(x, y, z);
      R.grid[j] = this.grid[i];
      if (this.voids.has(i)) R.voids.add(j);
      const e = this.be.get(i);
      if (e) {
        const c = { ...e, x, y, z };
        if (e.pairx !== undefined) {
          c.pairx = e.pairx - x0; c.pairz = e.pairz - z0;
          if (c.pairx < 0 || c.pairx >= w || c.pairz < 0 || c.pairz >= d) throw new Error(`double chest split by module edge at ${x0 + x},${y},${z0 + z}`);
        }
        R.be.set(j, c);
      }
    }
    return R;
  }
  entity(x, y, z, data) { this.be.set(this.idx(x, y, z), { x, y, z, ...data }); }
  container(id, x, y, z, extra = {}) { this.entity(x, y, z, { id, kind: 'container', ...extra }); }
  sign(x, y, z, text) { this.entity(x, y, z, { id: 'Sign', kind: 'sign', text }); }
  // chests along z in pairs starting at z0 (z0+z0+1, ...), y list
  chestPairsZ(x, z0, z1, ys, dir) {
    const chest = blk('chest', { 'minecraft:cardinal_direction': dir });
    for (let z = z0; z <= z1; z += 2) for (const y of ys) {
      this.set(x, y, z, chest); this.set(x, y, z + 1, chest);
      this.container('Chest', x, y, z, { pairx: x, pairz: z + 1, pairlead: 1 });
      this.container('Chest', x, y, z + 1, { pairx: x, pairz: z, pairlead: 0 });
    }
  }
  // resolve wall / fence / pane / bars connections for placeholders {name, pending:true}
  resolveConnections(solid) {
    const DIRS = [['north', 0, -1], ['south', 0, 1], ['west', -1, 0], ['east', 1, 0]];
    const CONNECTS = { cobblestone_wall: ['cobblestone_wall', 'stone_brick_wall'], stone_brick_wall: ['cobblestone_wall', 'stone_brick_wall'], spruce_fence: ['spruce_fence', 'oak_fence', 'fence_gate', 'spruce_fence_gate'], oak_fence: ['oak_fence', 'spruce_fence', 'fence_gate', 'spruce_fence_gate'], glass_pane: ['glass_pane', 'iron_bars', 'purple_stained_glass_pane'], iron_bars: ['glass_pane', 'iron_bars', 'purple_stained_glass_pane'], purple_stained_glass_pane: ['glass_pane', 'iron_bars', 'purple_stained_glass_pane'] };
    for (let x = 0; x < this.SX; x++) for (let y = 0; y < this.SY; y++) for (let z = 0; z < this.SZ; z++) {
      const b = this.get(x, y, z);
      if (!b || !b.pending) continue;
      const conn = {};
      for (const [d, dx, dz] of DIRS) {
        const n = this.get(x + dx, y, z + dz); const nn = n && (n.pending ? n.name : n.name);
        const list = CONNECTS[b.name]; // walls not listed connect to any other *_wall
        conn[d] = !!nn && ((list ? list.includes(nn) : (b.name.endsWith('_wall') && nn.endsWith('_wall'))) || solid.has(nn));
      }
      if (b.name.endsWith('_wall')) {
        const above = this.get(x, y + 1, z); const hasAbove = above && above.name !== 'air';
        const straight = (conn.north && conn.south && !conn.east && !conn.west) || (conn.east && conn.west && !conn.north && !conn.south);
        const s = {};
        for (const [d] of DIRS) s['wall_connection_type_' + d] = conn[d] ? (hasAbove ? 'tall' : 'short') : 'none';
        s.wall_post_bit = (straight && !hasAbove) ? 0 : 1;
        this.grid[this.idx(x, y, z)] = blk(b.name, s);
      } else {
        const s = {};
        for (const [d] of DIRS) s['minecraft:connection_' + d] = conn[d] ? 1 : 0;
        this.grid[this.idx(x, y, z)] = blk(b.name, s);
      }
    }
  }
  // Stair corner shapes, same rule as the game (StairBlock.getStairsShape): look at the stair behind
  // (on the tall side) for outer corners, then in front for inner corners. weirdo_direction = side of the tall back.
  resolveStairCorners() {
    const W2D = ['east', 'west', 'south', 'north'];
    const V = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] };
    const CW = { north: 'east', east: 'south', south: 'west', west: 'north' };
    const CCW = { north: 'west', west: 'south', south: 'east', east: 'north' };
    const OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
    const axis = d => (d === 'east' || d === 'west') ? 'x' : 'z';
    const isSt = b => b && b.name.endsWith('_stairs');
    const fac = b => W2D[b.states.weirdo_direction.value];
    const half = b => b.states.upside_down_bit.value;
    const at = (x, y, z, d) => this.get(x + V[d][0], y, z + V[d][1]);
    const canTake = (b, x, y, z, d) => { const n = at(x, y, z, d); return !(isSt(n) && fac(n) === fac(b) && half(n) === half(b)); };
    const shapes = [];
    for (let x = 0; x < this.SX; x++) for (let y = 0; y < this.SY; y++) for (let z = 0; z < this.SZ; z++) {
      const b = this.get(x, y, z); if (!isSt(b)) continue;
      const f = fac(b); let shape = 'none';
      const back = at(x, y, z, f);
      if (isSt(back) && half(back) === half(b) && axis(fac(back)) !== axis(f) && canTake(b, x, y, z, OPP[fac(back)])) {
        shape = fac(back) === CCW[f] ? 'outer_left' : 'outer_right';
      } else {
        const front = at(x, y, z, OPP[f]);
        if (isSt(front) && half(front) === half(b) && axis(fac(front)) !== axis(f) && canTake(b, x, y, z, fac(front))) {
          shape = fac(front) === CCW[f] ? 'inner_left' : 'inner_right';
        }
      }
      if (shape !== 'none') shapes.push([x, y, z, b, shape]);
    }
    for (const [x, y, z, b, shape] of shapes) {
      const s = Object.fromEntries(Object.entries(b.states).map(([k, v]) => [k, v.value]));
      s['minecraft:corner'] = shape;
      this.grid[this.idx(x, y, z)] = blk(b.name, s);
    }
    return shapes.length;
  }
  write(file) {
    const palette = [], palIndex = new Map();
    const indices = this.grid.map((b, i) => {
      if (this.voids.has(i)) return -1;
      b = b || this.AIR;
      if (b.pending) throw new Error('unresolved placeholder ' + b.name);
      const k = keyOf(b);
      if (!palIndex.has(k)) { palIndex.set(k, palette.length); palette.push(b); }
      return palIndex.get(k);
    });
    const T = {
      byte: v => ({ type: 'byte', value: v }), int: v => ({ type: 'int', value: v }), short: v => ({ type: 'short', value: v }),
      str: v => ({ type: 'string', value: v }), list: (type, value) => ({ type: 'list', value: { type, value } }),
      comp: v => ({ type: 'compound', value: v }),
    };
    const textBlock = text => ({
      Text: T.str(text), TextOwner: T.str(''), SignTextColor: T.int(-16777216),
      IgnoreLighting: T.byte(0), HideGlowOutline: T.byte(0), PersistFormatting: T.byte(1),
    });
    const posData = {};
    for (const [i, e] of this.be) {
      const d = { id: T.str(e.id), isMovable: T.byte(1), x: T.int(e.x), y: T.int(e.y), z: T.int(e.z) };
      if (e.kind === 'container') {
        d.Items = T.list('compound', []);
        if (e.id === 'Chest' || e.id === 'Barrel') d.Findable = T.byte(0);
        if (e.pairx !== undefined) { d.pairx = T.int(e.pairx); d.pairz = T.int(e.pairz); d.pairlead = T.byte(e.pairlead); }
        if (e.id === 'Hopper') d.TransferCooldown = T.int(0);
        if (e.id === 'Furnace' || e.id === 'BlastFurnace' || e.id === 'Smoker') {
          d.BurnTime = T.short(0); d.CookTime = T.short(0); d.BurnDuration = T.short(0); d.StoredXPInt = T.int(0);
        }
      }
      if (e.nbt) Object.assign(d, e.nbt);
      if (e.kind === 'sign') { d.FrontText = T.comp(textBlock(e.text)); d.BackText = T.comp(textBlock('')); d.IsWaxed = T.byte(0); }
      posData[String(i)] = T.comp({ block_entity_data: T.comp(d) });
    }
    const root = {
      type: 'compound', name: '', value: {
        format_version: T.int(1),
        size: T.list('int', [this.SX, this.SY, this.SZ]),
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
    fs.writeFileSync(file, nbt.writeUncompressed(root, 'little'));
    return fs.statSync(file).size;
  }
}

// Read a .mcstructure back (independent of the writer's in-memory state)
function readMcstructure(file) {
  const root = nbt.simplify(nbt.parseUncompressed(fs.readFileSync(file), 'little'));
  const [SX, SY, SZ] = root.size;
  const st = root.structure, pal = st.palette.default.block_palette, L0 = st.block_indices[0];
  const VOIDP = { name: 'minecraft:air', states: {}, void: true };
  const at = (x, y, z) => { const i = L0[(x * SY + y) * SZ + z]; return i < 0 ? VOIDP : pal[i]; };
  const isVoid = (x, y, z) => L0[(x * SY + y) * SZ + z] < 0;
  const bpd = st.palette.default.block_position_data;
  const ents = Object.keys(bpd).map(k => bpd[k].block_entity_data);
  return { root, SX, SY, SZ, st, pal, L0, at, isVoid, ents, firstByte: fs.readFileSync(file)[0] };
}

module.exports = { blk, range, Structure, readMcstructure };
