import {regiments,resolveChoice,choiceFor} from './regiments.js'
import {uniform,armourNames,plateNames} from './uniform.js'
import {portrait} from './portrait.js'

// Only touch the weapon suffix in the New Campaign preview. The game's
// translated role, optional traits, roster names and recruits stay intact.
export function previewIssue(crew,modelFor){
  if(!modelFor)return
  for(const row of crew.querySelectorAll('.dz-row')){
    const key=row.querySelector('canvas[data-portrait]')?.dataset.portrait
    if(!key?.startsWith('c:'))continue
    const label=row.querySelector('.dz-nm small')
    const line=label?.textContent
    if(!line||label.childElementCount)continue
    // Current dossier rows are comma-separated. Older rows used middle
    // dots. Keep the game's text (including optional traits) verbatim.
    const comma=line.lastIndexOf(', '),dot=line.lastIndexOf(' · ')
    if(comma<0&&dot<0)continue
    const start=comma>dot?comma+2:dot+3
    const model=modelFor(key.slice(key.lastIndexOf(':')+1))
    if(model&&line.slice(start)!==model)label.textContent=line.slice(0,start)+model
  }
}

export function installPicker(key,choosePortraits,modelFor){
  let chosen=regiments[0],current,angle
  const entry=document.createElement('button')
  entry.id='ig-muster'
  entry.type='button'
  entry.style.cssText='display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;margin:0 0 6px;background:#1c2725;border:1px solid #938259;color:#efce88;font:600 14px system-ui;cursor:pointer'
  function updateEntry(){
    choosePortraits?.(chosen)
    entry.replaceChildren()
    for (const color of [chosen.cloth,chosen.plate,chosen.trim]){
      const chip=document.createElement('i')
      chip.style.cssText='height:15px;width:12px;border:1px solid #ffffff44;background:'+color
      entry.append(chip)
    }
    entry.append(chosen.name+'  ▾')
    entry.setAttribute('aria-label','Choose Guard regiment, '+chosen.name)
  }
  updateEntry()
  const dialog=document.createElement('dialog')
  dialog.id='ig-picker'
  dialog.setAttribute('aria-label','Choose a regiment')
  dialog.innerHTML=`
    <style>
    #ig-picker{width:min(734px,92vw);max-height:90vh;margin:auto;padding:20px 24px;box-sizing:border-box;overflow:auto;pointer-events:auto;color:#e8ece4;background:#121c1d;border:1px solid #97835b;box-shadow:0 16px 52px #000b;font:14px/1.35 system-ui;text-align:left}
    #ig-picker::backdrop{background:#050809dc}
    #ig-picker *{box-sizing:border-box}
    #ig-picker header,#ig-picker footer,#ig-picker .ig-line{display:flex;align-items:center;justify-content:space-between;gap:10px}
    #ig-picker header{border-bottom:1px solid #51574a;padding-bottom:13px}
    #ig-picker strong{color:#e7c984;letter-spacing:2.4px;font-size:18px}
    #ig-picker small{font:600 11px system-ui;letter-spacing:1.6px;color:#b1c4b5}
    #ig-picker main{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:16px 0}
    #ig-picker button,#ig-picker input,#ig-picker select{font:inherit;color:#e8ece4;border:1px solid #495957;background:#1b2728;padding:7px 11px;cursor:pointer}
    #ig-picker button:hover{border-color:#dfbe70}
    #ig-picker :focus-visible{outline:2px solid #edcc88;outline-offset:2px}
    #ig-picker input[type=search]{width:100%;display:block;cursor:text;margin-bottom:8px}
    #ig-picker input[type=text]{width:100%;display:block;cursor:text;margin-top:9px}
    #ig-picker select{width:100%;min-width:0;display:block}
    #ig-picker select[size]{height:clamp(178px,37vh,305px);padding:0}
    #ig-picker .ig-preview label{display:block;min-width:0;font-weight:600}
    #ig-picker .ig-preview select{margin-top:4px;font-size:12px;padding:7px 2px}
    #ig-picker option{font:14px system-ui;padding:7px 10px;color:#e8ece4;background:#1b2728}
    #ig-picker option:checked{background:linear-gradient(#dfbf79,#dfbf79);color:#152022;font-weight:bold}
    #ig-picker .ig-view{display:grid;place-items:center;background:radial-gradient(ellipse at 50% 45%,#4a5750,#1c2929 74%);border:1px solid #40514f;position:relative}
    #ig-picker canvas{display:block;width:100%;object-fit:contain;height:clamp(128px,32vh,252px)}
    #ig-picker .ig-view button{position:absolute;top:43%;font-size:21px;padding:1px 9px;background:#101a1bc9}
    #ig-picker [data-turn="-1"]{left:7px}
    #ig-picker [data-turn="1"]{right:7px}
    #ig-picker h3{font:600 17px system-ui;color:#ebd29b;margin:9px 0 3px}
    #ig-picker p{font:13px/1.4 system-ui;color:#b5c6be;margin:0;white-space:normal}
    #ig-picker .ig-kit{min-height:40px}
    #ig-picker .ig-line{gap:8px;margin-top:7px}
    #ig-picker label{font:12px system-ui;color:#b5c6be;flex:1}
    #ig-picker input[type=color]{display:block;padding:0;width:100%;height:25px;border:none;background:none}
    #ig-picker [data-reset]{font-size:12px;padding:5px 8px;align-self:end}
    #ig-picker footer{border-top:1px solid #51574a;padding-top:13px}
    #ig-picker footer p{flex:1}
    #ig-picker [data-confirm]{background:#e3c480;font-weight:bold;color:#151f20;white-space:nowrap}
    #ig-picker [data-confirm]:disabled{opacity:.45;cursor:default}
    @media(max-width:650px){#ig-picker main{grid-template-columns:1fr}#ig-picker footer{flex-wrap:wrap}}
    </style>
    <header><strong>IMPERIAL GUARD</strong><small>REGIMENTAL MUSTER</small></header>
    <main>
      <section>
        <input type="search" placeholder="Find a regiment" aria-label="Search regiments" maxlength="48">
        <select size="10" aria-label="Regiments"></select>
        <div class="ig-line ig-preview">
          <label>Preview armour<select data-armour></select></label>
          <label>Preview plates<select data-inserts></select></label>
        </div>
      </section>
      <section>
        <div class="ig-view">
          <button data-turn="-1" aria-label="Rotate left">‹</button>
          <canvas width="400" height="420" role="img"></canvas>
          <button data-turn="1" aria-label="Rotate right">›</button>
        </div>
        <h3></h3><p class="ig-kit"></p>
        <input type="text" maxlength="36" placeholder="Custom regiment name (optional)" aria-label="Custom regiment name">
        <div class="ig-line">
          <label>Cloth<input type="color" data-color="cloth"></label>
          <label>Armour<input type="color" data-color="plate"></label>
          <label>Trim<input type="color" data-color="trim"></label>
          <button data-reset>Reset</button>
        </div>
      </section>
    </main>
    <footer><p>Infantry and vehicles share your colours. Issue armour and plates in Loadout after launch.</p>
      <button data-cancel>Cancel</button><button data-confirm>Confirm selection</button>
    </footer>`
  const el=s=>dialog.querySelector(s)
  const list=el('select'),search=el('[type=search]'),canvas=el('canvas'),confirm=el('[data-confirm]')
  const colors=dialog.querySelectorAll('[data-color]')
  const name=el('[type=text]')
  const armour=el('[data-armour]'),inserts=el('[data-inserts]')
  for(const [i,label] of armourNames.entries())armour.add(new Option(label,i))
  for(const [i,label] of plateNames.entries())inserts.add(new Option(label,i))
  armour.onchange=inserts.onchange=show
  function show(){
    const base=regiments.find(r=>r.id===current.id)
    el('h3').textContent=base.name
    name.value=current.name===base.name?'':current.name
    el('.ig-kit').textContent=current.kit
    canvas.setAttribute('aria-label',[current.name,armourNames[armour.value],plateNames[inserts.value]].join(', '))
    for(const input of colors) input.value=current[input.dataset.color]
    const row=uniform(current,+armour.value,+inserts.value)
    const buffer=portrait(row,canvas.width,canvas.height,angle,true)
    canvas.getContext('2d').putImageData(new ImageData(buffer,canvas.width,canvas.height),0,0)
  }
  function filter(){
    const term=search.value.trim().toLowerCase()
    const rows=regiments.filter(r=>r.name.toLowerCase().includes(term))
    list.replaceChildren(...rows.map(r=>new Option(r.name,r.id)))
    if(!rows.length){
      list.add(new Option('No matching regiment',''))
      list.disabled=confirm.disabled=true
      return
    }
    list.disabled=confirm.disabled=false
    if(!rows.some(r=>r.id===current.id))current={...rows[0]}
    list.value=current.id
    show()
  }
  search.oninput=filter
  list.onchange=()=>{
    current=list.value===chosen.id?{...chosen}:resolveChoice({id:list.value})
    show()
  }
  for(const input of colors)input.oninput=()=>{current[input.dataset.color]=input.value;show()}
  name.oninput=()=>{current.name=resolveChoice({id:current.id,name:name.value}).name}
  for(const b of dialog.querySelectorAll('[data-turn]'))b.onclick=()=>{angle+=Number(b.dataset.turn)*Math.PI/4;show()}
  el('[data-reset]').onclick=()=>{current=resolveChoice({id:current.id});angle=-.35;show()}
  el('[data-cancel]').onclick=()=>dialog.close()
  confirm.onclick=()=>{
    if(!list.value||list.value!==current.id||!entry.isConnected)return
    chosen={...current}
    updateEntry()
    dialog.close()
  }
  function guard(e){
    if(!dialog.open)return
    e.stopImmediatePropagation()
    if(e.key==='Escape'){e.preventDefault();dialog.close()}
  }
  for(const type of ['click','pointerdown','wheel','keyup'])dialog.addEventListener(type,e=>e.stopPropagation())
  dialog.addEventListener('close',()=>{
    window.removeEventListener('keydown',guard,true)
    dialog.remove()
    if(entry.isConnected)entry.focus()
  })
  entry.onclick=e=>{
    e.preventDefault()
    e.stopPropagation()
    if(dialog.open)return
    current={...chosen}
    armour.value='1'
    inserts.value='0'
    angle=-.35
    search.value=''
    document.body.append(dialog)
    filter()
    dialog.showModal()
    list.focus()
    list.selectedOptions[0]?.scrollIntoView({block:'nearest'})
    window.addEventListener('keydown',guard,true)
  }

  // Build-specific integration. The title redraws the crew when a seed changes.
  let menu
  function mount(){
    if(!menu?.isConnected){
      menu=document.getElementById('menu')
      if(!menu)return
      watcher.disconnect()
      watcher.observe(menu,{childList:true,subtree:true,characterData:true})
    }
    const crew=menu.matches('.title')&&menu.querySelector('.m-nc .m-crew')
    if(crew){
      // Twin Drop keeps its own button next to the crew. Give both observers
      // a stable order so neither repeatedly relocates the other's control.
      const chapter=crew.previousElementSibling
      const anchor=chapter?.id==='ironwake-chapter'?chapter:crew
      if(entry.nextElementSibling!==anchor)anchor.before(entry)
      previewIssue(crew,modelFor)
    }
    if(!crew && dialog.open)dialog.close()
  }
  const watcher=new MutationObserver(mount)
  watcher.observe(document.body,{childList:true,subtree:true})
  mount()
  // Launch tears down the title. Transfer only the confirmed draft once.
  window.addEventListener('pagehide',()=>{
    try {
      const boot=JSON.parse(sessionStorage.getItem('megaship.boot')||'null')
      if(boot?.mode==='new')sessionStorage.setItem(key,JSON.stringify({choice:choiceFor(chosen),seed:boot.seed}))
    } catch { /* Without a transfer, keep the data-only default. */ }
  })
}
