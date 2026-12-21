import {castings} from './castings.js'

// The Blender pass exports local surfaces as Forge primitives. Reuse the
// original paint channels and fit points so each regiment can repaint them.
export function fittedModel(key,recipe){
  const casting=castings[key]
  if(!casting||casting[0]!==recipe.parts.length)return recipe
  const [,changed,extras]=casting
  const parts=recipe.parts.map((p,i)=>changed[i]?{...p,...changed[i]}:p)
  return {...recipe,parts:parts.concat(extras.map(p=>({...p})))}
}
