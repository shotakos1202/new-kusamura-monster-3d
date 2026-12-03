// Coordinates are in character space: X right, Y back, Z up. Units are metres.
export function createCapePhysics({ vertices, columns, pinned }) {
  const rest = vertices.map(p => [...p]);
  const points = rest.map(p => [...p]);
  const previous = rest.map(p => [...p]);
  const fixed = new Set(pinned);
  const links = [];
  const add = (i, j, stiffness) => links.push([i,j,Math.hypot(...rest[i].map((x,k)=>x-rest[j][k])),stiffness]);
  for(let i=0;i<rest.length;i++){
    const col=i%columns;
    if(col+1<columns)add(i,i+1,.94);
    if(i+columns<rest.length){
      add(i,i+columns,.97);
      if(col+1<columns)add(i,i+columns+1,.58);
      if(col>0)add(i,i+columns-1,.58);
    }
    if(col+2<columns)add(i,i+2,.20);
    if(i+2*columns<rest.length)add(i,i+2*columns,.27);
  }
  function step(dt,{acceleration=[0,0,0],airflow=0,anchors=rest,colliders=[]}={}){
    const substeps=Math.max(1,Math.ceil(dt*120));
    const h=dt/substeps;
    for(let step=0;step<substeps;step++){
      for(let i=0;i<points.length;i++){
        const p=points[i],q=previous[i];
        for(let k=0;k<3;k++){
          const x=p[k];
          p[k]=fixed.has(i)?anchors[i][k]:x+(x-q[k])*.986+([0,airflow,-9.81][k]-acceleration[k])*h*h;
          q[k]=fixed.has(i)?p[k]:x;
        }
      }
      for(let pass=0;pass<8;pass++){
        for(const [i,j,len,s] of links){
          const a=points[i],b=points[j],wa=fixed.has(i)?0:1,wb=fixed.has(j)?0:1;
          const d=a.map((x,k)=>b[k]-x),norm=Math.hypot(...d);
          if(norm<1e-8||wa+wb===0)continue;
          const v=(norm-len)/norm*s/(wa+wb);
          for(let k=0;k<3;k++){a[k]+=d[k]*v*wa;b[k]-=d[k]*v*wb;}
        }
        for(let i=0;i<points.length;i++){
          if(fixed.has(i))continue;
          const p=points[i];
          for(const {center,radii} of colliders){
            const d=p.map((x,k)=>x-center[k]),q=Math.hypot(...d.map((x,k)=>x/radii[k]));
            if(q>=1)continue;
            // Keep cape on the rear side of the body collider.
            const back=center[1]+radii[1]*Math.sqrt(Math.max(0,1-(d[0]/radii[0])**2-(d[2]/radii[2])**2));
            p[1]=back+.009;
          }
        }
      }
    }
    return points;
  }
  return {step,points};
}
