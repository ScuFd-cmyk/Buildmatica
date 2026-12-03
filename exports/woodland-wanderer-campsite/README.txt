WOODLAND WANDERER CAMPSITE (Minecraft Bedrock, vanilla survival blocks)

Size: 7 wide (x, west->east) x 9 long (z, north->south) x 6 tall (y0..5).
Origin: x0 = west edge, z0 = north edge, y0 = ground layer.
Place it on flat ground: y0 is the foundation layer (grass, coarse dirt, podzol, cobblestone paving, spruce plank tent floor); you stand at y1.

Files
- Woodland_Wanderer_Campsite.mcstructure : the importable asset (Bedrock structure block, same format as the Mini Camps).
  Suggested save path: C:\Users\mikis\BEDROCK\Structures\Woodland_Wanderer_Campsite.mcstructure
- Woodland_Wanderer_Campsite.schem (Sponge v2) and _v3.schem : for the VoxenMC Buildmatica Plus Generator -> .mcaddon.
- Woodland_Wanderer_Campsite_blocks.json : every block with exact x, y, z, Bedrock id, block states and block entity.
- Woodland_Wanderer_Campsite_materials.csv and _validation.txt : block counts, all checks, and a layer-by-layer plan.
- Preview PNGs: _preview_3d (front), _preview_back, _preview_cutaway (cut at y2 to show the beds).
- generate_mcstructure.js / validate.js : the generator and the validator.

Layout
- Tent (z0..4): A-frame canvas, ridge running north-south. Spruce stair eaves (y1), white wool canvas (y2..4) with white
  carpet smoothing each step, spruce slab ridge cap (y5), brown wool back wall. Open front with spruce fence poles and a
  lantern hanging under the ridge. Inside: 2 beds side by side, heads north (brown at x2, red at x4; feet at z2), a barrel
  nightstand between them with a trapdoor lid, a brown carpet aisle at x3.
- Campfire (3,1,6): lit, in a cobblestone + mossy cobblestone paved ring with 4 stone slab corner stones.
- Seats: spruce log stumps at (1,1,6) and (5,1,7).
- Cooking post: spruce fence at (4,1..3,8) with an arm at (4,3,7) and a lantern hanging over the ring at (4,2,7).
- Lantern on a mossy cobblestone pedestal at (6,2,5).
- Storage: barrels at (0,1,8), (1,1,8), (0,2,8) with a trapdoor lid; crafting table at (0,1,7) with a trapdoor tray.
- Foliage: spruce leaf bush (south-east corner), ferns, short grass, moss carpet, a brown mushroom on podzol.
