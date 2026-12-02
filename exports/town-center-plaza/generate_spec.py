import json, sys

FLOOR = r"""
for (let x = 0; x <= 30; x++) for (let z = 0; z <= 30; z++) {
  const d = Math.hypot(x - 15, z - 15);
  const edge = Math.min(x, z, 30 - x, 30 - z);
  const roadX = x >= 13 && x <= 17, roadZ = z >= 13 && z <= 17;
  let b;
  if (edge === 0) b = chance(0.4) ? 'mossy_cobblestone' : 'cobblestone';
  else if (edge === 1) b = chance(0.5) ? 'mossy_stone_bricks' : 'stone_bricks';
  else if (d <= 4.6) b = 'stone_bricks';
  else if (d <= 6.6) b = 'polished_andesite';
  else if (d <= 10.6) {
    // inner plaza: stone brick rings with smooth stone / cobble bands
    const r = Math.round(d);
    b = r === 7 || r === 10 ? 'stone_bricks' : (((x + z) % 2 === 0) ? 'smooth_stone' : 'cobblestone');
  } else if (roadX || roadZ) {
    const side = roadX ? (x === 13 || x === 17) : (z === 13 || z === 17);
    b = side ? 'stone_bricks' : 'smooth_stone';
  } else {
    // outer quadrants: stone brick grid, cobble / smooth stone cells
    if (x % 4 === 2 || z % 4 === 2) b = 'stone_bricks';
    else b = (Math.floor(x / 4) + Math.floor(z / 4)) % 2 ? 'cobblestone' : 'smooth_stone';
  }
  if (edge >= 2 && edge <= 4 && chance(edge === 2 ? 0.35 : 0.15)) {
    if (b === 'stone_bricks') b = 'mossy_stone_bricks';
    else if (b === 'cobblestone' || b === 'smooth_stone') b = 'mossy_cobblestone';
  }
  set(x, 0, z, b);
}
"""

FOUNTAIN = r"""
for (let x = 9; x <= 21; x++) for (let z = 9; z <= 21; z++) {
  const dx = 15 - x, dz = 15 - z, d = Math.hypot(dx, dz);
  if (d <= 3.6) { if (d > 0) set(x, 1, z, 'water'); }
  else if (d <= 4.6) set(x, 1, z, 'stone_bricks');
  else if (d <= 5.4) {
    const f = Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 'east' : 'west') : (dz > 0 ? 'south' : 'north');
    set(x, 1, z, `stone_brick_stairs[facing=${f}]`);
  }
}
for (let y = 1; y <= 3; y++) set(15, y, 15, 'chiseled_stone_bricks');
set(15, 4, 15, 'water');
for (const [x, z] of [[14,15],[16,15],[15,14],[15,16]]) { set(x, 2, z, 'water[level=8]'); set(x, 3, z, 'water[level=8]'); set(x, 4, z, 'water[level=1]'); }
"""

GAZEBO_TOP = r"""
let y = 14; while (y > 4 && !get(15, y, 15)) y--;
set(15, y + 1, 15, 'stone_brick_wall');
set(15, y + 2, 15, 'lantern');
set(15, y - 1, 15, 'chain[axis=y]');
set(15, y - 2, 15, 'lantern[hanging=true]');
for (const [x, z] of [[10,10],[20,10],[10,20],[20,20]]) {
  let t = 3; while (t < 9 && !get(x, t, z)) t++;
  set(x, t - 1, z, 'chain[axis=y]');
  set(x, t - 2, z, 'lantern[hanging=true]');
}
"""

# pedestal, sign pos + facing, lantern-post pos, label
PEDESTALS = [
    ((23, 15), (24, 15), "east", (23, 16), "Harbor"),
    ((21, 21), (21, 22), "south", (22, 21), "Desert"),
    ((15, 23), (15, 24), "south", (14, 23), "Village"),
    ((9, 21), (9, 22), "south", (8, 21), "Farms"),
    ((7, 15), (6, 15), "west", (7, 14), "Forest"),
    ((9, 9), (9, 8), "north", (8, 9), "Mines"),
    ((15, 7), (15, 6), "north", (16, 7), "Castle"),
    ((21, 9), (21, 8), "north", (22, 9), "Spawn"),
]

PERIM = r"""
const edgeCells = [];
for (let i = 0; i <= 30; i++) { edgeCells.push([i, 0], [i, 30], [0, i], [30, i]); }
for (const [x, z] of edgeCells) {
  const along = (z === 0 || z === 30) ? x : z;
  if (along >= 13 && along <= 17) continue;          // road openings
  const post = along % 5 === 0 || along === 12 || along === 18;
  set(x, 1, z, post ? 'cobblestone_wall' : 'spruce_fence');
  if (along === 12 || along === 18 || along === 0 || along === 30) set(x, 2, z, 'lantern');
}
"""

FLOWER_BEDS = r"""
const flowers = ['poppy', 'dandelion', 'cornflower', 'azure_bluet'];
for (const [x0, z0, x1, z1] of args.beds) {
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    set(x, 0, z, 'grass_block');
    set(x, 1, z, pick(flowers));
  }
  for (let x = x0; x <= x1; x++) {
    set(x, 1, z0 - 1, 'oak_trapdoor[open=true,facing=north]');
    set(x, 1, z1 + 1, 'oak_trapdoor[open=true,facing=south]');
  }
  for (let z = z0; z <= z1; z++) {
    set(x0 - 1, 1, z, 'oak_trapdoor[open=true,facing=west]');
    set(x1 + 1, 1, z, 'oak_trapdoor[open=true,facing=east]');
  }
}
"""

BENCHES = r"""
for (const [x0, z0, dir] of args.benches) {
  // 3 stairs along the axis perpendicular to dir; back (facing) points away from the fountain
  const alongZ = dir === 'east' || dir === 'west';
  for (let i = 0; i < 3; i++) {
    const x = alongZ ? x0 : x0 + i, z = alongZ ? z0 + i : z0;
    set(x, 1, z, `oak_stairs[facing=${dir}]`);
  }
  if (alongZ) {
    set(x0, 1, z0 - 1, 'oak_trapdoor[open=true,facing=north]');
    set(x0, 1, z0 + 3, 'oak_trapdoor[open=true,facing=south]');
  } else {
    set(x0 - 1, 1, z0, 'oak_trapdoor[open=true,facing=west]');
    set(x0 + 3, 1, z0, 'oak_trapdoor[open=true,facing=east]');
  }
}
"""

PLANTER_DECOR = r"""
for (const [cx, cz, lit] of args.planters) {
  const corners = [[cx-1,cz-1],[cx+1,cz-1],[cx-1,cz+1],[cx+1,cz+1]];
  corners.forEach(([x, z], i) => {
    if (!get(x, 2, z)) set(x, 2, z, 'cobblestone_wall');
    if (lit.includes(i) && !get(x, 3, z)) set(x, 3, z, 'lantern');
  });
}
"""

planters = [(11, 4, [0, 1]), (25, 4, [1, 3]), (5, 25, [0, 2]), (25, 25, [1, 3])]

ops = []
ops.append({"id": "floor", "type": "script", "code": FLOOR})
ops.append({"id": "fountain", "type": "script", "code": FOUNTAIN})
# gazebo
ops.append({"id": "gazebo_bases", "type": "blocks", "block": "stone_bricks",
            "at": [[11, 1, 11], [19, 1, 11], [11, 1, 19], [19, 1, 19]]})
ops.append({"id": "gazebo_posts", "type": "group", "symmetry": {"x": 15, "z": 15},
            "operations": [{"id": "post", "type": "box", "from": [11, 2, 11], "to": [11, 4, 11], "block": "spruce_log"}]})
ops.append({"id": "gazebo_roof", "type": "roof", "shape": "hip", "from": [11, 5, 11], "to": [19, 5, 19],
            "block": "dark_oak_stairs", "slab": "dark_oak_slab", "full": "dark_oak_planks", "pitch": 1, "overhang": 1})
ops.append({"id": "gazebo_lanterns", "type": "script", "code": GAZEBO_TOP})
# pedestals
for i, (p, s, f, lp, label) in enumerate(PEDESTALS):
    ops.append({"id": f"pedestal_{i+1}", "type": "blocks", "block": "chiseled_stone_bricks", "at": [[p[0], 1, p[1]]]})
    ops.append({"id": f"pedestal_{i+1}_sign", "type": "blocks", "block": f"oak_wall_sign[facing={f}]",
                "at": [[s[0], 1, s[1]]],
                "nbt": {"front_text": {"messages": [json.dumps("Travel to"), json.dumps(label), '""', '""']}}})
    ops.append({"id": f"pedestal_{i+1}_post", "type": "blocks", "block": "spruce_fence",
                "at": [[lp[0], 1, lp[1]], [lp[0], 2, lp[1]]]})
    ops.append({"id": f"pedestal_{i+1}_lantern", "type": "blocks", "block": "lantern", "at": [[lp[0], 3, lp[1]]]})
# perimeter
ops.append({"id": "perimeter", "type": "script", "code": PERIM})
# rest shelter (NW corner)
ops += [
    {"id": "shelter_floor", "type": "box", "from": [3, 0, 3], "to": [7, 0, 5], "block": "spruce_planks"},
    {"id": "shelter_base", "type": "box", "from": [2, 1, 2], "to": [8, 1, 6], "block": "cobblestone", "walls": True},
    {"id": "shelter_walls", "type": "box", "from": [2, 2, 2], "to": [8, 3, 6], "block": "spruce_planks", "walls": True},
    {"id": "shelter_posts", "type": "group", "symmetry": {"x": 5, "z": 4},
     "operations": [{"id": "spost", "type": "box", "from": [2, 1, 2], "to": [2, 3, 2], "block": "oak_log"}]},
    {"id": "shelter_roof", "type": "roof", "shape": "gable", "from": [2, 4, 2], "to": [8, 4, 6],
     "block": "oak_stairs", "slab": "oak_slab", "gable": "spruce_planks", "pitch": 1, "overhang": 1},
    {"id": "shelter_door", "type": "blocks", "block": "oak_door[facing=south]", "at": [[5, 1, 6]]},
    {"id": "shelter_windows", "type": "blocks", "block": "glass_pane",
     "at": [[2, 2, 4], [8, 2, 4], [4, 2, 2], [6, 2, 2]]},
    {"id": "shelter_beds", "type": "blocks", "block": "red_bed[facing=north]", "at": [[3, 1, 4], [4, 1, 4]]},
    {"id": "shelter_furnace", "type": "blocks", "block": "furnace[facing=south]", "at": [[5, 1, 3]]},
    {"id": "shelter_crafting", "type": "blocks", "block": "crafting_table", "at": [[6, 1, 3]]},
    {"id": "shelter_chest", "type": "blocks", "block": "chest[facing=south]", "at": [[7, 1, 3]]},
]
# planters + trees
for i, (cx, cz, _) in enumerate(planters):
    ops.append({"id": f"planter_{i+1}", "type": "box", "from": [cx-1, 1, cz-1], "to": [cx+1, 1, cz+1],
                "block": "planter_stone", "walls": True})
    ops.append({"id": f"planter_{i+1}_soil", "type": "blocks", "block": "grass_block", "at": [[cx, 1, cz]]})
    ops.append({"id": f"tree_{i+1}", "type": "tree", "kind": "oak", "at": [cx, 2, cz], "height": 5, "radius": 2,
                "seed": 11 + i})
ops.append({"id": "planter_decor", "type": "script", "code": PLANTER_DECOR,
            "args": {"planters": [[cx, cz, lit] for cx, cz, lit in planters]}})
# flower beds
ops.append({"id": "flower_beds", "type": "script", "code": FLOWER_BEDS, "args": {"beds": [
    [2, 9, 3, 11], [2, 19, 3, 21], [27, 9, 28, 11], [27, 19, 28, 21],
    [19, 2, 21, 3], [9, 27, 11, 28], [19, 27, 21, 28]]}})
# benches facing the fountain (stairs back points away)
ops.append({"id": "benches", "type": "script", "code": BENCHES, "args": {"benches": [
    [24, 8, "east"], [24, 20, "east"], [6, 8, "west"], [6, 20, "west"],
    [20, 6, "north"], [8, 24, "south"], [20, 24, "south"]]}})
# barrels & hay
ops += [
    {"id": "barrels", "type": "blocks", "block": "barrel[facing=up]",
     "at": [[9, 1, 2], [9, 2, 2], [9, 1, 3], [2, 1, 23], [3, 1, 23], [27, 1, 2]]},
    {"id": "hay", "type": "blocks", "block": "hay_block",
     "at": [[9, 1, 5], [27, 1, 23], [28, 1, 23], [28, 2, 23], [28, 1, 2], [28, 2, 2]]},
]

spec = {
    "name": "Town Center Plaza",
    "minecraftVersion": "1.21.4",
    "description": "31x31 cozy medieval village square: gazebo fountain, 8 travel pedestals, rest shelter, gardens.",
    "seed": 7,
    "anchor": [15, 0, 15],
    "palette": {
        "planter_stone": {"mix": {"stone_bricks": 3, "mossy_stone_bricks": 1}, "scale": 1},
    },
    "operations": ops,
}
json.dump({"spec": spec}, sys.stdout)
