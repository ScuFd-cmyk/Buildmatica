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
  }
  idx(x, y, z) { return (x * this.SY + y) * this.SZ + z; }
  inb(x, y, z) { return x >= 0 && x < this.SX && y >= 0 && y < this.SY && z >= 0 && z < this.SZ; }
  set(x, y, z, b) { if (!this.inb(x, y, z)) throw new Error(`out of bounds ${x},${y},${z}`); const i = this.idx(x, y, z); this.grid[i] = b; this.be.delete(i); }
  clear(x, y, z) { this.set(x, y, z, this.AIR); this.be.delete(this.idx(x, y, z)); }
  get(x, y, z) { return this.inb(x, y, z) ? this.grid[this.idx(x, y, z)] : null; }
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
    const CONNECTS = { cobblestone_wall: ['cobblestone_wall'], spruce_fence: ['spruce_fence', 'oak_fence'], oak_fence: ['oak_fence', 'spruce_fence'], glass_pane: ['glass_pane', 'iron_bars'], iron_bars: ['glass_pane', 'iron_bars'] };
    for (let x = 0; x < this.SX; x++) for (let y = 0; y < this.SY; y++) for (let z = 0; z < this.SZ; z++) {
      const b = this.get(x, y, z);
      if (!b || !b.pending) continue;
      const conn = {};
      for (const [d, dx, dz] of DIRS) {
        const n = this.get(x + dx, y, z + dz); const nn = n && (n.pending ? n.name : n.name);
        conn[d] = !!nn && (CONNECTS[b.name].includes(nn) || solid.has(nn));
      }
      if (b.name === 'cobblestone_wall') {
        const above = this.get(x, y + 1, z); const hasAbove = above && above.name !== 'air';
        const straight = (conn.north && conn.south && !conn.east && !conn.west) || (conn.east && conn.west && !conn.north && !conn.south);
        const s = {};
        for (const [d] of DIRS) s['wall_connection_type_' + d] = conn[d] ? (hasAbove ? 'tall' : 'short') : 'none';
        s.wall_post_bit = (straight && !hasAbove) ? 0 : 1;
        this.grid[this.idx(x, y, z)] = blk('cobblestone_wall', s);
      } else {
        const s = {};
        for (const [d] of DIRS) s['minecraft:connection_' + d] = conn[d] ? 1 : 0;
        this.grid[this.idx(x, y, z)] = blk(b.name, s);
      }
    }
  }
  write(file) {
    const palette = [], palIndex = new Map();
    const indices = this.grid.map(b => {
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
  const at = (x, y, z) => pal[L0[(x * SY + y) * SZ + z]];
  const bpd = st.palette.default.block_position_data;
  const ents = Object.keys(bpd).map(k => bpd[k].block_entity_data);
  return { root, SX, SY, SZ, st, pal, L0, at, ents, firstByte: fs.readFileSync(file)[0] };
}

module.exports = { blk, range, Structure, readMcstructure };
