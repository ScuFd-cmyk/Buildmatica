// Verify enchanting_brewing.mcstructure: header, palette, entities, top-down vs EnchantingBrewingMap.ps1, materials.
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const { readMcstructure } = require('./mcslib');

const DIR = process.argv[2] || '/home/user/Buildmatica/exports/enchanting-brewing';
const R = readMcstructure(path.join(DIR, 'enchanting_brewing.mcstructure'));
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
const EXPECT = { Barrel: 'barrel', Lectern: 'lectern', BrewingStand: 'brewing_stand', EnchantTable: 'enchanting_table' };
let beErr = 0;
for (const e of ents) if (nm(at(e.x, e.y, e.z)) !== EXPECT[e.id]) beErr++;
for (let x = 0; x < SX; x++) for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) {
  const n = nm(at(x, y, z));
  if (Object.values(EXPECT).includes(n) && !ents.some(e => e.x === x && e.y === y && e.z === z)) beErr++;
}
out.push(`  every barrel/lectern/brewing stand/enchanting table has its entity: ${beErr === 0 ? 'yes' : beErr + ' problems'}`);

// spot checks
const spot = [];
const chk = (label, ok) => spot.push(`  ${ok ? 'OK ' : 'BAD'} ${label}`);
const s = (x, y, z) => at(x, y, z).states;
// bookshelf check: Chebyshev distance 2 from table, y1..2, with air between
const shelves = [];
for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (const y of [1, 2])
  if (Math.max(Math.abs(dx), Math.abs(dz)) === 2 && nm(at(15 + dx, y, 15 + dz)) === 'bookshelf') shelves.push([15 + dx, y, 15 + dz]);
let gapOk = true;
for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (const y of [1, 2]) {
  if (dx === 0 && dz === 0 && y === 1) continue;
  if (nm(at(15 + dx, y, 15 + dz)) !== 'air') gapOk = false;
}
chk(`enchanting table at (15,1,15): ${nm(at(15, 1, 15))}`, nm(at(15, 1, 15)) === 'enchanting_table');
chk(`bookshelves 2 blocks from the table: ${shelves.length} (need exactly 15), all at y1, gap at (13,1,15) = ${nm(at(13, 1, 15))}`, shelves.length === 15 && shelves.every(p => p[1] === 1));
chk('air between table and shelves (x14..16, z14..16, y1..2 except the table)', gapOk);
chk('nether wart age 3 on soul sand x3..6 z23..24', [3,4,5,6].every(x => [23,24].every(z => nm(at(x,1,z)) === 'nether_wart' && s(x,1,z).age === 3 && nm(at(x,0,z)) === 'soul_sand')));
chk('sugar cane 2 tall on sand next to water', [8,9,10,11].every(x => nm(at(x,0,24)) === 'water' && [23,25].every(z => nm(at(x,0,z)) === 'sand' && nm(at(x,1,z)) === 'reeds' && nm(at(x,2,z)) === 'reeds' && nm(at(x,3,z)) === 'air')));
chk('cauldrons full of water at (19,1,23) (23,1,23)', [19,23].every(x => nm(at(x,1,23)) === 'cauldron' && s(x,1,23).fill_level === 6 && s(x,1,23).cauldron_liquid === 'water'));
chk('brewing stands at z25 x20,22,24,26', [20,22,24,26].every(x => nm(at(x,1,25)) === 'brewing_stand'));
chk('fence gate (13,1,26) facing east', nm(at(13,1,26)) === 'fence_gate' && s(13,1,26)['minecraft:cardinal_direction'] === 'east');
chk('lightning rod (15,18,15) up, slab (15,17,15)', nm(at(15,18,15)) === 'lightning_rod' && s(15,18,15).facing_direction === 1 && nm(at(15,17,15)) === 'dark_oak_slab');
chk('chain (15,10..16,15) + hanging lantern (15,9,15)', [10,11,12,13,14,15,16].every(y => nm(at(15,y,15)) === 'iron_chain') && nm(at(15,9,15)) === 'lantern' && s(15,9,15).hanging === 1);
chk('3 tower doorways open y1..3 with chiseled lintel y4', [[10,14],[10,15],[10,16],[14,10],[15,10],[16,10],[14,20],[15,20],[16,20]].every(([x,z]) => [1,2,3].every(y => nm(at(x,y,z)) !== 'stone_bricks' && nm(at(x,y,z)) !== 'dark_oak_log') && nm(at(x,4,z)) === 'chiseled_stone_bricks'));
chk('dark oak leaves all persistent', pal.filter(p => nm(p) === 'dark_oak_leaves').every(p => p.states.persistent_bit === 1));
// roof stairs: count per ring + corner shapes
const ringInfo = [];
for (let d = 6; d >= 1; d--) {
  const y = 11 + (6 - d); let n = 0, ok = true, corners = [];
  for (let dx = -d; dx <= d; dx++) for (let dz = -d; dz <= d; dz++) {
    if (Math.max(Math.abs(dx), Math.abs(dz)) !== d) continue;
    const b = at(15 + dx, y, 15 + dz); if (nm(b) !== 'dark_oak_stairs') { ok = false; continue; } n++;
    const c = b.states['minecraft:corner'];
    if (Math.abs(dx) === d && Math.abs(dz) === d) corners.push(c); else if (c !== 'none') ok = false;
  }
  ringInfo.push(`y${y}: ${n} stairs, corners ${corners.join('/')}`);
  if (!ok || corners.some(c => !c.startsWith('outer'))) spot.push(`  BAD ring y${y}`);
}
spot.push('  roof rings: ' + ringInfo.join('; '));
out.push('detail checks:'); out.push(...spot);

// ---- reference grid: port of EnchantingBrewingMap.ps1 ----
const N = 31;
const g = Array.from({ length: N }, () => new Array(N));
const R2 = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
  let t = 'gs';
  if (x <= 1 || z <= 1 || x >= 29 || z >= 29) t = ((x + z) % 3 === 0) ? 'mc' : 'ms';
  if (x === 0 || z === 0 || x === 30 || z === 30) t = 'wl';
  g[x][z] = t;
}
for (const i of R2(14, 16)) { g[0][i] = 'gr'; g[i][0] = 'gr'; g[i][30] = 'gr'; }
for (const x of R2(0, 9)) for (const z of R2(14, 16)) g[x][z] = 'gr';
for (const z of R2(0, 9)) for (const x of R2(14, 16)) g[x][z] = 'gr';
for (const z of R2(21, 30)) for (const x of R2(14, 16)) g[x][z] = 'gr';
for (const x of R2(10, 20)) for (const z of R2(10, 20)) g[x][z] = (x === 10 || x === 20 || z === 10 || z === 20) ? 'tw' : 'tf';
for (const [x, z] of [[10,10],[20,10],[10,20],[20,20]]) g[x][z] = 'tlog';
for (const x of [12, 18]) { g[x][10] = 'pg'; g[x][20] = 'pg'; } for (const z of [12, 18]) g[10][z] = 'pg'; for (const z of [12, 15, 18]) g[20][z] = 'pg';
for (const i of R2(14, 16)) { g[10][i] = 'door'; g[i][10] = 'door'; g[i][20] = 'door'; }
for (const x of [11, 12]) g[x][15] = 'carpet'; for (const z of [11, 12, 18, 19]) g[15][z] = 'carpet';
for (const x of R2(13, 17)) for (const z of R2(13, 17)) if (x === 13 || x === 17 || z === 13 || z === 17) g[x][z] = 'bs';
g[13][15] = 'carpet'; g[15][15] = 'et';
for (const z of R2(12, 18)) g[19][z] = 'bs';
g[11][11] = 'anv'; g[11][19] = 'anv'; g[19][11] = 'lec'; g[19][19] = 'ba';
for (const x of R2(17, 28)) for (const z of R2(22, 28)) g[x][z] = (x === 17 || x === 28 || z === 22 || z === 28) ? 'hw' : 'hf';
for (const [x, z] of [[17,22],[28,22],[17,28],[28,28]]) g[x][z] = 'tlog';
for (const x of [20, 25]) { g[x][22] = 'pg'; g[x][28] = 'pg'; } g[28][25] = 'pg';
for (const z of R2(24, 26)) g[17][z] = 'door';
g[19][23] = 'cau'; g[23][23] = 'cau'; for (const x of [20, 21, 25, 26]) g[x][23] = 'ba';
for (const x of [20, 22, 24, 26]) g[x][25] = 'brew';
for (const x of R2(20, 25)) g[x][27] = 'ba';
for (const x of R2(2, 13)) for (const z of [22, 28]) g[x][z] = 'fen';
for (const z of R2(22, 28)) for (const x of [2, 13]) g[x][z] = 'fen';
g[13][26] = 'gr';
for (const x of R2(3, 6)) for (const z of [23, 24]) g[x][z] = 'nw';
for (const x of R2(8, 11)) { g[x][23] = 'sc'; g[x][24] = 'wa'; g[x][25] = 'sc'; }
for (const x of [3, 4]) for (const z of [26, 27]) g[x][z] = 'mel';
for (const x of R2(3, 8)) for (const z of R2(3, 8)) g[x][z] = ['fl', 'fl2', 'fl3'][(x + z) % 3];
for (const x of R2(23, 27)) for (const z of R2(12, 18)) g[x][z] = ['fl', 'fl2', 'fl3'][(x + z) % 3];
for (const [x, z] of [[25,4],[26,4],[25,5],[26,5]]) g[x][z] = 'tr';
for (const [x, z] of [[8,12],[8,18],[12,8],[18,8],[13,21],[17,21]]) g[x][z] = 'lp';
// known map quirk: the map draws the fence gate cell (13,26) as path ('gr'); the build has the gate there
const MAP_QUIRKS = { '13,26': 'gate' };

// ---- classify each column ----
function classify(x, z) {
  const c = y => nm(at(x, y, z));
  const y1 = c(1), y0 = c(0);
  const inTower = x >= 10 && x <= 20 && z >= 10 && z <= 20, inHut = x >= 17 && x <= 28 && z >= 22 && z <= 28;
  if (y1 === 'cobblestone_wall') return 'wl';
  if (y1 === 'dark_oak_log') return (inTower || inHut) ? 'tlog' : 'tr';
  if (inTower && (x === 10 || x === 20 || z === 10 || z === 20)) {
    if (y1 === 'air' || y1 === 'purple_carpet') return 'door';
    return [3, 4, 5, 7, 8].some(y => c(y) === 'purple_stained_glass_pane') ? 'pg' : 'tw';
  }
  if (inHut && (x === 17 || x === 28 || z === 22 || z === 28)) {
    if (y1 === 'air') return 'door';
    return [2, 3].some(y => c(y) === 'purple_stained_glass_pane') ? 'pg' : 'hw';
  }
  const M = { purple_carpet: 'carpet', bookshelf: 'bs', enchanting_table: 'et', anvil: 'anv', grindstone: 'anv', lectern: 'lec', barrel: 'ba',
    cauldron: 'cau', brewing_stand: 'brew', oak_fence: 'fen', fence_gate: 'gate', nether_wart: 'nw', reeds: 'sc', melon_block: 'mel',
    allium: 'fl', cornflower: 'fl2', azure_bluet: 'fl3', spruce_fence: 'lp' };
  if (M[y1]) return M[y1];
  if (y1 === 'air' && y0 === 'water') return 'wa';
  return { grass_block: 'gs', gravel: 'gr', mossy_stone_bricks: 'ms', mossy_cobblestone: 'mc', dark_oak_planks: 'tf', stone_bricks: 'hf' }[y0] || '?' + y1 + '/' + y0;
}
const mine = Array.from({ length: N }, (_, x) => Array.from({ length: N }, (_, z) => classify(x, z)));
const diffs = [];
for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (mine[x][z] !== g[x][z]) diffs.push(`(${x},${z}) map=${g[x][z]} build=${mine[x][z]}${MAP_QUIRKS[x + ',' + z] === mine[x][z] ? ' (expected: oak fence gate the brief adds; the map draws it as path)' : ''}`);
out.push(`top-down plan vs EnchantingBrewingMap.ps1: ${N * N - diffs.length}/${N * N} squares match${diffs.length ? '\n  ' + diffs.join('\n  ') : ''}`);

// highest block with roofs left out (tower pyramid y>=11 incl. beam ring, slab, rod, roof chain; hut roof + gable fill; hanging lanterns; tree crown kept)
function topBlock(x, z) {
  for (let y = SY - 1; y >= 0; y--) {
    const b = at(x, y, z), n = nm(b);
    if (n === 'air' || n === 'iron_chain' || n === 'lightning_rod') continue;
    if ((n === 'dark_oak_stairs' || n === 'dark_oak_slab') ) continue;
    if (n === 'dark_oak_log' && y >= 11) continue;
    if (n === 'dark_oak_planks' && y >= 5) continue;
    if (n === 'lantern' && b.states.hanging) continue;
    if (n === 'dark_oak_leaves') return n;
    return n;
  }
}
const COL = { gs: '#6aa84f', gr: '#a39e97', ms: '#6e7f5c', mc: '#5f7050', wl: '#5c5c5c', tw: '#8c8c8c', tf: '#4a3320', tlog: '#3b2a1a', pg: '#a05ad0', door: '#f4f1ea',
  carpet: '#8e3fbf', bs: '#a0703a', et: '#c0303a', anv: '#454545', lec: '#b08850', ba: '#8b5a2b', hw: '#5a3d22', hf: '#8c8c8c', cau: '#3f76e4', brew: '#d8c040',
  fen: '#a07c4a', gate: '#c49a5a', nw: '#a02020', sc: '#88c060', wa: '#3f76e4', mel: '#7aa83a', fl: '#b060d0', fl2: '#4a6ae0', fl3: '#e0e8f0', tr: '#3b2a1a', lp: '#ffd37a' };
const BCOL = { grass_block: '#6aa84f', gravel: '#9a928c', mossy_stone_bricks: '#6a7a5c', mossy_cobblestone: '#5f7050', cobblestone_wall: '#626262', stone_bricks: '#7d7d7d',
  chiseled_stone_bricks: '#8a8a8a', dark_oak_log: '#3b2a1a', dark_oak_planks: '#4a3320', purple_stained_glass_pane: '#a05ad0', purple_carpet: '#8e3fbf', bookshelf: '#a0703a',
  enchanting_table: '#c0303a', anvil: '#454545', grindstone: '#9a9a9a', lectern: '#b08850', barrel: '#7a5530', cobblestone: '#6f6f6f', cauldron: '#3f76e4',
  brewing_stand: '#d8c040', oak_fence: '#a07c4a', fence_gate: '#c49a5a', nether_wart: '#a02020', reeds: '#88c060', water: '#3f76e4', melon_block: '#7aa83a',
  allium: '#b060d0', cornflower: '#4a6ae0', azure_bluet: '#e0e8f0', dark_oak_leaves: '#2f5a1f', lantern: '#ffcf5a', spruce_fence: '#5a3d22', sand: '#e3d8a6', soul_sand: '#5a4030' };
const C = 20, PAD = 30, TITLE = 50, GAP = 40;
const W = PAD * 2 + N * C * 3 + GAP * 2, H = TITLE + N * C + PAD * 2 + 20;
const cv = createCanvas(W, H); const ctx = cv.getContext('2d');
ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, W, H);
[['Reference: EnchantingBrewingMap.ps1 grid', (x, z) => COL[g[x][z]]],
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
