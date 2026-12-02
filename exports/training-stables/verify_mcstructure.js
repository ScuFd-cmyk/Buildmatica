// Verify training_stables.mcstructure: header, palette, entities, top-down vs TrainingStablesMap.ps1, materials.
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const { readMcstructure } = require('./mcslib');

const DIR = process.argv[2] || '/home/user/Buildmatica/exports/training-stables';
const R = readMcstructure(path.join(DIR, 'training_stables.mcstructure'));
const { root, SX, SY, SZ, st, pal, L0, at, ents } = R;
const nm = b => b.name.replace('minecraft:', '');
const out = [];
out.push(`format_version: ${root.format_version}`);
out.push(`size: [${root.size.join(', ')}]`);
out.push(`structure_world_origin: [${root.structure_world_origin.join(', ')}]`);
out.push(`first byte: 0x${R.firstByte.toString(16)} (0x0a = compound, no 8-byte header)`);
out.push(`block_indices: ${st.block_indices.length} layers, layer0 ${L0.length} (expected ${SX * SY * SZ}), layer1 all -1: ${st.block_indices[1].every(v => v === -1)}`);
out.push(`palette: ${pal.length} entries`);
for (const [i, p] of pal.entries()) out.push(`  [${i}] ${p.name} ${JSON.stringify(p.states)} v${p.version}`);
out.push(`block_position_data: ${ents.length} block entities ${JSON.stringify(ents.map(e => `${e.id}@${e.x},${e.y},${e.z}`))}`);
out.push(`  every barrel has its entity: ${(() => { let bad = 0; for (let x = 0; x < SX; x++) for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) if (nm(at(x, y, z)) === 'barrel' && !ents.some(e => e.x === x && e.y === y && e.z === z && e.id === 'Barrel')) bad++; return bad === 0 && ents.every(e => nm(at(e.x, e.y, e.z)) === 'barrel') ? 'yes' : bad + ' problems'; })()}`);
out.push(`entities: ${st.entities.length} (brief: no entities)`);
const spot = [];
const chk = (label, ok) => spot.push(`  ${ok ? 'OK ' : 'BAD'} ${label}`);
const s = (x, y, z) => at(x, y, z).states;
// closed areas: flood fill at y1 from inside; must not leave the box
function closed(bar, sx, sz, x0, x1, z0, z1) {
  const seen = new Set([sx + ',' + sz]), q = [[sx, sz]]; let escaped = false;
  while (q.length) { const [x, z] = q.pop();
    if (x < x0 || x > x1 || z < z0 || z > z1) { escaped = true; break; }
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, nz = z + dz, k = nx + ',' + nz;
      if (seen.has(k) || bar.has(nm(at(nx, 1, nz)))) continue; seen.add(k); q.push([nx, nz]); } }
  return { escaped, cells: seen.size };
}
const STALL_BAR = new Set(['spruce_fence', 'spruce_fence_gate', 'cobblestone', 'spruce_log']);
for (const [label, sx, sz, x0, x1, z0, z1, gx, gz, gd] of [
  ['stall NW', 4, 4, 3, 4, 3, 5, 5, 4, 'east'], ['stall SW', 4, 8, 3, 4, 7, 9, 5, 8, 'east'],
  ['stall NE', 10, 4, 10, 11, 3, 5, 9, 4, 'west'], ['stall SE', 10, 8, 10, 11, 7, 9, 9, 8, 'west']]) {
  const r = closed(STALL_BAR, sx, sz, x0, x1, z0, z1);
  const g = at(gx, 1, gz);
  chk(`${label} fully closed (${r.cells} cells inside), gate (${gx},${gz}) spruce, faces ${gd} toward the aisle, closed`, !r.escaped && nm(g) === 'spruce_fence_gate' && g.states['minecraft:cardinal_direction'] === gd && g.states.open_bit === 0);
}
const OAK_BAR = new Set(['oak_fence', 'fence_gate']);
const perim = (x0, x1, z0, z1) => { const bad = []; for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
  if (!(x === x0 || x === x1 || z === z0 || z === z1)) continue; const n = nm(at(x, 1, z)); if (!OAK_BAR.has(n)) bad.push(`(${x},${z})=${n}`); } return bad; };
for (const [label, x0, x1, gx, gd] of [['sparring ring', 2, 13, 13, 'east'], ['horse paddock', 17, 28, 17, 'west']]) {
  const pb = perim(x0, x1, 18, 28), r = closed(OAK_BAR, x0 + 2, 24, x0 + 1, x1 - 1, 19, 27), g = at(gx, 1, 22);
  chk(`${label} fully closed: perimeter all oak fence/gate (${pb.length ? 'gaps ' + pb.join(' ') : 'no gaps'}), flood fill stays in (${r.cells} cells); gate (${gx},22) faces ${gd}, closed`,
    !r.escaped && pb.length === 0 && nm(g) === 'fence_gate' && g.states['minecraft:cardinal_direction'] === gd && g.states.open_bit === 0);
}
chk('3 targets: hay bale y1 + target y2 at (19,4) (22,4) (25,4)', [19, 22, 25].every(x => nm(at(x, 1, 4)) === 'hay_block' && nm(at(x, 2, 4)) === 'target'));
chk('3 dummies: spruce fence / hay / carved pumpkin facing south at (5,21) (8,21) (11,21)', [5, 8, 11].every(x => nm(at(x, 1, 21)) === 'spruce_fence' && nm(at(x, 2, 21)) === 'hay_block' && nm(at(x, 3, 21)) === 'carved_pumpkin' && s(x, 3, 21)['minecraft:cardinal_direction'] === 'south'));
chk('stable doorway x6..8, z12 open y1..3, spruce log lintel y4', [6, 7, 8].every(x => [1, 2, 3].every(y => nm(at(x, y, 12)) === 'air') && nm(at(x, 4, 12)) === 'spruce_log'));
const gap = [];
for (let x = 1; x <= 13; x++) { const y = 4 + Math.min(x - 1, 13 - x); if (x >= 2 && x <= 12 && x !== 7) { /* stair must sit directly on the wall or gable/plank under it at x2,x12 */ } }
chk('roof row x2 / x12 sits right on the wall (y5 stair over y4 wall, no gap)', [2, 12].every(x => [...Array(11)].every((_, i) => nm(at(x, 5, 2 + i)) === 'dark_oak_stairs' && nm(at(x, 4, 2 + i)) !== 'air')));
chk('ridge slabs x7 y10 for z1..13; gable windows (7,8,2) (7,8,12)', [...Array(13)].every((_, i) => nm(at(7, 10, 1 + i)) === 'dark_oak_slab') && nm(at(7, 8, 2)) === 'glass_pane' && nm(at(7, 8, 12)) === 'glass_pane');
chk('aisle lanterns hang on chains at (7,5) (7,9)', [5, 9].every(z => nm(at(7, 6, z)) === 'lantern' && s(7, 6, z).hanging === 1 && [7, 8, 9].every(y => nm(at(7, y, z)) === 'iron_chain')));
out.push('detail checks:'); out.push(...spot);

// ---- reference grid: port of TrainingStablesMap.ps1 ----
const N = 31;
const g = Array.from({ length: N }, () => new Array(N));
const R2 = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
  let t = 'gs';
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) t = ((x + z) % 3 === 0) ? 'mc' : 'ms';
  if (x === 0 || z === 0 || x === 30 || z === 30) t = 'wl';
  g[x][z] = t;
}
for (const i of R2(14, 16)) { g[i][0] = 'gr'; g[0][i] = 'gr'; g[30][i] = 'gr'; }
for (const z of R2(0, 27)) for (const x of R2(14, 16)) g[x][z] = 'gr';
for (const x of R2(0, 30)) for (const z of R2(14, 16)) g[x][z] = 'gr';
for (const x of R2(2, 12)) for (const z of R2(2, 12)) g[x][z] = (x === 2 || x === 12 || z === 2 || z === 12) ? 'sw' : 'sf';
for (const [x, z] of [[2,2],[7,2],[12,2],[2,12],[12,12],[2,7],[12,7]]) g[x][z] = 'slog';
for (const z of [4, 9]) { g[2][z] = 'gl'; g[12][z] = 'gl'; }
for (const x of R2(6, 8)) g[x][12] = 'door';
for (const x of [...R2(3, 5), ...R2(9, 11)]) { g[x][6] = 'sfen'; g[x][10] = 'sfen'; }
for (const z of [...R2(3, 5), ...R2(7, 9)]) { g[5][z] = 'sfen'; g[9][z] = 'sfen'; }
for (const z of [4, 8]) { g[5][z] = 'sgate'; g[9][z] = 'sgate'; }
for (const [x, z] of [[3,3],[3,7],[11,3],[11,7]]) g[x][z] = 'hay';
for (const [x, z] of [[3,11],[4,11],[10,11],[11,11]]) g[x][z] = 'ba';
g[4][13] = 'hitch'; g[10][13] = 'hitch';
for (const x of R2(18, 27)) g[x][3] = 'bw';
for (const z of R2(3, 12)) { g[17][z] = 'ofen'; g[28][z] = 'ofen'; }
for (const x of [19, 22, 25]) g[x][4] = 'tgt';
for (const x of R2(18, 27)) g[x][11] = 'slab';
g[18][12] = 'ba'; g[27][12] = 'ba';
for (const x of R2(2, 13)) for (const z of R2(18, 28)) g[x][z] = (x === 2 || x === 13 || z === 18 || z === 28) ? 'ofen' : 'cd';
g[13][22] = 'sgate';
for (const [x, z] of [[5,21],[8,21],[11,21]]) g[x][z] = 'dum';
for (const x of R2(3, 5)) g[x][27] = 'ba';
for (const x of R2(17, 28)) for (const z of [18, 28]) g[x][z] = 'ofen';
for (const z of R2(18, 28)) for (const x of [17, 28]) g[x][z] = 'ofen';
g[17][22] = 'sgate';
for (const x of R2(19, 21)) g[x][23] = 'hay'; for (const x of R2(24, 26)) { g[x][20] = 'hay'; g[x][26] = 'hay'; }
for (const z of R2(24, 25)) g[27][z] = 'wa';
for (const [x, z] of [[13,13],[17,13],[13,17],[17,17],[6,17],[24,17]]) g[x][z] = 'lp';
const MAP_QUIRKS = {};

// ---- classify each column ----
function classify(x, z) {
  const c = y => nm(at(x, y, z));
  const y1 = c(1), y0 = c(0);
  const stableEdge = x >= 2 && x <= 12 && z >= 2 && z <= 12 && (x === 2 || x === 12 || z === 2 || z === 12);
  if (y1 === 'cobblestone_wall') return 'wl';
  if (stableEdge) { if (y1 === 'spruce_log') return 'slog'; if (y1 === 'air') return 'door'; return c(3) === 'glass_pane' ? 'gl' : 'sw'; }
  if (y1 === 'spruce_fence') { if (c(2) === 'hay_block') return 'dum'; if (c(3) === 'lantern') return 'lp'; if (c(2) === 'spruce_fence') return 'hitch'; return 'sfen'; }
  if (y1 === 'hay_block') return c(2) === 'target' ? 'tgt' : 'hay';
  const M = { spruce_fence_gate: 'sgate', fence_gate: 'sgate', barrel: 'ba', stone_bricks: 'bw', spruce_slab: 'slab', oak_fence: 'ofen' };
  if (M[y1]) return M[y1];
  if (y1 === 'air' && y0 === 'water') return 'wa';
  return { grass_block: 'gs', gravel: 'gr', mossy_stone_bricks: 'ms', mossy_cobblestone: 'mc', spruce_planks: 'sf', coarse_dirt: 'cd' }[y0] || '?' + y1 + '/' + y0;
}
const mine = Array.from({ length: N }, (_, x) => Array.from({ length: N }, (_, z) => classify(x, z)));
const diffs = [];
for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (mine[x][z] !== g[x][z]) diffs.push(`(${x},${z}) map=${g[x][z]} build=${mine[x][z]}${MAP_QUIRKS[x + ',' + z] === mine[x][z] ? ' (expected: oak fence gate the brief adds; the map draws it as path)' : ''}`);
out.push(`top-down plan vs TrainingStablesMap.ps1: ${N * N - diffs.length}/${N * N} squares match${diffs.length ? '\n  ' + diffs.join('\n  ') : ''}`);

// highest block with the stable roof left out (stairs, ridge slabs, gable-end planks + gable windows y>=5, roof chains + hanging lanterns)
function topBlock(x, z) {
  for (let y = SY - 1; y >= 0; y--) { const b = at(x, y, z), n = nm(b);
    if (n === 'air' || n === 'dark_oak_stairs' || n === 'dark_oak_slab' || n === 'iron_chain') continue;
    if ((n === 'spruce_planks' || n === 'glass_pane') && y >= 5) continue;
    if (n === 'lantern' && b.states.hanging) continue;
    return n; }
}
const COL = { gs: '#6aa84f', gr: '#a39e97', ms: '#6e7f5c', mc: '#5f7050', wl: '#5c5c5c', sw: '#7a5a36', slog: '#5a3d22', sf: '#b8945f', gl: '#cfe8f0', door: '#f4f1ea',
  sfen: '#6b4a2b', sgate: '#e0b070', hay: '#d6b13a', ba: '#8b5a2b', hitch: '#3b2a1a', bw: '#8c8c8c', tgt: '#e04848', slab: '#9b6b3a', ofen: '#a07c4a', cd: '#8a6a4a', dum: '#e8a33d', wa: '#3f76e4', lp: '#ffd37a' };
const BCOL = { grass_block: '#6aa84f', gravel: '#9a928c', mossy_stone_bricks: '#6a7a5c', mossy_cobblestone: '#5f7050', cobblestone_wall: '#626262', cobblestone: '#6f6f6f',
  spruce_planks: '#b8945f', spruce_log: '#5a3d22', glass_pane: '#cfe8f0', spruce_fence: '#6b4a2b', spruce_fence_gate: '#e0b070', fence_gate: '#e0b070', hay_block: '#d6b13a',
  barrel: '#8b5a2b', stone_bricks: '#8c8c8c', target: '#e04848', spruce_slab: '#9b6b3a', oak_fence: '#a07c4a', coarse_dirt: '#8a6a4a', carved_pumpkin: '#e8a33d',
  water: '#3f76e4', lantern: '#ffcf5a' };
const C = 20, PAD = 30, TITLE = 50, GAP = 40;
const W = PAD * 2 + N * C * 3 + GAP * 2, H = TITLE + N * C + PAD * 2 + 20;
const cv = createCanvas(W, H); const ctx = cv.getContext('2d');
ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, W, H);
[['Reference: TrainingStablesMap.ps1 grid', (x, z) => COL[g[x][z]]],
 ['Build: classified from .mcstructure', (x, z) => COL[mine[x][z]] || '#ff00ff'],
 ['Build: highest block (roofs left out)', (x, z) => BCOL[topBlock(x, z)] || '#ff00ff']].forEach(([title, fn], p) => {
  const ox = PAD + p * (N * C + GAP), oy = TITLE + PAD;
  ctx.fillStyle = '#222'; ctx.font = 'bold 16px sans-serif'; ctx.fillText(title, ox, TITLE);
  for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
    ctx.fillStyle = fn(x, z); ctx.fillRect(ox + x * C, oy + z * C, C, C);
    ctx.strokeStyle = 'rgba(0,0,0,0.13)'; ctx.strokeRect(ox + x * C + 0.5, oy + z * C + 0.5, C - 1, C - 1);
    if (p === 1 && mine[x][z] !== g[x][z]) { ctx.strokeStyle = '#ff0000'; ctx.lineWidth = 2; ctx.strokeRect(ox + x * C + 1, oy + z * C + 1, C - 2, C - 2); ctx.lineWidth = 1; }
  }
});
ctx.fillStyle = '#444'; ctx.font = '13px sans-serif';
ctx.fillText(`North is up. ${N * N - diffs.length}/${N * N} squares match the reference (differences outlined red).`, PAD, H - 12);
fs.writeFileSync(path.join(DIR, 'topdown_compare.png'), cv.toBuffer('image/png'));

// materials
const counts = {};
for (const i of L0) { const n = nm(pal[i]); if (n !== 'air') counts[n] = (counts[n] || 0) + 1; }
const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
const lines = ['Block,Count,Stacks of 64,Remainder'];
out.push('materials (Survival, stacks of 64):');
for (const [n, c] of rows) {
  const s2 = Math.floor(c / 64), r = c % 64;
  lines.push(`${n},${c},${s2},${r}`);
  out.push(`  ${n.padEnd(22)} ${String(c).padStart(5)}  = ${s2} stack${s2 === 1 ? '' : 's'} + ${r}`);
}
out.push(`  total blocks: ${rows.reduce((a, [, c]) => a + c, 0)}`);
fs.writeFileSync(path.join(DIR, 'materials.csv'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(DIR, 'verify_report.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
