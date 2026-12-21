import {forge,sides} from './forge.js'
import {battery} from './armoured.js'

// The refit IDs are part of campaign saves. Keep their stock prices and
// unlocks, but point new deployments at Guard batteries.
export const refits={vMg:'stub',vAutocannon:'auto',vRockets:'rocket'}
export const mountNames={
  vMg:'Heavy stubber',vAutocannon:'Guard autocannon',vCannon:'Battle cannon',
  vRotary:'Punisher gatling cannon',vRockets:'Missile rack',vHowitzer:'Earthshaker',
  vQuadAa:'Hydra flak array',vPintleAt:'Hunter-killer missile',vRocketPod:'Rocket pod',dGun:'Drone multi-laser'
}

export function hardpoints(r){
  const door=forge('Door heavy bolter',r,[1.2,.8,.6])
  door.cyl('iron',-.1,.19,0,.077,.38)
  door.box('plate',-.115,.49,0,.697,.32,.262)
  door.box('trim',.094,.49,0,.066,.333,.269)
  door.box('cloth',-.153,.38,.198,.33,.355,.21)
  for(let i=0;i<5;i++)door.box('brass',-.251+i*.046,.563,.175,.034,.107,.11)
  door.cyl('steel',.359,.504,0,.074,.464,'x')
  door.cyl('black',.568,.504,0,.103,.151,'x')
  const pod=forge('Valkyrie rocket pod',r,[2,.6,.6])
  pod.cyl('panel',0,.3,0,.289,1.83,'x',12)
  for(const s of sides)pod.cyl('trim',s*.741,.3,0,.301,.106,'x',12)
  for(let j=0;j<7;j++){
    const a=j*Math.PI/3,d=j===6?0:.173
    const y=.3+d*Math.cos(a),z=d*Math.sin(a)
    pod.cyl('black',.92,y,z,.077,.106,'x')
    pod.cyl('red',.966,y,z,.052,.077,'x',8,.021)
  }
  const gun=forge('Avenger bolt cannon',r,[3.2,.46,.55])
  gun.box('plate',-.782,.228,0,1.596,.454,.54)
  gun.box('trim',-.32,.228,0,.102,.46,.545)
  gun.cyl('iron',.661,.24,0,.18,1.59,'x')
  for(let i=0;i<7;i++)gun.cyl('steel',.166+.135*i,.24,0,.195,.041,'x')
  gun.cyl('black',1.406,.24,0,.214,.384,'x')
  return {airBolter:door.json,airRockets:pod.json,airCannon:gun.json}
}

const builtins={
  noseCannons:['Twin autocannons','Forward guns for strafing and close air support.'],
  pintleMg:['Pintle heavy bolter','Covers the starboard approach to the landing zone.','airBolter'],
  chinGun:['Punisher cannon','A chin-mounted rotary cannon for close air support.'],
  bombBay:['Marauder bomb bay','Six high-explosive bombs per run.'],
  tailGuns:['Tail heavy bolters','Defensive fire against interceptors.'],
  lightChinGun:['Chin multi-laser','Rapid pulses for low passes.'],
  lightRockets:['Valkyrie rocket pods','Two seven-round pods for rocket runs.'],
  murdaMg:['Avenger bolt cannon','A forward cannon for strafing runs.'],
  murdaRockets:['Hellstrike missiles','Air-to-ground missiles for strike missions.'],
  opossumGatling:['Twin lascannons','Forward anti-armour guns for strafing runs.']
}
const upgrades={
  doorLmg:['Door heavy bolter','Covers the starboard side during landing and lift-off.','airBolter'],
  doorGuns:['Paired door bolters','Covers both doors during landing and lift-off.','airBolter'],
  rockets:['Valkyrie rocket pods','Adds rocket passes from the wing pylons.','airRockets'],
  full:['Door bolters and rockets','Fire support from both doors and wing pylons.'],
  cannons:['Twin autocannons','A pair of forward cannons for strafing.'],
  heavyMg:['Avenger bolt cannon','Heavy forward fire in place of wing rockets.','airCannon'],
  clusters:['Marauder cluster racks','Adds half again as many bombs to each run.']
}

// These three catalogues are build-specific. Keep their original keys so
// purchases, orders, save decoding and loadout checks still use native rules.
export function installOrdnance(ns,native){
  const catalog=native?.a0t
  if(!catalog?.VEHICLE_SLOTS?.weapon||!catalog.BUILTIN||!catalog.CRAFT_PARTS?.weapons)return
  const {weapon,pintleAt}=catalog.VEHICLE_SLOTS
  for(const [key,gun] of Object.entries(refits)){
    if(weapon[key]?.weapon!==key)continue
    weapon[key]={...weapon[key],weapon:ns+':mount_'+gun,name:mountNames[key],
      info:battery[gun][0]+' · '+battery[gun][2]+' m · AP '+battery[gun][4]}
  }
  if(weapon.stock)weapon.stock={...weapon.stock,name:'Standard Guard armament'}
  if(pintleAt?.launcher)pintleAt.launcher={...pintleAt.launcher,name:mountNames.vPintleAt,
    info:'A pintle missile for armoured targets within 34 m.'}
  for(const [source,spec] of [[catalog.BUILTIN,builtins],[catalog.CRAFT_PARTS.weapons,upgrades]]){
    for(const [key,[name,info,prop]] of Object.entries(spec)){
      if(!source[key])continue
      const row=source[key]={...source[key],name,info}
      if(prop)row.prop=ns+':'+prop
      if(key==='full')row.parts=row.parts.map(([p,box,at])=>[p==='dropPodDoorGun'?ns+':airBolter':p==='dropPodRockets'?ns+':airRockets':p,box,at])
      if(key==='heavyMg')row.heavyGun={...row.heavyGun,dmg:44,rps:18,spread:2.8}
    }
  }
  const runs={fighter:[30,.089,26],gunship:[16,.065,32],bomber:[14,.13,17],
    kestrelLight:[13,.075,27],k1llMurda:[22,.108,21],bgmOpossum:[54,.254,9]}
  for(const [kind,[dmg,rof,rps]] of Object.entries(runs)){
    const gun=catalog.ATTACK_CRAFT?.[kind]?.gun
    if(gun)Object.assign(gun,{dmg,rof,rps})
  }
}
