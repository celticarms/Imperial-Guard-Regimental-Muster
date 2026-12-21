// All measurements use the Dropnauts OUTFITS frame. +Z is the face,
// Y=0 is the hip, and the game animates the two copies of 'leg'.
export const armourNames=['Guard Fatigues','Guard Flak Armour','Carapace Armour','Heavy Carapace']
export const plateNames=['No inserts','Flak Inserts','Carapace Inserts','Storm Plates']

export function uniform(r,armour=1,inserts=0) {
  const {head,body,pack,cloth,plate,trim,lens}=r
  const coal='#202327',hide='#523a29',canvas='#8d805f',gold='#d3aa5d',silver='#c0c6c7'
  const heads=[],torso=[],gear=[],leg=[]
  let parts=heads
  function shape(op,color,w,h,d,x,y,z,rz=0,rx=0,ry=0){
    const part={op,size:[w,h,d],at:[x,y,z]}
    if (color==='hair' || color==='skin') part.mat=color
    else part.color=color
    if (rz||rx||ry) part.rot=[rx,ry,rz]
    parts.push(part)
  }
  const box=(...a)=>shape('box',...a), ball=(...a)=>shape('ball',...a)
  const cyl=(...a)=>shape('cyl',...a), dome=(...a)=>shape('dome',...a)
  const both=fn=>{fn(-1);fn(1)}
  function badge(y,z,color=gold){
    box(color,.044,.043,.013,0,y,z,Math.PI/4)
    both(i=>box(color,.051,.013,.012,i*.043,y+.008,z-.005,i*.22))
  }
  function goggles(){
    box(coal,.26,.042,.25,0,.7,0)
    both(i=>{
      ball(coal,.064,.052,.037,.06*i,.698,.133)
      ball(lens,.048,.035,.022,.06*i,.697,.159)
    })
  }
  function seal(color,hose=false){
    ball(color,.117,.091,.088,0,.607,.111)
    cyl(coal,.052,.07,.052,0,.6,.197,0,1.57)
    cyl(silver,.04,.01,.04,0,.6,.233,0,1.57)
    for(const dy of [-.017,0,.017]) box(coal,.054,.009,.009,0,.6+dy,.239)
    if (hose) {
      cyl(coal,.028,.182,.028,0,.509,.218,0,-.17)
      for(let j=0;j<4;j++) cyl(canvas,.032,.011,.032,0,.47+j*.031,.227-j*.005)
    } else both(i=>cyl(coal,.041,.058,.041,i*.092,.603,.153,0,1.56))
  }
  function helmet(c=plate){
    dome(c,.166,.157,.169,0,.738,0)
    cyl(c,.167,.044,.168,0,.747,0)
    both(i=>box(c,.041,.111,.144,i*.137,.693,-.014))
    box(c,.21,.022,.084,0,.744,.148)
    box(c,.257,.086,.049,0,.693,-.121)
  }
  function plume(color,x,y){
    ball(color,.038,.111,.038,x,y,.012,-.34)
    ball(color,.039,.076,.043,x+.038,y+.065,-.015,-.75)
  }
  switch(head){
    case 'flak': case 'flight': case 'hawk': case 'peak': case 'plume':
      helmet()
      badge(.789,.163,trim)
      if (head==='hawk'||head==='flight'){
        goggles()
        both(i=>box(plate,.052,.148,.088,i*.124,.652,.059,i*.18))
        if(head==='hawk') seal(plate)
        else box(coal,.164,.027,.072,0,.566,.09)
      }
      if(head==='peak') box(plate,.244,.022,.102,0,.74,.16,0,.18)
      if(head==='plume') plume(trim,.106,.925)
      if(body==='web') cyl(trim,.17,.021,.17,0,.747,0)
      break
    case 'krieg': case 'steel':
      dome(plate,.165,.158,.169,0,.754,0)
      shape('frus',plate,.197,.086,.204,0,.781,0)
      cyl(plate,.2,.017,.206,0,.738,0)
      box(plate,.29,.07,.085,0,.71,-.123)
      if(head==='krieg') box(plate,.038,.045,.219,0,.897,-.012,0,.04)
      badge(.806,.161,trim)
      goggles()
      seal(head==='krieg'?canvas:coal,head==='krieg')
      break
    case 'band': case 'hair': case 'skull':
      dome('hair',.145,.108,.15,0,.738,-.016)
      if(head==='band'){
        cyl(trim,.151,.058,.156,0,.754,0)
        both(i=>box(trim,.032,.197,.027,.084+i*.034,.671,-.148,i*.3,.3))
      } else if(head==='hair') {
        ball('hair',.135,.138,.079,0,.667,-.075)
        box('hair',.152,.075,.062,-.068,.758,.081,.21)
      } else {
        ball(trim,.139,.133,.07,0,.699,.1)
        box(trim,.161,.084,.05,0,.602,.137)
        both(i=>ball(coal,.038,.032,.017,.058*i,.701,.159))
        for(let j=-2;j<=2;j++) box(coal,.008,.036,.01,j*.026,.589,.162)
      }
      break
    case 'wrap': case 'hood': case 'silver':
      ball(head==='wrap'?cloth:plate,.18,.199,.149,0,.695,-.047)
      if(head==='wrap'){
        for(let j=0;j<3;j++) cyl(j===1?trim:cloth,.169,.049,.159,0,.753+j*.04,0,(j-1)*.12)
        box(cloth,.115,.301,.076,-.121,.62,-.023,.18)
        box(cloth,.226,.088,.085,0,.619,.119,.05)
      } else {
        dome(head==='silver'?cloth:plate,.176,.162,.192,0,.736,0)
        if(head==='silver'){
          ball(plate,.13,.151,.062,0,.67,.117)
          box(trim,.02,.076,.024,0,.676,.179)
          both(i=>box(lens,.061,.015,.016,.056*i,.7,.17,i*.19))
          box(coal,.066,.009,.012,0,.606,.173)
          badge(.787,.186)
        } else goggles()
      }
      break
    case 'cap': case 'field': case 'tam': case 'chem':
      cyl(plate,.143,.073,.142,0,.765,0)
      cyl(trim,.148,.024,.148,0,.749,0)
      if(head==='tam'){
        ball(plate,.177,.057,.16,-.039,.795,0,.16)
        ball(trim,.043,.046,.043,-.053,.857,0)
      } else {
        cyl(plate,head==='cap'?.181:.147,.04,.164,0,.817,0,0,-.08)
        box(coal,.216,.026,.104,0,.738,.147,0,.12)
        badge(.78,.149)
      }
      if(head==='chem'){goggles();seal(hide)}
      break
    case 'ushanka': case 'rider': case 'bear': case 'shako':
      if(head==='bear'||head==='shako'){
        const c=head==='bear'?hide:plate
        cyl(c,.17,.237,.166,0,.856,0)
        dome(c,.169,.047,.165,0,.973,0)
        cyl(trim,.173,.022,.169,0,.762,0)
        badge(.835,.165)
        if(head==='bear'){goggles();seal(plate)}
        else {plume(lens,.118,1.01);box(coal,.22,.024,.127,0,.74,.142)}
      } else {
        dome(plate,.16,.159,.165,0,.742,0)
        cyl(hide,.17,.068,.169,0,.773,0)
        if(head==='ushanka'){
          box(hide,.231,.114,.059,0,.793,.127)
          both(i=>box(hide,.046,.166,.171,i*.139,.698,-.008))
        } else plume(coal,0,.94)
        badge(.781,.164,trim)
      }
      break
    case 'pith':
      dome(plate,.154,.185,.176,0,.739,0)
      cyl(plate,.197,.021,.219,0,.741,0)
      cyl(canvas,.158,.035,.182,0,.774,0)
      ball(gold,.022,.018,.022,0,.924,0)
      badge(.789,.18)
      break
    default: throw Error('Unknown headgear '+head)
  }

  // A supply refit changes the garment. Inserts are the separate kit
  // actually issued for this drop. Both retain the regiment's headgear.
  const fatigues=armour===0,carapace=armour>=2,heavy=armour===3
  const shade='#'+plate.slice(1).match(/../g).map(c=>
    Math.round(parseInt(c,16)*.65).toString(16).padStart(2,'0')).join('')
  if(heavy){
    both(i=>box(shade,.045,.108,.122,.14*i,.613,.02,i*.13))
    if(['flak','peak','plume','flight','band','cap','field'].includes(head)){
      box(coal,.235,.056,.043,0,.694,.132)
      box(lens,.207,.028,.018,0,.698,.157)
    }
  }
  parts=torso
  const dress=body==='dress',scout=body==='scout',coat=body==='coat'
  const vest=fatigues||dress||coat?cloth:plate
  // Taper the waist into the belt and recess the shoulder seam.
  box(vest,.394,.307,.295,0,.31,0)
  if(!heavy)box(vest,.335,.096,.279,0,.47,0)
  box(coal,.425,.08,.328,0,.088,0)
  box(gold,.082,.06,.02,0,.088,.172)
  both(i=>{
    box(hide,.089,.111,.064,.148*i,.109,.168)
    box(canvas,.092,.033,.069,.148*i,.15,.169)
    if(!carapace)box(fatigues||scout?hide:plate,.055,.343,.035,.134*i,.335,.151,.146*i)
    if(carapace){
      // A sloped shell over a recessed joint, with a raised edge stripe.
      const x=(heavy?.285:.263)*i
      box(shade,heavy?.211:.173,heavy?.222:.172,.308,x,.38,0,-i*.145)
      box(plate,heavy?.238:.199,heavy?.165:.137,.339,x,.451,0,-i*.31)
      box(trim,heavy?.222:.185,.022,.347,x-i*.012,.4,0,-i*.24)
      if(heavy)box(plate,.165,.081,.295,.312*i,.266,0,-i*.085)
    }else if(!fatigues&&!scout){
      box(dress?trim:plate,.158,dress?.05:.135,.283,.253*i,.44,0,-i*.245)
      if(!dress)box(trim,.121,.025,.288,.261*i,.414,0,-i*.185)
    }else{
      box(trim,.086,.024,.164,i*.211,.493,0,-i*.22)
    }
  })
  if(carapace){
    box(shade,.417,.299,.074,0,.32,.151)
    box(plate,.341,.142,.066,0,.39,.186)
    both(i=>box(plate,.074,.146,.074,.17*i,.372,.173,-i*.27,0,.23*i))
    for(let j=0;j<(heavy?3:2);j++){
      box(plate,.271+j*.038,heavy?.041:.059,.043,0,.206+(heavy?.046:.067)*j,.19)
    }
    if(heavy){
      cyl(shade,.224,.086,.213,0,.505,0)
      both(i=>box(plate,.075,.142,.248,.177*i,.504,0,-i*.16))
      box(trim,.284,.018,.024,0,.455,.219)
    }
    if(!inserts)badge(.385,.227,trim)
  }else if(dress){
    cyl(plate,.154,.065,.149,0,.506,0)
    for(let j=0;j<4;j++){
      box(trim,.226,.011,.018,0,.238+.061*j,.166)
      both(i=>ball(gold,.015,.015,.012,i*.113,.238+.061*j,.174))
    }
    if(!fatigues)both(i=>box(plate,.07,.237,.05,.171*i,.311,.163,.09*i))
  }else if(scout){
    if(!fatigues)box(plate,.294,.166,.05,0,.361,.149)
    box(hide,.057,.458,.047,0,.311,.164,-.73)
    for(let i=-2;i<=2;i++) box(gold,.016,.076,.026,i*.043,.31+i*.047,.194,-.73)
  }else if(fatigues){
    box(hide,.062,.448,.026,0,.324,.178,-.81)
    box(trim,.067,.044,.016,-.05,.275,.195,-.81)
    both(i=>box(cloth,.102,.078,.041,.13*i,.29,.163))
  }else{
    box(plate,.259,.133,.058,0,.387,.155)
    badge(.395,.189,trim)
    both(i=>box(plate,.112,.078,.058,.067*i,.252,.163))
  }
  if(coat||body==='scarf'||body==='cloak'){
    cyl(body==='cloak'?plate:cloth,.213,.082,.21,0,.493,0)
    if(coat&&!carapace) both(i=>box(cloth,.118,.166,.047,i*.082,.401,.177,-.41*i))
    if(body==='scarf') box(cloth,.103,.271,.042,-.102,.378,.201,.21)
    if(body==='cloak'){
      box(plate,.48,.807,.035,0,.064,-.214,0,.122)
      both(i=>box(plate,.089,.628,.215,.22*i,.167,-.138,.12*i,.14))
      if(head==='tam')for(let j=0;j<5;j++) box(j%2?coal:trim,.061,.042,.024,-.133+.067*j,.48,.202)
    }
  }
  if(body==='web')for(let j=0;j<3;j++)box(canvas,.032,.114,.014,-.084+j*.086,.386,carapace?.23:.192,-.44)
  if(body==='drop'&&armour===1)both(i=>box(plate,.1,.19,.18,i*.205,.245,.023))
  if(inserts){
    const z=carapace?.236:.216
    box(shade,.268,.154,.044,0,.339,z-.018)
    box(plate,.234,.13,.021,0,.339,z+.01)
    badge(.354,z+.03,trim)
    if(inserts>=2){
      both(i=>{
        if(!carapace)box(shade,.14,.125,.218,.271*i,.322,0,-i*.12)
        box(trim,carapace?.052:.088,.049,.038,(heavy?.328:.276)*i,.343,carapace?.161:.111,-i*.19)
      })
      box(shade,.228,.039,.044,0,.239,z-.011)
    }
    if(inserts===3){
      box(plate,.29,.051,.027,0,.251,z+.007)
      box(trim,.227,.014,.014,0,.251,z+.028)
    }
  }

  parts=gear
  box(pack==='filter'?plate:canvas,.327,.355,.152,0,.3,-.218)
  box(hide,.335,.068,.159,0,.307,-.223)
  if(pack==='chute'||pack==='filter'){
    both(i=>{
      cyl(pack==='filter'?coal:plate,.079,.417,.079,.124*i,.338,-.283)
      for(const y of [.178,.485])cyl(trim,.082,.031,.082,.124*i,y,-.283)
      if(pack==='chute')box(plate,.1,.11,.149,.17*i,.546,-.235,-.27*i)
    })
  }else if(pack==='roll'){
    cyl(canvas,.076,.432,.076,0,.494,-.233,Math.PI/2)
    both(i=>cyl(hide,.08,.033,.08,.121*i,.494,-.233,Math.PI/2))
  }else if(pack==='blade'){
    box(hide,.068,.406,.054,.083,.35,-.303,-.52)
    box(silver,.124,.02,.048,.186,.534,-.303,-.52)
    box(coal,.036,.137,.037,.224,.601,-.303,-.52)
  }

  parts=leg
  if(coat||dress)box(cloth,.213,coat?.413:.188,.293,0,coat?-.157:-.061,0)
  if(heavy||inserts>=2){
    box(plate,.169,.147,.079,0,-.399,.13,0,-.135)
    if(heavy)box(shade,.157,.206,.055,0,-.567,.118)
    if(inserts===3){
      box(plate,.162,.194,.049,0,-.225,.148,0,.061)
      box(trim,.145,.017,.024,0,-.161,.171)
    }
  }else if(!fatigues&&!coat&&!scout&&!dress)box(plate,.159,.146,.073,0,-.392,.096)
  cyl(coal,.091,.274,.109,0,-.632,0)
  cyl(hide,.094,.041,.115,0,-.511,0)
  box(coal,.164,.114,.28,0,-.76,.045)

  // Use the remaining budget on paired details. Always keep room for
  // respirators, coat tails and the separate swinging leg geometry.
  let room=90-heads.length-torso.length-gear.length-2*leg.length
  parts=torso
  if(room>=2){
    both(i=>cyl(gold,.017,.012,.017,i*.147,.143,.205,0,Math.PI/2))
    room-=2
  }
  if(room>=2&&(carapace||(!scout&&!fatigues&&!dress))){
    const z=carapace?.176:.148
    both(i=>box(carapace?trim:shade,.076,.027,.021,(carapace?.288:.241)*i,carapace?.462:.446,z,-i*.27))
    room-=2
  }
  if(room>=2&&['flak','peak','flight','hawk','plume','steel','krieg'].includes(head)){
    parts=heads
    both(i=>box(plate,.047,.104,.116,.141*i,.675,-.017,-i*.088))
    room-=2
  }
  if(room>=2){
    parts=torso
    both(i=>box(hide,.064,.108,.069,.19*i,.094,.098,i*.12))
    room-=2
  }
  if(room>=2){
    parts=leg
    box(shade,.16,.056,.115,0,-.712,.134,0,-.18)
    room-=2
  }
  if(room>=2){
    parts=gear
    both(i=>box(hide,.035,.351,.031,.082*i,.301,-.295))
    room-=2
  }
  if(room>=3){
    parts=torso
    box(shade,.051,.034,.013,0,.088,.186)
    both(i=>box(trim,.023,.009,.013,.012*i,.09,.198,i*.49))
  }

  return {label:r.name,squad:['dropnaut','militia'],whole:true,scale:1.035,
    paint:{cloth,legs:dress?coal:cloth,vest,belt:hide,boots:coal,marks:trim},
    heads:[heads],torso,gears:[gear],leg}
}
