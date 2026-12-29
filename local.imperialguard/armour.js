import {uniform,armourNames,plateNames} from './uniform.js'
import {resolveChoice} from './regiments.js'
import {portrait} from './portrait.js'

// The game saves the worn tier and separately issues plateKit from stock.
// plateWant is only a request. Research and worn armour govern actual issue.
export function patternIndex(unit){
  const base=unit.armour??(unit.role==='leader'||unit.role==='gunner'?2:1)
  const tier=v=>Math.max(0,Math.min(3,v|0))
  return tier(base)*4+tier(unit.plateKit)
}

export function wardrobe(regiment){
  return Array.from({length:16},(_,i)=>{
    const a=i>>2,p=i%4,row=uniform(regiment,a,p)
    // These are individual render recipes, never random squad options.
    delete row.squad
    delete row.whole
    row.label=[regiment.name,armourNames[a],p&&plateNames[p]].filter(Boolean).join(' · ')
    return row
  })
}

// Keep automatic plate changes separate from the saved Personnel File uniform.
// Only the synchronous body builder needs the temporary lookup. The real
// look stays untouched, including its original seed, role and faction.
export function buildBody(boot,unit,id){
  const row=boot.YP[id]
  if(!row?.heads?.length||!row?.gears?.length)return
  const look={...unit.look,kind:id,palette:false}
  const pool=boot.qC,prior=pool[id]
  try{
    pool[id]=[{id,G:row,heads:row.heads}]
    return boot.e(unit.role,unit.side,unit.bodyRoster||unit.roster,unit.bodyVariant||'',look)
  }finally{
    if(prior===undefined)delete pool[id]
    else pool[id]=prior
  }
}

const wearing=new WeakMap()
export function wornPattern(unit){return wearing.get(unit.mesh)}
export function dress(boot,unit,ids){
  if(!unit?.mesh||!unit.body||unit.dead||unit.civilian||unit.isVehicle||unit.side!=='friendly')return
  if(unit.look?.kind!=='dropnaut'&&unit.look?.kind!=='militia')return
  const id=ids[patternIndex(unit)]
  if(!id||wornPattern(unit)===id)return
  const body=buildBody(boot,unit,id)
  if(!body?.g)throw Error('Missing armour model '+id)
  const before=unit.mesh,after=body.g
  after.position.copy(before.position)
  after.quaternion.copy(before.quaternion)
  after.visible=before.visible
  for(const segment of ['legL','legR','upper']){
    const old=unit.body[segment],next=body[segment]
    if(old&&next){
      next.position.copy(old.position)
      next.quaternion.copy(old.quaternion)
      next.scale.copy(old.scale)
    }
  }
  for(const prop of [unit.crate,unit.ammoCan?.g])
    if(prop&&prop.parent===unit.body.upper)body.upper.add(prop)
  before.parent?.add(after)
  before.removeFromParent()
  unit.body=body
  unit.mesh=after
  wearing.set(after,id)
}

export function installArmour(api,boot,joint){
  let ids,unavailable=!boot?.qC||!boot.YP||typeof boot.e!=='function'
  // The engine can build a fresh body on a landing, refit or reload.
  // Give Guard their own base uniform through the crew API so a rebuild
  // never rolls Marine plate, even when the private renderer is absent.
  const issued=new WeakSet()
  let warned=false
  function issueUniform(game){
    if(!joint?.active||!joint.guardUniform)return
    let ready
    for(const u of game.squad||[]){
      if(!u||u.dead||u.civilian||u.isVehicle||u.militia||u.side!=='friendly'||
          u.look?.kind!=='dropnaut'||joint.marine(u)||issued.has(u))continue
      if(u.outfit&&u.outfit!==joint.guardUniform)continue
      if(u.outfit===joint.guardUniform){issued.add(u);continue}
      ready??=api.crew.list()
      if(!ready.includes(u))continue
      if(api.crew.dress(u,joint.guardUniform))issued.add(u)
    }
  }
  function sync(game){
    if(!game)return
    try{issueUniform(game)}catch(e){
      if(!warned)api.warn('Regimental issue unavailable. '+e.message)
      warned=true
    }
    if(!ids||unavailable)return
    try{
      for(const u of game.squad||[])if(!joint?.marine(u))dress(boot,u,ids)
      for(const u of game.units||[])if(u.look?.kind==='militia')dress(boot,u,ids)
    }catch(e){
      unavailable=true
      api.warn('Keeping the current uniform. '+e.message)
    }
  }
  api.registerSystem({
    name:'armour',every:.2,init:sync,siteLoaded:sync,update:sync,
    campaignUpdate(c,dt,game){if(joint?.active&&game?.campaign===c)sync(game)},
    campaignInit(c){
      if(ids||!c||unavailable)return
      const r=resolveChoice(c['mod:'+api.id+':regiment'])
      const rows=wardrobe(r)
      const keys=rows.map((_,i)=>api.id+':armour_'+r.id+'_'+i)
      try{
        api.patchTable({table:'OUTFITS',add:Object.fromEntries(keys.map((id,i)=>[id,rows[i]]))})
        ids=keys
      }catch(e){
        unavailable=true
        api.warn('Individual armour unavailable. '+e.message)
        return
      }
      if(typeof document!=='undefined')watchLoadout(boot,rows,joint)
    }
  })
}

// Both the recruitment and loadout screens key their preview by equipment.
// A namespaced weapon contains a colon. Parse only the fixed suffix.
export function draftFromKey(key){
  const match=/^(.+?):(\d+):([0-3]):([^:]+):q?([0-3]):([^:]+):(\d+):(\d+):(\d+):(\d+):([01]):([^:]+):(.*)$/.exec(key)
  if(!match)return
  const [,weapon,,a,kit,p,ammo,frag,smoke,flash,dressing,pistol,role,name]=match
  return {weapon,kit,ammo,frag:+frag,smoke:+smoke,flash:+flash,dressing:+dressing,
    pistol:+pistol,role,name,armour:+a,plateKit:+p}
}

function watchLoadout(boot,rows,joint){
  const selector='canvas[data-lo-doll][data-drawn]'
  const seen=new WeakMap()
  function paint(canvas){
    const key=canvas.dataset.loDoll
    if(joint?.active){
      const recruit=canvas.closest('.rc-dlg,.rc')
      const selected=canvas.closest('.lo-dlg')?.querySelector('[data-lo-soldier][aria-pressed=true]')
      const unit=joint.game?.squad?.find(u=>String(u.id)===selected?.dataset.loSoldier)
      // Unknown templates and Marine armour stay with the native renderer.
      if(recruit?joint.selection==='marine':!unit||joint.marine(unit)){
        if(seen.has(canvas)){
          seen.delete(canvas)
          delete canvas.dataset.igArmour
          canvas.removeAttribute('aria-label')
        }
        return
      }
    }
    if(seen.get(canvas)===key)return
    const draft=draftFromKey(key)
    if(!draft)return
    const row=rows[patternIndex(draft)]
    const skin=boot.fa?.({name:draft.name,role:draft.role})
    const pixels=portrait(row,192,300,-.17,{skin})
    canvas.width=192
    canvas.height=300
    const ctx=canvas.getContext('2d')
    ctx.putImageData(new ImageData(pixels,192,300),0,0)
    fittings(ctx,draft,boot.eT?.[draft.weapon],row.paint.marks)
    canvas.setAttribute('aria-label',row.label)
    canvas.dataset.igArmour=String(patternIndex(draft))
    seen.set(canvas,key)
  }
  const observer=new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='attributes'){
        if(r.target.matches(selector))paint(r.target)
        continue
      }
      for(const node of r.addedNodes){
        if(node.nodeType!==1)continue
        if(node.matches(selector))paint(node)
        else if(node.childElementCount)for(const doll of node.querySelectorAll(selector))paint(doll)
      }
    }
  })
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-lo-doll','data-drawn']})
}

// Small kit silhouettes preserve the loadout screen's at-a-glance cues.
function fittings(ctx,d,w,trim){
  const box=(c,x,y,width,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,width,h)}
  const iron='#24292c',leather='#654732',ivory='#ddd5b1'
  if(d.kit==='radio'){
    box(iron,133,76,4,47)
    box('#404a42',127,93,16,33)
    box('#afe7bc',132,98,7,3)
  }
  if(d.kit==='medkit'||d.role==='medic'){
    box(ivory,43,100,17,15)
    box('#b23936',50,102,3,11)
    box('#b23936',46,106,11,3)
  }
  if(d.kit==='demo'||d.kit==='webbing')for(let i=0;i<4;i++){
    box(d.kit==='demo'?'#b15b32':leather,65+15*i,134,13,18)
    box(trim,66+15*i,136,11,3)
  }
  if(d.pistol)box(leather,124,178,11,29)
  let x=68
  for(const [n,c] of [[d.frag,'#667347'],[d.smoke,'#939b98'],[d.flash,ivory],[d.dressing,'#f5ecce']]){
    for(let i=0;i<n;i++,x+=7)box(c,x,151,6,9)
  }
  ctx.save()
  ctx.translate(95,170)
  ctx.rotate(-.105)
  const tube=w?.cls==='launcher'||w?.cls==='rocket'
  const length=tube?142:w?.cls==='pistol'?57:w?.cls==='smg'?85:114
  box(iron,-length*.49,-5,length,9)
  box('#4f5842',-length*.35,-10,length*.67,tube?20:14)
  box(trim,-length*.19,-8,6,6)
  box(iron,length*.39,-7,12,11)
  if(!tube){
    box(iron,-8,2,13,16)
    box(({ap:'#cf5536',inc:'#eca84c'})[d.ammo]||trim,-8,15,13,3)
    if(w?.cls==='sniper')box(iron,-19,-17,32,7)
  }
  ctx.restore()
}
