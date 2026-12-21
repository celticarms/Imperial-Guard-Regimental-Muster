// Recipe builder shared by the garage and air wing. Keep material channels
// separate so even a black or white regiment retains readable detailing.
export const sides=[-1,1]
export function forge(name,r,bbox){
  const paint=color=>({color,mat:'painted',fx:[['mottle',.055],['edges']]})
  const metal=color=>({color,mat:'metal',fx:[['mottle',.09],['edges']]})
  const tiles={plate:paint(r.plate),cloth:paint(r.cloth),trim:paint(r.trim),
    panel:{...paint(r.plate),fx:[['mottle',.055],['panels',3,2],['rivets',25],['edges']]},
    black:metal('#171c21'),iron:metal('#38404a'),steel:metal('#808688'),brass:metal('#c19856'),
    glass:{color:'#265469',mat:'glass'},lamp:{color:r.lens,mat:'glass'},jet:{color:'#ef8535',mat:'glass'},
    white:paint('#ddd6be'),red:paint('#ac3126')}
  const parts=[],json={name,tiles,parts,origin:[0,0],bbox,worlds:['units-friendly'],flat:true}
  const box=(tile,x,y,z,w,h,d,rz=0,ry=0,rx=0)=>parts.push({op:'box',tile,x,y,z,w,h,d,rz,ry,rx,center:true})
  const cyl=(tile,x,y,z,r,h,along='y',seg=10,rTop=r)=>parts.push({op:'cyl',tile,x,y,z,r,h,rTop,seg,
    rz:along==='x'?-Math.PI/2:0,rx:along==='z'?Math.PI/2:0,center:true})
  function badge(x,y,z,s){
    box('trim',x,y,z,.17*s,.17*s,.025,.785)
    for(const i of sides){
      box('trim',x+i*.18*s,y+.046*s,z,.241*s,.053*s,.026,.28*i)
      box('trim',x+i*.155*s,y-.03*s,z,.17*s,.034*s,.027,.26*i)
    }
  }
  function engine(x,y,z,length,rad){
    cyl('iron',x,y,z,rad*.94,length,'x',12)
    cyl('panel',x+length*.045,y,z,rad,length*.75,'x',12)
    for(const side of sides)cyl('trim',x+length*.33*side,y,z,rad*1.02,length*.04,'x',12)
    const nose=x+length*.5
    cyl('black',nose,y,z,rad*.83,.08,'x',12)
    for(let j=0;j<5;j++)box('steel',nose+.05,y,z,.06,rad*1.6,rad*.068,0,0,j*.628)
    cyl('cloth',nose+.11,y,z,rad*.23,.19,'x')
    cyl('black',x-length*.51,y,z,rad*.85,.1,'x')
    cyl('jet',x-length*.525,y,z,rad*.73,.11,'x')
  }
  return {box,cyl,badge,engine,json}
}

function tracks(g,f){
  const {box,cyl,badge}=g,[l,,w]=f.bbox
  const h=Math.min(f.roof*(f.style==='tank'?.969:.84),w*.645),z=w*.399
  const split=f.style==='taurox',heavy=['heavy','super','casemate','tank','fort','siege'].includes(f.style)
  for(const side of sides){
    const n=split?2:1
    for(let j=0;j<n;j++){
      const x=split?(j-.5)*l*.57:0,t=split?l*.42:l,k=split?h*.64:h
      box('black',x,.5*k,side*z,t*.87,k,w*.159)
      box('iron',x,.08*k,side*z,t*.85,.16*k,w*.188)
      for(const s of sides){
        box('black',x+s*t*.426,.49*k,side*z,t*.12,.69*k,w*.174)
        box('iron',x+s*t*.45,.31*k,side*z,t*.066,k*.49,w*.199,-s*.48)
        box('iron',x+s*t*.45,.73*k,side*z,t*.066,k*.49,w*.199,s*.48)
      }
      const count=Math.max(3,Math.round(t/k*1.28))
      const pitch=.81*t/count
      for(let i=0;i<count;i++){
        const px=x+pitch*(i-(count-1)/2)
        cyl('iron',px,k*.4,side*w*.477,pitch*.456,.067,'z')
        cyl('plate',px,k*.4,side*w*.486,pitch*.302,.058,'z')
        cyl('steel',px,k*.4,side*w*.491,pitch*.104,.059,'z',6)
      }
      box('plate',x,k*.793,side*z,t*.899,k*.364,w*.207)
      for(let i=0;i<4;i++){
        const px=x+t*(i-1.5)*.207
        box(i===2?'cloth':'panel',px,k*.751,side*w*.496,t*.193,k*.399,.047)
        if(!split && i===2)badge(px,k*.752,side*(w*.496+.033),Math.min(k*.65,t*.266))
        if(heavy)for(const a of sides)cyl('steel',px+t*.07*a,k*.854,side*w*.496,.033,.071,'z',6)
      }
      for(const a of [-.36,.33]){
        box('trim',x+t*a,k*1.008,side*z,t*.043,.041,w*.194)
        if(!split)box('trim',x+t*a,.77*k,side*(w*.496+.029),t*.042,k*.414,.028)
      }
      if(!split)for(let j=0;j<7;j++)box('steel',x+t*.482,(.25+j*.084)*k,side*z,.062,.041,w*.174)
    }
    if(heavy){
      // Outboard weapon stations. Keep the outer edges inside the road footprint.
      for(const x of ['super','fort'].includes(f.style)?[-.258*l,.122*l]:[-.084*l]){
        box('panel',x,.64*h,side*.506*w,l*.173,h*.452,w*.103)
        box('cloth',x,.884*h,side*.506*w,l*.194,h*.057,w*.113)
        box('trim',x-.036*l,.64*h,side*.559*w,l*.022,h*.384,.035)
        cyl('iron',x+.085*l,h*.642,side*.526*w,.257,.647)
        cyl('plate',x+.085*l,h*.977,side*.526*w,.266,.106)
        for(const i of sides){
          cyl('steel',x+.153*l,h*.643+i*.105,side*.545*w,.081,l*.157,'x')
          cyl('black',x+.221*l,h*.643+i*.105,side*.545*w,.094,.222,'x')
        }
      }
    }
  }
}

function wheels(g,f){
  const {box,cyl}=g,[l,,w]=f.bbox
  const bike=f.style==='bike',qty=l>9?4:l>5.5?3:2
  const radius=Math.min(.67,w*.28+.075)
  for(const side of bike?[0]:sides)for(let j=0;j<qty;j++){
    const x=(j/(qty-1)-.5)*(l-2.04*radius),z=side*w*.403
    if(f.style==='halftrack'&&j<2){
      box('black',-l*.17,radius,z,l*.56,radius*1.97,.448)
      box('iron',-l*.17,.09,z,l*.56,.166,.466)
    }
    cyl('black',x,radius,z,radius,bike?.37:w*.172,'z',14)
    for(const i of bike?sides:[side]){
      const edge=bike?.187:w*.484
      cyl('iron',x,radius,i*edge,radius*.716,.058,'z',12)
      cyl('plate',x,radius,i*(edge+.012),radius*.53,.07,'z')
      cyl('steel',x,radius,i*(edge+.026),radius*.24,.086,'z',6)
    }
    box('cloth',x,radius*2.02,z,1.83*radius,.085,bike?.47:w*.19)
  }
}

// The asset loader fits every part assembly to its registry box. Use the
// actual hull envelope here so the turret ring stays level with the deck,
// even when a side gun or exhaust extends past the simulation footprint.
function measuredHull(json){
  const min=[Infinity,Infinity,Infinity],max=min.map(n=>-n)
  for(const p of json.parts){
    let x,y,z
    if(p.op==='cyl'){
      const d=2*Math.max(p.r,p.rTop)
      ;[x,y,z]=p.rz?[p.h,d,d]:p.rx?[d,d,p.h]:[d,p.h,d]
    }else{
      x=p.w;y=p.h;z=p.d
      // Project the box onto the world axes. Rotated hull plates and
      // treads use a single axis. The stripe on the dozer uses two.
      const extent=(u,v,a)=>Math.abs(u*Math.cos(a))+Math.abs(v*Math.sin(a))
      if(p.rz)[x,y]=[extent(x,y,p.rz),extent(y,x,p.rz)]
      if(p.ry)[x,z]=[extent(x,z,p.ry),extent(z,x,p.ry)]
      if(p.rx)[y,z]=[extent(y,z,p.rx),extent(z,y,p.rx)]
    }
    const pos=[p.x,p.y,p.z],size=[x,y,z]
    for(let i=0;i<3;i++){
      min[i]=Math.min(min[i],pos[i]-size[i]/2)
      max[i]=Math.max(max[i],pos[i]+size[i]/2)
    }
  }
  json.bbox=max.map((v,i)=>v-min[i])
  return json
}

export function hull(key,f,r){
  const g=forge(key,r,f.bbox),{box,cyl,badge}=g
  const [l,,w]=f.bbox,h=f.roof,style=f.style,L=l/2,W=w/2
  if(style==='bike'){
    wheels(g,f)
    box('plate',0,.72,0,1.79,.52,.64)
    box('black',-.33,1.05,0,1.12,.23,.58)
    box('cloth',.536,1.014,0,.61,.36,.659,-.26)
    box('trim',.59,1.12,0,.12,.26,.68,-.26)
    for(const i of sides){
      box('steel',.827,.811,.227*i,.086,.98,.09,.43)
      box('panel',-.717,.844,.36*i,.59,.41,.241)
      cyl('iron',-.71,.527,.424*i,.091,1.21,'x')
    }
    box('iron',.582,1.336,0,.09,.107,1.02)
    cyl('lamp',.766,1.15,0,.151,.17,'x')
    return measuredHull(g.json)
  }
  const car=['car','lorry','halftrack','tanker'].includes(style)
  const wet=['boat','skiff'].includes(style)
  if(car)wheels(g,f)
  else if(wet){
    box('black',0,.16,0,l*.86,.32,w*.77)
    for(const i of sides){
      box('iron',0,.48,i*w*.4,l*.953,.52,w*.18)
      box('cloth',0,.746,i*w*.412,l*.915,.12,w*.151)
      badge(.16*l,.487,i*w*.491,1.05)
      if(style==='skiff')g.engine(-l*.25,.81,i*.379*w,1.65,.297)
    }
  }else tracks(g,f)
  const y=wet?.288:car?.62:.33
  const front=style==='drill'||style==='dozer'?.309:.456
  const span=wet?.72:car?.741:.66
  box('iron',(front-.45)*L,(h*.61+y)/2,0,(front+.45)*l,h*.61-y,w*span)
  box('panel',(front-.46)*L,h*.72,0,l*(front+.46),h*.51,w*span)
  box('plate',(front-.46)*L,h*.978,0,l*(front+.46),h*.044,w*(span+.02))
  if(car||style==='taurox'||style==='boat'){
    const cab=style==='boat'?-.16*l:l*.203
    const roof=style==='boat'?h*1.74:h*1.088
    box('plate',cab,roof*.847,0,l*.291,roof*.295,w*.657)
    box('glass',cab+l*.14,roof*.908,0,.2,roof*.275,w*.612,.18)
    box('cloth',cab,roof*1.045,0,l*.331,.129,w*.687)
    box('steel',cab+l*.151,roof*.901,0,.134,roof*.3,.075,.18)
    if(style!=='boat'){
      box('black',front*l,h*.727,0,.16,h*.281,.39*w)
      for(let j=-3;j<=3;j++)box('steel',front*l+.089,h*.727,w*.047*j,.06,h*.233,.033)
    }else{
      box('cloth',front*l,.613*h,0,.094*l,.711*h,.711*w,-.35)
      for(const i of sides)cyl('iron',-.257*l,h*1.941,i*w*.226,.037,1.25)
    }
    for(const i of sides){
      box('glass',cab,roof*.923,i*w*.335,l*.212,roof*.197,.068)
      box('cloth',cab,h*.658,i*w*.369,l*.218,.39*h,.092)
      badge(cab,h*.655,i*(w*.369+.056),.84)
      box('iron',cab-l*.175,h*.752,i*.334*w,.122,.658*h,.146)
    }
    if(style==='tanker'){
      cyl('iron',-l*.201,h*.967,0,.276*w,l*.534,'x',14)
      for(let j=0;j<3;j++)cyl('trim',-l*(.07+.158*j),h*.967,0,.282*w,.11,'x',14)
    }else if(car){
      box('cloth',-.214*l,h*.86,0,l*.461,.351*h,w*.759)
      for(let j=0;j<5;j++)box('iron',l*(-.417+j*.102),h*.843,0,.058,.417*h,w*.769)
    }
  }else{
    box('cloth',l*(front-.036),h*.773,0,l*.124,h*.32,w*.598,-.42)
    box('iron',l*(front-.023),h*.901,0,.121*l,h*.115,.454*w,-.42)
    for(let i=-1;i<=1;i++)box('glass',l*(front+.021),h*.882,i*w*.129,.034,h*.061,.098*w,-.42)
    for(const side of sides){
      box('black',-.307*l,h*.996,side*w*.184,l*.19,.049,w*.19)
      for(let j=0;j<6;j++)box('steel',l*(-.39+j*.033),h*1.019,side*w*.184,.051,.049,w*.165)
      cyl('iron',-.428*l,h*.875,side*w*.268,.049*w,.382*h)
      cyl('black',-.428*l,h*1.07,side*w*.268,.036*w,.034)
    }
    if(['open','carrier','medical','fort'].includes(style)){
      const k=style==='open'?'black':'panel'
      box(k,-l*.16,h*.99,0,l*.5,.083,w*.5)
      for(const s of sides){
        box('cloth',-l*.16,h*1.016,s*w*.269,.52*l,.145,.103)
        for(let j=0;j<3;j++)box('black',l*(-.31+.142*j),h*.897,s*w*.33,.081*l,.062*h,.049)
      }
      box('iron',-.47*l,h*.558,0,.065,h*.71,w*.421)
      for(let j=0;j<5;j++)box('steel',-.477*l,h*(.298+j*.122),0,.062,.046,w*.396)
      if(style==='medical'){
        box('white',-.166*l,h*1.023,0,1.78,.103,1.78)
        for(const a of [0,1.571])box('red',-.166*l,h*1.025,0,.47,.144,1.49,0,a)
      }
    }
    if(style==='fuel')for(const i of sides){
      cyl('iron',-l*.226,h*.972,i*w*.166,w*.136,l*.448,'x')
      for(let j=0;j<3;j++)cyl('trim',-l*(.075+j*.147),h*.972,i*w*.166,w*.143,.131,'x')
    }
    if(['super','casemate','heavy','fort','tank','siege'].includes(style)){
      // Sloped bow, driver's visor and a ball-mounted hull weapon.
      box('cloth',l*.411,h*.868,0,l*.125,h*.321,w*.613,-.485)
      box('black',l*.451,h*.95,-w*.151,l*.04,h*.075,w*.217,-.485)
      box('glass',l*.463,h*.95,-w*.151,l*.029,h*.044,w*.179,-.485)
      cyl('iron',l*.469,h*.762,w*.115,.311,.377,'x')
      cyl('steel',l*.496,h*.762,w*.115,.135,.818,'x')
      cyl('black',l*.496+.4,h*.762,w*.115,.161,.179,'x')
      for(const side of sides){
        box('iron',.411*l,h*.842,side*.397*w,l*.082,h*.106,w*.191)
        cyl('lamp',.454*l,h*.843,side*.397*w,.121,.07,'x')
        for(let j=0;j<3;j++)cyl('black',-.39*l+j*.048*l,h*1.036,side*.283*w,.126,.382)
      }
    }
    if(['super','casemate','heavy','fort'].includes(style)){
      box('cloth',l*.262,h*.756,0,l*.22,h*.48,w*.58)
      for(const side of sides){
        const x=l*(style==='heavy'?.257:.313)
        cyl('iron',x,h,side*.289*w,.53,.39)
        cyl('plate',x,h+.361,side*.289*w,.465,.476)
        cyl('trim',x,h+.567,side*.289*w,.476,.06)
        cyl('steel',x+.072*l,h+.35,side*.289*w,.117,l*.171,'x')
        cyl('black',x+.159*l,h+.35,side*.289*w,.158,.237,'x')
      }
      if(style==='super'||style==='fort'){
        box('iron',.192*l,h*1.031,0,.135*l,.556,.974)
        cyl('cloth',.249*l,h*1.039,0,.39,1.017,'x')
        cyl('black',.249*l+.52,h*1.039,0,.334,.099,'x')
      }
    }
    if(style==='crane'){
      box('iron',-.226*l,h+.41,0,.513*l,.282,.34,-.45)
      box('trim',-.226*l,h+.54,0,.506*l,.063,.351,-.45)
      box('black',-.448*l,h+.56,0,.051,1.264,.051)
      box('brass',-.448*l,h-.016,0,.236,.246,.179)
    }
    if(style==='bridge')for(const i of sides){
      box('iron',0,h+.31,i*w*.25,l,.592,w*.413)
      for(let j=0;j<17;j++)box('cloth',l*(-.47+.058*j),h+.63,i*w*.25,l*.051,.065,w*.413)
    }
    if(style==='drill'){
      cyl('steel',l*.357,h*.522,0,.87,l*.281,'x',12,.052)
      for(let j=0;j<6;j++)cyl('iron',l*(.254+j*.039),h*.522,0,.91-j*.131,.115,'x')
    }
    if(style==='dozer')for(let j=-3;j<=3;j++){
      const x=l*.446-.046*Math.abs(j)
      box('iron',x,.724,j*w*.135,.218,1.336,w*.14,.23)
      box('trim',x+.102,.758,j*w*.135,.039,.953,.23,.23,0,-.39)
      box('steel',x+.142,.133,j*w*.135,.312,.247,.312,.28)
    }
  }
  for(const i of sides){
    cyl('lamp',l*front,h*.716,i*w*.291,.12,.204,'x')
    box('red',-.457*l,h*.654,i*w*.261,.091,.154,.222)
    box('trim',l*(front-.045),h*.971,i*w*.207,.145*l,.074,.051*w,-.24)
  }
  return measuredHull(g.json)
}
