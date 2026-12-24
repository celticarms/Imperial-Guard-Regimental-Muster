// Steam 27638004 has two hiring layouts. The new dialog uses a static
// role image, the compact desk still uses a native portrait canvas.
const cards='.rc-id[data-k],.rc-cand[data-k]'
const units='.hud-sold[data-id],.tm-row[data-tm-row],[data-lo-soldier]'
const nativeRole=/^cand-(.+):(leader|gunner|medic|engineer|recon|rifleman)$/

export function memberId(el){
  const d=el.dataset
  return d.loSoldier??d.id??(d.tmRow?.startsWith('s:')?d.tmRow.slice(2):null)
}

export function installJointUI(api,joint){
  if(typeof document==='undefined')return
  const css=document.createElement('style')
  css.textContent=`
    .ig-enlist{display:flex;gap:4px;align-items:center;flex-wrap:wrap;margin-left:auto;pointer-events:auto}
    .rc-main .dt2-list .dt2-lh:has(.ig-enlist){flex-wrap:wrap;gap:4px}
    .rc-cand+.ig-enlist{margin:4px 0;justify-content:center}
    .ig-enlist button{font:600 12px/1.3 system-ui;cursor:pointer;border:1px solid #536670;color:#c0cdd2;
      background:#172126;padding:3px 8px;white-space:nowrap}
    .ig-enlist button[aria-pressed=true]{background:#ead19b;color:#141d20;border-color:#ead19b}
    .ig-enlist button:focus-visible{outline:2px solid #8dd3e9;outline-offset:1px}
    .ig-recruit-face{object-fit:cover;object-position:center;display:block}
    .rc-id:has(.ig-recruit-face)>.dt2-face:not(.ig-recruit-face){display:none}
    .rc-cand:has(.ig-recruit-face)>.dz-art{display:none}
    .rc-cand>.ig-recruit-face{width:54px;height:46px}
    [data-ig-force]::after{content:attr(data-ig-force);display:inline-block;margin-left:5px;
      font:700 10px/1.3 system-ui;letter-spacing:.035em;color:#dcca91;align-self:center;flex:none}
    [data-ig-force="ASTARTES"]::after{color:#93cbef}
    [data-ig-issue]::after{content:attr(data-ig-issue);display:block;color:#edcf86;font:600 12px/1.25 system-ui}
    #ig-muster[data-ig-joint]::after{content:"6 Guard + 4 Astartes";margin-left:auto;font:500 12px system-ui;color:#c0d2ce}
  `
  document.head.append(css)
  let queued=false,selection
  const names=new WeakMap()
  function controls(card){
    const bar=document.createElement('div')
    bar.className='ig-enlist'
    bar.setAttribute('role','group')
    bar.setAttribute('aria-label','Faction for hub recruits')
    for(const [value,label] of [['guard','Guard'],['marine','Astartes']]){
      const b=document.createElement('button')
      b.type='button'
      b.dataset.igHire=value
      b.textContent=label
      b.addEventListener('click',e=>{
        e.preventDefault()
        e.stopPropagation()
        const why=joint.select(value)
        if(typeof why==='string'&&why)joint.game?.alert?.(why,'warn',3)
        later()
      })
      bar.append(b)
    }
    const header=card.closest('.rc-main')?.querySelector('.dt2-list .dt2-lh')
    if(header)header.append(bar)
    else card.after(bar)
    return bar
  }
  function candidate(card){
    const match=nativeRole.exec(card.dataset.k)
    if(!match)return
    const [,name,role]=match
    const panel=card.closest('.rc-main,.rc-desk')||card.parentElement
    const mixed=joint?.active&&joint.game
    const marine=mixed&&joint.selection==='marine'
    if(mixed){
      const bar=panel.querySelector('.ig-enlist')||controls(card)
      for(const b of bar.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.igHire===joint.selection))
      const selected=panel.querySelector('[data-lo-pick^="weapon|"].is-on')?.dataset.loPick?.slice(7)
      const gun=marine?'local.ironwake:'+(role==='gunner'?'heavyBolter':'bolter'):joint.issue(role)
      const model=api.getTable('WINFO')?.[gun]?.model
      const label=card.querySelector('.rc-id__nm,.rc-cand__m>b')
      if(label){
        const tag=marine?'Astartes':'Guard'
        const detail=selected&&!joint.standard({role,weapon:selected})?
          api.getTable('WINFO')?.[selected]?.model||'Selected weapon':model
        label.dataset.igIssue=detail?tag+' · '+(selected?'':'Default ')+detail:tag
        const text=Array.from(label.childNodes).find(n=>n.nodeType===3&&n.textContent.trim())
        if(text){
          if(!names.has(text)||names.get(text).key!==card.dataset.k)names.set(text,{key:card.dataset.k,value:text.textContent})
          const value=marine&&joint.marineName?joint.marineName(name,role,joint.game):names.get(text).value
          if(text.textContent!==value)text.textContent=value
        }
      }
    }
    const modern=card.classList.contains('rc-id')
    const old=card.querySelector('.ig-recruit-face')
    if(!modern&&!marine){old?.remove();return}
    const stamp=(marine?'m':'g')+card.dataset.k
    if(old?.dataset.igCard===stamp)return
    const cv=document.createElement('canvas')
    cv.className='ig-recruit-face'+(modern?' dt2-face':'')
    cv.dataset.igCard=stamp
    if(marine&&joint.previewMarine)joint.previewMarine(cv,role,joint.game)
    else if(!marine)cv.dataset.portrait='c:'+name+':'+role
    else return
    if(old)old.replaceWith(cv)
    else card.prepend(cv)
  }
  function paint(){
    queued=false
    for(const card of document.querySelectorAll(cards))candidate(card)
    if(!joint?.active)return
    const button=document.getElementById('ig-muster')
    if(button)button.dataset.igJoint='1'
    if(!joint.game)return
    selection=joint.selection
    const members=new Map(joint.game.squad.map(u=>[String(u.id),u]))
    for(const el of document.querySelectorAll(units)){
      const unit=members.get(memberId(el))
      const label=el.querySelector('.hud-sold__nm,.ui-row__title,.ui-row__name,.ui-row__main,b')||el
      if(!unit||unit.isVehicle||unit.civilian){delete label.dataset.igForce;continue}
      label.dataset.igForce=joint.marine(unit)?'ASTARTES':'GUARD'
    }
  }
  function later(){
    if(queued)return
    queued=true
    requestAnimationFrame(paint)
  }
  const selector=cards+','+units+',#ig-muster,.rc-main,.rc-desk,[data-lo-pick]'
  new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='attributes'&&r.target.matches(selector)){later();return}
      for(const n of r.addedNodes)if(n.nodeType===1&&(n.matches(selector)||n.childElementCount&&n.querySelector(selector))){later();return}
    }
  }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,
    attributeFilter:['data-k','data-id','data-tm-row','data-lo-soldier','data-lo-pick']})
  if(joint)api.registerSystem({name:'enlistment',init:later,siteLoaded:later,every:.3,
    update(){if(joint.active&&joint.selection!==selection)later()},
    campaignUpdate(){if(joint.active&&joint.selection!==selection)later()}})
  later()
}
