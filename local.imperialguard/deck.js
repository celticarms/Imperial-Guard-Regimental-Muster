// Build-specific rendering only. Keep the game's native buttons, purchase
// orders, seat handling and refit logic. Render only visible garage pictures.
import {wing} from './aviation.js'
import {stock,battery} from './armoured.js'

export function pictureFactory(boot,T,renderer){
  const cache=new Map()
  async function draw(kind,view){
    const flying=!!wing[kind],def=flying?boot.xi[kind]:boot.gp[kind]
    if(!def)return null
    const ids=[def.prop,def.turret?.prop,def.legs?.prop,def.gunPart?.prop].filter(Boolean)
    await boot.k(ids)
    let mesh
    if(flying)mesh=boot.o(def.prop,def.bbox)
    else {
      // Same detached vehicle used by the Motor Pool. Constructing a real
      // unit here would advance ids on just the client that opened the UI.
      const item={kind,side:'friendly',def,prop:def.prop,turretDef:def.turret,bbox:def.bbox,
        len:def.bbox[0],width:def.bbox[2],yaw:0,dead:false,mesh:new T.J(),putProp:boot.D7.prototype.putProp}
      boot.D7.prototype.buildBody.call(item)
      mesh=item.mesh
    }
    return renderModel(T,renderer,mesh,view,flying)
  }
  return (kind,view='iso')=>{
    const key=kind+'/'+view
    // A swap during loading can leave a prop temporarily unavailable. Let
    // the next panel refresh try again instead of caching a rejected promise.
    if(!cache.has(key))cache.set(key,draw(kind,view).catch(error=>{
      cache.delete(key)
      throw error
    }))
    return cache.get(key)
  }
}

export function renderModel(T,renderer,mesh,view,flying=false){
  mesh.updateMatrixWorld(true)
  const bounds=new T.r().setFromObject(mesh,true)
  if(bounds.isEmpty())throw Error('Empty model '+mesh.name)
  const {min,max}=bounds
  mesh.position.set(-(min.x+max.x)/2,-(min.y+max.y)/2,-(min.z+max.z)/2)
  const scene=new T.aC(),side=view==='plan',size=side?416:448
  const radius=.545*Math.hypot(max.x-min.x,max.y-min.y,max.z-min.z)
  const cam=new T.aH(-radius,radius,radius,-radius,.1,180)
  if(side&&flying){cam.up.set(1,0,0);cam.position.set(0,52,0)}
  else if(view==='weapon')cam.position.set(12,7,52)
  // The vehicle builder already rotates the hull so its nose faces +Z.
  // Aim across the chassis for the long, shallow garage tiles.
  else if(side)cam.position.set(55,5,9)
  else cam.position.set(35,24,43)
  cam.lookAt(0,0,0)
  const key=new T.aB(0xffefd2,2.52),edge=new T.aB(0xdaeaff,2.2)
  key.position.set(16,19,5);edge.position.set(-11,7,-10)
  scene.add(new T.aA(0xe9f8ff,0xa5afbc,2.05),key,edge,mesh)
  const target=new T.aI(size,size,{samples:4})
  target.texture.colorSpace=renderer.outputColorSpace
  const last=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
  const data=new Uint8Array(size*size*4)
  try{
    renderer.setRenderTarget(target);renderer.setClearAlpha(0);renderer.clear()
    renderer.render(scene,cam)
    renderer.readRenderTargetPixels(target,0,0,size,size,data)
  }finally{
    renderer.setRenderTarget(last);renderer.setClearAlpha(alpha);target.dispose()
  }
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const buffer=ctx.createImageData(size,size)
  let x0=size,y0=size,x1=0,y1=0
  for(let y=0;y<size;y++){
    const off=(size-y-1)*size*4
    buffer.data.set(data.subarray(off,off+size*4),y*size*4)
    for(let x=0;x<size;x++)if(data[off+4*x+3]){
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
    }
  }
  if(x1<x0)throw Error('Blank preview '+mesh.name)
  canvas.width=x1-x0+5;canvas.height=y1-y0+5
  ctx.putImageData(buffer,2-x0,2-y0)
  return canvas
}

export function installDeck(api,boot,T,joint){
  const craft=boot?.$r
  if(!craft?.bindCraft||!boot?.D7||!T)return
  const ns=api.id+':'
  const ours=kind=>!joint?.active&&Object.hasOwn(stock,kind)||kind?.startsWith(ns)
  const lookup=new Map()
  for(const k of [...Object.keys(wing),...Object.keys(stock)])for(const view of ['plan','iso']){
    const path=boot.hG(k,view)
    if(path)lookup.set(path,[k,view])
  }
  const styles=document.createElement('style')
  styles.textContent=`
    .vk [role=tablist]:has([data-vkkind]){max-height:clamp(100px,23vh,230px);overflow:auto;align-content:start}
    .vk button[data-vkkind]{min-height:32px;height:auto;white-space:normal}
    .vk button[data-vkkind] b{white-space:normal;overflow-wrap:anywhere;line-height:1.2}
    .hp .hp-slot__nm b{line-height:1.08;white-space:normal;font-size:11px;letter-spacing:.015em}
    .hp .hp-slot__bay img[data-ig]{width:93%;height:90%;object-fit:contain}
    .vb .parm__grid .vb-tile{animation-delay:0s}
    .vb .vb-tile [class*=name]{white-space:normal;line-height:1.13}
    .vb .parm__head .ig-filter{padding:5px 8px;min-width:90px;max-width:25%;color:#e6eee8;background:#151e22;border:1px solid #72857c;font:14px system-ui}
    .vb .vb-tile[hidden]{display:none!important}
    .vb.ig-empty .parm__grid:before{content:"No matches in this category";padding:12px;grid-column:1/-1}
    .vb.ig-empty [data-vb-go]{visibility:hidden}
  `
  document.head.appendChild(styles)
  // Keep the native category tabs and narrow only the visible tile grid.
  const observer=new MutationObserver(records=>{
    for(const rec of records)for(const node of rec.addedNodes){
      if(!node.classList?.contains('vb'))continue
      const field=document.createElement('input')
      field.className='ig-filter';field.type='search';field.placeholder='Filter vehicles'
      field.setAttribute('aria-label','Filter vehicles in this category')
      function apply(){
        const grid=node.querySelector('.parm__grid')
        if(!grid)return
        const term=field.value.trim().toLowerCase()
        const tiles=[...grid.querySelectorAll('[data-vb-tile]')]
        const hasName=tiles.some(t=>boot.gp[t.dataset.vbTile]?.name?.toLowerCase().includes(term))
        for(const tile of tiles){
          const v=boot.gp[tile.dataset.vbTile]
          const label=hasName?v?.name:v?.info
          tile.hidden=!!term&&!label?.toLowerCase().includes(term)
        }
        const match=grid.querySelector('[data-vb-tile]:not([hidden])')
        if(match&&grid.querySelector('[aria-pressed=true][hidden]'))match.click()
        field.setCustomValidity(!match&&term?'No matching vehicle in this category':'')
        node.classList.toggle('ig-empty',!!term&&!match)
      }
      field.oninput=()=>{apply();node.querySelector('.parm__grid').scrollTop=0}
      field.onkeydown=e=>{
        e.stopPropagation()
        if(e.key==='Escape'){field.value='';field.oninput();field.blur()}
        if(e.key==='Enter')e.preventDefault()
      }
      function attach(){
        const head=node.querySelector('.parm__head'),grid=node.querySelector('.parm__grid')
        if(!head||!grid)return
        if(!head.contains(field))head.insertBefore(field,head.lastElementChild)
        if(field.value)apply()
      }
      new MutationObserver(records=>{
        if(records.some(r=>r.target===node||r.target.matches('.parm__head,.parm__grid,.parm__body')))attach()
      }).observe(node,{childList:true,subtree:true})
      attach()
    }
  })
  observer.observe(document.body,{childList:true})
  window.addEventListener('keydown',e=>{
    if(!['Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
    const field=document.querySelector('.vb:not(.is-out) .ig-filter')
    if(!field?.value||field===e.target)return
    if(e.key==='Enter'&&!field.closest('.ig-empty'))return
    e.stopImmediatePropagation();e.preventDefault()
    const tiles=[...field.closest('.vb').querySelectorAll('[data-vb-tile]:not([hidden])')]
    if(!tiles.length)return
    const current=tiles.findIndex(t=>t.matches('[aria-pressed=true]'))
    const cols=tiles.filter(t=>t.offsetTop===tiles[0].offsetTop).length
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key]
    const match=tiles[Math.max(0,Math.min(tiles.length-1,current+delta))]
    match.click();match.scrollIntoView({block:'nearest'})
  },true)
  let photo
  const labels=[]
  for(const [k,[name]] of Object.entries(battery).sort(([a],[b])=>b.length-a.length)){
    const id=ns+'mount_'+k
    labels.push([id,name],[id.replace(/([a-z])([A-Z])/g,'$1 $2'),name])
  }
  function names(root){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
    for(let n; n=walker.nextNode();){
      let text=n.data
      if(text.includes(ns))for(const [k,label] of labels)text=text.replaceAll(k,label)
      if(!joint?.active)text=text.replace(/\b(Kestrel Light|Kestrel|Mule(?: heavy lander)?|Kite|Shrike|Lance|Tiltrotor|Cargo shuttle|K1LL Murda|BGM Opossum)\b(?! Pad)/gi,word=>{
        const match=word.toLowerCase().replace('mule heavy lander','mule')
        return Object.values(wing).find(f=>f[2].toLowerCase()===match)?.[0]||word
      })
      if(n.data!==text)n.data=text
    }
  }
  function update(element,kind,view,game){
    if(!element||!game?.pr?.renderer||(!ours(kind)&&(joint?.active||!wing[kind])))return
    const key=kind+'/'+view
    if(element.dataset.ig===key&&element.getAttribute('src')?.startsWith('data:'))return
    element.dataset.ig=key
    photo??=pictureFactory(boot,T,game.pr.renderer)
    photo(kind,view).then(canvas=>{
      if(!canvas||element.dataset.ig!==key)return
      let img=element
      if(img.tagName!=='IMG'){
        img=document.createElement('img')
        img.className=element.className.replace('hp-noart','')
        img.alt='';img.dataset.ig=key;img.draggable=false
        element.replaceWith(img)
      }
      img.src=canvas.url??=canvas.toDataURL('image/webp',.93)
    }).catch(err=>api.warn('Garage preview '+kind,err.message))
  }
  const fields=craft.vehKitFields
  craft.vehKitFields=function(c,kind,def,slots){
    return fields.call(this,c,kind,def,ours(kind)?slots.filter(s=>s!=='paint'):slots)
  }
  const bind=craft.bindCraft
  craft.bindCraft=function(panel,root,...rest){
    const result=bind.call(this,panel,root,...rest)
    const deck=root.querySelector('.hp')
    if(deck){
      const game=panel.game||this.game
      names(deck)
      const garage=panel.campaign.ship.garage||[]
      for(const img of deck.querySelectorAll('img[src]')){
        const match=lookup.get(img.getAttribute('src'))
        if(match)update(img,...match,game)
      }
      for(const slot of deck.querySelectorAll('[data-k^="v:"]')){
        const record=garage.find(r=>r.id===slot.dataset.k.slice(2))
        if(record)update(slot.querySelector('.hp-slot__pic'),record.kind,'plan',game)
      }
      for(const art of deck.querySelectorAll('.hp-art')){
        const k=art.dataset.k?.slice(4)
        update(art.querySelector('.hp-art__i'),boot.xi[k]?.of||k,'iso',game)
      }
    }
    return result
  }
  api.registerSystem({name:'garagePortraits',init(game){
    const ui=game.ui,original=ui?.updateCard
    if(!original)return
    ui.updateCard=function(...args){
      const result=original.apply(this,args)
      const unit=game.selected?.find(v=>v.isVehicle)
      if(unit?.side==='friendly'&&ours(unit.kind)){
        const root=document.querySelector('#card.hud-card--veh')
        if(root){
          update(root.querySelector('.vcp-art img,.vcp-art .hp-noart'),unit.kind,'iso',game)
          if(root.textContent.includes(ns))names(root)
        }
      }
      return result
    }
  }})
}
