// cape_physics：主人公のマントの物理（添付の kusamon2-cape-physics.zip / cape-physics.mjs）
// 座標はキャラクター空間：X 右、Y 後ろ、Z 上（メートル）。Three.js へは (x,y,z)→(x,z,-y)。
// createCapePhysics … 添付のコードそのまま（export を外しただけ）。テストで高速版と結果が同じか確かめる基準。
// createCapePhysicsFast … 同じ計算を、配列を作らない書き方にしたもの（スマホで毎フレーム動かすのはこちら）。
function createCapePhysics({ vertices, columns, pinned }) {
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

// 高速版：上と同じ順番・同じ式で計算する（points は [x,y,z] の配列のまま返す）
function createCapePhysicsFast({ vertices, columns, pinned }) {
  const n=vertices.length,P=new Float64Array(n*3),Q=new Float64Array(n*3),R=new Float64Array(n*3),fx=new Uint8Array(n);
  vertices.forEach((p,i)=>{for(let k=0;k<3;k++){P[i*3+k]=Q[i*3+k]=R[i*3+k]=p[k];}});pinned.forEach(i=>fx[i]=1);
  const L=[];const add=(i,j,s)=>{const dx=R[i*3]-R[j*3],dy=R[i*3+1]-R[j*3+1],dz=R[i*3+2]-R[j*3+2];L.push(i,j,Math.hypot(dx,dy,dz),s);};
  for(let i=0;i<n;i++){const col=i%columns;
    if(col+1<columns)add(i,i+1,.94);
    if(i+columns<n){add(i,i+columns,.97);if(col+1<columns)add(i,i+columns+1,.58);if(col>0)add(i,i+columns-1,.58);}
    if(col+2<columns)add(i,i+2,.20);if(i+2*columns<n)add(i,i+2*columns,.27);}
  const LI=new Int32Array(L.length/2),LF=new Float64Array(L.length/2),nl=L.length/4;for(let k=0;k<nl;k++){LI[k*2]=L[k*4];LI[k*2+1]=L[k*4+1];LF[k*2]=L[k*4+2];LF[k*2+1]=L[k*4+3];}
  const points=vertices.map(p=>[...p]);const restArr=vertices.map(p=>[...p]);
  function step(dt,{acceleration=[0,0,0],airflow=0,anchors=restArr,colliders=[]}={}){
    const substeps=Math.max(1,Math.ceil(dt*120)),h=dt/substeps,hh=h*h,g0=(0-acceleration[0])*hh,g1=(airflow-acceleration[1])*hh,g2=(-9.81-acceleration[2])*hh,nc=colliders.length;
    for(let st=0;st<substeps;st++){
      for(let i=0;i<n;i++){const o=i*3;if(fx[i]){const a=anchors[i];P[o]=Q[o]=a[0];P[o+1]=Q[o+1]=a[1];P[o+2]=Q[o+2]=a[2];continue;}
        let x=P[o];P[o]=x+(x-Q[o])*.986+g0;Q[o]=x;x=P[o+1];P[o+1]=x+(x-Q[o+1])*.986+g1;Q[o+1]=x;x=P[o+2];P[o+2]=x+(x-Q[o+2])*.986+g2;Q[o+2]=x;}
      for(let pass=0;pass<8;pass++){
        for(let k=0;k<nl;k++){const i=LI[k*2],j=LI[k*2+1],wa=fx[i]?0:1,wb=fx[j]?0:1,ia=i*3,ib=j*3;
          const d0=P[ib]-P[ia],d1=P[ib+1]-P[ia+1],d2=P[ib+2]-P[ia+2],norm=Math.sqrt(d0*d0+d1*d1+d2*d2);if(norm<1e-8||wa+wb===0)continue;
          const v=(norm-LF[k*2])/norm*LF[k*2+1]/(wa+wb);P[ia]+=d0*v*wa;P[ia+1]+=d1*v*wa;P[ia+2]+=d2*v*wa;P[ib]-=d0*v*wb;P[ib+1]-=d1*v*wb;P[ib+2]-=d2*v*wb;}
        if(nc)for(let i=0;i<n;i++){if(fx[i])continue;const o=i*3;
          for(let c=0;c<nc;c++){const C=colliders[c].center,Ra=colliders[c].radii;const e0=P[o]-C[0],e1=P[o+1]-C[1],e2=P[o+2]-C[2];
            const u0=e0/Ra[0],u1=e1/Ra[1],u2=e2/Ra[2];if(u0*u0+u1*u1+u2*u2>=1)continue;P[o+1]=C[1]+Ra[1]*Math.sqrt(Math.max(0,1-u0*u0-u2*u2))+.009;}}}}
    for(let i=0;i<n;i++){const p=points[i];p[0]=P[i*3];p[1]=P[i*3+1];p[2]=P[i*3+2];}return points;}
  function reset(anchorsNow){const A=anchorsNow||restArr;for(let i=0;i<n;i++)for(let k=0;k<3;k++){P[i*3+k]=Q[i*3+k]=R[i*3+k]+(A[i][k]-restArr[i][k]);}}
  return {step,points,reset};
}
