// Stable save keys are independent of display order and English spelling.
// The uniforms are original field interpretations. All selections use the same rules.
const regiment = (id,name,kit,head,body,cloth,plate,trim,lens,pack='roll') =>
  ({id,name,kit,head,body,cloth:'#'+cloth,plate:'#'+plate,trim:'#'+trim,lens:'#'+lens,pack})

export const regiments = [
  regiment('cadia','Cadian Shock Troops','Olive flak plates and khaki fatigues','flak','flak','b69d70','59643b','e7d6aa','8fcde1'),
  regiment('krieg','Death Korps of Krieg','Rimmed helm, hose respirator and storm coat','krieg','coat','526475','394653','b99763','edab51','filter'),
  regiment('catachan','Catachan Jungle Fighters','Red bandanna and jungle webbing','band','scout','566c37','344129','c13228','ddbd76','blade'),
  regiment('steel','Armageddon Steel Legion','Black respirator and ochre dust coat','steel','coat','bb8a41','353b39','d74b30','f78e41','filter'),
  regiment('elysia','Elysian Drop Troops','Visor helmet and twin chute pack','flight','drop','a2946f','6c7655','ede6c6','75ccde','chute'),
  regiment('tallarn','Tallarn Desert Raiders','Wound headcloth and sand scarf','wrap','scarf','d7b681','916e49','985132','f6e3b6','blade'),
  regiment('mordia','Mordian Iron Guard','Peaked cap, scarlet piping and dress blues','cap','dress','243a66','1b2b50','df3936','f4cc6e','satchel'),
  regiment('valhalla','Valhallan Ice Warriors','Fur cap and winter greatcoat','ushanka','coat','d7dccc','6a7257','af342b','b5defa'),
  regiment('vostroya','Vostroyan Firstborn','High bearskin, brass mask and crimson coat','bear','coat','972f34','a88446','e3c17c','ef5b37','filter'),
  regiment('tanith','Tanith First and Only','Dark fatigues and a woodland cloak','hair','cloak','252d29','455c3e','b2a88a','5fcadb','blade'),
  regiment('attila','Attilan Rough Riders','Fur brim, topknot and riding leathers','rider','scarf','604e40','784635','d45532','e3bf70','blade'),
  regiment('praetoria','Praetorian Guard','White pith helmet and red tunic','pith','dress','b52f2e','f1e4c2','f1d695','f6d585','satchel'),
  regiment('harakon','Harakoni Warhawks','Enclosed jump helmet and heavy flight rig','hawk','drop','525b42','c4a877','f0ce76','fa753a','chute'),
  regiment('savlar','Savlar Chem-Dogs','Taped goggles and twin rebreather tanks','chem','scout','806b54','46473e','e0b840','acf16e','filter'),
  regiment('mordant','Mordant Acid Dogs','Acid-green goggles and a leather hood','hood','scarf','51463e','332d29','b4a046','cbf052','filter'),
  regiment('bront','Brontian Longknives','Burgundy headband and shoulder knife','band','flak','81715a','343f4d','94374a','ead59a','blade'),
  regiment('drook','Drookian Fen Guard','Tam, green mantle and tartan sash','tam','cloak','4b624e','313f3a','b84437','ffd183','blade'),
  regiment('kanak','Kanak Skull Takers','Bone mask and hide harness','skull','scout','6f4934','463021','dfc999','f37637','blade'),
  regiment('maccabeus','Maccabian Janissaries','Silver death mask and pale mantle','silver','scarf','ddd7c2','888e98','dfb455','83c4ef','satchel'),
  regiment('brimlock','Brimlock Dragoons','Khaki tunic and peaked field helmet','peak','flak','a3926d','555c43','e4b248','67c0ba'),
  regiment('terrax','Terrax Guard','Red-banded cap and black greatcoat','cap','coat','32333a','1c2027','c93834','e9c366','satchel'),
  regiment('scintilla','Scintillan Fusiliers','Plumed shako and gilded frogging','shako','dress','283e60','363439','e6bb5e','d64e38','satchel'),
  regiment('pyran','Pyran Dragoons','Burnished helm and rust-red fatigues','peak','dress','8b3933','ae8550','f1e1ad','72d3fa'),
  regiment('noctan','Noctan Strike Forces','Night optics and ash-grey assault rig','hawk','flak','414952','242b34','8294a3','69f6bc','chute'),
  regiment('jopall','Jopall Indentured Squadrons','Blue field cap and canvas ammunition belt','field','scout','9c937e','496071','e9ca8b','e6ab56','satchel'),
  regiment('kaledon','Kaledon Hunters','Moss hood, amber goggles and woodland cape','hood','cloak','756847','455133','bc9b53','f9a741','blade'),
  regiment('lucifer','Lucifer Blacks','Obsidian faceplate and gilt carapace','silver','drop','22232a','333642','d4ab55','ed5943','satchel'),
  regiment('scions','Tempestus Scions','Sealed blue carapace and red optics','hawk','drop','363d47','334e76','d9b878','f53d35','filter'),
  regiment('ventrillia','Ventrillian Nobles','Feathered helm and violet dress coat','plume','dress','5d365d','b89356','eae2c9','f3a637','satchel'),
  regiment('necromunda','Necromundan Spiders','Striped flak armour and red helmet band','flak','web','62656e','36383d','cd4031','efc076','blade')
]

export function resolveChoice(choice) {
  const base=regiments.find(r=>r.id===choice?.id) || regiments[0]
  const unit={...base}
  if (typeof choice?.name==='string') {
    const name=choice.name.replace(/[<>\x00-\x1f]/g,'').trim().slice(0,36)
    if (name) unit.name=name
  }
  for (const slot of ['cloth','plate','trim']) {
    if (typeof choice?.[slot]==='string' && /^#[0-9a-f]{6}$/i.test(choice[slot])) unit[slot]=choice[slot]
  }
  return unit
}

// Store just the key and deliberate overrides so later art fixes reach old campaigns.
export function choiceFor(unit) {
  const base=regiments.find(r=>r.id===unit.id)
  const result={id:unit.id}
  for (const slot of ['name','cloth','plate','trim']) if (base[slot]!==unit[slot]) result[slot]=unit[slot]
  return result
}
