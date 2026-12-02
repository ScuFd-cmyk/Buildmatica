// Verify nether_portal.mcstructure: header, palette, entities, top-down vs NetherPortalMap.ps1, materials.
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const { readMcstructure } = require('./mcslib');

const DIR = process.argv[2] || '/home/user/Buildmatica/exports/nether-portal';
const R = readMcstructure(path.join(DIR, 'nether_portal.mcstructure'));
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
out.push(`  every barrel and the sign has its entity: ${(() => { let bad = 0; for (let x = 0; x < SX; x++) for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) if (['barrel', 'wall_sign'].includes(nm(at(x, y, z))) && !ents.some(e => e.x === x && e.y === y && e.z === z)) bad++; return bad === 0 && ents.every(e => ({ Barrel: 'barrel', Sign: 'wall_sign' })[e.id] === nm(at(e.x, e.y, e.z))) ? 'yes' : bad + ' problems'; })()}`);
out.push(`entities: ${st.entities.length}`);
{ const sg = ents.find(e => e.id === 'Sign'); out.push(`  sign @${sg.x},${sg.y},${sg.z} text: ${JSON.stringify(sg.FrontText.Text)}`); }
const spot = [];
const chk = (label, ok) => spot.push(`  ${ok ? 'OK ' : 'BAD'} ${label}`);
const s = (x, y, z) => at(x, y, z).states;
// portal frame
const frame = []; for (const y of range5()) { frame.push([13, y]); frame.push([17, y]); } for (const x of [14, 15, 16]) { frame.push([x, 1]); frame.push([x, 5]); }
function range5() { return [1, 2, 3, 4, 5]; }
const obs = frame.filter(([x, y]) => nm(at(x, y, 18)) === 'obsidian').length;
let totalObs = 0; for (const i of L0) if (nm(pal[i]) === 'obsidian') totalObs++;
const opening = []; for (const x of [14, 15, 16]) for (const y of [2, 3, 4]) opening.push(nm(at(x, y, 18)));
chk(`obsidian frame complete: ${obs}/16 frame positions are obsidian (${totalObs} obsidian in the whole file)`, obs === 16 && totalObs === 16);
chk(`3 x 3 opening (x14..16, y2..4, z18) all air: ${opening.join(',')}`, opening.every(n => n === 'air'));
chk('no portal blocks anywhere in the palette', !pal.some(p => nm(p) === 'portal'));
chk('chiseled stone brick columns (12,18) (18,18) y1..5', [12, 18].every(x => [1,2,3,4,5].every(y => nm(at(x, y, 18)) === 'chiseled_stone_bricks')));
chk('portal approach: north walkway x14..16, z9..17 is clear air at y1..4', [14,15,16].every(x => [9,10,11,12,13,14,15,16,17].every(z => [1,2,3,4].every(y => nm(at(x, y, z)) === 'air'))));
const flam = new Set(['barrel', 'wall_sign']); let nearFlam = [];
for (let x = 10; x <= 20; x++) for (let y = 0; y <= 7; y++) for (let z = 15; z <= 21; z++) if (flam.has(nm(at(x, y, z)))) nearFlam.push(`${nm(at(x, y, z))}@${x},${y},${z}`);
chk(`nothing burnable within 3 blocks of the portal frame${nearFlam.length ? ': ' + nearFlam.join(' ') : ''} (barrels at x21 z10..13, sign at (11,3,9))`, nearFlam.length === 0);
chk('archways north (z8, x14..16) and west (x8, z14..16) open y1..4, chiseled lintel y5', [14,15,16].every(i => [1,2,3,4].every(y => nm(at(i, y, 8)) === 'air' && nm(at(8, y, i)) === 'air') && nm(at(i, 5, 8)) === 'chiseled_stone_bricks' && nm(at(8, 5, i)) === 'chiseled_stone_bricks'));
chk('roof: top stone brick slabs at y7 over x8..22, z8..22 (except the 4 corner pillars)', (() => { for (let x = 8; x <= 22; x++) for (let z = 8; z <= 22; z++) { const corner = (x === 8 || x === 22) && (z === 8 || z === 22); const b = at(x, 7, z); if (corner ? nm(b) !== 'stone_bricks' : !(nm(b) === 'stone_brick_slab' && b.states['minecraft:vertical_half'] === 'top')) return false; } return true; })());
let merlons = 0; for (let x = 8; x <= 22; x++) for (let z = 8; z <= 22; z++) if (nm(at(x, 8, z)) === 'stone_brick_wall') merlons++;
chk(`battlements: ${merlons} stone brick wall blocks on every other roof-edge block at y8`, merlons === 24);
chk('corner pillars y1..9 with a lantern on top at y10', [[8,8],[22,8],[8,22],[22,22]].every(([x, z]) => [1,2,3,4,5,6,7,8,9].every(y => nm(at(x, y, z)) === 'stone_bricks') && nm(at(x, 10, z)) === 'lantern'));
chk('4 ceiling lanterns hang on chains (chain y6, lantern y5)', [[11,11],[19,11],[11,19],[19,19]].every(([x, z]) => nm(at(x, 6, z)) === 'iron_chain' && nm(at(x, 5, z)) === 'lantern' && s(x, 5, z).hanging === 1));
chk('benches (10,21) (11,21) (19,21) (20,21): back to the south wall (weirdo_direction 2), seat faces north', [10, 11, 19, 20].every(x => nm(at(x, 1, 21)) === 'stone_brick_stairs' && s(x, 1, 21).weirdo_direction === 2));
chk('braziers: lit campfire on a 2-high stone brick pillar at the 4 corners', [[4,4],[26,4],[4,26],[26,26]].every(([x, z]) => nm(at(x, 1, z)) === 'stone_bricks' && nm(at(x, 2, z)) === 'stone_bricks' && nm(at(x, 3, z)) === 'campfire' && s(x, 3, z).extinguished === 0));
chk('wall sign (11,3,9) faces south (facing_direction 3), on the north wall', nm(at(11, 3, 9)) === 'wall_sign' && s(11, 3, 9).facing_direction === 3 && nm(at(11, 3, 8)) === 'stone_bricks');
out.push('detail checks:'); out.push(...spot);

// ---- reference grid: port of NetherPortalMap.ps1 ----
const N = 31;
const g = Array.from({ length: N }, () => new Array(N));
const R2 = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
  let t = ((x * 7 + z * 13) % 11 === 0) ? 'cr' : 'sb';
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) t = ((x + z) % 3 === 0) ? 'mc' : 'ms';
  if (x === 0 || z === 0 || x === 30 || z === 30) t = 'wl';
  g[x][z] = t;
}
for (const i of R2(14, 16)) { g[i][0] = 'gr'; g[0][i] = 'gr'; }
for (const z of R2(0, 7)) for (const x of R2(14, 16)) g[x][z] = 'gr';
for (const x of R2(0, 7)) for (const z of R2(14, 16)) g[x][z] = 'gr';
for (const x of R2(8, 22)) for (const z of R2(8, 22)) g[x][z] = (x === 8 || x === 22 || z === 8 || z === 22) ? 'tw' : 'tf';
for (const [x, z] of [[8,8],[22,8],[8,22],[22,22]]) g[x][z] = 'cp';
for (const i of R2(14, 16)) { g[i][8] = 'door'; g[8][i] = 'door'; }
for (const z of [11, 19]) g[22][z] = 'ib'; for (const x of [11, 19]) g[x][22] = 'ib';
for (const z of R2(9, 17)) for (const x of R2(14, 16)) g[x][z] = 'pa';
for (const x of R2(9, 13)) for (const z of R2(14, 16)) g[x][z] = 'pa';
for (const x of [13, 17]) g[x][18] = 'ob'; for (const x of R2(14, 16)) g[x][18] = 'pv';
g[12][18] = 'ch'; g[18][18] = 'ch';
for (const z of R2(10, 13)) g[21][z] = 'ba';
for (const [x, z] of [[10,21],[11,21],[19,21],[20,21]]) g[x][z] = 'bench';
g[11][9] = 'sign';
for (const [x, z] of [[4,4],[26,4],[4,26],[26,26]]) g[x][z] = 'braz';
for (const [x, z] of [[13,4],[17,4],[4,13],[4,17]]) g[x][z] = 'lp';
const MAP_QUIRKS = {};

// ---- classify each column ----
function classify(x, z) {
  const c = y => nm(at(x, y, z));
  const y1 = c(1), y0 = c(0);
  const inTemple = x >= 8 && x <= 22 && z >= 8 && z <= 22, wallEdge = inTemple && (x === 8 || x === 22 || z === 8 || z === 22);
  if (y1 === 'cobblestone_wall') return 'wl';
  if (wallEdge) { if (y1 === 'air') return 'door'; if (c(9) === 'stone_bricks') return 'cp'; return c(3) === 'iron_bars' ? 'ib' : 'tw'; }
  if (c(3) === 'wall_sign') return 'sign';
  if (y1 === 'obsidian') return c(2) === 'obsidian' ? 'ob' : 'pv';
  if (y1 === 'stone_brick_wall') return 'lp';
  if (y1 === 'stone_bricks' && c(3) === 'campfire') return 'braz';
  const M = { chiseled_stone_bricks: 'ch', barrel: 'ba', stone_brick_stairs: 'bench' };
  if (M[y1]) return M[y1];
  if (y0 === 'stone_bricks') return inTemple ? 'tf' : 'sb';
  return { cracked_stone_bricks: 'cr', gravel: 'gr', mossy_stone_bricks: 'ms', mossy_cobblestone: 'mc', polished_andesite: 'pa' }[y0] || '?' + y1 + '/' + y0;
}
const mine = Array.from({ length: N }, (_, x) => Array.from({ length: N }, (_, z) => classify(x, z)));
const diffs = [];
for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (mine[x][z] !== g[x][z]) diffs.push(`(${x},${z}) map=${g[x][z]} build=${mine[x][z]}${MAP_QUIRKS[x + ',' + z] === mine[x][z] ? ' (expected: oak fence gate the brief adds; the map draws it as path)' : ''}`);
out.push(`top-down plan vs NetherPortalMap.ps1: ${N * N - diffs.length}/${N * N} squares match${diffs.length ? '\n  ' + diffs.join('\n  ') : ''}`);

// highest block with the roof left out (top slabs y7, battlements y8, corner pillars above y6 + their lanterns, ceiling chains + hanging lanterns)
function topBlock(x, z) {
  for (let y = SY - 1; y >= 0; y--) { const b = at(x, y, z), n = nm(b);
    if (n === 'air' || n === 'iron_chain') continue;
    if (y >= 7 && x >= 8 && x <= 22 && z >= 8 && z <= 22) continue;
    if (n === 'lantern' && b.states.hanging) continue;
    return n; }
}
const COL = { sb: '#8c8c8c', cr: '#777777', gr: '#a39e97', ms: '#6e7f5c', mc: '#5f7050', wl: '#5c5c5c', tw: '#55595f', cp: '#3e4248', door: '#f4f1ea', ib: '#9fb0bd',
  tf: '#9a9a9a', pa: '#d2d5d6', ob: '#2a1840', pv: '#7b3fb0', ch: '#e0e0e0', ba: '#8b5a2b', bench: '#6a6a6a', sign: '#c49a5a', braz: '#ff8a2a', lp: '#ffd37a' };
const BCOL = { stone_bricks: '#8c8c8c', cracked_stone_bricks: '#777777', chiseled_stone_bricks: '#e0e0e0', gravel: '#a39e97', mossy_stone_bricks: '#6e7f5c',
  mossy_cobblestone: '#5f7050', cobblestone_wall: '#5c5c5c', polished_andesite: '#d2d5d6', obsidian: '#2a1840', iron_bars: '#9fb0bd', barrel: '#8b5a2b',
  stone_brick_stairs: '#6a6a6a', wall_sign: '#c49a5a', campfire: '#ff8a2a', lantern: '#ffd37a', stone_brick_wall: '#7a7a7a' };
const C = 20, PAD = 30, TITLE = 50, GAP = 40;
const W = PAD * 2 + N * C * 3 + GAP * 2, H = TITLE + N * C + PAD * 2 + 20;
const cv = createCanvas(W, H); const ctx = cv.getContext('2d');
ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, W, H);
[['Reference: NetherPortalMap.ps1 grid', (x, z) => COL[g[x][z]]],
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
