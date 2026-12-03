// Validator for Woodland_Wanderer_Campsite.mcstructure: reads the file back and checks the brief; writes block list + materials.
const fs = require('fs'), path = require('path');
const { readMcstructure } = require('../mini-camps/_tools/mcslib');
const DIR = process.argv[2] || '/home/user/Buildmatica/exports/woodland-wanderer-campsite', NAME = 'Woodland_Wanderer_Campsite';
const R = readMcstructure(path.join(DIR, NAME + '.mcstructure'));
const { SX, SY, SZ, st, pal, at, ents } = R;
const nm = b => b.name.replace('minecraft:', '');
const N = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= SX || y >= SY || z >= SZ) ? 'air' : nm(at(x, y, z));
const S = (x, y, z) => at(x, y, z).states;
const out = [], res = [];
const chk = (l, ok) => { res.push(`  ${ok ? 'OK ' : 'BAD'} ${l}`); if (!ok) process.exitCode = 1; };
const all = []; for (let x = 0; x < SX; x++) for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) all.push([x, y, z]);

// Bedrock validity: every palette entry is a block + state set that exists in Bedrock 1.26.60 data
const BS = require('minecraft-data')('bedrock_1.26.60').blockStates;
const valid = p => BS.some(b => 'minecraft:' + b.name === p.name && Object.keys(p.states).length === Object.keys(b.states || {}).length && Object.entries(p.states).every(([k, v]) => b.states[k] && b.states[k].value === v));
const bad = pal.filter(p => !valid(p));

chk(`footprint exactly 7 wide (x) x 9 long (z), height 6 (y0..5): size [${SX}, ${SY}, ${SZ}]`, SX === 7 && SZ === 9 && SY === 6);
chk('ground layer y0 is complete (every x,z column has a solid foundation block)', all.filter(([, y]) => y === 0).every(([x, y, z]) => N(x, y, z) !== 'air'));
chk(`top layer used: highest block at y${Math.max(...all.filter(c => N(...c) !== 'air').map(c => c[1]))} (max allowed y5)`, all.some(([x, y, z]) => y === 5 && N(x, y, z) !== 'air'));
chk(`every block name and state is valid Bedrock (1.26.60 data): ${bad.length ? bad.map(p => p.name).join(',') : 'all ' + pal.length + ' palette entries'}`, bad.length === 0);
const banned = /barrier|light_block|structure_|command_block|jigsaw|^bedrock$|moving_block/;
chk('vanilla survival blocks only: no barrier / light / structure / command / jigsaw blocks, no mobs or entities', !pal.some(p => banned.test(nm(p))) && st.entities.length === 0);

// beds
const beds = all.filter(c => N(...c) === 'bed');
const heads = beds.filter(c => S(...c).head_piece_bit === 1), feet = beds.filter(c => S(...c).head_piece_bit === 0);
const DIRV = [[0, 1], [-1, 0], [0, -1], [1, 0]];
const paired = feet.every(([x, y, z]) => { const d = S(x, y, z).direction, [dx, dz] = DIRV[d]; return N(x + dx, y, z + dz) === 'bed' && S(x + dx, y, z + dz).head_piece_bit === 1 && S(x + dx, y, z + dz).direction === d; });
const bedBE = beds.every(([x, y, z]) => ents.some(e => e.id === 'Bed' && e.x === x && e.y === y && e.z === z));
chk(`exactly 2 beds (${heads.length} heads + ${feet.length} feet), each foot paired with its head in the facing direction, Bed block entity on every half`, heads.length === 2 && feet.length === 2 && paired && bedBE);
const walk = (x, y, z) => /^(air|brown_carpet)$/.test(N(x, y, z)) && N(x, y + 1, z) === 'air' && N(x, y - 1, z) !== 'air';
const bedOk = beds.every(([x, y, z]) => N(x, y + 1, z) === 'air') && feet.every(([x, y, z]) => { const d = S(x, y, z).direction, [dx, dz] = DIRV[d]; return [[x, z], [x + dx, z + dz]].some(([bx, bz]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => walk(bx + a, y, bz + b))); });
chk('both beds usable: open air above each bed, and each bed has a walkable cell beside it (the tent aisle)', bedOk);

// campfire
const fires = all.filter(c => /campfire/.test(N(...c)));
const fOk = fires.length === 1 && fires.every(([x, y, z]) => S(x, y, z).extinguished === 0 && N(x, y + 1, z) === 'air' && N(x, y - 1, z) !== 'air' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => walk(x + a, y, z + b)));
chk(`one functional campfire: lit (extinguished 0), on solid ground, open air above for smoke and cooking, reachable from the side: ${fires.map(c => c.join(',')).join(' ')}`, fOk);

// no floating blocks: everything connects to the ground layer through touching blocks
const key = c => c.join(','), seen = new Set(), q = all.filter(([x, y, z]) => y === 0 && N(x, y, z) !== 'air');
q.forEach(c => seen.add(key(c)));
while (q.length) { const [x, y, z] = q.pop(); for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const n = [x + a, y + b, z + c]; if (N(...n) !== 'air' && !seen.has(key(n)) && n[0] >= 0 && n[1] >= 0 && n[2] >= 0 && n[0] < SX && n[1] < SY && n[2] < SZ) { seen.add(key(n)); q.push(n); } } }
const floating = all.filter(c => N(...c) !== 'air' && !seen.has(key(c)));
chk(`no floating blocks: every block touches a chain down to the ground (${floating.length} loose)`, floating.length === 0);
const hangOk = all.filter(c => N(...c) === 'lantern').every(([x, y, z]) => S(x, y, z).hanging ? N(x, y + 1, z) !== 'air' : N(x, y - 1, z) !== 'air');
chk('lanterns properly attached: hanging ones under a block, standing ones on a block', hangOk);
chk('block entities all sit on their blocks (beds, barrels)', ents.every(e => ({ Bed: 'bed', Barrel: 'barrel' })[e.id] === N(e.x, e.y, e.z)) && all.filter(c => N(...c) === 'barrel').every(([x, y, z]) => ents.some(e => e.id === 'Barrel' && e.x === x && e.y === y && e.z === z)));
const lamps = all.filter(c => N(...c) === 'lantern').length;
chk(`warm, restrained lighting: ${lamps} lanterns + the campfire (no torches, glowstone or sea lanterns)`, lamps >= 2 && lamps <= 4 && !pal.some(p => /torch|glowstone|sea_lantern|shroomlight|froglight/.test(nm(p))));

// light map at the standing layer (block light flood, Bedrock emission values)
const EMIT = { lantern: 15, campfire: 15 };
const TRANSP = n => /^(air|lantern|campfire|.*carpet|fern|short_grass|brown_mushroom|spruce_fence|.*slab|.*stairs|white_carpet|spruce_trapdoor|bed|spruce_leaves)$/.test(n);
const L = {}; const lq = [];
all.forEach(c => { const e = EMIT[N(...c)]; if (e) { L[key(c)] = e; lq.push(c); } });
while (lq.length) { const c = lq.shift(), v = L[key(c)]; for (const [a, b, d] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const n = [c[0] + a, c[1] + b, c[2] + d]; if (n.some((v2, i) => v2 < 0 || v2 >= [SX, SY, SZ][i]) || !TRANSP(N(...n))) continue; if ((L[key(n)] || 0) < v - 1) { L[key(n)] = v - 1; lq.push(n); } } }
const stand = all.filter(([x, y, z]) => y === 1 && walk(x, y, z));
const minL = Math.min(...stand.map(c => L[key(c)] || 0));
chk(`campsite lit where you walk: ${stand.length} standing spots, lowest block light ${minL} (hostile mobs need 0)`, minL > 0);

// ---------- outputs ----------
const blocks = all.filter(c => N(...c) !== 'air').map(([x, y, z]) => {
  const p = at(x, y, z), e = ents.find(f => f.x === x && f.y === y && f.z === z);
  return { x, y, z, id: p.name, states: p.states, ...(e ? { block_entity: e.id + (e.id === 'Bed' ? ` color ${e.color}` : '') } : {}) };
});
fs.writeFileSync(path.join(DIR, `${NAME}_blocks.json`), JSON.stringify({ name: NAME, size: { x: SX, y: SY, z: SZ }, origin: 'x0 = west edge, z0 = north edge, y0 = ground (foundation) layer', format: 'Bedrock .mcstructure (this list is the same data, one entry per non-air block)', blocks }, null, 1));
const cnt = {}; blocks.forEach(b => { const n = b.id.replace('minecraft:', ''); cnt[n] = (cnt[n] || 0) + 1; });
const items = { ...cnt }; if (items.bed) items.bed /= 2;
const rows = Object.entries(items).sort((a, b) => b[1] - a[1]);
fs.writeFileSync(path.join(DIR, `${NAME}_materials.csv`), 'block,count\n' + rows.map(r => r.join(',')).join('\n') + '\n');
out.push(`${NAME}.mcstructure  size ${SX} x ${SY} x ${SZ} (x west->east, y up, z north->south), ${blocks.length} blocks, ${pal.length} palette entries, ${ents.length} block entities`);
out.push('', 'validation:', ...res, '', 'block count (items to gather in Survival; a bed counts once):', ...rows.map(([n, c]) => `  ${n.padEnd(26)} ${c}`));
out.push('', 'layers (top-down; x across 0..6 west->east, rows z0..8 north->south):');
const CH = { air: '.', white_carpet: '^', grass_block: ',', coarse_dirt: ':', podzol: ';', cobblestone: 'c', mossy_cobblestone: 'm', spruce_planks: '=', spruce_stairs: '/', brown_wool: 'B', white_wool: 'W', spruce_slab: '-',
  bed: 'b', barrel: 'O', spruce_trapdoor: 't', brown_carpet: '_', spruce_fence: '|', lantern: 'L', campfire: 'F', cobblestone_slab: 's', mossy_cobblestone_slab: 's', spruce_log: '#', crafting_table: 'T', spruce_leaves: '&', fern: 'f', short_grass: '"', moss_carpet: '~', brown_mushroom: 'u' };
for (let y = 0; y < SY; y++) { out.push(`  y${y}`); for (let z = 0; z < SZ; z++) { let r = '    '; for (let x = 0; x < SX; x++) r += CH[N(x, y, z)] || '?'; out.push(r + `   z${z}`); } }
out.push('  key: ' + Object.entries(CH).map(([k, v]) => `${v}=${k}`).join('  '));
fs.writeFileSync(path.join(DIR, `${NAME}_validation.txt`), out.join('\n') + '\n');
console.log(out.join('\n'));
