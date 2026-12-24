// Twin Drop loads after Guard. Neither installed data nor an enabled manifest
// establishes script consent. The second script has to request this interface.
const partner='local.ironwake'
const marine='marine', guard='guard'
const defaults={leader:'rifle',rifleman:'rifle',gunner:'mg',recon:'marksman',medic:'smg',engineer:'shotgun'}
const soldier=u=>u&&!u.civilian&&!u.isVehicle&&!u.militia&&u.look?.kind!=='militia'&&
  u.side!=='hostile'&&u.side!=='neutral'

export function origin(c,meta){
  const mods=meta?.mods?.map(m=>m.id??m)
  if(mods?.length)return mods.includes(partner)&&!mods.includes('local.imperialguard')?marine:guard
  return c['mod:local.ironwake:muster']&&!c['mod:local.imperialguard:regiment']?marine:guard
}

export function installAlliance(api,issue){
  if(!api.mods?.has(partner))return
  let campaign,game,active=false
  const pending=new WeakSet(),wrapped=new WeakSet()
  const key=api.registerCampaignField('allies',(c,meta)=>({
    v:1,origin:origin(c,meta),members:{},selection:guard,started:!!meta
  }))
  const state=()=>campaign?.[key]
  const select=api.registerOrder('enlist',choice=>{
    if(!active||!state()||![guard,marine].includes(choice))return 'Choose Guard or Astartes.'
    state().selection=choice
    return null
  })
  const joint={
    v:1,get active(){return active},get game(){return game},
    get selection(){return state()?.selection===marine?marine:guard},
    select,issue,
    standard(options){return !options.weapon||defaults[options.role]===options.weapon},
    marine(u){
      if(!active||!soldier(u)||u.id==null)return false
      const s=state()
      return (s?.members?.[u.id]??s?.origin)===marine
    },
    recruit(options){
      return !!(active&&soldier(options)&&(options.ironwake===true||
        options.recruitedVia==='hub'&&joint.selection===marine))
    },
    muster(g){
      return !!(active&&g===game&&pending.delete(campaign))
    }
  }
  api.on(api.id+':joint',accept=>{
    if(typeof accept!=='function')return
    if(!active){
      // The engine rolls one squad outfit per person. Only Marine plate
      // belongs in that pool. Guard armour is attached by individual ID.
      api.patchTable({table:'OUTFITS',patch:{[api.id+':cadia']:{squad:['militia']}}})
      active=true
    }
    accept(joint)
  })
  function remember(s,unit,force){
    if(soldier(unit)&&Number.isSafeInteger(unit.id)&&unit.id>0)s.members[unit.id]=force
  }
  function attach(g){
    if(!active||!g?.campaign?.[key])return
    game=g
    campaign=g.campaign
    const s=state()
    if(!s.started){
      s.started=true
      pending.add(campaign)
    }
    for(const u of g.squad||[])if(!Object.hasOwn(s.members,u.id))remember(s,u,s.origin)
    if(wrapped.has(g)||typeof g.addRecruit!=='function')return
    wrapped.add(g)
    // Keep the game's supply, bed, party, team and role rules. Twin Drop's
    // outer wrapper hands us the same options with ironwake=true for Marines.
    const add=g.addRecruit
    g.addRecruit=function(options,...args){
      if(!soldier(options))return add.call(this,options,...args)
      const isMarine=joint.recruit(options)
      let spec=options
      if(!isMarine&&options.recruitedVia==='hub'&&joint.standard(options)){
        const gun=issue(options.role)
        if(gun)spec={...options,weapon:gun}
      }
      const u=add.call(this,spec,...args)
      if(u)remember(this.campaign[key],u,isMarine?marine:guard)
      return u
    }
  }
  api.registerSystem({name:'allies',
    campaignInit(c){campaign=c;game=null},
    campaignLoaded(c,meta){
      campaign=c
      pending.delete(c)
      const s=state()
      if(!s)return
      if(!s.started&&!Object.keys(s.members).length)s.origin=origin(c,meta)
      s.started=true
      delete s.startPending
    },
    init:attach,siteLoaded:attach
  })
  return joint
}
