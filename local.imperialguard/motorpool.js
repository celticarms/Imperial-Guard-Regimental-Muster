import {frames,battery,stock} from './armoured.js'

// id, name, chassis, primary, passengers, auxiliary, specialised fittings.
// Named patterns share frames and mounts to keep the number of atlases down.
export const fleet=[]
function line(group,...rows){
  for(const [id,name,body,gun,seats=0,aux,kit] of rows)
    fleet.push({id,name,body,gun,seats,aux,kit,group})
}
line('Reconnaissance',
  ['bikePatrol','Guard Patrol Bike','cycle',null,1],
  ['vulpa','Vulpa Scout Bike','cycle','stub',1],
  ['centaur','Centaur Carrier','centaur','stub',5],
  ['cyclops','Cyclops Demolition Vehicle','tractor','demolisher',0,null,'demo'],
  ['speeder','Guard Land Speeder','skiff','bolter',2],
  ['siegfried','Siegfried','light','multi'],
  ['scylla','Scylla','light','auto'],
  ['tauros','Tauros','scoutCar','flame',1],
  ['venator','Tauros Venator','assaultCar','twinLas'],
  ['jeep','Patrol Jeep','scoutCar','stub',2],
  ['aquilus','Aquilus Warquad','quad','stub'],
  ['armouredCar','Armoured Car','assaultCar','bolter',3],
  ['cargo6','Cargo-6','hauler',null,5],
  ['cargo8','Cargo-8','hauler',null,7],
  ['cargo12','Cargo-12','longBed',null,11],
  ['cargo20','Cargo-20','longBed',null,19],
  ['a50','A-50 Armoured Transport','halftrack','stub',6],
  ['thirtySix','Thirty-Sixer','assaultCar','auto',2])
line('Sentinels',
  ['scout','Scout Sentinel','sentinel','multi',0,null,'open'],
  ['revisedScout','Scout Sentinel Mk II','sentinel','auto',0,null,'open'],
  ['mars','Mars Sentinel','sentinel','multi'],
  ['cadian','Cadian Sentinel','armoured','auto'],
  ['catachan','Catachan Sentinel','sentinel','flame',0,null,'open'],
  ['tallarn','Tallarn Sentinel','sentinel','las',0,null,'open'],
  ['drop','Drop Sentinel','sentinel','melta',0,null,'drop'],
  ['assault','Assault Cannon Sentinel','sentinel','rotary',0,null,'open'],
  ['praetorian','Praetorian Sentinel','sentinel','rotary',0,null,'command'],
  ['steel','Armageddon Sentinel','armoured','las'],
  ['armoured','Armoured Sentinel','armoured','auto',0,'hunter'],
  ['steelTracked','Armageddon Tracked Sentinel','tractor','las'],
  ['voss','Voss Prime Sentinel','armoured','plasma'],
  ['dictrix','Dictrix Sentinel','armoured','bolter'],
  ['support','Support Sentinel','armoured','rocket'],
  ['lifter','Sentinel Powerlifter','armoured',null,0,null,'loader'],
  ['command','Command Sentinel','sentinel','multi',0,null,'command'],
  ['observer','Cobal Target Control Sentinel','heavyLeg','stub',0,null,'command'],
  ['lancer','Sentinel Lancer','sentinel','melta',0,null,'lance'],
  ['sapper','Demolition Sentinel','armoured','demolisher',0,null,'demo'])
line('Carriers',
  ['centaurRSV','Centaur RSV','centaur','bolter',10],
  ['chimera','Chimera','carrier','multi',12,'bolter','ford'],
  ['chimerax','Chimerax','carrier','twinAuto',8,'auto','ford'],
  ['chimedon','Chimedon','carrier','battle',8,'bolter','ford'],
  ['chimerro','Chimerro','carrier','hunter',10,'multi','ford'],
  ['hippogriff','Hippogriff AFV','light','auto',2,'stub'],
  ['nt20','NT-20','carrier','rotary',8],
  ['pegasus','Pegasus AAV','carrier','auto',10,null,'ford'],
  ['salamanderC','Salamander Command','salamander','flame',4,'stub','command'],
  ['salamander','Salamander Scout','salamander','auto',2,'stub'],
  ['auspex','Hippogriff Forward Auspex','salamander','stub',3,null,'command'],
  ['taurox','Taurox','taurox','twinAuto',10],
  ['prime','Taurox Prime','taurox','punisher',10,'twinAuto'],
  ['centaurAFV','Centaur AFV','centaur','auto',2],
  ['minotaurAFV','Minotaur Command AFV','carrier','bolter',6,null,'command'],
  ['sc3','SC-3 Carrier','halftrack','multi',8],
  ['yt9','YT-9 Transport','taurox','stub',9],
  ['tiger','Tigermoth Skimmer','skiff','multi',4],
  ['steg','SteG-4','light','conqueror'])
line('Battle tanks',
  ['destroyer','Destroyer Tank Hunter','destroyer','destroyer'],
  ['thunderer','Thunderer Siege Tank','destroyer','demolisher'],
  ['hellhound','Hellhound','chemical','inferno',0,'bolter'],
  ['baneWolf','Bane Wolf','chemical','chem',0,'flame'],
  ['devilDog','Devil Dog','chemical','melta',0,'bolter'],
  ['russ','Leman Russ Battle Tank','russ','battle',0,'bolter'],
  ['annihilator','Leman Russ Annihilator','russ','twinLas',0,'las'],
  ['conqueror','Leman Russ Conqueror','russ','conqueror',0,'stub'],
  ['demolisher','Leman Russ Demolisher','russ','demolisher',0,'flame'],
  ['eradicator','Leman Russ Eradicator','russ','nova',0,'bolter'],
  ['executioner','Leman Russ Executioner','russ','plasma',0,'las'],
  ['exterminator','Leman Russ Exterminator','russ','twinAuto',0,'bolter'],
  ['punisher','Leman Russ Punisher','russ','punisher',0,'bolter'],
  ['vanquisher','Leman Russ Vanquisher','russ','vanquisher',0,'las'],
  ['king','King Russ','king','battle',0,'twinAuto'],
  ['kingV','King Russ Vanquisher','king','vanquisher',0,'las'],
  ['defender','APDS-6a Defender','carrier','destroyer'],
  ['behemoth','Behemoth Primal','king','mega',0,'rotary'],
  ['kurtis','Kurtis Tank','light','battle',0,'stub'])
line('Artillery',
  ['basilisk','Basilisk','artillery','earth'],
  ['colossus','Colossus Bombard','artillery','siege'],
  ['deathstrike','Deathstrike','launch','death'],
  ['cobalDeath','Cobal Deathstrike','giant','death'],
  ['griffon','Griffon','artillery','mortar'],
  ['hydra','Hydra Flak Tank','artillery','flak'],
  ['manticore','Manticore','launch','barrage'],
  ['medusa','Medusa','artillery','demolisher'],
  ['minotaur','Minotaur Artillery Tank','siegeGun','paired'],
  ['praetor','Praetor Assault Launcher','siegeGun','barrage',0,'bolter'],
  ['wyvern','Wyvern Suppression Tank','artillery','mortar',0,'bolter'],
  ['dominus','Dominus Triple Bombard','siegeGun','siege',0,'mortar'],
  ['earthwrecker','Earthwrecker Crawler','siegeGun','earth'],
  ['bayonet','Bayonet','artillery','rocket'],
  ['rapier','Rapier Laser Destroyer','tractor','destroyer'],
  ['cobalRapier','Cobal Rapier','heavyLeg','destroyer'])
line('Heavy armour',
  ['crassus','Crassus Armoured Transport','crassus','bolter',24,'bolter'],
  ['gorgon','Gorgon Assault Transport','gorgon','flame',32,'stub'],
  ['macharius','Macharius','macharius','double',0,'bolter'],
  ['machVan','Macharius Vanquisher','macharius','vanquisher',0,'twinAuto'],
  ['machVulcan','Macharius Vulcan','macharius','vulcan',0,'bolter'],
  ['omega','Macharius Omega','macharius','blast',0,'bolter'],
  ['malcador','Malcador','malcador','battle',0,'bolter'],
  ['malcadorA','Malcador Annihilator','malcador','twinLas',0,'demolisher'],
  ['malcadorD','Malcador Defender','malcador','demolisher',0,'rotary'],
  ['infernus','Malcador Infernus','malcador','inferno',0,'flame'],
  ['ragnarok','Ragnarok','king','conqueror',0,'bolter'],
  ['dorn','Rogal Dorn Battle Tank','dorn','dorn',0,'auto'],
  ['dornTwin','Rogal Dorn Twin Cannon','dorn','double',0,'punisher'],
  ['valdor','Valdor Tank Hunter','malcador','neutron'])
line('Super-heavy armour',
  ['baneblade','Baneblade','bane','mega',0,'demolisher'],
  ['banehammer','Banehammer','shadow','tremor',20,'bolter'],
  ['banesword','Banesword','shadow','quake',0,'twinLas'],
  ['capitol','Capitol Imperialis','citadel','mega',32,'twinAuto'],
  ['doomhammer','Doomhammer','shadow','magma',20,'bolter'],
  ['hellhammer','Hellhammer','bane','hell',0,'demolisher'],
  ['leviathan','Leviathan','citadel','quake',24,'rocket'],
  ['shadowsword','Shadowsword','shadow','volcano',0,'twinLas'],
  ['stormblade','Stormblade','shadow','blast',0,'twinLas'],
  ['stormhammer','Stormhammer','bane','double',0,'battle'],
  ['stormlord','Stormlord','shadow','vulcan',32,'bolter'],
  ['stormsabre','Stormsabre','bane','vanquisher',0,'las'],
  ['stormsword','Stormsword','shadow','hell',0,'flame'],
  ['commandTractor','Command Tractor','citadel','twinAuto',14,'bolter','command'],
  ['enforcer','Cobal Enforcer','giant','mega',4,'bolter'],
  ['dominator','Cobal Dominator','giant','siege',0,'mortar'])
line('Transport and recovery',
  ['atlas','Atlas Recovery Tank','crane','bolter',2],
  ['hades','Hades Breaching Drill','drill','melta',0,null,'dig'],
  ['hellbore','Hellbore','drill','flame',8,null,'dig'],
  ['crawler','Land Crawler','carrier','stub',6,null,'winter'],
  ['mole','Mole','drill',null,10,null,'dig'],
  ['robot','Robot Crawler','tractor','stub',1],
  ['trojan','Trojan Support Carrier','crane','stub',4],
  ['centurion','Centurion Recovery Vehicle','crane','multi',2],
  ['termite','Termite','drill','stub',6,null,'dig'],
  ['bruen','Bruennhilde','halftrack','bolter',5],
  ['halftrack','Guard Halftrack','halftrack','stub',4],
  ['heracles','Heracles Halftrack','halftrack','twinAuto',3],
  ['samaritan','Samaritan','medical',null,1,null,'medic'],
  ['shedu','Shedu Overlander','hauler','stub',10],
  ['synford','Synford Mk III Tanker','tanker',null,2],
  ['lorry','Full-track Lorry','taurox',null,7],
  ['hyena','Hyena Support Vehicle','scoutCar','bolter',2],
  ['jungle','Jungle Clearance Dozer','dozer','stub',0,null,'dig'],
  ['bridge','Pontoon Bridge Carrier','bridge',null,2,null,'ford'])
line('Amphibious',
  ['swift','Swift Boat','cutter','stub',4],
  ['triton','Triton Gunboat','barge','twinAuto',4,'bolter'],
  ['poseidon','Poseidon Patrol Boat','barge','rocket',6,'auto'],
  ['orca','Orca Patrol Boat','cutter','multi',3],
  ['dinghy','Inflatable Assault Lander','cutter',null,6],
  ['landing','Landing Craft','barge','stub',12],
  ['sea','Sea Skimmer','skiff','auto',2])
line('Reserve patterns',
  ['hermes','Hermes Light Sentinel','sentinel','stub',0,null,'open'],
  ['aethon','Aethon Heavy Sentinel','heavyLeg','twinAuto',0,'hunter'],
  ['aurox','Aurox','carrier','bolter',10],
  ['carnodon','Carnodon','light','twinAuto',0,'stub'],
  ['dracosan','Dracosan','crassus','twinLas',18],
  ['incinerator','Leman Russ Incinerator','russ','blast',0,'bolter'],
  ['malcadorV','Malcador Vanquisher','malcador','vanquisher',0,'bolter'],
  ['banestorm','Banestorm','bane','barrage',0,'twinAuto'],
  ['excertus','Excertus','hauler','multi',10],
  ['orion','Orion Troop Carrier','longBed','stub',15],
  ['slayer','Slayerblade','shadow','destroyer',0,'rocket'],
  ['testudo','Testudo','carrier','stub',8],
  ['scurrier','Scurrier','quad','multi'],
  ['scarab','Scarab Carrier','centaur','multi',5])

export const byId=new Map(fleet.map(v=>[v.id,v]))
const oldSlot=Object.fromEntries(Object.entries(stock).map(([k,v])=>[v,k]))
export const kindOf=(ns,v)=>oldSlot[v.id]||ns+':'+v.id
export const weaponKey=(ns,gun)=>!gun?null:gun==='flak'?'vQuadAa':['earth','paired'].includes(gun)?'vHowitzer':ns+':mount_'+gun
export function spec(ns,v,shape){
  const f=frames[v.body],{style,roof,pivot,hp,armour,speed}=f
  const walk=style==='walker',solo=walk&&v.body!=='giant'||['tractor','cycle','quad'].includes(v.body)
  const hover=['skiff','boat'].includes(style)
  const ford=hover||v.kit==='ford',support=v.kit==='dig'||v.kit==='medic'
  const crew=solo?['pilot']:!v.gun?['driver']:armour>=10||v.gun==='earth'||v.gun==='paired'?['driver','gunner','commander']:['driver','gunner']
  const seats=crew.concat(Array(v.seats).fill('passenger'))
  const gun=v.gun&&battery[v.gun],indirect=['earth','paired'].includes(v.gun)
  const cost=f.cost+(gun?.[9]||0)+Math.ceil((battery[v.aux]?.[9]||0)*.5)+(v.aux?6:0)+Math.round(v.seats*1.25)+(v.kit==='command'?12:0)
  const stage=armour>=10||indirect||cost>=165?3:2
  const details=[gun?.[0],v.aux&&battery[v.aux][0],v.seats&&v.seats+' passengers',
    v.kit==='command'&&'long sight',ford&&'water crossing',v.kit==='winter'&&'heated',
    v.kit==='dig'&&'engineering',v.kit==='medic'&&'4 stretchers',v.id==='cargo8'&&'ammo resupply']
  const row={name:v.name,hp,armour,speed,turn:Math.max(.78,+(speed*.19+.19).toFixed(2)),
    seats,weapon:weaponKey(ns,v.gun),weapon2:weaponKey(ns,v.aux),
    sight:v.kit==='command'?72:walk?56:armour>=10?51:indirect?39:46,
    tank:Math.round(40+hp*.105),burn:+(.006+hp*.00004).toFixed(4),
    cost,build:Math.round(10+cost*.28),stage,
    prop:walk?null:ns+':'+shape.hull,wreck:ns+':'+shape.wreck,bbox:f.bbox,
    info:details.filter(Boolean).join(' · ')||'Unarmed transport'}
  if(!['car','bike','lorry','tanker','halftrack','taurox'].includes(style))row.pivot=true
  if(ford)row.crossesWater=true
  if(hover)Object.assign(row,{drive:'hover',hover:style==='skiff'?.27:.07})
  if(v.kit==='winter')row.heated=true
  if(support)row.utility=v.kit==='dig'?'dozer':'ambulance'
  if(v.kit==='medic')row.litters=4
  if(walk){
    row.overLow=true
    row.legs={prop:ns+':'+shape.leg,hip:roof,spread:f.bbox[2]*.24}
    if(v.body==='giant'){row.overHouses=true;row.tallEye=6.9}
  }
  if(shape.top){
    row.turret={prop:ns+':'+shape.top,x:pivot,y:roof,traverse:indirect?.7:armour>=10?1.34:2.95}
    row.gun={fwd:pivot,h:roof+shape.axis+(row.hover||0),barrel:shape.end}
  }
  if(shape.elevator){
    row.fs=indirect?'spg':'aa'
    row.gunPart={prop:ns+':'+shape.elevator,x:shape.joint,y:shape.axis,ay:shape.radius}
  }
  return row
}
