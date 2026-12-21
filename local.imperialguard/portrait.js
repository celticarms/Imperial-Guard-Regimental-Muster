// Project the actual head, torso and pack recipes onto a simple mannequin.
// No game renderer, hidden game state or additional GPU context is needed.
const {sin,cos,PI}=Math
function rings(op){
  if(op==='box') return [-.5,.5].map(y=>[[-.5,y,-.5],[.5,y,-.5],[.5,y,.5],[-.5,y,.5]])
  const ring=(r,y)=>Array.from({length:10},(_,i)=>[r*sin(i*PI/5),y,r*cos(i*PI/5)])
  if(op==='cyl'||op==='frus')return [ring(1,-.5),ring(op==='frus'?.62:1,.5)]
  const start=op==='dome'?0:-4
  return Array.from({length:5-start},(_,j)=>{const a=(start+j)*PI/8;return ring(cos(a),sin(a))})
}
const meshes=Object.fromEntries(['box','cyl','ball','dome','frus'].map(op=>[op,rings(op)]))
export function portrait(row,width,height,yaw=-.35,full=false) {
  const image=new Uint8ClampedArray(width*height*4)
  const depth=new Float32Array(width*height).fill(-Infinity)
  const scale=full?Math.min(width/1.02,height/2.07):Math.min(width/1.02,height/1.23)
  const ca=cos(yaw),sa=sin(yaw),elevation=.105
  function triangle([x,y,z],[bx,by,bz],[cx,cy,cz],rgb){
    const u=bx-x,v=by-y,w=bz-z,p=cx-x,q=cy-y,r=cz-z
    const det=u*q-v*p
    if(Math.abs(det)<.001)return
    const nx=(v*r-w*q)/det,ny=(w*p-u*r)/det
    const light=(-.48*nx-.75*ny+.45)/Math.hypot(nx,ny,1)
    const k=.72+.51*Math.max(-.36,light)
    const red=rgb[0]*k+4,green=rgb[1]*k+5,blue=rgb[2]*k+8
    const x1=Math.max(0,Math.ceil(Math.min(x,bx,cx))),x2=Math.min(width-1,Math.max(x,bx,cx))
    const y1=Math.max(0,Math.ceil(Math.min(y,by,cy))),y2=Math.min(height-1,Math.max(y,by,cy))
    for(let j=y1;j<=y2;j++)for(let i=x1;i<=x2;i++){
      const a=((i-x)*q-(j-y)*p)/det,b=(u*(j-y)-v*(i-x))/det
      if(a<-.0001||b<-.0001||a+b>1.0001)continue
      const index=j*width+i,d=z+a*w+b*r
      if(depth[index]>=d)continue
      depth[index]=d
      image.set([red,green,blue,255],4*index)
    }
  }
  function draw({op,size,at,rot=[0,0,0],color,mat}){
    const rgb=(color || (mat==='hair'?'#392b23':full?.skin||'#b8815c')).slice(1).match(/../g).map(x=>parseInt(x,16))
    const [a,b,c]=rot
    function project(pt){
      let [x,y,z]=pt.map((v,i)=>v*size[i])
      ;[x,y]=[x*cos(c)-y*sin(c),x*sin(c)+y*cos(c)]
      ;[x,z]=[x*cos(b)+z*sin(b),z*cos(b)-x*sin(b)]
      ;[y,z]=[y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)]
      x+=at[0];y+=at[1]-(full ? .132 : .565);z+=at[2]
      const dx=x*ca+z*sa,dz=z*ca-x*sa
      return [width*.5+dx*scale,height*.5-(y*cos(elevation)-dz*sin(elevation))*scale,
        (dz*cos(elevation)+y*sin(elevation))*scale]
    }
    const layers=meshes[op].map(ring=>ring.map(project))
    for(const cap of [layers[0],layers.at(-1)])
      for(let i=2;i<cap.length;i++)triangle(cap[0],cap[i-1],cap[i],rgb)
    for(let i=1;i<layers.length;i++){
      const lower=layers[i-1],upper=layers[i]
      for(let j=0;j<lower.length;j++){
        const k=(j+1)%lower.length
        triangle(lower[j],lower[k],upper[k],rgb)
        triangle(lower[j],upper[k],upper[j],rgb)
      }
    }
  }
  draw({op:'ball',mat:'skin',size:[.132,.151,.135],at:[0,.674,.015]})
  draw({op:'cyl',mat:'skin',size:[.084,.11,.084],at:[0,.526,0]})
  draw({op:'box',mat:'skin',size:[.035,.052,.041],at:[0,.666,.147]})
  draw({op:'box',color:'#684031',size:[.063,.009,.012],at:[0,.612,.14]})
  for(const i of [-1,1]){
    if(full){
      draw({op:'cyl',color:row.paint.legs,size:[.095,.718,.099],at:[.101*i,-.36,0]})
      for(const part of row.leg)draw({...part,at:[part.at[0]+i*.101,part.at[1],part.at[2]]})
      draw({op:'cyl',color:row.paint.cloth,size:[.072,.27,.08],at:[i*.292,.025,.052],rot:[-.46,0,-i*.13]})
      draw({op:'box',color:row.paint.boots,size:[.122,.13,.129],at:[i*.28,-.122,.115]})
    }
    draw({op:'box',color:'#392b23',size:[.044,.014,.013],at:[i*.05,.702,.143],rot:[0,0,i*.12]})
    draw({op:'cyl',color:row.paint.cloth,size:[.077,.372,.088],at:[i*.266,.245,0],rot:[0,0,i*.11]})
    draw({op:'ball',color:row.paint.cloth,size:[.079,.08,.09],at:[i*.246,.423,0]})
  }
  for(const part of [...row.gears[0],...row.torso,...row.heads[0]])draw(part)
  return image
}
