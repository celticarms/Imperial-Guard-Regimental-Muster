import {regiments,resolveChoice} from './regiments.js'

// Sheet order is shared with the offline Blender exporter. Each cell is
// exactly three times the 108 x 70 native berth-card portrait.
export const roles=['leader','gunner','medic','engineer','recon','rifleman']
const titles=['Drop Leader','Machine Gunner','Medic','Combat Engineer','Recon / Marksman','Rifleman']
const w=324,h=210,channels=['cloth','plate','trim']
const selector='canvas[data-portrait],canvas[data-lo-pt]'
const baseOf=r=>regiments.find(b=>b.id===r.id)
const rgb=color=>color.slice(1).match(/../g).map(x=>parseInt(x,16))

// Separate Blender material passes protect faces, glass and role markings.
// Preserve shadows and specular highlights when applying the player's dye.
export function colourize(pixels,mask,unit){
  const base=baseOf(unit)
  for(const [channel,key] of channels.entries()){
    if(base[key]===unit[key])continue
    const before=rgb(base[key]),after=rgb(unit[key])
    const mid=before.map(v=>v*.75+33)
    for(let i=0;i<pixels.length;i+=4){
      const weight=mask[i+channel]*mask[i+3]/65025
      if(!weight||!pixels[i+3])continue
      for(let j=0;j<3;j++){
        const shade=pixels[i+j],light=mid[j]
        const mix=Math.min(shade/light,(255-shade)/(255-light))
        pixels[i+j]=shade+weight*mix*.83*(after[j]-before[j])
      }
    }
  }
}

export function roleFor(canvas,people,joint){
  const key=canvas.dataset.portrait||''
  if(key.startsWith('c:')){
    if(joint?.active&&joint.selection==='marine'&&canvas.closest('.rc-cand,.rc-id'))return
    // The candidate's name may itself include colons.
    if(!canvas.closest('.m-crew,.rc-cand,.rc-id'))return
    const role=key.slice(key.lastIndexOf(':')+1)
    if(roles.includes(role))return role
  }
  const id=canvas.dataset.loPt??(key.startsWith('u')?key.slice(1):null)
  const soldier=id==null?null:people.get(id)
  if(joint?.active&&id!=null&&joint.marine(soldier||{id}))return
  if(soldier){
    if(soldier.civilian||soldier.isVehicle||soldier.side==='hostile'||soldier.side==='neutral')return
    if(roles.includes(soldier.role))return soldier.role
    if(soldier.look?.kind==='militia'||soldier.militia)return 'rifleman'
  }
  // Candidate cards, personnel archives and the fallen may have no live unit.
  // Accept the native role images and their numbered variants only.
  const src=canvas.closest('.dz-art')?.querySelector('img.dz-art__i')?.getAttribute('src')||''
  const role=/(?:^|\/)assets\/ui\/crew\/([a-z]+)(?:\.png|-\d{3}\.webp)$/.exec(src)?.[1]
  if(roles.includes(role))return role
}

async function loadSheet(url){
  const img=new Image()
  img.src=url
  await img.decode()
  if(img.naturalWidth!==w*3||img.naturalHeight!==h*2)throw Error('Unexpected portrait sheet size')
  return img
}
async function prepare(url,unit,warn){
  const prefix=url+'portraits/'+unit.id
  const sheet=await loadSheet(prefix+'.png')
  const atlas=document.createElement('canvas')
  atlas.width=w*3
  atlas.height=h*2
  const ctx=atlas.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(sheet,0,0)
  if(channels.some(k=>unit[k]!==baseOf(unit)[k])){
    try{
      const mask=await loadSheet(prefix+'-mask.png')
      const picture=ctx.getImageData(0,0,atlas.width,atlas.height)
      ctx.clearRect(0,0,atlas.width,atlas.height)
      ctx.drawImage(mask,0,0)
      colourize(picture.data,ctx.getImageData(0,0,atlas.width,atlas.height).data,unit)
      ctx.putImageData(picture,0,0)
    }catch(e){
      ctx.drawImage(sheet,0,0)
      warn('Using standard portrait colours. '+e.message)
    }
  }
  return atlas
}

// Dropnauts exposes no portrait hook. The Windows crew UI draws a canvas,
// then overlays a separate role image. Keep its injury and KIA decorations.
export function installCrew(api,joint){
  if(typeof document==='undefined')return
  const style=document.createElement('style')
  style.textContent=`
    canvas[data-ig-face]{image-rendering:auto!important;object-fit:cover!important;object-position:50% 40%}
    .dz-art>canvas[data-ig-face]{display:block!important;visibility:visible!important;
       width:100%!important;height:100%!important;aspect-ratio:auto!important}
    .dz-art>canvas[data-ig-face]~.dz-art__i{visibility:hidden!important}
    .dz-art.is-kia>canvas[data-ig-face]{filter:grayscale(1) brightness(.6)}
  `
  document.head.append(style)
  let game,unit,ready,version=0,scheduled=false
  const painted=new WeakMap()
  function paint(){
    scheduled=false
    if(!ready)return
    const nodes=document.querySelectorAll(selector)
    if(!nodes.length)return
    const people=new Map()
    for(const u of game?.squad||[])people.set(String(u.id),u)
    for(const u of game?.units||[]){
      if(u?.look?.kind==='militia'||u?.militia)people.set(String(u.id),u)
    }
    for(const cv of nodes){
      const role=roleFor(cv,people,joint)
      if(!role){
        if(cv.dataset.igFace){
          delete cv.dataset.igFace
          if(!cv.dataset.iwHead)cv.removeAttribute('aria-label')
          painted.delete(cv)
        }
        continue
      }
      const i=roles.indexOf(role),wide=!!cv.closest('.dz-art'),width=wide?w:h
      const stamp=version+'-'+i+'-'+width
      if(painted.get(cv)===stamp&&cv.dataset.igFace===role&&cv.width===width&&cv.height===h)continue
      const ctx=cv.getContext('2d')
      if(!ctx)continue
      cv.width=width
      cv.height=h
      const bg=ctx.createRadialGradient(width*.49,h*.54,12,width*.49,h*.54,width*.62)
      bg.addColorStop(0,'#49606a')
      bg.addColorStop(1,'#101a21')
      ctx.fillStyle=bg
      ctx.fillRect(0,0,width,h)
      ctx.drawImage(ready,(i%3)*w+(w-width)/2,Math.floor(i/3)*h,width,h,0,0,width,h)
      cv.dataset.igFace=role
      cv.setAttribute('aria-label',unit.name+' · '+titles[i])
      painted.set(cv,stamp)
    }
  }
  function later(){
    if(!scheduled&&ready){
      scheduled=true
      requestAnimationFrame(()=>{
        try{paint()}catch(e){ready=null;api.warn('Portrait display unavailable. '+e.message)}
      })
    }
  }
  function choose(choice){
    const next=resolveChoice(choice)
    if(unit&&['id','name',...channels].every(k=>unit[k]===next[k]))return
    unit=next
    ready=null
    const request=++version
    prepare(api.url,unit,msg=>api.warn(msg)).then(atlas=>{
      if(request!==version)return
      ready=atlas
      later()
    }).catch(e=>api.warn('Cannot load '+next.id+' portraits. '+e.message))
  }
  const campaign=c=>choose(c?.['mod:'+api.id+':regiment'])
  function attach(g){
    game=g
    if(g?.campaign)campaign(g.campaign)
    later()
  }
  api.registerSystem({name:'crewPortraits',campaignInit:campaign,campaignLoaded:campaign,init:attach,siteLoaded:attach})
  new MutationObserver(changes=>{
    for(const c of changes){
      if(c.type==='attributes'){
        if(c.target.matches(selector)||c.target.matches('img.dz-art__i')){later();return}
      }else for(const n of c.addedNodes){
        if(n.nodeType===1&&(n.matches(selector)||n.childElementCount&&n.querySelector(selector))){later();return}
      }
    }
  }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,
     attributeFilter:['data-portrait','data-drawn','data-lo-pt','data-pt-sig','src']})
  return choose
}
