import {forge,sides,hull} from './forge.js'
import {frames,battery} from './armoured.js'

export function leg(f,r){
  const g=forge('Sentinel stride',r,[f.roof*.758,f.roof,f.roof*.465])
  const {box,cyl}=g,a=f.roof
  const b=(tile,x,y,z,w,h,d,rz)=>box(tile,x*a,y*a,z*a,w*a,h*a,d*a,rz)
  b('black',.019,.038,0,.55,.076,.33)
  b('plate',-.018,.098,0,.368,.081,.307)
  for(let i=-1;i<=1;i++)b('steel',.218,.069,i*.112,.213,.094,.089,-.16)
  b('iron',-.113,.293,0,.125,.456,.177,.47)
  b('cloth',-.128,.334,0,.173,.222,.207,.47)
  b('steel',.014,.339,0,.055,.466,.092,.36)
  b('iron',-.039,.589,0,.163,.526,.178,-.981)
  b('panel',-.035,.59,0,.206,.383,.218,-.981)
  b('black',.068,.82,0,.13,.316,.136,.469)
  for(const [x,y] of [[-.205,.482],[.132,.732],[0,.904]]){
    cyl('black',x*a,y*a,0,a*.095,.251*a,'z')
    cyl('plate',x*a,y*a,0,a*.078,.298*a,'z')
    cyl('trim',x*a,y*a,0,a*.041,.308*a,'z')
  }
  return g.json
}

export function wreck(key,size,r){
  const g=forge('Burnt-out '+key,r,[4.1*size,1.42*size,2.17*size])
  const {box,cyl}=g
  box('black',0,.37,0,3.69,.74,1.79)
  box('iron',-.26,.772,0,2.47,.28,1.52,-.135)
  for(const i of sides){
    box('iron',0,.349,i*.95,3.77,.589,.178)
    for(let j=0;j<5;j++)cyl('black',-1.51+j*.75,.311,i,.31,.141,'z')
    box('plate',-.91,.782,i*.954,1.66,.292,.11,i*.147)
    box('trim',-.93,.784,i*1.012,.16,.23,.046,i*.146)
    box('cloth',.887,.638,i*.961,1.37,.213,.112,-i*.19)
  }
  if(key!=='light'){
    box('black',.31,1.005,0,1.22,.39,1.242,.26)
    cyl('iron',1.13,.856,.25,.103,1.775,'x')
  }
  for(const p of g.json.parts)for(const k of ['x','y','z','w','d','h','r','rTop'])if(k in p)p[k]*=size
  return g.json
}

function weapon(g,key,x,y,scale){
  const [,form,range,dmg]=battery[key]
  const k=scale,l=k*(form==='mg'?1.32:form==='mortar'?1.63:form==='missile'?3.62:
    form==='howitzer'||form==='paired'?5.26:form==='flak'?3.27:form==='pod'?1.51:
    form==='rotary'?2.26:form==='hose'?1.59:Math.max(1.65,(range-14)*.093))
  const {box,cyl}=g
  const shaft=(t,a,b,z,r,dy=0)=>cyl(t,x+l*(a+b)/2,y+dy*k,z*k,r*k,l*(b-a),'x',10)
  if(form==='pod'){
    box('panel',x+l*.31,y,0,l*1.21,k*.85,k*1.473)
    box('trim',x+l*.722,y,0,.09*k,.887*k,1.481*k)
    for(let j=-1;j<=1;j++)for(const side of sides){
      shaft('black',.88,.959,j*.454,.178,side*.202)
      shaft('red',.95,1,j*.454,.113,side*.202)
    }
  }else if(form==='missile'){
    shaft('cloth',-.65,.65,0,.39)
    for(const f of [-.49,.12,.47])shaft('trim',f,f+.05,0,.41)
    cyl('red',x+.825*l,y,0,.392*k,.35*l,'x',12,.012)
    for(const a of [0,Math.PI/2])box('iron',x-.51*l,y,0,l*.288,.084*k,1.54*k,0,0,a)
  }else if(form==='rotary'){
    shaft('black',-.11,.31,0,.351)
    for(let i=0;i<6;i++)shaft('steel',.17,1,.197*Math.cos(i*1.047),.076,.197*Math.sin(i*1.047))
    for(const f of [.325,.746,.867])shaft(f===.746?'trim':'iron',f,f+.065,0,.301)
  }else if(form==='flak'||form==='quad'){
    for(const side of sides)for(const i of sides){
      const z=side*(form==='flak'?.593:.302),dy=i*.203
      shaft('iron',-.185,.48,z,.175,dy)
      shaft('steel',.36,1,z,.102,dy)
      shaft('black',.91,.998,z,.148,dy)
    }
  }else{
    const twin=form==='twin'||form==='paired',thick=form==='mortar'||form==='howitzer'||form==='paired'||form==='melta'
    const radius=thick?.288:Math.max(.081,Math.min(.229,.068+dmg*.0011))
    for(const s of twin?sides:[0]){
      const z=s*(form==='paired'?.368:.258)
      shaft('black',-.13,.29,z,radius*1.49)
      shaft('steel',.205,.964,z,radius)
      shaft('iron',.814,1,z,1.31*radius)
      shaft('trim',.76,.801,z,radius*1.09)
      shaft(form==='laser'||key==='twinLas'?'red':form==='melta'?'jet':form==='plasma'?'lamp':'black',.994,1.004,z,radius*.849)
      if(['laser','plasma','melta','hose'].includes(form)){
        for(let j=0;j<5;j++)shaft(form==='plasma'?'lamp':form==='hose'?'brass':'iron',.27+.09*j,.32+.09*j,z,1.41*radius)
        box('plate',x+l*.426,y+radius*k,z*k,.55*l,.125*k,k*radius*1.39)
      }
      if(form==='cannon')for(const i of sides)box('black',x+l*.904,y,i*radius*k*1.3,.112*l,radius*k,.023)
    }
  }
  return x+l
}

export function garageArt(fleet,r){
  const props={},shapes={}
  for(const v of fleet){
    const f=frames[v.body],w=f.bbox[2],walk=f.style==='walker'
    const heavy=v.body==='giant',giant=w>=4.45
    const wreckClass=w<2.9?'light':giant?'massive':'armour'
    const shape=shapes[v.id]={hull:'hull_'+v.body,wreck:'wreck_'+wreckClass}
    props[shape.wreck]??=wreck(wreckClass,{light:.87,armour:1.68,massive:2.39}[wreckClass],r)
    if(walk){
      shape.leg='leg_'+v.body
      props[shape.leg]??=leg(f,r)
    }else props[shape.hull]??=hull(v.body,f,r)
    if(!walk&&!v.gun)continue
    const small=['cycle','tractor','quad','scoutCar','hauler','longBed','halftrack','assaultCar','dozer','crane','drill','skiff','cutter'].includes(v.body)
    const k=walk?(heavy?1.65:v.body==='heavyLeg'?1.16:.92):small?(v.body==='cycle'?.27:.53):giant?1.25:w<3.2?.78:1
    const indirect=['earth','paired','flak'].includes(v.gun)
    const casemate=['casemate','siege'].includes(f.style)
    const cupola=['super','heavy','fort'].includes(f.style)
    const profile=walk?v.body+'_'+(v.kit||'closed'):casemate?'fixed':cupola?'heavy':f.style==='tank'?'russ':'standard'
    const top='mount_'+profile+'_'+String(k).replace('.','_')+'_'+(v.gun||'fork')
    shape.top=top
    const g=forge(top,r,[12,6,6]),{box,cyl,badge}=g
    const head=walk?.858:casemate?.571:cupola?.931:.737
    shape.axis=k*head
    cyl('black',0,.11*k,0,.861*k,.22*k,'y',12)
    if(walk){
      box('iron',-.093*k,.386*k,0,k*1.62,k*.419,k*1.43)
      box('panel',-.18*k,1.066*k,0,1.786*k,1.109*k,1.38*k)
      box('cloth',.826*k,.943*k,0,.493*k,.95*k,1.267*k,.314)
      box('black',.886*k,1.481*k,0,.284*k,.293*k,1.162*k,.282)
      box('glass',1.006*k,1.461*k,0,.091*k,.174*k,1.041*k,.282)
      if(v.kit!=='open'){
        box('plate',-.17*k,1.834*k,0,1.872*k,.47*k,1.433*k)
        box('trim',.14*k,2.076*k,0,.298*k,.04*k,1.429*k)
        cyl('iron',-.352*k,2.117*k,0,.473*k,.111*k)
      }else for(const i of sides){
        box('iron',i*.607*k,1.891*k,0,.073*k,.082*k,1.368*k)
        for(const j of sides)box('iron',i*.607*k,1.616*k,j*.64*k,.073*k,.538*k,.079*k)
      }
      for(const s of sides){
        cyl('iron',-1.071*k,1.32*k,.54*s*k,.155*k,1.26*k)
        cyl('black',-1.071*k,1.95*k,.54*s*k,.098*k,.081*k)
        box('cloth',-.554*k,1.14*k,s*.72*k,.749*k,.794*k,.116*k)
        badge(-.56*k,1.17*k,s*.783*k,k)
        if(heavy||v.body==='heavyLeg'){
          box('plate',.124*k,1.237*k,s*.941*k,.954*k,.869*k,.453*k)
          box('trim',.345*k,1.238*k,s*1.176*k,.107*k,.836*k,.04*k)
          for(let j=0;j<3;j++)cyl('black',.698*k,(1.018+j*.212)*k,s*.945*k,.094*k,.397*k,'x')
        }
        if(v.kit==='drop')box('iron',-.636*k,1.668*k,s*.891*k,.596*k,.602*k,.347*k)
        if(v.kit==='loader'){
          box('iron',.728*k,.573*k,s*.869*k,.182*k,1.366*k,.196*k)
          box('trim',1.418*k,.013*k,s*.869*k,1.423*k,.114*k,.205*k)
        }
      }
      if(v.kit==='command')cyl('steel',-.73*k,2.37*k,0,.028*k,1.2*k)
    }else if(casemate){
      box('panel',-.405*k,.497*k,0,2.84*k,.95*k,2.465*k)
      box('cloth',.834*k,.597*k,0,.656*k,1.103*k,2.359*k,-.449)
      box('plate',-.537*k,1.022*k,0,2.395*k,.177*k,2.288*k)
      cyl('iron',-.445*k,1.134*k,.46*k,.418*k,.175*k)
      for(const s of sides){
        box('trim',-.996*k,.67*k,s*1.247*k,.231*k,.593*k,.077*k)
        box('black',.516*k,1.171*k,s*.647*k,.291*k,.176*k,.369*k)
      }
    }else if(indirect){
      // Open breech, trunnions and split shield for the elevating battery.
      box('iron',-.268*k,.235*k,0,2.63*k,.338*k,2.266*k)
      for(const s of sides){
        box('panel',.216*k,.767*k,s*.969*k,1.648*k,1.328*k,.267*k,-.218)
        box('trim',.172*k,.813*k,s*1.114*k,.24*k,1.109*k,.04*k,-.218)
        cyl('iron',.476*k,.775*k,s*.931*k,.322*k,.626*k,'z')
        cyl('brass',.476*k,.775*k,s*1.262*k,.178*k,.057*k,'z')
        for(let j=0;j<3;j++)cyl('brass',(-.846-j*.29)*k,.724*k,s*.721*k,.107*k,.708*k)
      }
      box('iron',.157*k,.694*k,0,.947*k,.512*k,1.93*k)
      box('black',-.511*k,.618*k,0,.544*k,.574*k,.697*k)
    }else{
      box('plate',-.19*k,.738*k,0,2.212*k,1.011*k,1.917*k)
      box('panel',-.202*k,1.233*k,0,2.109*k,.107*k,1.886*k)
      cyl('black',-.476*k,1.311*k,-.158*k,.492*k,.117*k)
      cyl('cloth',-.476*k,1.384*k,-.158*k,.436*k,.118*k)
      box('iron',.32*k,1.356*k,.382*k,.393*k,.204*k,.445*k)
      box('lamp',.522*k,1.351*k,.382*k,.026*k,.114*k,.33*k)
      for(const s of sides){
        box('cloth',-.108*k,.721*k,s*.957*k,1.87*k,.754*k,.261*k,0,.146*s)
        box('trim',-.11*k,.721*k,s*1.094*k,.184*k,.743*k,.04*k,0,.146*s)
        cyl('steel',.59*k,.62*k,s*.841*k,.162*k,.379*k,'x')
      }
      if(cupola||f.style==='tank'){
        box('cloth',-.289*k,1.233*k,0,1.844*k,.345*k,1.77*k)
        cyl('iron',-.507*k,1.447*k,-.176*k,.524*k,.252*k,'y',8)
        cyl('plate',-.507*k,1.605*k,-.176*k,.486*k,.144*k,'y',8)
        box('black',-.13*k,1.531*k,-.18*k,.375*k,.118*k,.499*k)
        box('iron',.805*k,.742*k,0,.495*k,.843*k,1.316*k,-.367)
        box('panel',-1.322*k,.746*k,0,.658*k,.654*k,1.766*k)
        for(const i of sides){
          box('trim',-1.319*k,.754*k,i*.49*k,.676*k,.698*k,.062*k)
          for(let j=0;j<3;j++)cyl('iron',(.527-j*.162)*k,1.042*k,i*1.142*k,.077*k,.483*k)
        }
        if(cupola){
          cyl('black',.026*k,1.643*k,.57*k,.094*k,.609*k)
          box('plate',.164*k,1.907*k,.57*k,.823*k,.213*k,.237*k)
          cyl('steel',.872*k,1.933*k,.57*k,.074*k,.897*k,'x')
          box('cloth',-.686*k,.951*k,1.128*k,1.03*k,.764*k,.427*k)
          badge(-.684*k,.938*k,1.351*k,k)
        }
      }
    }
    const joint=k*(walk?1.013:.869)
    if(indirect){
      shape.elevator='elev_'+v.gun+'_'+String(k).replace('.','_')
      shape.joint=joint
      shape.radius=(v.gun==='flak'?.378:.429)*k
      // The renderer fits the mesh to its registry box. Pin the vertical
      // diameter so the muzzle stays at the simulated barrel distance.
      const arm=forge(v.name+' battery',r,[10,shape.radius*2,3])
      shape.end=joint+weapon(arm,v.gun,0,0,k)
      props[shape.elevator]=arm.json
    }else shape.end=v.gun?weapon(g,v.gun,joint,shape.axis,k):0
    // Exact longitudinal envelope for a +X muzzle and a negative-X bustle.
    g.json.bbox=[Math.max(3.08*k,shape.end+2.54*k),k*(walk?2.24:casemate?1.26:indirect?1.6:cupola?2.02:f.style==='tank'?1.68:1.45),k*2.79]
    props[top]??=g.json
  }
  return {props,shapes}
}
