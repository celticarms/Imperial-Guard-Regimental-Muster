import {stock,stockNames,guns} from './armoured.js'
import {fleet,byId,spec,kindOf} from './motorpool.js'
import {garageArt} from './mounts.js'
import {flightArt,wing} from './aviation.js'
import {resolveChoice} from './regiments.js'
import {hardpoints,installOrdnance,refits} from './ordnance.js'
import {fittedModel} from './foundry.js'

const extra={fieldSupply:'trojan',colonyTechnical:'tauros',militiaWalker:'scout'}
const replacements={...stock,...extra}
export function vehicleRows(ns,rows,shapes){
  const patch={},add={}
  for(const v of fleet){
    const k=kindOf(ns,v),row=spec(ns,v,shapes[v.id])
    // The title screen validates against a smaller table. Keep every mod ID
    // available for saves, but only supply the fields of loaded vehicle systems.
    // Campaign boot calls setup again with the hover and utility rows present.
    if(!rows.hoverSled){
      delete row.crossesWater
      delete row.drive
      delete row.hover
    }
    if(!rows.dozer&&!rows.ambulance)delete row.utility
    if(Object.hasOwn(stock,k)){
      // Biome, engineer and support kinds appear only after title boot.
      const original=rows[k]
      if(!original)continue
      for(const field of ['rig','sections'])if(original[field])row[field]=null
      if(original.pintle)row.pintle=false
      if(original.weapon2&&!row.weapon2)row.weapon2=null
      patch[k]=row
    }else add[k]=row
  }
  for(const [k,id] of Object.entries(extra)){
    if(!rows[k])continue
    const v=byId.get(id),row=spec(ns,v,shapes[id])
    // Keep the colony and convoy systems in charge of their crew, orders,
    // logistics and availability. Only replace the visual assemblies.
    const model={name:row.name,prop:row.prop,turret:row.turret,gun:row.gun,bbox:row.bbox,wreck:row.wreck}
    if(row.legs){model.legs=row.legs;model.rig=null}
    patch[k]=model
  }
  return {table:'VEHICLES',patch,add}
}

export function rename(record,kind=record?.kind){
  if(!record?.name||!stockNames[kind]||!replacements[kind])return
  const generated=new RegExp('^(?:'+stockNames[kind]+')( (?:[A-Z]-)?[0-9]+)?$','i')
  record.name=record.name.replace(generated,(_,suffix)=>byId.get(replacements[kind]).name+(suffix||''))
}

function garage(c){
  for(const rec of c?.ship?.garage||[]){
    if(!replacements[rec.kind]||rec.model||rec.arch)continue
    rename(rec)
    // Old garage records can explicitly refer to the pre-mod mesh.
    if([rec.prop,rec.turret?.prop].some(p=>p?.includes(':')))continue
    if(rec.prop?.startsWith('veh')||rec.turret?.prop?.startsWith('veh')){
      delete rec.prop;delete rec.turret;delete rec.bbox;delete rec.wreck
    }
  }
  for(const rec of c?.ship?.craft?.wing||[]){
    const frame=wing[rec.kind]
    if(frame&&rec.name?.startsWith(frame[2]+' ')&&/^\d+$/.test(rec.name.slice(frame[2].length+1)))
      rec.name=frame[0]+rec.name.slice(frame[2].length)
  }
}

export function registerFleet(api,draft,native,joint){
  const ns=api.id,rows=api.getTable('VEHICLES'),craft=api.getTable('CRAFT')
  const owned=new Set()
  const kits=new Map(),patterns=new Map(fleet.map(v=>[kindOf(ns,v),v]))
  const fitting=(v,gun)=>'refit_'+v.body+'_'+(v.kit||'basic')+'_'+gun
  // Shared recipes keep the same turret pivot, leg assembly and regiment.
  // Fire-support carriages have their own native elevating joint.
  if(native?.a0t?.VEHICLE_SLOTS)for(const v of fleet){
    if(!v.gun||['flak','earth','paired'].includes(v.gun))continue
    for(const gun of Object.values(refits)){
      const id=fitting(v,gun)
      if(!kits.has(id))kits.set(id,{...v,id,gun})
    }
  }
  let assemblies
  function fitted(v){
    const pattern=patterns.get(v.kind),gun=refits[v.kit?.weapon]
    if(!pattern||!gun||v.def?.fs||v.def?.weapon!==ns+':mount_'+gun)return
    const id=fitting(pattern,gun)
    return kits.has(id)?spec(ns,kits.get(id),assemblies[id]):null
  }
  let palette,deferred
  function paint(choice){
    const unit=resolveChoice(choice)
    const key=[unit.plate,unit.cloth,unit.trim,unit.lens].join('/')
    if(key===palette)return
    const {props,shapes}=garageArt([...fleet,...kits.values()],unit)
    assemblies=shapes
    const air=flightArt(ns,craft,unit)
    for(const [name,recipe] of Object.entries({...props,...air.props,...hardpoints(unit)})){
      const id=ns+':'+name
      api.registerRecipe(id,fittedModel(name,recipe))
      owned.add(id)
    }
    if(!palette){
      const mounts=guns(api.getTable('WEAPONS'))
      const add=Object.fromEntries(Object.entries(mounts).map(([k,v])=>[ns+':mount_'+k,v]))
      api.patchTable({table:'WEAPONS',add})
      const vehicles=vehicleRows(ns,rows,shapes)
      if(joint){
        // Keep every namespaced kind valid before the save decoder runs.
        // Only the owner of shared slots can patch stock rows and armament.
        api.patchTable({table:'VEHICLES',add:vehicles.add})
        deferred=()=>{
          api.patchTable({table:'VEHICLES',patch:vehicles.patch})
          api.patchTable({table:'CRAFT',patch:air.patch})
          installOrdnance(ns,native)
        }
      }else{
        api.patchTable(vehicles)
        api.patchTable({table:'CRAFT',patch:air.patch})
      }
    }
    palette=key
  }
  // Register stable ids before the save decoder checks the garage. Redraw
  // from the saved regiment before the first real site or hangar is built.
  paint(draft?.choice)
  if(!joint)installOrdnance(ns,native)
  const craftSystem=native?.$r,applyKit=craftSystem?.applyKit
  if(typeof applyKit==='function'){
    // Leave purchased paint in the save. A previously fitted tint would
    // otherwise recolour every surface, including the regiment's markings.
    craftSystem.applyKit=function(game,v){
      const plans=game?.campaign?.ship?.craft?.vehKits,kit=plans?.[v?.kind]
      if(!owned.has(v.prop||v.turretDef?.prop))
        return applyKit.call(this,game,v)
      const tinted=kit?.paint&&kit.paint!=='navy'
      if(tinted)plans[v.kind]={...kit,paint:'navy'}
      let result
      try{result=applyKit.call(this,game,v)}
      finally{if(tinted)plans[v.kind]=kit}
      const fit=fitted(v)
      if(fit&&v.side==='friendly'){
        v.def.gun=fit.gun
        v.turretDef=fit.turret
        native.a0u.repaintHull(v)
      }
      return result
    }
  }
  const proto=native?.D7?.prototype,put=proto?.putProp
  if(typeof put==='function'){
    proto.putProp=function(id,...args){
      // A native livery pass adds antennas and overrides hull panels. Suppress
      // only for our own meshes. Do not change vehicle state or foreign assets.
      const self=this.livery&&owned.has(id)?Object.create(this,{livery:{value:null}}):this
      return put.call(self,id,...args)
    }
  }
  function restore(game){
    if(joint?.active)return
    garage(game.campaign)
    for(const v of game.vehicles||game.vehicleAll||[]){
      if(v.side!=='friendly'||v.dead||!replacements[v.kind]||v.def?.model||v.def?.arch)continue
      rename(v)
      const fit=fitted(v),def=fit||native?.gp?.[v.kind]
      if(fit)v.def.gun=fit.gun
      const tinted=v.kit?.paint&&v.kit.paint!=='navy'
      if(!native?.a0u?.repaintHull||!def||!tinted&&v.prop===def.prop&&v.turretDef?.prop===def.turret?.prop)continue
      if([v.prop,v.turretDef?.prop].some(k=>k?.includes(':')&&!owned.has(k)))continue
      v.prop=def.prop;v.turretDef=def.turret;v.wreckProp=def.wreck
      if(tinted)v.kit={...v.kit,paint:'navy'}
      v.bbox=(v.prop&&native.dK(v.prop)?.bbox)||def.bbox
      v.len=v.bbox[0];v.width=v.bbox[2];v.r=v.width/2+.35
      native.a0u.repaintHull(v)
    }
  }
  api.registerSystem({name:'regimentalFleet',
    campaignInit(c){
      if(deferred&&!joint.active)deferred()
      deferred=null
      paint(c['mod:'+ns+':regiment'])
    },
    campaignLoaded(c){if(!joint?.active)garage(c)},init:restore,siteLoaded:restore,
    shipView(view){
      if(joint?.active||!native||typeof view.dock?.model!=='function')return
      const prev=view.dock.model
      view.dock.model=function(rec){
        return prev.call(this,rec?.tail&&wing[rec.kind]?{...rec,airframe:rec.kind}:rec)
      }
    }
  })
}
