// Persistent keys. A replacement keeps its Dropnauts slot, including garage
// ownership and any saved refit. All additional patterns use mod-local ids.
export const stock={
  bike:'vulpa',buggy:'tauros',apc:'chimera',tank:'russ',walker:'armoured',
  picketWalker:'scout',bastionWalker:'enforcer',truck:'cargo8',hoverSled:'speeder',
  snowCrawler:'crawler',spg:'basilisk',aaHalftrack:'hydra',dozer:'jungle',ambulance:'samaritan'
}
export const stockNames={
  bike:'Scout Bike',buggy:'Buggy|Runabout',apc:'APC',tank:'Tank',walker:'Walker',
  picketWalker:'Picket Walker',bastionWalker:'Bastion Walker',truck:'Cargo Truck',
  hoverSled:'Hover-sled',snowCrawler:'Snow Crawler',spg:'SP Howitzer',
  aaHalftrack:'AA Half-track',dozer:'Dozer|Engineering Dozer|Bulldozer',ambulance:'Field Ambulance',
  fieldSupply:'Field Supply Truck',colonyTechnical:'Colony Technical',militiaWalker:'Militia Walker'
}

// Chassis envelope, mount height and pivot (metres), hp, armour, speed,
// supply and geometry. Ground distances are compressed for Dropnauts roads.
function frame(style,length,height,width,roof,pivot,hp,armour,speed,cost){
  return {style,bbox:[length,height,width],roof,pivot,hp,armour,speed,cost}
}
export const frames={
  cycle:frame('bike',2.85,1.58,1.12,1.13,.34,78,1,13.5,26),
  quad:frame('car',3.52,1.7,1.91,1.49,-.58,114,2,12,36),
  scoutCar:frame('car',4.7,2.08,2.39,1.78,-.71,179,3,11,48),
  assaultCar:frame('car',5.7,2.29,2.57,1.98,-.82,231,4,10,65),
  hauler:frame('lorry',7.4,2.93,2.7,2.57,-1.47,307,3,8.5,68),
  longBed:frame('lorry',9.8,3.12,3.06,2.69,-1.7,389,4,7,96),
  tanker:frame('tanker',8.18,3.1,2.9,2.61,1.46,344,3,7.9,85),
  halftrack:frame('halftrack',6.69,2.72,2.58,2.17,-1.1,291,4,8.2,73),
  skiff:frame('skiff',4.9,1.91,2.54,1.47,-.58,132,2,13,57),
  cutter:frame('boat',6.93,2.45,3.02,1.21,1.42,243,4,10,77),
  barge:frame('boat',9.6,3.53,3.85,1.62,2.12,429,6,7.2,115),
  sentinel:frame('walker',2.82,4.48,2.58,2.33,0,238,4,7.9,81),
  armoured:frame('walker',3.3,4.94,2.88,2.47,0,395,7,6,128),
  heavyLeg:frame('walker',4.22,5.52,3.26,2.89,0,535,9,4.9,164),
  giant:frame('walker',7.4,8.3,4.5,4.39,0,1420,17,3.6,354),
  tractor:frame('light',3.38,1.53,2.01,1.35,.05,145,3,8.4,41),
  centaur:frame('open',5.25,2.1,2.6,1.85,.96,262,5,8.9,68),
  light:frame('light',5.92,2.01,2.85,1.85,.14,375,7,8,91),
  carrier:frame('carrier',6.96,2.56,3.24,2.34,.94,465,7,7.5,113),
  salamander:frame('open',6.73,2.26,3.09,1.93,.72,368,6,8.6,99),
  taurox:frame('taurox',6.42,2.93,3.02,2.63,-.55,390,6,9.2,103),
  chemical:frame('fuel',6.81,2.54,3.25,2.22,.92,512,8,8,124),
  russ:frame('tank',7.16,2.68,3.67,2.47,.15,808,12,5.6,175),
  destroyer:frame('siege',7.27,2.54,3.51,2.25,.57,732,12,5.8,167),
  king:frame('tank',8.29,3.1,3.99,2.91,.18,1025,15,4.5,219),
  dorn:frame('heavy',8.65,3.17,4.1,2.94,.05,1180,16,4.9,244),
  malcador:frame('siege',9.71,2.78,3.79,2.58,.96,1040,14,4.8,218),
  macharius:frame('heavy',10.03,3.48,4.46,3.21,.56,1420,16,4.1,276),
  artillery:frame('artillery',7.67,2.34,3.28,1.65,-1.18,359,5,5.6,142),
  siegeGun:frame('artillery',9.79,2.95,4.09,2.18,-1.15,680,9,4.1,207),
  launch:frame('missile',7.76,2.28,3.34,1.74,-.64,376,5,6.2,148),
  crassus:frame('carrier',9.36,3.76,4.1,3.47,1.15,1030,13,4.9,228),
  gorgon:frame('open',10.26,3.66,4.4,3.29,-2.38,1290,15,4,271),
  bane:frame('super',11.82,3.68,4.78,3.41,.09,1850,20,3.32,392),
  shadow:frame('casemate',11.9,3.41,4.72,3.16,-.96,1770,19,3.5,375),
  citadel:frame('fort',13.42,5.17,5.31,4.92,.31,2170,21,2.78,466),
  dozer:frame('dozer',6.81,2.86,3.48,2.64,-.66,440,7,5.3,92),
  drill:frame('drill',6.56,2.35,2.97,1.94,-1.32,452,8,5,98),
  crane:frame('crane',7.46,3.85,3.38,2.29,1.48,590,9,5.5,114),
  medical:frame('medical',6.93,3.17,3.02,2.79,.76,339,5,8.4,77),
  bridge:frame('bridge',9.89,3.31,3.76,2.39,.23,685,9,4.5,130)
}

// Distinct batteries share the game's ballistic and audio classes.
// label, model, range, damage, penetration, burst, shot interval, recovery, accuracy, supply
export const battery={
  stub:['Heavy stubber','mg',30,8,3,12,.09,1.2,.45,0],
  bolter:['Heavy bolter','mg',34,17,5,7,.13,1.35,.56,9],
  multi:['Multi-laser','laser',36,15,5,7,.115,1.35,.62,6],
  las:['Lascannon','laser',48,104,27,1,.2,3.85,.81,25],
  twinLas:['Twin lascannons','twin',48,73,23,2,.26,3.9,.77,36],
  destroyer:['Laser destroyer','laser',55,166,34,1,.2,4.9,.85,48],
  neutron:['Neutron laser','laser',52,173,36,1,.2,4.6,.81,58],
  auto:['Autocannon','auto',36,24,8,4,.29,1.64,.55,10],
  twinAuto:['Twin autocannons','twin',40,26,10,8,.18,2.1,.59,19],
  rotary:['Assault cannon','rotary',30,7,4,26,.052,1.9,.44,12],
  punisher:['Punisher gatling cannon','rotary',32,9,5,34,.047,2.05,.47,23],
  vulcan:['Vulcan mega-bolter','rotary',37,16,7,32,.067,2.33,.51,50],
  flame:['Heavy flamer','hose',16,13,3,8,.11,1.1,.74,4],
  inferno:['Inferno cannon','hose',23,20,5,10,.11,1.4,.8,20],
  chem:['Chem cannon','hose',17,25,7,9,.11,1.6,.8,21],
  melta:['Melta cannon','melta',24,134,32,1,.23,2.85,.78,26],
  rocket:['Missile rack','pod',47,34,14,5,.36,7.9,.54,19],
  hunter:['Hunter-killer missiles','pod',56,68,22,2,.61,5.6,.74,26],
  battle:['Battle cannon','cannon',44,96,24,1,.12,4.16,.74,0],
  conqueror:['Conqueror cannon','cannon',39,72,18,1,.12,2.86,.71,8],
  vanquisher:['Vanquisher cannon','cannon',59,154,36,1,.12,5.49,.86,25],
  demolisher:['Demolisher cannon','mortar',28,147,23,1,.12,4.81,.66,16],
  nova:['Eradicator nova cannon','mortar',38,86,13,1,.12,3.95,.73,12],
  plasma:['Executioner plasma cannon','plasma',40,58,13,3,.34,5.1,.65,28],
  dorn:['Oppressor cannon','cannon',49,136,28,1,.12,4.5,.77,17],
  double:['Twin battle cannons','twin',45,83,21,2,.46,4.7,.7,18],
  mega:['Baneblade cannon','cannon',52,181,31,1,.15,4.92,.8,34],
  quake:['Quake cannon','cannon',57,170,24,1,.15,5.41,.76,32],
  tremor:['Tremor cannon','mortar',44,122,19,1,.15,4.5,.69,26],
  volcano:['Volcano cannon','laser',65,296,52,1,.16,6.8,.91,76],
  magma:['Magma cannon','melta',37,225,41,1,.14,5.3,.82,42],
  hell:['Hellhammer cannon','mortar',35,196,29,1,.12,4.55,.76,36],
  blast:['Plasma blastgun','plasma',49,94,21,3,.4,6,.71,54],
  siege:['Siege cannon','mortar',42,137,22,1,.14,4.98,.74,22],
  barrage:['Manticore rockets','pod',66,64,17,4,.52,10,.69,44],
  death:['Deathstrike missile','missile',82,247,34,1,.18,16,.85,80],
  mortar:['Quad mortars','quad',51,38,8,4,.36,5.5,.56,22],
  earth:['Earthshaker','howitzer',140,0,4,1,6,6,1,18],
  paired:['Twin Earthshakers','paired',140,0,4,1,6,6,1,28],
  flak:['Hydra flak array','flak',34,8,5,8,.08,1.4,.38,14]
}
export function guns(weapons){
  const out={}
  for(const [key,[,form,range,dmg,ap,burst,cd,burstGap,acc]] of Object.entries(battery)){
    if(['earth','paired','flak'].includes(key))continue
    const cannon=['cannon','mortar','quad'].includes(form)||key==='double'
    const missile=['pod','missile'].includes(form)
    const base=cannon?'vCannon':missile?'vRockets':form==='rotary'?'vRotary':'vMg'
    const row=out[key]={...weapons[base],range,dmg,ap,burst,cd,burstGap,acc}
    if(cannon)row.shell=[Math.min(1.7,dmg/90),key==='nova'?6.35:Math.min(6,2.15+dmg/41)]
    if(missile)row.shell=key==='death'?[2.25,8.45]:[.88,3.95]
    if(form==='laser'||key==='twinLas')Object.assign(row,{sound:'railgun',tracer:0xff4531})
    if(form==='plasma')Object.assign(row,{sound:'plasma',tracer:0x55cdff,splash:[.58,3.6]})
    if(form==='hose')Object.assign(row,{tracer:key==='chem'?0xb6ec57:0xff7224,splash:[.7,2.95]})
    if(form==='melta')Object.assign(row,{tracer:0xff9743,sound:'railgun',splash:[.5,2.7]})
    if(['auto','twinAuto'].includes(key))Object.assign(row,{sound:'autocannon',aa:true,splash:[.32,1.8]})
  }
  return out
}
