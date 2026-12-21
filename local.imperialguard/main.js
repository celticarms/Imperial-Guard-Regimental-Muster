import {installPicker} from './menu.js'
import {resolveChoice,choiceFor} from './regiments.js'
import {uniform} from './uniform.js'
import {registerFleet} from './fleet.js'
import {installDeck} from './deck.js'
import {installArmour} from './armour.js'
import {installCrew} from './crew.js'

// Bundle exports move between game releases. Keep the integration names
// stable inside the mod and reject mismatched modules before installing hooks.
const builds={
  'boot-edMHXMsK.js':['Z9','qJ','a0S','a0P','a0Q','$N','Dn','gt','xy','hM'],
  'boot-Bz8EROwG.js':['Z8','qI','a0R','a0O','a0P','$M','Dm','gs','xx','hJ'],
  'boot-C3iwc6_q.js':['YP','qC','a0w','a0t','a0u','$r','D7','gp','xi','hG']
}
export function engineFor(file,b){
  if(!Object.hasOwn(builds,file))return
  const [YP,qC,a0w,a0t,a0u,$r,D7,gp,xi,hG]=builds[file].map(key=>b[key])
  if(!YP||!qC||!xi?.kestrel||!gp?.buggy||a0t?.CRAFT!==xi||a0u?.Vehicle!==D7||
     ![b.e,a0w?.swapWeapon,a0u?.repaintHull,D7?.prototype?.putProp,D7?.prototype?.buildBody,
        $r?.bindCraft,$r?.applyKit,$r?.vehKitFields,hG,b.k,b.o,b.dK].every(fn=>typeof fn==='function'))return
  return {e:b.e,YP,qC,a0w,a0t,a0u,$r,D7,gp,xi,hG,fa:b.fa,eT:b.eT,k:b.k,o:b.o,dK:b.dK}
}

async function findNative(api) {
  const loaded=new Set([...performance.getEntriesByType('resource').map(r=>r.name),
    ...[...document.querySelectorAll('link[rel="modulepreload"],script[src]')].map(s=>s.src||s.href)])
  for(const file of Object.keys(builds)){
    const url=new URL('./assets/'+file,document.baseURI).href
    if(!loaded.has(url))continue
    try {
      const engine=engineFor(file,await import(url))
      if(engine)return engine
      api.warn('Unexpected game module layout for '+file)
    } catch(err){api.warn('Native vehicle integrations unavailable',err.message)}
  }
  api.warn('Unsupported game build. Deck pictures may show stock models. Use the armoury to issue Guard weapons.')
}

// The title builds its crew from vanilla class defaults. Use the same
// availability check and role mapping for the title and one-time issue.
const issue={gunner:'stubber',recon:'longlas',leader:'lasgun',rifleman:'lasgun',engineer:'lasgun',medic:'lasgun'}
export function startingGun(api,role){
  if(!Object.hasOwn(issue,role))return
  const key=api.id+':'+issue[role]
  if(api.getTable('WEAPONS')?.[key])return key
}

export function registerGuard(api,draft,swap){
  const key=api.registerCampaignField('regiment',(_campaign,meta)=>meta?{id:'cadia'}:choiceFor(resolveChoice(draft?.choice)))
  const fallback=api.id+':cadia'
  let dressed=false
  const fresh=new WeakSet()
  api.registerSystem({
    name:'muster',
    campaignInit(c){
      if(!c)return
      const unit=resolveChoice(c[key])
      c[key]=choiceFor(unit)
      if(draft && String(c.seed)===String(draft.seed))fresh.add(c)
      if(dressed || (unit.id==='cadia' && Object.keys(c[key]).length===1))return
      // A different id keeps the restored body cache separate from the default kit.
      api.patchTable({table:'OUTFITS',patch:{[fallback]:{squad:[]}},
        add:{[api.id+':muster_'+unit.id]:uniform(unit)}})
      dressed=true
    },
    campaignLoaded(c){fresh.delete(c)},
    init(game){
      if(!fresh.delete(game.campaign)||!swap)return
      for(const soldier of game.squad||[]){
        if(soldier.dead||soldier.isVehicle)continue
        const gun=startingGun(api,soldier.role)
        if(!gun)continue
        swap(soldier,gun)
      }
      game.ui?.refreshRoster?.()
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
  registerGuard(api,draft,native?.a0w?.swapWeapon)
  installArmour(api,native)
  registerFleet(api,draft,native)
  if(native){
    try{
      const three=await import(new URL('./assets/three-DNGhLaq4.js',document.baseURI).href)
      installDeck(api,native,three)
    }catch(err){api.warn('Garage previews unavailable',err.message)}
  }
  const choosePortraits=installCrew(api)
  if(!draft)installPicker(key,choosePortraits,native && (role=>{
    const gun=startingGun(api,role)
    return gun&&api.getTable('WINFO')?.[gun]?.model
  }))
}
