// Verify smelting_forge.mcstructure: header, palette, entities, hoppers, top-down vs SmeltingMap.ps1, materials.
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const { readMcstructure } = require('./mcslib');

const DIR = process.argv[2] || '/home/user/Buildmatica/exports/smelting-forge';
const R = readMcstructure(path.join(DIR, 'smelting_forge.mcstructure'));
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

// entities
const byId = {}; for (const e of ents) byId[e.id] = (byId[e.id] || 0) + 1;
out.push(`block_position_data: ${ents.length} block entities ${JSON.stringify(byId)}`);
const EXPECT = { Chest: 'chest', Barrel: 'barrel', Furnace: 'furnace', BlastFurnace: 'blast_furnace', Hopper: 'hopper', Sign: 'standing_sign' };
let beErr = 0;
for (const e of ents) if (nm(at(e.x, e.y, e.z)) !== EXPECT[e.id]) { beErr++; out.push(`  BE mismatch ${e.id} at ${e.x},${e.y},${e.z}`); }
for (let x = 0; x < SX; x++) for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) {
  const n = nm(at(x, y, z));
  if (Object.values(EXPECT).includes(n) && !ents.some(e => e.x === x && e.y === y && e.z === z)) { beErr++; out.push(`  missing BE for ${n} at ${x},${y},${z}`); }
}
let pairErr = 0;
for (const e of ents.filter(e => e.id === 'Chest')) {
  const p = ents.find(o => o.id === 'Chest' && o.x === e.pairx && o.z === e.pairz && o.y === e.y);
  if (!p || p.pairx !== e.x || p.pairz !== e.z || p.pairlead === e.pairlead) pairErr++;
}
out.push(`  every container/sign block has its entity: ${beErr === 0 ? 'yes' : beErr + ' problems'}; chest pairs consistent: ${pairErr === 0 ? 'yes' : pairErr + ' errors'}`);
for (const e of ents.filter(e => e.id === 'Sign').sort((a, b) => a.x - b.x || a.z - b.z))
  out.push(`  sign (${e.x},${e.y},${e.z}) dir ${at(e.x, e.y, e.z).states.ground_sign_direction}: ${JSON.stringify(e.FrontText.Text)}`);

// hoppers
const FD = ['down', 'up', 'north', 'south', 'west', 'east'];
const D = { down: [0, -1, 0], north: [0, 0, -1], south: [0, 0, 1], west: [-1, 0, 0], east: [1, 0, 0] };
const expectHopper = (x, y) => (x === 27 && (y === 2 || y === 4)) ? 'down' : (x === 26 && y === 3) ? 'east' : '?';
out.push('hoppers:');
let hopErr = 0;
for (let x = 0; x < SX; x++) for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) {
  const b = at(x, y, z); if (nm(b) !== 'hopper') continue;
  const f = FD[b.states.facing_direction], want = expectHopper(x, y);
  const [dx, dy, dz] = D[f]; const into = nm(at(x + dx, y + dy, z + dz));
  const above = nm(at(x, y + 1, z));
  const ok = f === want;
  if (!ok) hopErr++;
  out.push(`  (${x},${y},${z}) points ${f.padEnd(5)} -> into ${into.padEnd(9)} fed from above by ${above.padEnd(7)} expected ${want} ${ok ? 'OK' : 'WRONG'}`);
}
out.push(`  all hoppers as listed: ${hopErr === 0 ? 'yes' : hopErr + ' wrong'}`);

// chimney open to sky
let open = true; for (let y = 2; y < SY; y++) if (nm(at(15, y, 11)) !== 'air') open = false;
out.push(`chimney (15,11) hollow from y2 to y${SY - 1}, campfire at y1: ${open && nm(at(15, 1, 11)) === 'campfire' ? 'yes' : 'NO'} (extinguished=${at(15, 1, 11).states.extinguished})`);

// ---- reference grid: port of SmeltingMap.ps1 ----
const N = 31;
const g = Array.from({ length: N }, () => new Array(N));
for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
  let t = ((x * 7 + z * 13) % 11 === 0) ? 'st' : 'cb';
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) t = ((x + z) % 3 === 0) ? 'mc' : 'ms';
  if (x === 0 || z === 0 || x === 30 || z === 30) t = 'wl';
  g[x][z] = t;
}
for (const i of [14, 15, 16]) { g[i][30] = 'gr'; g[0][i] = 'gr'; }
for (let z = 18; z <= 29; z++) for (const x of [14, 15, 16]) g[x][z] = 'gr';
for (let x = 1; x <= 5; x++) for (const z of [14, 15, 16]) g[x][z] = 'gr';
for (let z = 6; z <= 13; z++) g[28][z] = 'gr';
for (let x = 6; x <= 24; x++) for (let z = 5; z <= 17; z++) g[x][z] = (x === 6 || x === 24 || z === 5 || z === 17) ? 'sbp' : 'sm';
for (let x = 6; x <= 24; x++) g[x][5] = 'nw';
for (const x of [6, 12, 18, 24]) { g[x][5] = 'pil'; g[x][17] = 'pil'; }
g[6][11] = 'pil'; g[24][11] = 'pil';
for (const x of [8, 9, 10, 11, 12, 18, 19, 20, 21, 22]) g[x][6] = 'fu';
for (const x of [13, 14, 15, 16, 17]) g[x][6] = 'ba';
for (const x of [8, 9, 10, 20, 21, 22]) g[x][15] = 'bf';
for (let x = 14; x <= 16; x++) for (let z = 10; z <= 12; z++) g[x][z] = 'chim';
g[15][11] = 'fire'; g[15][12] = 'ib';
for (const z of [8, 9, 10, 11]) { g[27][z] = 'chest'; g[26][z] = 'hop'; }
for (let x = 3; x <= 11; x++) for (const z of [21, 25]) g[x][z] = 'wl';
for (let z = 21; z <= 25; z++) for (const x of [3, 7, 11]) g[x][z] = 'wl';
for (let z = 22; z <= 24; z++) { for (const x of [4, 5, 6]) g[x][z] = 'sand'; for (const x of [8, 9, 10]) g[x][z] = 'grv'; }
for (let x = 20; x <= 24; x++) for (let z = 21; z <= 24; z++) g[x][z] = 'shed';
for (const x of [21, 22, 23]) g[x][21] = 'ba';
g[21][23] = 'coal'; g[23][23] = 'coal';
for (const [x, z] of [[20, 21], [24, 21], [20, 24], [24, 24]]) g[x][z] = 'slog';
for (const [x, z] of [[13, 20], [17, 20], [13, 26], [17, 26], [3, 13], [3, 17]]) g[x][z] = 'lp';

// ---- classify the structure's columns ----
function classify(x, z) {
  const c = y => nm(at(x, y, z));
  const y1 = c(1), y0 = c(0);
  if (y1 === 'cobblestone_wall') return 'wl';
  if (y1 === 'stone_bricks') return c(10) === 'stone_bricks' ? 'chim' : 'pil';
  if (y1 === 'cobblestone') return 'nw';
  if (y1 === 'furnace') return 'fu';
  if (y1 === 'blast_furnace') return 'bf';
  if (y1 === 'barrel') return 'ba';
  if (y1 === 'campfire') return 'fire';
  if (y1 === 'iron_bars') return 'ib';
  if (y1 === 'chest') return 'chest';
  if (y1 === 'air' && c(4) === 'chest' && c(3) === 'hopper') return 'hop';
  if (y1 === 'sand') return 'sand';
  if (y1 === 'gravel') return 'grv';
  if (y1 === 'coal_block') return 'coal';
  if (y1 === 'spruce_log') return 'slog';
  if (y1 === 'spruce_fence') return 'lp';
  if (y1 === 'standing_sign') return 'sign';
  return { cobblestone: 'cb', stone: 'st', mossy_stone_bricks: 'ms', mossy_cobblestone: 'mc', gravel: 'gr', stone_bricks: 'sbp', smooth_stone: 'sm', spruce_planks: 'shed' }[y0] || '?' + y0;
}
const mine = Array.from({ length: N }, (_, x) => Array.from({ length: N }, (_, z) => classify(x, z)));
const diffs = [];
for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (mine[x][z] !== g[x][z]) diffs.push(`(${x},${z}) map=${g[x][z]} build=${mine[x][z]}`);
out.push(`top-down plan vs SmeltingMap.ps1: ${N * N - diffs.length}/${N * N} squares match${diffs.length ? '\n  ' + diffs.join('\n  ') : ''}`);

// highest block, roof left out (dark oak roof + shed slab roof, gable fill, roof chains/lanterns)
function topBlock(x, z) {
  for (let y = SY - 1; y >= 0; y--) {
    const n = nm(at(x, y, z));
    if (n === 'air' || n === 'dark_oak_stairs' || n === 'dark_oak_slab' || n === 'iron_chain') continue;
    if (y >= 7 && n !== 'stone_bricks') continue;
    if (n === 'lantern' && at(x, y, z).states.hanging) continue;
    return n;
  }
}
const COL = { cb: '#7a7a7a', st: '#9a9a9a', gr: '#a39e97', ms: '#6e7f5c', mc: '#5f7050', wl: '#5c5c5c', sbp: '#8c8c8c', sm: '#b4b4b4', nw: '#55595f', pil: '#4a4a4a', fu: '#3d3d3d', bf: '#2e3440', ba: '#8b5a2b', sign: '#fff6dc', chim: '#6a6a6a', fire: '#ff8a2a', ib: '#9fb0bd', hop: '#4b4f55', chest: '#a8742a', sand: '#e3d8a6', grv: '#8d8780', shed: '#b8925a', slog: '#5a3d22', coal: '#1e1e1e', lp: '#ffd37a' };
const BCOL = { cobblestone: '#6f6f6f', stone: '#8a8a8a', mossy_stone_bricks: '#6a7a5c', mossy_cobblestone: '#5f7050', gravel: '#9a928c', stone_bricks: '#7d7d7d', smooth_stone: '#a8a8a8', cobblestone_wall: '#626262', spruce_log: '#3d2a18', spruce_planks: '#73532f', furnace: '#4a4a4a', blast_furnace: '#3a3f48', barrel: '#7a5530', standing_sign: '#e8d2a0', campfire: '#ff8a2a', iron_bars: '#9fb0bd', chest: '#b07a2c', hopper: '#45494f', sand: '#dccf9c', coal_block: '#1e1e1e', spruce_fence: '#5a3d22', lantern: '#ffcf5a', glass_pane: '#cfe8f0' };
const C = 20, PAD = 30, TITLE = 50, GAP = 40;
const W = PAD * 2 + N * C * 3 + GAP * 2, H = TITLE + N * C + PAD * 2 + 20;
const cv = createCanvas(W, H); const ctx = cv.getContext('2d');
ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, W, H);
const panels = [
  ['Reference: SmeltingMap.ps1 grid', (x, z) => COL[g[x][z]]],
  ['Build: classified from .mcstructure', (x, z) => COL[mine[x][z]] || '#ff00ff'],
  ['Build: highest block (roofs left out)', (x, z) => BCOL[topBlock(x, z)] || '#ff00ff'],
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
ctx.fillText(`North is up. ${N * N - diffs.length}/${N * N} squares match the reference (differences outlined red).`, PAD, H - 12);
fs.writeFileSync(path.join(DIR, 'topdown_compare.png'), cv.toBuffer('image/png'));

// materials
const counts = {};
for (const i of L0) { const n = nm(pal[i]); if (n !== 'air') counts[n] = (counts[n] || 0) + 1; }
const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
const lines = ['Block,Count,Stacks of 64,Remainder'];
out.push('materials (Survival, stacks of 64):');
for (const [n, c] of rows) {
  const s = Math.floor(c / 64), r = c % 64;
  lines.push(`${n},${c},${s},${r}`);
  out.push(`  ${n.padEnd(20)} ${String(c).padStart(5)}  = ${s} stack${s === 1 ? '' : 's'} + ${r}`);
}
out.push(`  total blocks: ${rows.reduce((a, [, c]) => a + c, 0)}`);
fs.writeFileSync(path.join(DIR, 'materials.csv'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(DIR, 'verify_report.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
