// Verify crafting_cooking.mcstructure: header, palette, entities, top-down vs CraftingCookingMap.ps1, materials.
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const { readMcstructure } = require('./mcslib');

const DIR = process.argv[2] || '/home/user/Buildmatica/exports/crafting-cooking';
const R = readMcstructure(path.join(DIR, 'crafting_cooking.mcstructure'));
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
const byId = {}; for (const e of ents) byId[e.id] = (byId[e.id] || 0) + 1;
out.push(`block_position_data: ${ents.length} block entities ${JSON.stringify(byId)}`);
const EXPECT = { Barrel: 'barrel', Smoker: 'smoker' };
let beErr = 0;
for (const e of ents) if (nm(at(e.x, e.y, e.z)) !== EXPECT[e.id]) beErr++;
for (let x = 0; x < SX; x++) for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) {
  const n = nm(at(x, y, z));
  if (Object.values(EXPECT).includes(n) && !ents.some(e => e.x === x && e.y === y && e.z === z)) beErr++;
}
out.push(`  every barrel/smoker has its entity: ${beErr === 0 ? 'yes' : beErr + ' problems'}`);

// spot checks of listed details
const spot = [];
const chk = (label, ok) => spot.push(`  ${ok ? 'OK ' : 'BAD'} ${label}`);
const s = (x, y, z) => at(x, y, z).states;
chk('well water source at (5,0,20), air above at y1', nm(at(5, 0, 20)) === 'water' && s(5, 0, 20).liquid_depth === 0 && nm(at(5, 1, 20)) === 'air');
chk('cauldron (25,1,19) full of water', nm(at(25, 1, 19)) === 'cauldron' && s(25, 1, 19).fill_level === 6 && s(25, 1, 19).cauldron_liquid === 'water');
chk('cake on counter (22,2,22), lantern (20,2,22)', nm(at(22, 2, 22)) === 'cake' && nm(at(20, 2, 22)) === 'lantern');
chk('campfires lit at (19,1,24) (21,1,24) (5,1,25)', [[19, 24], [21, 24], [5, 25]].every(([x, z]) => nm(at(x, 1, z)) === 'campfire' && s(x, 1, z).extinguished === 0));
chk('leaves all persistent', pal.filter(p => nm(p) === 'oak_leaves').every(p => p.states.persistent_bit === 1));
chk('workshop doorway x11..13 open y1..3, lintel y4', [11, 12, 13].every(x => [1, 2, 3].every(y => nm(at(x, y, 13)) === 'air') && nm(at(x, 4, 13)) === 'oak_log'));
const north = [[6, 'crafting_table'], [7, 'crafting_table'], [9, 'stonecutter_block'], [11, 'smithing_table'], [13, 'grindstone'], [15, 'anvil'], [17, 'loom'], [18, 'cartography_table']];
chk('north wall job blocks ' + north.map(([x, n]) => `${n}@${x}`).join(' '), north.every(([x, n]) => nm(at(x, 1, 5)) === n));
chk('fletching table (5,1,7)', nm(at(5, 1, 7)) === 'fletching_table');
out.push('detail checks:'); out.push(...spot);

// ---- reference grid: port of CraftingCookingMap.ps1 ----
const N = 31;
const g = Array.from({ length: N }, () => new Array(N));
for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
  let t = 'gs';
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) t = ((x + z) % 3 === 0) ? 'mc' : 'ms';
  if (x === 0 || z === 0 || x === 30 || z === 30) t = 'wl';
  g[x][z] = t;
}
for (const i of [14, 15, 16]) { g[i][30] = 'gr'; g[30][i] = 'gr'; }
for (let z = 14; z <= 29; z++) for (const x of [14, 15, 16]) g[x][z] = 'gr';
for (let x = 11; x <= 29; x++) for (const z of [14, 15, 16]) g[x][z] = 'gr';
for (let x = 2; x <= 12; x++) for (let z = 18; z <= 28; z++) g[x][z] = 'pat';
for (let x = 4; x <= 20; x++) for (let z = 4; z <= 13; z++) g[x][z] = (x === 4 || x === 20 || z === 4 || z === 13) ? 'ww' : 'wf';
for (const [x, z] of [[4,4],[8,4],[12,4],[16,4],[20,4],[4,13],[8,13],[16,13],[20,13],[4,8],[20,8]]) g[x][z] = 'olog';
for (const x of [6, 10, 14, 18]) g[x][4] = 'gl'; for (const x of [6, 18]) g[x][13] = 'gl';
for (const z of [6, 10]) { g[4][z] = 'gl'; g[20][z] = 'gl'; }
for (const x of [11, 12, 13]) g[x][13] = 'door';
g[6][5] = 'ct'; g[7][5] = 'ct';
for (const x of [9, 11, 13, 15, 17, 18]) g[x][5] = 'job'; g[5][7] = 'job';
for (const z of [9, 10, 11]) g[5][z] = 'ba';
for (const z of [6, 7, 8, 9, 10, 11]) g[19][z] = 'ba';
for (let x = 10; x <= 14; x++) for (const z of [8, 9]) g[x][z] = 'tbl';
for (let x = 17; x <= 27; x++) for (let z = 18; z <= 26; z++) g[x][z] = 'kf';
for (let x = 17; x <= 27; x++) { g[x][18] = 'kw'; g[x][26] = 'fen'; }
for (let z = 18; z <= 26; z++) g[27][z] = 'kw';
for (const [x, z] of [[17,18],[22,18],[27,18],[17,26],[22,26],[27,26],[17,22],[27,22]]) g[x][z] = 'olog';
for (const x of [19, 20, 21]) g[x][19] = 'smk'; g[23][19] = 'ba'; g[25][19] = 'cau';
for (const z of [21, 22, 23, 24]) g[26][z] = 'ba';
for (const x of [20, 21, 22, 23]) g[x][22] = 'cnt';
g[19][24] = 'fire'; g[21][24] = 'fire';
for (let x = 4; x <= 6; x++) for (let z = 19; z <= 21; z++) g[x][z] = 'wr'; g[5][20] = 'wa';
for (const tz of [20, 25]) for (const x of [9, 10]) { g[x][tz] = 'tbl'; g[x][tz - 1] = 'bench'; g[x][tz + 1] = 'bench'; }
g[5][25] = 'fire'; for (const [x, z] of [[3,25],[7,25],[5,23],[5,27]]) g[x][z] = 'bench';
for (let x = 23; x <= 27; x++) for (let z = 4; z <= 6; z++) g[x][z] = 'logp';
g[25][10] = 'tr';
for (const [x, z] of [[13,19],[13,26],[17,28],[21,13],[27,13]]) g[x][z] = 'lp';

// ---- classify each column ----
const JOB = new Set(['stonecutter_block', 'smithing_table', 'grindstone', 'anvil', 'loom', 'cartography_table', 'fletching_table']);
function classify(x, z) {
  const c = y => nm(at(x, y, z));
  const y1 = c(1), y0 = c(0);
  if (y1 === 'cobblestone_wall') return 'wl';
  if (y1 === 'oak_log' && at(x, 1, z).states.pillar_axis === 'y') return c(6) === 'oak_leaves' ? 'tr' : 'olog';
  if ((y1 === 'oak_log' || y1 === 'spruce_log') && at(x, 1, z).states.pillar_axis === 'x') return 'logp';
  if (y1 === 'cobblestone') { if (z >= 18 && x >= 17) return 'kw'; if (x <= 12 && z >= 18) return 'wr'; return [3, 4].some(y => c(y) === 'glass_pane') ? 'gl' : 'ww'; }
  if (y1 === 'air' && y0 === 'water') return 'wa';
  if (y1 === 'air' && c(4) === 'oak_log' && z === 13) return 'door';
  if (y1 === 'crafting_table') return 'ct';
  if (JOB.has(y1)) return 'job';
  if (y1 === 'barrel') return 'ba';
  if (y1 === 'oak_fence') return c(2) === 'wooden_pressure_plate' ? 'tbl' : 'fen';
  if (y1 === 'smoker') return 'smk';
  if (y1 === 'cauldron') return 'cau';
  if (y1 === 'smooth_stone') return 'cnt';
  if (y1 === 'campfire') return 'fire';
  if (y1 === 'spruce_stairs') return 'bench';
  if (y1 === 'spruce_fence') return 'lp';
  return { grass_block: 'gs', gravel: 'gr', cobblestone: 'pat', mossy_stone_bricks: 'ms', mossy_cobblestone: 'mc', spruce_planks: 'wf', stone_bricks: 'kf' }[y0] || '?' + y1 + '/' + y0;
}
const mine = Array.from({ length: N }, (_, x) => Array.from({ length: N }, (_, z) => classify(x, z)));
const diffs = [];
for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (mine[x][z] !== g[x][z]) diffs.push(`(${x},${z}) map=${g[x][z]} build=${mine[x][z]}`);
out.push(`top-down plan vs CraftingCookingMap.ps1: ${N * N - diffs.length}/${N * N} squares match${diffs.length ? '\n  ' + diffs.join('\n  ') : ''}`);

// highest block with roofs left out (spruce roofs, gable fill, well slab roof, roof chains + hanging lanterns)
function topBlock(x, z) {
  for (let y = SY - 1; y >= 0; y--) {
    const b = at(x, y, z), n = nm(b);
    if (n === 'air' || n === 'iron_chain' || n === 'oak_slab') continue;
    if ((n === 'spruce_stairs' || n === 'spruce_slab') && y >= 6) continue;
    if (n === 'oak_planks' && y >= 6) continue;
    if (n === 'lantern' && b.states.hanging) continue;
    return n;
  }
}
const COL = { gs: '#6aa84f', gr: '#a39e97', ms: '#6e7f5c', mc: '#5f7050', wl: '#5c5c5c', pat: '#7a7a7a', ww: '#c9a46a', wf: '#7a5a36', olog: '#6b4a2b', gl: '#cfe8f0', door: '#f4f1ea', ct: '#c48a4a', job: '#4f6f8f', ba: '#8b5a2b', tbl: '#d8b47a', kf: '#8c8c8c', kw: '#55595f', smk: '#3d3d3d', cau: '#3f76e4', cnt: '#b4b4b4', fire: '#ff8a2a', fen: '#a07c4a', wa: '#3f76e4', wr: '#6a6a6a', bench: '#5a3d22', logp: '#6b4a2b', tr: '#3f8f2f', lp: '#ffd37a' };
const BCOL = { grass_block: '#6aa84f', gravel: '#9a928c', cobblestone: '#6f6f6f', mossy_stone_bricks: '#6a7a5c', mossy_cobblestone: '#5f7050', cobblestone_wall: '#626262', spruce_planks: '#73532f', stone_bricks: '#7d7d7d', oak_planks: '#b8945a', oak_log: '#6b4a2b', spruce_log: '#3d2a18', glass_pane: '#cfe8f0', crafting_table: '#c48a4a', stonecutter_block: '#8a8a8a', smithing_table: '#3a3a48', grindstone: '#9a9a9a', anvil: '#454545', loom: '#c8a878', cartography_table: '#a07850', fletching_table: '#d8c890', barrel: '#7a5530', oak_fence: '#a07c4a', wooden_pressure_plate: '#c8a46a', smoker: '#4a4a4a', cauldron: '#3f76e4', smooth_stone: '#a8a8a8', cake: '#f2e8e0', lantern: '#ffcf5a', campfire: '#ff8a2a', water: '#3f76e4', spruce_stairs: '#5a3d22', spruce_fence: '#5a3d22', oak_leaves: '#3f8f2f' };
const C = 20, PAD = 30, TITLE = 50, GAP = 40;
const W = PAD * 2 + N * C * 3 + GAP * 2, H = TITLE + N * C + PAD * 2 + 20;
const cv = createCanvas(W, H); const ctx = cv.getContext('2d');
ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, W, H);
[['Reference: CraftingCookingMap.ps1 grid', (x, z) => COL[g[x][z]]],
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
