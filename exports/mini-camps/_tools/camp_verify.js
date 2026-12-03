// Verify an Expedition Mini Camp .mcstructure: header, palette, entities, Waystone Plaza, enclosure, light, renders, materials .txt
// usage: node camp_verify.js <camp.json>   (camp.json holds name, dir, number, floorY, plaza center, gate cells, story, notes)
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const { readMcstructure } = require('./mcslib');

const CFG = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const FILE = CFG.file || path.join(CFG.dir, CFG.name + '.mcstructure');
const R = readMcstructure(FILE);
const { root, SX, SY, SZ, st, pal, L0, at, isVoid, ents } = R;
const nm = b => b.name.replace('minecraft:', '');
const N = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= SX || y >= SY || z >= SZ) ? 'air' : nm(at(x, y, z));
const out = [], spot = [];
const chk = (label, ok) => { spot.push(`  ${ok ? 'OK ' : 'BAD'} ${label}`); if (!ok) process.exitCode = 1; };
const Y = CFG.floorY + 1;

// ---------- header / palette / entities ----------
out.push(`file: ${path.basename(FILE)} (${fs.statSync(FILE).size} bytes)`);
out.push(`format_version: ${root.format_version}`);
out.push(`size: [${root.size.join(', ')}]  (footprint ${SX} x ${SZ}, height ${SY})`);
out.push(`structure_world_origin: [${root.structure_world_origin.join(', ')}]`);
out.push(`first byte: 0x${R.firstByte.toString(16)} (0x0a = compound, no 8-byte header)`);
out.push(`block_indices: ${st.block_indices.length} layers, layer0 ${L0.length} (expected ${SX * SY * SZ}), layer1 all -1: ${st.block_indices[1].every(v => v === -1)}`);
out.push(`entities: ${st.entities.length}`);
out.push(`palette: ${pal.length} entries`);
for (const [i, p] of pal.entries()) out.push(`  [${i}] ${p.name} ${JSON.stringify(p.states)}`);
const BE = { Chest: ['chest'], Barrel: ['barrel'], Furnace: ['furnace'], Smoker: ['smoker'], Sign: ['standing_sign', 'wall_sign', 'spruce_standing_sign', 'spruce_wall_sign'], Bed: ['bed'], Banner: ['wall_banner', 'standing_banner'], EnderChest: ['ender_chest'], Beacon: ['beacon'], EnchantTable: ['enchanting_table'], ItemFrame: ['frame'], Lectern: ['lectern'], BrewingStand: ['brewing_stand'], BlastFurnace: ['blast_furnace'], Barrel: ['barrel'] };
const needBE = new Set(Object.values(BE).flat());
let beBad = 0;
for (const e of ents) if (!(BE[e.id] || []).includes(N(e.x, e.y, e.z))) beBad++;
for (let x = 0; x < SX; x++) for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) if (needBE.has(N(x, y, z)) && !ents.some(e => e.x === x && e.y === y && e.z === z)) beBad++;
out.push(`block_position_data: ${ents.length} block entities ${JSON.stringify(ents.reduce((a, e) => (a[e.id] = (a[e.id] || 0) + 1, a), {}))}, all matched to their blocks: ${beBad === 0 ? 'yes' : beBad + ' problems'}`);
for (const e of ents.filter(e => e.id === 'Sign')) out.push(`  sign @${e.x},${e.y},${e.z}: ${JSON.stringify(e.FrontText.Text)}`);
for (const e of ents.filter(e => e.id === 'Banner')) out.push(`  banner @${e.x},${e.y},${e.z}: base ${e.Base}, patterns ${JSON.stringify(e.Patterns)}`);
for (const e of ents.filter(e => e.id === 'Bed')) out.push(`  bed half @${e.x},${e.y},${e.z}: color ${e.color}`);
const banned = ['barrier', 'light_block', 'structure_block', 'structure_void', 'command_block', 'respawn_anchor', 'portal', 'lava', 'flowing_lava', 'fire'];
chk(`no banned blocks (${banned.join(', ')}) and no entities`, !pal.some(p => banned.includes(nm(p)) || nm(p).startsWith('light_block')) && st.entities.length === 0);
const MAXF = CFG.maxFootprint || 21, MINF = CFG.maxFootprint ? 1 : 15, MAXH = CFG.maxHeight || 16;
chk(`height ${SY} is under ${MAXH}, footprint ${SX}x${SZ} within ${MINF}..${MAXF}${CFG.maxFootprint ? ' (size override)' : ''}`, SY < MAXH && SX >= MINF && SX <= MAXF && SZ >= MINF && SZ <= MAXF);

// ---------- block classes ----------
const TRANSPARENT = n => n === 'air' || /fence|_gate$|lantern|campfire|sign|banner|^bed$|chest|carpet|torch|flower|grass$|^tall_grass/.test(n);
const SOLID_TOP = n => !TRANSPARENT(n) && !/water|lava/.test(n); // something you can stand on
const NONSPAWN_TOP = n => /slab|stairs|grass_path|glass|carpet|leaves|ice/.test(n); // mobs can't spawn on these
const BARRIER = n => !(n === 'air' || /sign|banner|lantern|carpet|torch/.test(n)); // blocks a mob from walking through at this layer
const counts = {}; let beds = 0;
let voidCells = 0;
for (const i of L0) { if (i < 0) { voidCells++; continue; } const n = nm(pal[i]); counts[n] = (counts[n] || 0) + 1; }
beds = (counts.bed || 0) / 2;
if (voidCells) out.push(`structure void cells (index -1, keep the world's existing blocks): ${voidCells}`);

// ---------- Waystone Plaza ----------
const [PX, PZ] = CFG.plazaCenter;
const center = [], above = [], under = [];
for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
  under.push(N(PX + dx, CFG.floorY, PZ + dz));
  for (let y = Y; y < Y + 4; y++) (y === Y ? center : above).push(N(PX + dx, y, PZ + dz));
}
chk(`Waystone Plaza center 3x3 (x${PX - 1}..${PX + 1}, z${PZ - 1}..${PZ + 1}) at y${Y} is air: ${[...new Set(center)].join(',')}`, center.every(n => n === 'air'));
chk(`3 more blocks of air above it (y${Y + 1}..${Y + 3}), so 4 clear in all: ${[...new Set(above)].join(',')}`, above.every(n => n === 'air'));
let skyClear = true; for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = Y; y < SY; y++) if (N(PX + dx, y, PZ + dz) !== 'air') skyClear = false;
out.push(`  plaza center open to the sky all the way up: ${skyClear}`);
chk(`floor under the plaza center (y${CFG.floorY}) is solid: ${[...new Set(under)].join(',')}`, under.every(SOLID_TOP));
const border = []; for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.max(Math.abs(dx), Math.abs(dz)) === 2) border.push([PX + dx, PZ + dz]);
const borderLights = border.filter(([x, z]) => [Y, Y + 1, Y + 2, Y + 3].some(y => /lantern|campfire|torch|shroomlight|end_rod/.test(N(x, y, z)))).length;
chk(`plaza lit from the border only: ${borderLights} lights on the border, none in the center`, borderLights > 0 && center.every(n => n === 'air'));
const wsign = ents.find(e => e.id === 'Sign' && /WAYSTONE/.test(e.FrontText.Text));
chk(`WAYSTONE sign next to the plaza: ${wsign ? `@${wsign.x},${wsign.y},${wsign.z} "${wsign.FrontText.Text.replace(/\n/g, ' / ')}"` : 'missing'}`, !!wsign && Math.max(Math.abs(wsign.x - PX), Math.abs(wsign.z - PZ)) <= 3 && wsign.FrontText.Text.includes(CFG.number));
// visible from the entrance: clear straight walk from the gate to the plaza, no steps
let walk = true; for (const [x, z] of CFG.approach) { if (N(x, Y, z) !== 'air' || N(x, Y + 1, z) !== 'air' || !SOLID_TOP(N(x, CFG.floorY, z))) walk = false; }
chk(`straight, level, open walk from the gate to the plaza (${CFG.approach.length} cells, all floor y${CFG.floorY}, 2 blocks clear)`, walk);

// ---------- required features ----------
const sig = ents.find(e => e.id === 'Sign' && /EXPEDITION CAMP/.test(e.FrontText.Text));
chk(`series sign "EXPEDITION CAMP / ${CFG.number}" (spruce): ${sig ? `@${sig.x},${sig.y},${sig.z} ${N(sig.x, sig.y, sig.z)}` : 'missing'}`, !!sig && sig.FrontText.Text.includes(CFG.number) && N(sig.x, sig.y, sig.z).startsWith('spruce'));
chk(`blue-and-white banner over the entrance`, ents.some(e => e.id === 'Banner' && e.Base === 15 && (e.Patterns || []).some(p => p.Color === 4)));
const NOBED = !!(CFG.nether || CFG.end);
const need = NOBED ? ['chest', 'crafting_table', 'campfire'] : ['bed', 'chest', 'crafting_table', 'campfire'];
chk(`has ${NOBED ? '' : '2 beds, '}chest, crafting table, furnace/smoker, campfire: beds ${beds}, ${need.map(n => `${n} ${counts[n] || 0}`).join(', ')}, furnace ${counts.furnace || 0}, smoker ${counts.smoker || 0}`,
  (NOBED ? beds === 0 : beds === 2) && need.every(n => counts[n]) && (counts.furnace || counts.smoker));

// ---------- enclosure: flood fill at the standing layer (2 high) from the plaza ----------
const inside = new Set(), q = [[PX, PZ]]; inside.add(PX + ',' + PZ); let escaped = null;
while (q.length) { const [x, z] = q.pop();
  if (x <= 0 || z <= 0 || x >= SX - 1 || z >= SZ - 1) { escaped = [x, z]; break; }
  for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, nz = z + dz, k = nx + ',' + nz;
    if (inside.has(k)) continue;
    // a mob gets through if both the standing layer and the one above are passable, or it can hop a 1-high block (top layer passable, the one above that too)
    const lo = N(nx, Y, nz), hi = N(nx, Y + 1, nz), hi2 = N(nx, Y + 2, nz);
    const fenceLike = /fence|wall|_gate$/.test(lo);
    const pass = (!BARRIER(lo) && !BARRIER(hi)) || (!fenceLike && BARRIER(lo) && !BARRIER(hi) && hi !== 'lantern' && !BARRIER(hi2)) // a lantern on a 1-high block makes it ~1.56 high: too tall to hop;
    if (!pass) continue; inside.add(k); q.push([nx, nz]); } }
chk(`enclosed: flood fill from the plaza ${escaped ? `ESCAPES at (${escaped})` : `stays inside (${inside.size} cells reachable)`}`, !escaped);
const gate = CFG.gate.map(([x, z]) => N(x, Y, z));
chk(`entrance closes with a gate: ${gate.join(',')}`, gate.every(n => /gate|door/.test(n)));

// ---------- light: block-light flood from lanterns / campfires ----------
const EMIT = { lantern: 15, copper_lantern: 15, waxed_copper_lantern: 15, copper_bulb: 15, waxed_copper_bulb: 15, campfire: 15, soul_lantern: 10, soul_campfire: 10, soul_torch: 10, glowstone: 15, sea_lantern: 15, shroomlight: 15, torch: 14, end_rod: 14, jack_o_lantern: 15 };
const light = new Int8Array(SX * SY * SZ), I = (x, y, z) => (x * SY + y) * SZ + z;
const lq = [];
for (let x = 0; x < SX; x++) for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) { const e = EMIT[N(x, y, z)]; if (e) { light[I(x, y, z)] = e; lq.push([x, y, z]); } }
const OPAQUE = n => !TRANSPARENT(n) && !/slab|stairs|glass|pane|bars|leaves|water|ice/.test(n);
while (lq.length) { const [x, y, z] = lq.shift(); const l = light[I(x, y, z)];
  for (const [dx, dy, dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) { const nx = x + dx, ny = y + dy, nz = z + dz;
    if (nx < 0 || ny < 0 || nz < 0 || nx >= SX || ny >= SY || nz >= SZ) continue;
    if (OPAQUE(N(nx, ny, nz))) continue; if (light[I(nx, ny, nz)] >= l - 1) continue; light[I(nx, ny, nz)] = l - 1; lq.push([nx, ny, nz]); } }
// walkable: a passable cell with a standable block under it (beds, fences, gates excluded: nothing spawns on them)
const walkable = [];
for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) for (let y = 1; y < SY; y++) {
  const n = N(x, y, z), below = N(x, y - 1, z);
  if (BARRIER(n) && !/carpet/.test(n)) continue;
  if (!SOLID_TOP(below) || /fence|_gate$|wall$/.test(below)) continue;
  walkable.push({ x, y, z, l: light[I(x, y, z)], insideRing: inside.has(x + ',' + z), spawnProof: NONSPAWN_TOP(below) });
}
const inWalk = walkable.filter(w => w.insideRing), outWalk = walkable.filter(w => !w.insideRing);
const dark = walkable.filter(w => w.l === 0);
if (process.env.DUMP_DIM) console.log('dim:', walkable.filter(w => w.l <= +process.env.DUMP_DIM).map(w => `(${w.x},${w.y},${w.z})=${w.l}`).join(' '));
const minIn = Math.min(...inWalk.map(w => w.l)), minAll = Math.min(...walkable.map(w => w.l));
chk(`no dark spots: ${walkable.length} walkable blocks (${inWalk.length} inside, ${outWalk.length} apron/roof/wall tops), lowest light ${minAll} (inside ${minIn}); ${dark.length} at light 0${dark.length ? ' ' + dark.slice(0, 12).map(w => `(${w.x},${w.y},${w.z})`).join(' ') : ''}`, dark.length === 0);
out.push(`  inside light levels: ${[...new Set(inWalk.map(w => w.l))].sort((a, b) => a - b).join(',')} (hostile mobs only spawn at block light 0 in Bedrock)`);
if (CFG.wallNote) out.push('  ' + CFG.wallNote);

if (process.env.PROBE) console.log('PROBE', process.env.PROBE.split(';').map(p => p + '=' + eval('N(' + p + ')')).join(' '));
for (const c of CFG.extraChecks || []) chk(c.label, eval(c.expr));
out.push('detail checks:'); out.push(...spot);

// ---------- colors ----------
const COL = { grass_block: '#6aa84f', grass_path: '#b89a5a', cobblestone: '#7a7a7a', mossy_cobblestone: '#5f7050', smooth_stone: '#c8c8c8', oak_planks: '#c49a5a',
  oak_log: '#6b4a2b', stripped_oak_log: '#c8a46a', spruce_log: '#3d2a18', spruce_fence: '#5a3d22', oak_fence: '#a07c4a', fence_gate: '#e0b070',
  white_wool: '#f2f2f2', blue_wool: '#3c44aa', lantern: '#ffcf5a', campfire: '#ff8a2a', bed: '#3c44aa', chest: '#a8742a', barrel: '#8b5a2b',
  crafting_table: '#9a6a3a', furnace: '#555555', spruce_stairs: '#5a3d22', spruce_standing_sign: '#e0c080', wall_banner: '#ffffff' };
Object.assign(COL, { water: '#3f76e4', spruce_planks: '#7a5a34', spruce_slab: '#8a6a40', hay_block: '#d9b42a', dirt: '#8b6440', oak_log: '#6b5132', stripped_spruce_log: '#a58a5c', spruce_log: '#3d2c1a', dark_oak_planks: '#4a3018', clay: '#a0a6b4', glass_pane: '#cfe8f0', wooden_door: '#9a7040', oak_stairs: '#b08a50' });
const col = n => COL[n] || '#ff00ff';
const roofSkip = (n, y) => (CFG.roofBlocks || []).includes(n) && y >= (CFG.roofFromY || 99);
function top(x, z, skipRoof) { for (let y = SY - 1; y >= 0; y--) { const n = N(x, y, z); if (n === 'air') continue; if (skipRoof && roofSkip(n, y)) continue; return [n, y]; } return ['air', -1]; }
const shade = (hex, f) => { const v = parseInt(hex.slice(1), 16); const c = [16, 8, 0].map(s => Math.max(0, Math.min(255, Math.round(((v >> s) & 255) * f)))); return `rgb(${c.join(',')})`; };

// ---------- top-down PNG ----------
{ const CS = 30, PAD = 40, TITLE = 60, W = PAD * 2 + SX * CS + 300, H = TITLE + PAD + SZ * CS + 60;
  const cv = createCanvas(W, H), g = cv.getContext('2d');
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#222'; g.font = 'bold 22px sans-serif'; g.fillText(`Camp ${CFG.number}: ${CFG.name}`, PAD, 32);
  g.font = '14px sans-serif'; g.fillStyle = '#444'; g.fillText(`Top-down, highest block per column (tent/roof wool left out). 1 square = 1 block, north is up. Floor y${CFG.floorY}.`, PAD, 52);
  const used = new Set();
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) { const [n, y] = top(x, z, true); const px = PAD + x * CS, py = TITLE + PAD + z * CS;
    if (n === 'air') { g.fillStyle = '#e4e0d6'; g.fillRect(px, py, CS, CS); continue; }
    used.add(n); g.fillStyle = shade(col(n), 0.75 + y * 0.03); g.fillRect(px, py, CS, CS); g.strokeStyle = 'rgba(0,0,0,0.15)'; g.strokeRect(px + 0.5, py + 0.5, CS - 1, CS - 1); }
  // waystone outline
  g.strokeStyle = '#1565c0'; g.lineWidth = 3; g.strokeRect(PAD + (PX - 1) * CS, TITLE + PAD + (PZ - 1) * CS, 3 * CS, 3 * CS);
  g.setLineDash([6, 4]); g.strokeRect(PAD + (PX - 2) * CS, TITLE + PAD + (PZ - 2) * CS, 5 * CS, 5 * CS); g.setLineDash([]); g.lineWidth = 1;
  g.fillStyle = '#1565c0'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText('W', PAD + (PX + 0.5) * CS, TITLE + PAD + (PZ + 0.5) * CS + 9); g.textAlign = 'left';
  g.fillStyle = '#222'; g.font = 'bold 13px sans-serif';
  const ENT = CFG.entrance || 'south'; g.fillText(ENT === 'north' ? 'N  (entrance)' : 'N', PAD + SX * CS / 2 - 4, TITLE + PAD - 8); g.fillText(ENT === 'south' ? 'S  (entrance)' : ENT === 'east' ? 'S        (entrance on the east side →)' : ENT === 'west' ? 'S        (← entrance on the west side)' : 'S', PAD + SX * CS / 2 - 4, TITLE + PAD + SZ * CS + 18);
  for (let i = 0; i < SX; i += 5) { g.fillStyle = '#666'; g.font = '11px sans-serif'; g.fillText(String(i), PAD + i * CS + 10, TITLE + PAD + SZ * CS + 36); }
  let ly = TITLE + PAD; const lx = PAD + SX * CS + 24; g.fillStyle = '#222'; g.font = 'bold 15px sans-serif'; g.fillText('Legend', lx, ly - 8);
  for (const n of [...used].sort()) { g.fillStyle = col(n); g.fillRect(lx, ly, 16, 16); g.strokeStyle = '#0004'; g.strokeRect(lx, ly, 16, 16); g.fillStyle = '#222'; g.font = '12.5px sans-serif'; g.fillText(n, lx + 24, ly + 13); ly += 22; }
  g.strokeStyle = '#1565c0'; g.lineWidth = 3; g.strokeRect(lx, ly + 6, 16, 16); g.lineWidth = 1; g.fillStyle = '#222'; g.fillText('Waystone spot (3x3 air)', lx + 24, ly + 19);
  fs.writeFileSync(path.join(CFG.dir, `${CFG.name}_topdown.png`), cv.toBuffer('image/png')); }

// ---------- side views (south and east elevations) ----------
{ const CS = 22, PAD = 30, GAP = 50, TITLE = 60, W = PAD * 2 + (SX + SZ) * CS + GAP, H = TITLE + SY * CS + PAD + 30;
  const cv = createCanvas(W, H), g = cv.getContext('2d');
  g.fillStyle = '#dfe9f3'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#222'; g.font = 'bold 20px sans-serif'; g.fillText(`Camp ${CFG.number}: side views (nearest block, farther = darker)`, PAD, 30);
  const views = [['South side (looking north)', SX, (u, y) => { for (let z = SZ - 1; z >= 0; z--) { const n = N(u, y, z); if (n !== 'air') return [n, SZ - 1 - z]; } }],
                 ['East side (looking west)', SZ, (u, y) => { for (let x = SX - 1; x >= 0; x--) { const n = N(x, y, SZ - 1 - u); if (n !== 'air') return [n, SX - 1 - x]; } }]];
  let ox = PAD;
  for (const [title, len, f] of views) { g.fillStyle = '#222'; g.font = 'bold 14px sans-serif'; g.fillText(title, ox, TITLE - 8);
    for (let u = 0; u < len; u++) for (let y = 0; y < SY; y++) { const r = f(u, y); if (!r) continue; const [n, d] = r;
      g.fillStyle = shade(col(n), 1 - Math.min(0.55, d * 0.03)); g.fillRect(ox + u * CS, TITLE + (SY - 1 - y) * CS, CS, CS); g.strokeStyle = 'rgba(0,0,0,0.12)'; g.strokeRect(ox + u * CS + 0.5, TITLE + (SY - 1 - y) * CS + 0.5, CS - 1, CS - 1); }
    g.strokeStyle = '#8a6a3a'; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(ox, TITLE + (SY - 1 - CFG.floorY) * CS); g.lineTo(ox + len * CS, TITLE + (SY - 1 - CFG.floorY) * CS); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#555'; g.font = '11px sans-serif'; for (let y = 0; y < SY; y += 2) g.fillText('y' + y, ox - 24 < 0 ? 2 : ox - 26, TITLE + (SY - 1 - y) * CS + 15);
    ox += len * CS + GAP; }
  g.fillStyle = '#444'; g.font = '12px sans-serif'; g.fillText(`Dashed line = floor y${CFG.floorY}; everything below it is the foundation skirt.`, PAD, H - 10);
  fs.writeFileSync(path.join(CFG.dir, `${CFG.name}_side.png`), cv.toBuffer('image/png')); }

// ---------- light map ----------
{ const CS = 24, PAD = 30, TITLE = 56, W = PAD * 2 + SX * CS + 200, H = TITLE + SZ * CS + PAD + 20;
  const cv = createCanvas(W, H), g = cv.getContext('2d');
  g.fillStyle = '#1e1e24'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; g.font = 'bold 18px sans-serif'; g.fillText(`Camp ${CFG.number}: block light at the lowest walkable spot per column (night, no sun)`, PAD, 28);
  for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) { const ws = walkable.filter(w => w.x === x && w.z === z); if (!ws.length) continue;
    const l = Math.min(...ws.map(w => w.l)); g.fillStyle = l === 0 ? '#ff0040' : `hsl(${40 + (15 - l) * 14}, 85%, ${18 + l * 3.6}%)`;
    g.fillRect(PAD + x * CS, TITLE + z * CS, CS, CS); g.fillStyle = l > 8 ? '#222' : '#eee'; g.font = '11px sans-serif'; g.fillText(String(l), PAD + x * CS + 6, TITLE + z * CS + 16); }
  g.fillStyle = '#ddd'; g.font = '13px sans-serif'; g.fillText('Numbers = light level (0-15).', PAD + SX * CS + 20, TITLE + 20); g.fillText('Red = 0 (mobs could spawn).', PAD + SX * CS + 20, TITLE + 40);
  g.fillText(`Lowest: ${minAll}`, PAD + SX * CS + 20, TITLE + 64);
  fs.writeFileSync(path.join(CFG.dir, `${CFG.name}_lightmap.png`), cv.toBuffer('image/png')); }

// ---------- materials + .txt ----------
const PRETTY = { grass_path: 'dirt_path (shovel on grass)', iron_chain: 'chain', wall_banner: 'banner (white, blue border + roundel; loom)', spruce_standing_sign: 'spruce_sign', standing_sign: 'oak_sign', fence_gate: 'oak_fence_gate', bed: 'bed (blue)' };
const rows = Object.entries(counts).filter(([n]) => n !== 'air').map(([n, c]) => [n, n === 'bed' ? c / 2 : c]).sort((a, b) => b[1] - a[1]);
const matLines = rows.map(([n, c]) => { const s = Math.floor(c / 64), r = c % 64; return `  ${(PRETTY[n] || n).padEnd(44)} ${String(c).padStart(4)}  = ${s} stack${s === 1 ? '' : 's'} + ${r}`; });
const total = rows.reduce((a, [, c]) => a + c, 0);
out.push('materials (Survival, stacks of 64):'); out.push(...matLines); out.push(`  total: ${total} blocks`);
const txt = [
  `EXPEDITION MINI CAMP ${CFG.number}: ${CFG.name}`, '',
  'STORY HOOK', ...CFG.story, '',
  `SIZE: ${SX} x ${SY} x ${SZ} (x, y, z). Structure origin = the north-west bottom corner (min x, min y, min z).`,
  `FLOOR: floor blocks at y = ${CFG.floorY} (you stand at y = ${Y}). y 0..${CFG.floorY - 1} is the foundation skirt.`,
  `WAYSTONE: place it on block offset (${PX}, ${Y}, ${PZ}) from the structure origin, i.e. standing on the floor block (${PX}, ${CFG.floorY}, ${PZ}),`,
  `          in the middle of the 3x3 air square x ${PX - 1}..${PX + 1}, z ${PZ - 1}..${PZ + 1}. Structure-block save: offset 0,0,0, size ${SX} ${SY} ${SZ}.`,
  '', 'NOTES', ...CFG.notes.map(n => '- ' + n), '',
  'SURVIVAL MATERIALS (stacks of 64)', ...matLines, `  total: ${total}`, '',
  'CHECKS', ...spot,
];
fs.writeFileSync(path.join(CFG.dir, `${CFG.name}.txt`), txt.join('\n') + '\n');
fs.writeFileSync(path.join(CFG.dir, 'verify_report.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
