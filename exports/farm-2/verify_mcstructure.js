// Verify farm_2.mcstructure: header, palette, entities, top-down vs Farm2Map.ps1, materials.
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const { readMcstructure } = require('./mcslib');

const DIR = process.argv[2] || '/home/user/Buildmatica/exports/farm-2';
const R = readMcstructure(path.join(DIR, 'farm_2.mcstructure'));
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
// hydration: every farmland within 4 blocks (horizontal square radius, same level) of water
let farm = 0, dry = [], wheatOk = true, moistOk = true;
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) {
  if (nm(at(x, 0, z)) !== 'farmland') continue; farm++;
  if (s(x, 0, z).moisturized_amount !== 7) moistOk = false;
  const want = z <= 10 ? 'carrots' : z <= 18 ? 'potatoes' : 'beetroot'; if (!(nm(at(x, 1, z)) === want && s(x, 1, z).growth === 7)) wheatOk = false;
  let near = false;
  for (let dx = -4; dx <= 4 && !near; dx++) for (let dz = -4; dz <= 4; dz++) { const b = at(x + dx, 0, z + dz); if (b && nm(b) === 'water') { near = true; break; } }
  if (!near) dry.push(`(${x},${z})`);
}
chk(`every farmland block within 4 of water: ${farm} farmland, ${dry.length} too far${dry.length ? ' ' + dry.join(' ') : ''}`, dry.length === 0);
chk('all farmland moisturized_amount 7; carrots z3..10, potatoes z12..18, beetroot z20..27, all growth 7', moistOk && wheatOk);
// pens closed: flood fill at y1 (and y2 for the 1.5-high fence logic we only need y1 barriers) from inside; must not leave the pen box
const BAR = new Set(['oak_fence', 'fence_gate', 'spruce_planks', 'cobblestone_wall']);
function closed(sx, sz, x0, x1, z0, z1) {
  const seen = new Set([sx + ',' + sz]), q = [[sx, sz]]; let escaped = false;
  while (q.length) { const [x, z] = q.pop();
    if (x <= x0 || x >= x1 || z <= z0 || z >= z1) { escaped = true; break; }
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, nz = z + dz, k = nx + ',' + nz;
      if (seen.has(k) || BAR.has(nm(at(nx, 1, nz)))) continue; seen.add(k); q.push([nx, nz]); } }
  return { escaped, cells: seen.size };
}
const perim = (z1, z2) => { const bad = []; for (let x = 18; x <= 28; x++) for (let z = z1; z <= z2; z++) {
  if (!(x === 18 || x === 28 || z === z1 || z === z2)) continue; const n = nm(at(x, 1, z)); if (!BAR.has(n)) bad.push(`(${x},${z})=${n}`); } return bad; };
for (const [label, z1, z2, sx, sz, gz] of [['chicken coop', 3, 12, 22, 8, 8], ['pig pen', 18, 27, 22, 22, 22]]) {
  const r = closed(sx, sz, 18, 28, z1, z2), pb = perim(z1, z2);
  chk(`${label} fully closed: perimeter all fence/gate/shelter wall (${pb.length ? 'gaps ' + pb.join(' ') : 'no gaps'}), flood fill from inside stays in (${r.cells} cells)`, !r.escaped && pb.length === 0);
  chk(`${label} gate (18,${gz}) faces west, closed`, nm(at(18, 1, gz)) === 'fence_gate' && s(18, 1, gz)['minecraft:cardinal_direction'] === 'west' && s(18, 1, gz).open_bit === 0);
}
chk('field fully fenced (perimeter x2..12, z2..28 all fence/gate)', (() => { for (let x = 2; x <= 12; x++) for (let z = 2; z <= 28; z++) if ((x === 2 || x === 12 || z === 2 || z === 28) && !BAR.has(nm(at(x, 1, z)))) return false; return true; })());
chk('field gates (12,11) (12,19) face east', [11, 19].every(z => nm(at(12, 1, z)) === 'fence_gate' && s(12, 1, z)['minecraft:cardinal_direction'] === 'east'));
chk('barrels (13,1,24) (13,1,25) face east', [24, 25].every(z => nm(at(13, 1, z)) === 'barrel' && s(13, 1, z).facing_direction === 5));
chk('mud wallow x21..25, z20..22 at y0', [21,22,23,24,25].every(x => [20,21,22].every(z => nm(at(x, 0, z)) === 'mud')));
chk('scarecrow (4,19): spruce fence / hay bale / carved pumpkin facing east', nm(at(4, 1, 19)) === 'spruce_fence' && nm(at(4, 2, 19)) === 'hay_block' && nm(at(4, 3, 19)) === 'carved_pumpkin' && s(4, 3, 19)['minecraft:cardinal_direction'] === 'east');
chk('shelter roofs: dark oak slabs (bottom) at y4 over x18..28, z3..5 and z25..27', [3,4,5,25,26,27].every(z => [...Array(11)].every((_, i) => nm(at(18 + i, 4, z)) === 'dark_oak_slab' && s(18 + i, 4, z)['minecraft:vertical_half'] === 'bottom')));
out.push('detail checks:'); out.push(...spot);

// ---- reference grid: port of Farm2Map.ps1 ----
const N = 31;
const g = Array.from({ length: N }, () => new Array(N));
const R2 = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
  let t = 'gs';
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) t = ((x + z) % 3 === 0) ? 'mc' : 'ms';
  if (x === 0 || z === 0 || x === 30 || z === 30) t = 'wl';
  g[x][z] = t;
}
for (const i of R2(14, 16)) { g[i][0] = 'gr'; g[30][i] = 'gr'; }
for (const z of R2(0, 27)) for (const x of R2(14, 16)) g[x][z] = 'gr';
for (const x of R2(14, 30)) for (const z of R2(14, 16)) g[x][z] = 'gr';
for (const x of R2(2, 12)) for (const z of [2, 28]) g[x][z] = 'fen';
for (const z of R2(2, 28)) for (const x of [2, 12]) g[x][z] = 'fen';
for (const x of R2(3, 11)) for (const z of R2(3, 27)) {
  let t = z <= 10 ? 'car' : z <= 18 ? 'pot' : 'bee';
  if (x === 7) t = 'wa'; if (z === 11 || z === 19) t = 'wkw'; g[x][z] = t; }
g[12][11] = 'gate'; g[12][19] = 'gate'; g[4][19] = 'scr';
g[13][4] = 'comp'; g[13][26] = 'comp'; g[13][5] = 'hay'; g[13][25] = 'ba'; g[13][24] = 'ba';
function Pen(z1, z2, wallz, postz, gatez) {
  for (const x of R2(18, 28)) for (const z of [z1, z2]) g[x][z] = 'fen';
  for (const z of R2(z1, z2)) for (const x of [18, 28]) g[x][z] = 'fen';
  for (const x of R2(19, 27)) g[x][wallz] = 'sw';
  for (const x of [19, 23, 27]) g[x][postz] = 'slog';
  g[18][gatez] = 'gate';
}
Pen(3, 12, 3, 5, 8); Pen(18, 27, 27, 25, 22);
for (const x of R2(20, 22)) g[x][4] = 'hay';
for (const x of R2(24, 26)) g[x][11] = 'wa';
for (const x of R2(21, 25)) for (const z of R2(20, 22)) g[x][z] = 'mud';
for (const x of R2(24, 26)) g[x][24] = 'wa';
for (const [x, z] of [[13,8],[13,22],[17,13],[17,17],[24,13],[24,17]]) g[x][z] = 'lp';
const MAP_QUIRKS = {};

// ---- classify each column ----
function classify(x, z) {
  const c = y => nm(at(x, y, z));
  const y1 = c(1), y0 = c(0);
  if (y1 === 'spruce_fence') return c(2) === 'hay_block' ? 'scr' : 'lp';
  const M = { cobblestone_wall: 'wl', carrots: 'car', potatoes: 'pot', beetroot: 'bee', barrel: 'ba', oak_fence: 'fen', fence_gate: 'gate', composter: 'comp', hay_block: 'hay', spruce_planks: 'sw', spruce_log: 'slog' };
  if (M[y1]) return M[y1];
  if (y1 === 'air' && y0 === 'water') return 'wa';
  return { grass_block: 'gs', gravel: 'gr', mossy_stone_bricks: 'ms', mossy_cobblestone: 'mc', grass_path: 'wkw', mud: 'mud' }[y0] || '?' + y1 + '/' + y0;
}
const mine = Array.from({ length: N }, (_, x) => Array.from({ length: N }, (_, z) => classify(x, z)));
const diffs = [];
for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (mine[x][z] !== g[x][z]) diffs.push(`(${x},${z}) map=${g[x][z]} build=${mine[x][z]}${MAP_QUIRKS[x + ',' + z] === mine[x][z] ? ' (expected: oak fence gate the brief adds; the map draws it as path)' : ''}`);
out.push(`top-down plan vs Farm2Map.ps1: ${N * N - diffs.length}/${N * N} squares match${diffs.length ? '\n  ' + diffs.join('\n  ') : ''}`);

// highest block with the shelter roofs (dark oak slabs at y4) left out
function topBlock(x, z) {
  for (let y = SY - 1; y >= 0; y--) { const n = nm(at(x, y, z)); if (n === 'air' || n === 'dark_oak_slab') continue; return n; }
}
const COL = { gs: '#6aa84f', gr: '#a39e97', ms: '#6e7f5c', mc: '#5f7050', wl: '#5c5c5c', car: '#f08a24', pot: '#c9a45c', bee: '#b0283c', ba: '#8b5a2b', mud: '#4e3b2c', wa: '#3f76e4', wkw: '#8a6a3a', fen: '#a07c4a', gate: '#e0b070',
  scr: '#e8a33d', comp: '#7a5a2a', hay: '#d6b13a', sw: '#7a5a36', slog: '#5a3d22', lp: '#ffd37a' };
const BCOL = { grass_block: '#6aa84f', gravel: '#9a928c', mossy_stone_bricks: '#6a7a5c', mossy_cobblestone: '#5f7050', cobblestone_wall: '#626262', carrots: '#f08a24', potatoes: '#c9a45c', beetroot: '#b0283c', barrel: '#7a5530', mud: '#4e3b2c',
  farmland: '#5a3d22', water: '#3f76e4', grass_path: '#8a6a3a', oak_fence: '#a07c4a', fence_gate: '#e0b070', carved_pumpkin: '#e8a33d', hay_block: '#d6b13a',
  composter: '#7a5a2a', spruce_planks: '#7a5a36', spruce_log: '#5a3d22', lantern: '#ffcf5a', spruce_fence: '#5a3d22' };
const C = 20, PAD = 30, TITLE = 50, GAP = 40;
const W = PAD * 2 + N * C * 3 + GAP * 2, H = TITLE + N * C + PAD * 2 + 20;
const cv = createCanvas(W, H); const ctx = cv.getContext('2d');
ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, W, H);
[['Reference: Farm2Map.ps1 grid', (x, z) => COL[g[x][z]]],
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
