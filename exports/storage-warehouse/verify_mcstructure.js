// Read storage_warehouse.mcstructure back, check it, render top-down vs StorageMap.ps1, count materials.
const fs = require('fs');
const path = require('path');
const nbt = require('prismarine-nbt');
const { createCanvas } = require('@napi-rs/canvas');

const DIR = process.argv[2] || '/home/user/Buildmatica/exports/storage-warehouse';
const buf = fs.readFileSync(path.join(DIR, 'storage_warehouse.mcstructure'));
const root = nbt.simplify(nbt.parseUncompressed(buf, 'little'));

// ---- header checks ----
const [SX, SY, SZ] = root.size;
const st = root.structure;
const pal = st.palette.default.block_palette;
const L0 = st.block_indices[0], L1 = st.block_indices[1];
const report = [];
report.push(`format_version: ${root.format_version}`);
report.push(`size: [${root.size.join(', ')}]`);
report.push(`structure_world_origin: [${root.structure_world_origin.join(', ')}]`);
report.push(`first byte: 0x${buf[0].toString(16)} (0x0a = compound, no 8-byte header)`);
report.push(`block_indices: ${st.block_indices.length} layers, layer0 ${L0.length} (expected ${SX * SY * SZ}), layer1 all -1: ${L1.every(v => v === -1)}`);
report.push(`palette: ${pal.length} entries`);
for (const [i, p] of pal.entries()) report.push(`  [${i}] ${p.name} ${JSON.stringify(p.states)} v${p.version}`);
const posKeys = Object.keys(st.palette.default.block_position_data);
report.push(`block_position_data: ${posKeys.length} block entities`);

const at = (x, y, z) => pal[L0[(x * SY + y) * SZ + z]];
const nm = b => b.name.replace('minecraft:', '');

// ---- block entity checks ----
const ents = posKeys.map(k => ({ k: +k, d: st.palette.default.block_position_data[k].block_entity_data }));
const byId = {};
for (const e of ents) byId[e.d.id] = (byId[e.d.id] || 0) + 1;
report.push(`  by id: ${JSON.stringify(byId)}`);
let pairErr = 0;
for (const e of ents.filter(e => e.d.id === 'Chest')) {
  const p = ents.find(o => o.d.id === 'Chest' && o.d.x === e.d.pairx && o.d.z === e.d.pairz && o.d.y === e.d.y);
  if (!p || p.d.pairx !== e.d.x || p.d.pairz !== e.d.z || p.d.pairlead === e.d.pairlead) pairErr++;
  if (nm(at(e.d.x, e.d.y, e.d.z)) !== 'chest') pairErr++;
}
report.push(`  chest pairs consistent: ${pairErr === 0 ? 'yes' : pairErr + ' errors'}`);
const signs = ents.filter(e => e.d.id === 'Sign').sort((a, b) => a.d.x - b.d.x).map(e => `(${e.d.x},${e.d.y},${e.d.z}) "${e.d.FrontText.Text}"`);
report.push(`  signs west->east: ${signs.join(', ')}`);

// ---- reference grid: port of StorageMap.ps1 ----
const N = 31;
const g = Array.from({ length: N }, () => new Array(N));
for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
  let t = ((x * 7 + z * 13) % 11 === 0) ? 'cb' : 'yd';
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) t = ((x + z) % 3 === 0) ? 'mc' : 'ms';
  if (x === 0 || z === 0 || x === 30 || z === 30) t = 'wl';
  g[x][z] = t;
}
for (const i of [14, 15, 16]) { g[i][30] = 'gr'; g[0][i] = 'gr'; g[30][i] = 'gr'; }
for (let z = 23; z <= 29; z++) for (const x of [14, 15, 16]) g[x][z] = 'gr';
for (let x = 1; x <= 29; x++) for (const z of [14, 15, 16]) if (x <= 3 || x >= 27) g[x][z] = 'gr';
for (let z = 2; z <= 28; z++) for (const x of [2, 28]) g[x][z] = 'gr';
for (let x = 4; x <= 26; x++) for (let z = 4; z <= 22; z++) g[x][z] = (x === 4 || x === 26 || z === 4 || z === 22) ? 'cw' : 'fl';
for (const x of [4, 10, 15, 20, 26]) { g[x][4] = 'sp'; g[x][22] = 'sp'; }
for (const z of [9, 13, 17]) { g[4][z] = 'sp'; g[26][z] = 'sp'; }
for (const x of [7, 12, 18, 23]) { g[x][4] = 'gl'; g[x][22] = 'gl'; }
for (const z of [7, 11, 15, 19]) { g[4][z] = 'gl'; g[26][z] = 'gl'; }
g[14][22] = g[15][22] = g[16][22] = 'door';
for (let x = 5; x <= 25; x++) g[x][5] = 'ba';
for (let z = 7; z <= 18; z++) { g[5][z] = 'ch'; g[25][z] = 'ch'; }
for (const [a, b] of [[8, 9], [12, 13], [17, 18], [21, 22]]) { for (let z = 8; z <= 17; z++) { g[a][z] = 'ch'; g[b][z] = 'ch'; } g[a][18] = 'sign'; g[b][18] = 'sign'; }
for (const x of [5, 6, 7, 23, 24, 25]) g[x][21] = 'ba';
g[12][23] = 'sp'; g[18][23] = 'sp';
for (const z of [25, 28]) { g[13][z] = 'lp'; g[17][z] = 'lp'; }
for (const x of [5, 6, 7, 8, 9, 21, 22, 23, 24, 25]) g[x][23] = ['fw', 'fw2', 'fw3'][x % 3];
for (let x = 4; x <= 10; x++) for (let z = 25; z <= 27; z++) g[x][z] = 'log';
for (let x = 20; x <= 26; x++) for (let z = 25; z <= 27; z++) g[x][z] = ((x + z) % 4 === 0) ? 'ba' : 'hay';

// ---- classify each column of the structure (roof left out) ----
const ROOF = new Set(['dark_oak_stairs', 'dark_oak_slab', 'iron_chain']);
function topBlock(x, z) {
  for (let y = SY - 1; y >= 0; y--) {
    const b = at(x, y, z); const n = nm(b);
    if (n === 'air' || ROOF.has(n)) continue;
    if (y >= 7) continue; // gable fill + hanging lanterns belong to the roof
    return { b, n, y };
  }
}
function classify(x, z) {
  const col = y => nm(at(x, y, z));
  const y1 = col(1), y0 = col(0);
  if (y1 === 'cobblestone_wall') return 'wl';
  if (y1 === 'spruce_log') return 'sp';
  if (y1 === 'cobblestone' && [3, 4].some(y => col(y) === 'glass_pane')) return 'gl';
  if (y1 === 'cobblestone') return 'cw';
  if (y1 === 'air' && col(5) === 'spruce_log' && z === 22) return 'door';
  if (y1 === 'chest') return 'ch';
  if (y1 === 'barrel') return 'ba';
  if (y1 === 'hay_block') return 'hay';
  if (y1 === 'oak_log' || y1 === 'spruce_log') return 'log';
  if (y1 === 'standing_sign') return 'sign';
  if (y1 === 'spruce_fence') return 'lp';
  if (y1 === 'poppy') return 'fw';
  if (y1 === 'dandelion') return 'fw2';
  if (y1 === 'cornflower') return 'fw3';
  return { stone_bricks: 'yd', cobblestone: 'cb', mossy_stone_bricks: 'ms', mossy_cobblestone: 'mc', gravel: 'gr', spruce_planks: 'fl' }[y0] || '?' + y0;
}
// logs lying in the pile are axis x; posts are axis y
function classify2(x, z) {
  const b = at(x, 1, z);
  if ((nm(b) === 'oak_log' || nm(b) === 'spruce_log') && b.states.pillar_axis === 'x') return 'log';
  return classify(x, z);
}
const mine = Array.from({ length: N }, (_, x) => Array.from({ length: N }, (_, z) => classify2(x, z)));
const diffs = [];
for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (mine[x][z] !== g[x][z]) diffs.push(`(${x},${z}) map=${g[x][z]} build=${mine[x][z]}`);
report.push(`top-down plan vs StorageMap.ps1: ${N * N - diffs.length}/${N * N} squares match${diffs.length ? '\n  ' + diffs.join('\n  ') : ''}`);

// ---- render ----
const COL = { yd: '#8c8c8c', cb: '#7a7a7a', gr: '#a39e97', ms: '#6e7f5c', mc: '#5f7050', wl: '#5c5c5c', cw: '#55595f', sp: '#5a3d22', gl: '#cfe8f0', fl: '#b8925a', ch: '#a8742a', ba: '#8b5a2b', sign: '#fff6dc', door: '#f4f1ea', log: '#6b4a2b', hay: '#d6b13a', lp: '#ffd37a', fw: '#d94b4b', fw2: '#e8d23a', fw3: '#4f6fe0' };
// true block colours for the "highest block" view
const BCOL = { stone_bricks: '#7d7d7d', cobblestone: '#6f6f6f', mossy_stone_bricks: '#6a7a5c', mossy_cobblestone: '#5f7050', gravel: '#9a928c', spruce_planks: '#73532f', spruce_log: '#3d2a18', oak_log: '#9c7b4a', cobblestone_wall: '#626262', glass_pane: '#cfe8f0', chest: '#b07a2c', barrel: '#7a5530', spruce_slab: '#7a5a33', standing_sign: '#e8d2a0', spruce_fence: '#5a3d22', lantern: '#ffcf5a', hay_block: '#c9a227', grass_block: '#5d9b3a', poppy: '#d94b4b', dandelion: '#e8d23a', cornflower: '#4f6fe0' };
const C = 20, PAD = 30, TITLE = 50, GAP = 40;
const W = PAD * 2 + N * C * 3 + GAP * 2, H = TITLE + N * C + PAD * 2 + 20;
const cv = createCanvas(W, H); const ctx = cv.getContext('2d');
ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, W, H);
const panels = [
  ['Reference: StorageMap.ps1 grid', (x, z) => COL[g[x][z]]],
  ['Build: classified from .mcstructure', (x, z) => COL[mine[x][z]] || '#ff00ff'],
  ['Build: highest block (roof left out)', (x, z) => { const t = topBlock(x, z); return BCOL[t.n] || '#ff00ff'; }],
];
panels.forEach(([title, fn], p) => {
  const ox = PAD + p * (N * C + GAP), oy = TITLE + PAD;
  ctx.fillStyle = '#222'; ctx.font = 'bold 16px sans-serif'; ctx.fillText(title, ox, TITLE);
  for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
    ctx.fillStyle = fn(x, z); ctx.fillRect(ox + x * C, oy + z * C, C, C);
    ctx.strokeStyle = 'rgba(0,0,0,0.13)'; ctx.strokeRect(ox + x * C + 0.5, oy + z * C + 0.5, C - 1, C - 1);
    if (p === 1 && mine[x][z] !== g[x][z]) { ctx.strokeStyle = '#ff0000'; ctx.lineWidth = 2; ctx.strokeRect(ox + x * C + 1, oy + z * C + 1, C - 2, C - 2); ctx.lineWidth = 1; }
  }
});
ctx.fillStyle = '#444'; ctx.font = '13px sans-serif';
ctx.fillText(`North is up. ${N * N - diffs.length}/${N * N} squares match the reference (mismatches outlined red).`, PAD, H - 12);
fs.writeFileSync(path.join(DIR, 'topdown_compare.png'), cv.toBuffer('image/png'));

// ---- materials ----
const counts = {};
for (const i of L0) { const n = nm(pal[i]); if (n !== 'air') counts[n] = (counts[n] || 0) + 1; }
const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
const lines = ['Block,Count,Stacks of 64,Remainder'];
report.push('materials (Survival, stacks of 64):');
for (const [n, c] of rows) {
  const s = Math.floor(c / 64), r = c % 64;
  lines.push(`${n},${c},${s},${r}`);
  report.push(`  ${n.padEnd(20)} ${String(c).padStart(5)}  = ${s} stack${s === 1 ? '' : 's'} + ${r}`);
}
report.push(`  total blocks: ${rows.reduce((a, [, c]) => a + c, 0)}`);
fs.writeFileSync(path.join(DIR, 'materials.csv'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(DIR, 'verify_report.txt'), report.join('\n') + '\n');
console.log(report.join('\n'));
