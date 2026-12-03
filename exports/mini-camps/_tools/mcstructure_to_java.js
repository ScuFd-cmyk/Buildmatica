const fs=require('fs'),nbt=require('prismarine-nbt');
const [IN,OUT,NAME]=[process.argv[2],process.argv[3],process.argv[4]];
const r=nbt.simplify(nbt.parseUncompressed(fs.readFileSync(IN),'little'));
const [SX,SY,SZ]=r.size,pal=r.structure.palette.default.block_palette,L=r.structure.block_indices[0];
const W={0:'east',1:'west',2:'south',3:'north'}, F={0:'down',1:'up',2:'north',3:'south',4:'west',5:'east'};
function j(p){const n=p.name.replace('minecraft:',''),s=p.states;
 switch(n){case 'air':return null;
 case 'dark_oak_stairs':return `dark_oak_stairs[facing=${W[s.weirdo_direction]},half=${s.upside_down_bit?'top':'bottom'}]`;
 case 'dark_oak_slab':case 'spruce_slab':case 'stone_brick_slab':return `${n}[type=${s['minecraft:vertical_half']}]`;
 case 'spruce_log':case 'oak_log':case 'dark_oak_log':case 'stripped_oak_log':case 'stripped_spruce_log':case 'hay_block':return `${n}[axis=${s.pillar_axis}]`;
 case 'deadbush':return 'dead_bush';
 case 'torch':return s.torch_facing_direction==='top'||s.torch_facing_direction==='unknown'?'torch':`wall_torch[facing=${s.torch_facing_direction}]`;
 case 'frame':return null;
 case 'rail':return `rail[shape=${['north_south','east_west','ascending_east','ascending_west','ascending_north','ascending_south','south_east','south_west','north_west','north_east'][s.rail_direction]}]`;
 case 'bell':return `bell[attachment=${{hanging:'ceiling',standing:'floor',side:'single_wall',multiple:'double_wall'}[s.attachment]},facing=${['south','west','north','east'][s.direction]}]`;
 case 'white_candle':case 'candle':return `${n}[candles=${s.candles+1},lit=${!!s.lit}]`;
 case 'azalea_leaves_flowered':return `flowering_azalea_leaves[persistent=${!!s.persistent_bit}]`;
 case 'azalea_leaves':return `azalea_leaves[persistent=${!!s.persistent_bit}]`;
 case 'web':return 'cobweb';
 case 'skeleton_skull':case 'wither_skeleton_skull':return s.facing_direction<=1?`${n}[rotation=0]`:`${n.replace('_skull','_wall_skull')}[facing=${F[s.facing_direction]}]`;
 case 'stone_button':return `stone_button[face=wall,facing=${F[s.facing_direction]}]`;
 case 'hardened_clay':return 'terracotta';
 case 'brick_block':return 'bricks';
 case 'snow':return 'snow_block';
    case 'snow_layer':return `snow[layers=${s.height+1}]`;
 case 'waxed_copper':return 'waxed_copper_block';
 case 'copper_lantern':case 'waxed_copper_lantern':return `lantern[hanging=${s.hanging?'true':'false'}]`;
 case 'ladder':return `ladder[facing=${F[s.facing_direction]}]`;
 case 'iron_chain':return `chain[axis=${s.pillar_axis}]`;
 case 'lantern':return `lantern[hanging=${!!s.hanging}]`;
 case 'barrel':return `barrel[facing=${F[s.facing_direction]}]`;
 case 'chest':return `chest[facing=${s['minecraft:cardinal_direction']}]`;
 case 'stonecutter_block':return `stonecutter[facing=${s['minecraft:cardinal_direction']}]`;
 case 'anvil':return `anvil[facing=${s['minecraft:cardinal_direction']}]`;
 case 'grindstone':return `grindstone[face=floor,facing=${['south','west','north','east'][s.direction]}]`;
 case 'loom':return `loom[facing=${['south','west','north','east'][s.direction]}]`;
 case 'wooden_pressure_plate':return 'oak_pressure_plate';
 case 'cauldron':return s.fill_level>0&&s.cauldron_liquid==='water'?`water_cauldron[level=${Math.ceil(s.fill_level/2)}]`:'cauldron';
 case 'cake':return `cake[bites=${s.bite_counter}]`;
 case 'oak_leaves':return `oak_leaves[persistent=${!!s.persistent_bit}]`;
 case 'water':return `water[level=${s.liquid_depth}]`;
 case 'spruce_stairs':return `spruce_stairs[facing=${W[s.weirdo_direction]},half=${s.upside_down_bit?'top':'bottom'}]`;
 case 'oak_slab':return `oak_slab[type=${s['minecraft:vertical_half']}]`;
 case 'smoker':
 case 'furnace':case 'blast_furnace':return `${n}[facing=${s['minecraft:cardinal_direction']}]`;
 case 'hopper':return `hopper[facing=${F[s.facing_direction]}]`;
 case 'campfire':return `campfire[lit=${!s.extinguished},facing=${s['minecraft:cardinal_direction']}]`;
 case 'standing_sign':return `oak_sign[rotation=${s.ground_sign_direction}]`;
 case 'dark_oak_leaves':return `dark_oak_leaves[persistent=${!!s.persistent_bit}]`;
 case 'reeds':return 'sugar_cane';
 case 'nether_wart':return `nether_wart[age=${s.age}]`;
 case 'fence_gate':return `oak_fence_gate[facing=${s['minecraft:cardinal_direction']},in_wall=${!!s.in_wall_bit},open=${!!s.open_bit}]`;
 case 'lectern':return `lectern[facing=${s['minecraft:cardinal_direction']}]`;
 case 'lightning_rod':return `lightning_rod[facing=${F[s.facing_direction]}]`;
 case 'melon_block':return 'melon';
 case 'farmland':return `farmland[moisture=${s.moisturized_amount}]`;
 case 'wheat':return `wheat[age=${s.growth}]`;
 case 'grass_path':return 'dirt_path';
 case 'carved_pumpkin':return `carved_pumpkin[facing=${s['minecraft:cardinal_direction']}]`;
 case 'composter':return `composter[level=${s.composter_fill_level}]`;
 case 'carrots':case 'potatoes':return `${n}[age=${s.growth}]`;
 case 'beetroot':return `beetroots[age=${Math.min(3, Math.floor(s.growth / 2))}]`;
 case 'spruce_fence_gate':return `spruce_fence_gate[facing=${s['minecraft:cardinal_direction']},in_wall=${!!s.in_wall_bit},open=${!!s.open_bit}]`;
 case 'stone_brick_stairs':return `stone_brick_stairs[facing=${W[s.weirdo_direction]},half=${s.upside_down_bit?'top':'bottom'}]`;
 case 'wall_sign':return `oak_wall_sign[facing=${F[s.facing_direction]}]`;
 case 'spruce_standing_sign':return `spruce_sign[rotation=${s.ground_sign_direction}]`;
 case 'spruce_wall_sign':return `spruce_wall_sign[facing=${F[s.facing_direction]}]`;
 case 'wall_banner':return `white_wall_banner[facing=${F[s.facing_direction]}]`;
 case 'bed':return `bed[facing=${['south','west','north','east'][s.direction]},part=${s.head_piece_bit?'head':'foot'}]`;
 case 'wooden_door':return null;
 default:if(n.endsWith('_door'))return null;
 if(n.endsWith('_stairs'))return `${n}[facing=${W[s.weirdo_direction]},half=${s.upside_down_bit?'top':'bottom'}]`;
 if(n.endsWith('_slab'))return `${n}[type=${s['minecraft:vertical_half']}]`;
 return n;}}
const bpd=r.structure.palette.default.block_position_data, beAt={};
for(const k in bpd){const d=bpd[k].block_entity_data; beAt[`${d.x},${d.y},${d.z}`]=d;}
const cw={north:'east',east:'south',south:'west',west:'north'};
const groups={}, signOps=[];
for(let x=0;x<SX;x++)for(let y=0;y<SY;y++)for(let z=0;z<SZ;z++){const p=pal[L[(x*SY+y)*SZ+z]];const n=p.name.replace('minecraft:','');if(!n.endsWith('_door'))continue;const s=p.states;const jn=n==='wooden_door'?'oak_door':n;
 (groups[`${jn}[facing=${s['minecraft:cardinal_direction']},half=${s.upper_block_bit?'upper':'lower'},hinge=${s.door_hinge_bit?'right':'left'},open=${!!s.open_bit}]`]??=[]).push([x,y,z]);}
for(let x=0;x<SX;x++)for(let y=0;y<SY;y++)for(let z=0;z<SZ;z++){const p=pal[L[(x*SY+y)*SZ+z]]; let b=j(p); if(!b) continue;
 const d=beAt[`${x},${y},${z}`];
 if(d&&d.id==='Chest'&&d.pairx!==undefined){const f=p.states['minecraft:cardinal_direction'];
   const dx=d.pairx-x, dz=d.pairz-z; const dir=dx>0?'east':dx<0?'west':dz>0?'south':'north';
   b=`chest[facing=${f},type=${cw[f]===dir?'left':'right'}]`;}
 const COLORS=['white','orange','magenta','light_blue','yellow','lime','pink','gray','light_gray','cyan','purple','blue','brown','green','red','black'];
 const BANNER=['black','red','green','brown','blue','purple','cyan','light_gray','gray','pink','lime','yellow','light_blue','magenta','orange','white'];
 const PAT={bo:'border',mc:'circle',cs:'stripe_center',ss:'small_stripes'};
 if(d&&d.id==='Bed'){b=`${COLORS[d.color]}_${b}`;}
 if(d&&d.id==='Banner'){b=b.replace('white_',BANNER[d.Base]+'_');signOps.push({id:'banner_'+x+'_'+z,type:'blocks',block:b,at:[[x,y,z]],nbt:{patterns:(d.Patterns||[]).map(p=>({pattern:'minecraft:'+(PAT[p.Pattern]||p.Pattern),color:BANNER[p.Color]}))}});continue;}
 if(d&&d.id==='Sign'){signOps.push({id:'sign_'+x+'_'+z,type:'blocks',block:b,at:[[x,y,z]],nbt:{front_text:{messages:[0,1,2,3].map(i=>JSON.stringify(d.FrontText.Text.split('\n')[i]||''))}}});continue;}
 (groups[b]??=[]).push([x,y,z]);}
const ops=Object.entries(groups).map(([b,at],i)=>({id:'b'+i,type:'blocks',block:b,at})).concat(signOps);
fs.writeFileSync(OUT,JSON.stringify({spec:{name:NAME,minecraftVersion:'1.21.4',anchor:[15,0,15],operations:ops}}));
