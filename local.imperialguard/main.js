import {installPicker} from './menu.js'
import {resolveChoice,choiceFor} from './regiments.js'
import {uniform} from './uniform.js'
import {registerFleet} from './fleet.js'
import {installDeck} from './deck.js'
import {installArmour} from './armour.js'
import {installCrew} from './crew.js'
import {installAlliance} from './allies.js'
import {installJointUI} from './joint-ui.js'

// Bundle exports move between game releases. Keep the integration names
// stable inside the mod and reject mismatched modules before installing hooks.
const current='boot-BXxf1g9f.js'
const previous='boot-CV1g4MUk.js'
const builds={
  [current]:['a3q','sI','ab8','ab5','ab6','a9$','H_','hf','Bo','j5','g','fJ','fo','o','u','ek'],
  [previous]:['a3m','sI','ab4','ab1','ab2','a9X','HW','hf','Bo','j5','g','fJ','fo','o','u','ek'],
  'boot-CrqmEBoS.js':['_M','r8','a2I','a2F','a2G','a1z','EF','gF','yK','h$','g','fe','eX','o','u','dN'],
  'boot-edMHXMsK.js':['Z9','qJ','a0S','a0P','a0Q','$N','Dn','gt','xy','hM'],
  'boot-Bz8EROwG.js':['Z8','qI','a0R','a0O','a0P','$M','Dm','gs','xx','hJ'],
  'boot-C3iwc6_q.js':['YP','qC','a0w','a0t','a0u','$r','D7','gp','xi','hG']
}
export function engineFor(file,b){
  if(!Object.hasOwn(builds,file))return
  const [YP,qC,a0w,a0t,a0u,$r,D7,gp,xi,hG,e=b.e,fa=b.fa,eT=b.eT,k=b.k,o=b.o,dK=b.dK]=builds[file].map(key=>b[key])
  if(!YP||!qC||!xi?.kestrel||!gp?.buggy||a0t?.CRAFT!==xi||a0u?.Vehicle!==D7||
     ![e,a0w?.swapWeapon,a0u?.repaintHull,D7?.prototype?.putProp,D7?.prototype?.buildBody,
        $r?.bindCraft,$r?.applyKit,$r?.vehKitFields,hG,k,o,dK].every(fn=>typeof fn==='function'))return
  if((file===current||file===previous)&&(a0u.VEHICLES!==gp||!eT?.unarmed||!YP.vanguard||typeof fa!=='function'))return
  return {file,e,YP,qC,a0w,a0t,a0u,$r,D7,gp,xi,hG,fa,eT,k,o,dK}
}

// Use the same Three instance as the game. The new bundle moved Group
// and Box3, while the camera, light and render target exports stayed put.
export async function deckEngine(file){
  const latest=file===current||file===previous
  const chunk=latest?'three-BqrrMk75.js':'three-DNGhLaq4.js'
  const t=await import(new URL('./assets/'+chunk,document.baseURI).href)
  const J=latest?t.K:t.J,r=latest?t.t:t.r
  if(!new J().isGroup||!new r().isBox3)throw Error('Unknown Three layout')
  return {J,r,aA:t.aA,aB:t.aB,aC:t.aC,aH:t.aH,aI:t.aI}
}

async function findNative(api) {
  const loaded=new Set([...document.querySelectorAll('link[rel="modulepreload"],script[src]')].map(s=>s.src||s.href))
  try{for(const r of performance.getEntriesByType('resource'))loaded.add(r.name)}catch{}
  // Resource Timing can be unavailable and the initial preload may have
  // been discarded. Only retry the verified module in this game's own origin.
  if(![...loaded].some(url=>/\/boot-[\w$-]+\.js/.test(url))&&document.baseURI.startsWith('app://dropnauts/'))
    loaded.add(new URL('./assets/'+current,document.baseURI).href)
  for(const file of Object.keys(builds)){
    const url=new URL('./assets/'+file,document.baseURI).href
    if(!loaded.has(url))continue
    try {
      const engine=engineFor(file,await import(url))
      if(engine)return engine
      api.warn('Unexpected game module layout for '+file)
    } catch(err){api.warn('Native vehicle integrations unavailable',err.message)}
  }
  api.warn('Unrecognised game build. Using standard regimental uniforms. Deck pictures may show stock models.')
}

// The title builds its crew from vanilla class defaults. Use the same
// availability check and role mapping for the title and one-time issue.
const issue={gunner:'stubber',recon:'longlas',leader:'lasgun',rifleman:'lasgun',engineer:'lasgun',medic:'lasgun'}
export function startingGun(api,role){
  if(!Object.hasOwn(issue,role))return
  const key=api.id+':'+issue[role]
  if(api.getTable('WEAPONS')?.[key])return key
}

export function registerGuard(api,draft,swap,joint){
  const key=api.registerCampaignField('regiment',(_campaign,meta)=>meta?{id:'cadia'}:choiceFor(resolveChoice(draft?.choice)))
  const fallback=api.id+':cadia'
  let dressed=false
  const fresh=new WeakSet()
  // On a new build the documented crew API can become ready after init.
  // Remember only the original starters and never issue again on a load.
  const pending=new Map()
  function issuePending(game){
    if(!pending.size||!game)return
    const ready=api.crew.list()
    if(!ready.length)return
    for(const [soldier,gun] of pending){
      pending.delete(soldier)
      if(ready.includes(soldier)&&!joint?.marine(soldier))api.crew.equip(soldier,{weapon:gun})
    }
    game.ui?.refreshRoster?.()
  }
  api.registerSystem({
    name:'muster',
    campaignInit(c){
      if(!c)return
      const unit=resolveChoice(c[key])
      c[key]=choiceFor(unit)
      if(joint?.active||draft && String(c.seed)===String(draft.seed))fresh.add(c)
      if(dressed)return
      const standard=unit.id==='cadia' && Object.keys(c[key]).length===1
      const id=standard?fallback:api.id+':muster_'+unit.id
      // In a mixed squad the random Dropnaut outfit pool belongs to Twin
      // Drop. Keep the regiment available for explicit per-person issue.
      const personal=joint?.active&&typeof api.crew?.dress==='function'
      if(standard){
        if(personal)api.patchTable({table:'OUTFITS',patch:{[id]:{uniform:true}}})
      }else{
        // A different id keeps the restored body cache separate from the default kit.
        const row=uniform(unit)
        if(joint?.active)row.squad=['militia']
        if(personal)row.uniform=true
        api.patchTable({table:'OUTFITS',patch:{[fallback]:{squad:[]}},add:{[id]:row}})
      }
      if(personal)joint.guardUniform=id
      dressed=true
    },
    campaignLoaded(c){fresh.delete(c);pending.clear()},
    campaignUpdate(c,dt,game){issuePending(game)},
    siteLoaded:issuePending,
    update:issuePending,
    init(game){
      if(!fresh.delete(game.campaign)||(!swap&&!api.crew?.equip))return
      for(const soldier of game.squad||[]){
        if(soldier.dead||soldier.isVehicle||soldier.civilian||joint?.marine(soldier))continue
        const gun=startingGun(api,soldier.role)
        if(!gun)continue
        if(swap)swap(soldier,gun)
        else pending.set(soldier,gun)
      }
      if(swap)game.ui?.refreshRoster?.()
      else issuePending(game)
    }
  })
}

export default async function setup(api) {
  const key=api.id+':launch'
  let draft
  try {
    const value=sessionStorage.getItem(key)
    sessionStorage.removeItem(key)
    if(value)draft=JSON.parse(value)
  } catch {api.warn('Could not read the selected regiment. Using Cadia.')}
  const native=await findNative(api)
  const joint=installAlliance(api,role=>startingGun(api,role))
  registerGuard(api,draft,native?.a0w?.swapWeapon,joint)
  installArmour(api,native,joint)
  registerFleet(api,draft,native,joint)
  if(native){
    try{
      const three=await deckEngine(native.file)
      installDeck(api,native,three,joint)
    }catch(err){api.warn('Garage previews unavailable',err.message)}
  }
  const choosePortraits=installCrew(api,joint)
  installJointUI(api,joint)
  if(!draft)installPicker(key,choosePortraits,(native||api.crew?.equip) && (role=>{
    const gun=startingGun(api,role)
    return gun&&api.getTable('WINFO')?.[gun]?.model
  }))
}
