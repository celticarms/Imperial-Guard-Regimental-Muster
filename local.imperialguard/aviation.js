import {forge,sides} from './forge.js'

// Keep seat counts, landing pads, flight plans, ordnance, damage and refits
// in the original role. Suffixes are tail numbers, not additional airframes.
export const wing={
  kestrel:['Valkyrie','Assault transport','Kestrel'],
  heavyLander:['Valkyrie Sky Talon','Heavy lift transport','Mule'],
  cargoShuttle:['Arvus Lighter','Cargo shuttle','Cargo shuttle'],
  tiltrotor:['Valkyrie Medicae','Medical evacuation','Tiltrotor'],
  fighter:['Thunderbolt','Interceptor','Kite'],
  gunship:['Vulture','Close air support','Shrike'],
  bomber:['Marauder','Heavy bomber','Lance'],
  kestrelLight:['Aquila Lander','Airbase patrol','Kestrel Light'],
  k1llMurda:['Avenger','Strike fighter','K1LL Murda'],
  bgmOpossum:['Vendetta','Ferry gunship','BGM Opossum']
}
function plane(kind,bounds,r){
  const g=forge(wing[kind][0],r,bounds),{box,cyl,engine,badge}=g
  const [l,h,w]=bounds
  const heavy=kind==='heavyLander',bomber=kind==='bomber',gun=kind==='gunship'
  const attack=['fighter','gunship','k1llMurda','bomber'].includes(kind)
  const cargo=kind==='cargoShuttle',medic=kind==='tiltrotor'
  const width=w*(attack?.19:heavy?.381:cargo?.425:.364)
  const height=h*(attack?.52:.619),mid=h*.444
  const dz=width*.5,fast=kind==='fighter'||kind==='k1llMurda'
  const fore=l*.34
  box('iron',0,mid-.226*height,0,.724*l,.563*height,.947*width)
  box('panel',-.009*l,mid,0,.689*l,height,width)
  box('cloth',.335*l,mid,0,.19*l,height*.811,width*.887,-.22)
  box('plate',.424*l,.329*h,0,.116*l,height*.464,width*.737,-.26)
  box('black',.471*l,.349*h,0,.033*l,height*.263,width*.593,-.2)
  box('glass',.323*l,.648*h,0,.164*l,.309*h,width*.68,-.407)
  box('iron',.334*l,.659*h,0,.188*l,.337*h,.057*width,-.39)
  box('plate',.237*l,.78*h,0,.088*l,.179*h,.751*width)
  box('lamp',l*.486,h*.339,0,.009*l,.079*h,width*.338)
  box('trim',l*.167,h*.758,0,.037*l,.044*h,width*.97)
  if(fast){
    box('panel',.359*l,.451*h,0,.246*l,.373*h,.774*width,-.167)
    box('glass',.168*l,.743*h,0,.183*l,.217*h,.659*width,-.164)
    box('trim',.174*l,.756*h,0,.017*l,.218*h,.672*width,-.164)
  }
  if(bomber)box('glass',.449*l,.483*h,0,.081*l,.254*h,.67*width,-.26)
  if(heavy){
    box('black',0,.224*h,0,.575*l,.312*h,.809*width)
    for(const i of sides)for(const j of sides){
      box('iron',i*.168*l,.211*h,j*dz,.078*l,.383*h,.083*w)
      box('trim',i*.168*l,.106*h,j*dz,.079*l,.053*h,.094*w)
      box('plate',i*.168*l,.058*h,j*dz,.111*l,.102*h,.136*w)
    }
  }
  for(const s of sides){
    box('cloth',-.015*l,.485*h,s*dz,.24*l,.524*h,.041*w)
    box('black',.048*l,.521*h,s*(dz+.023*w),l*.038,h*.238,.009*w)
    box('trim',-.107*l,.5*h,s*(dz+.022*w),.023*l,.506*h,.009*w)
    badge(-.032*l,h*.459,s*(dz+.028*w),Math.min(2.75,l*.193))
    if(medic)for(const a of [0,1.571])box('red',.176*l,.433*h,s*(dz+.02*w),.087*l,.301,.15*w,a)
    const sweep=fast?.441:gun?.286:bomber?.077:.143
    const wingY=(cargo?.761:bomber?.514:.596)*h
    const tip=l*.024-Math.tan(sweep)*w*.171
    box('panel',.024*l,wingY,s*w*.277,l*(bomber?.282:fast?.271:.235),.088*h,w*.43,0,-s*sweep)
    box('cloth',tip,wingY,s*w*.452,l*.201,.096*h,w*.085,0,-s*sweep)
    box('trim',tip+.033*w*sweep,wingY,s*w*.409,l*.206,.105*h,w*.021,0,-s*sweep)
    box(s===1?'red':'lamp',tip-.016*l,wingY,s*w*.494,.052*l,.057*h,.016*w)
    if(fast||gun)box('plate',tip-.03*l,wingY+.053*h,s*w*.478,.19*l,.191*h,.018*w,.219)
    const tank=cargo?.298:attack?.203:.265
    const rad=Math.min(.17*h,.094*w)
    engine(-.031*l,.69*h,s*tank*w,l*(attack?.512:.396),rad)
    if(bomber)engine(-.06*l,.616*h,s*.361*w,l*.367,rad*.773)
    // Twin tail booms leave a clear lane behind the loading ramp.
    const tz=w*(cargo?.151:attack?.139:.228)
    box('plate',-.315*l,.599*h,s*tz,.353*l,.19*h,.062*w)
    box('cloth',-.421*l,.778*h,s*tz,l*.118,.397*h,w*.024,.287)
    box('trim',-.443*l,.944*h,s*tz,l*.112,.061*h,w*.026,.027)
    box('red',-.479*l,.936*h,s*tz,.025*l,.053*h,w*.028)
    if(medic||cargo){
      engine(-.027*l,wingY,s*.396*w,.239*l,rad*.771)
    }else if(attack||kind==='bgmOpossum'){
      const pod=w*.337
      for(const j of [-1,1]){
        const z=pod*s+j*.032*w
        cyl('iron',.035*l,.371*h,z,.029*w,l*.257,'x')
        cyl('steel',.167*l,.371*h,z,.018*w,.038*l,'x')
        cyl('black',.195*l,.371*h,z,.014*w,.031*l,'x')
      }
    }else{
      cyl('iron',-.011*l,.443*h,s*w*.361,.059*w,.181*l,'x')
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3
        cyl('black',.083*l,.443*h+.034*w*Math.cos(a),s*w*.361+.034*w*Math.sin(a),.012*w,.018*l,'x',6)
      }
    }
    const gear=kind==='kestrel'?[2.6,-3.4]:[.199*l,-.24*l]
    for(const x of gear){
      const z=s*(kind==='kestrel'?1.45:.366*width)
      box('iron',x,.119*h,z,.031*l,.218*h,.053*w)
      box('black',x,.027*h,z,.091*l,.054*h,.089*w)
    }
  }
  box('plate',-.456*l,h*.681,0,.075*l,.062*h,.483*w)
  if(heavy||kind==='kestrel'){
    const x=heavy?-8.94:-5.2
    box('black',x+.12,mid,0,.42,height*.91,width*.945)
    for(const i of sides)box('iron',x+.16,mid,i*width*.479,.71,height,.183)
  }
  if(fast||bomber){
    box('cloth',-.395*l,.779*h,0,.176*l,.398*h,.032*w,.376)
    box('trim',-.428*l,.967*h,0,.151*l,.05*h,.033*w)
  }
  if(gun||bomber||kind==='k1llMurda'){
    cyl('black',fore,.194*h,0,.348,.522)
    for(const s of sides)cyl('steel',fore+.865,.168*h,s*.165,.111,2.38,'x')
  }
  return g.json
}
function ramp(heavy,r){
  const l=heavy?6:3,w=heavy?5:2.8,h=heavy?.4:.2
  const {box,json}=forge('Rear boarding ramp',r,[l,h,w])
  box('plate',-l*.5,h*.4,0,l,h*.8,w)
  for(const s of sides)box('trim',-l*.5,h*.86,s*w*.445,l,.28*h,w*.074)
  for(let i=1;i<10;i++)box('iron',-l*i*.1,h*.842,0,.023*l,h*.204,.81*w)
  return json
}
export function flightArt(ns,craft,r){
  const props={},patch={}
  for(const [slot,old] of Object.entries(craft)){
    const key=old.of||slot,frame=wing[key]
    if(!frame)continue
    const [name,role]=frame
    const prop='air_'+key
    const row=patch[slot]={name:name+(old.of?' '+slot.slice(key.length):'')}
    if(old.of)continue
    const bbox=old.bbox
    props[prop]=plane(key,bbox,r)
    row.prop=ns+':'+prop
    if(old.modelProp)row.modelProp=row.prop
    row.info=name+' · '+role
    if(old.ramp && ['kestrel','heavyLander'].includes(key)){
      props[prop+'_ramp']=ramp(key==='heavyLander',r)
      row.ramp=row.prop+'_ramp'
    }
    const [l,h,w]=bbox
    const z=w*(key==='cargoShuttle'?.298:['fighter','gunship','k1llMurda','bomber'].includes(key)?.203:.265)
    row.fx={cruise:sides.map(i=>[-.236*l,.69*h,i*z]),smoke:sides.map(i=>[-.082*l,.763*h,i*z])}
    if(!['fighter','bomber','k1llMurda'].includes(key))row.fx.lift=sides.flatMap(i=>[-.17,.177].map(x=>[x*l,.171*h,i*z]))
    if(key==='kestrel'){
      const wreck=forge('Crashed Valkyrie',r,[12,2.8,8.9])
      wreck.box('black',0,.719,0,9.69,1.437,3.38)
      wreck.box('panel',.43,1.472,0,8.3,1.279,3.49,-.102)
      for(const i of sides){
        wreck.box('cloth',.22,.57,i*2.91,2.88,.393,2.93,0,.14*i,.28*i)
        wreck.cyl('iron',-.837,1.4,i*2.17,.661,5.17,'x')
        wreck.box('trim',-.386,1.72,i*1.739,.43,.989,.123,-.15)
      }
      props.airWreck=wreck.json
      row.wreck=ns+':airWreck'
    }
  }
  return {props,patch}
}
