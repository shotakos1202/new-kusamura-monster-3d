// battle
/* ---------- battle ---------- */
const bLights={sun:new THREE.DirectionalLight(0xfff4e0,1.3),hemi:new THREE.HemisphereLight(0xbfe3ff,0x557733,0.75)};bLights.sun.position.set(6,12,8);bLights.sun.castShadow=true;bLights.sun.shadow.mapSize.set(1024,1024);Object.assign(bLights.sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});battleScene.add(bLights.sun,bLights.hemi);battleScene.background=new THREE.Color(0x9fd8ff);battleScene.fog=new THREE.Fog(0x9fd8ff,18,40);
const outdoorStage=new THREE.Group();
battleScene.add(outdoorStage);
{const t=grassClone();t.repeat.set(16,16);const gr=mk(new THREE.CircleGeometry(60,48),M(0xffffff,{map:t,flatShading:false}),0,0,0,outdoorStage,false);gr.rotation.x=-Math.PI/2;
// 遠くの 丘（3重。奥ほど 空の色に とける）
[[30,0x5f9a4a,3.4,9],[40,0x6fa878,6.2,8],[52,0x86b0b0,10,7]].forEach(([r,c,h,n],k)=>{for(let i=0;i<n;i++){const a=Math.PI*(1.02+0.98*(i+0.5)/n)+k*0.13,w=r*0.42;const hl=mk(SP(1,18,10),lkFx(M(c,{flatShading:false,roughness:1}),'leaf'),Math.cos(a)*r,-h*0.35,Math.sin(a)*r,outdoorStage,false);hl.scale.set(w,h*(0.75+((i*7)%5)*0.12),w*0.5);hl.rotation.y=-a+Math.PI/2;}});
// 木：両わきに 寄せて 重ね、まん中は 遠くの 丘と 空を 見せる
for(let i=0;i<30;i++){const a=i/30*6.283+rnd(-0.06,0.06),back=Math.sin(a)<-0.55&&Math.abs(Math.cos(a))<0.6,r=back?rnd(24,30):rnd(14.5,20);const tr=makeTree(back?rnd(0.8,1.05):rnd(0.95,1.35));tr.position.set(Math.cos(a)*r,0,Math.sin(a)*r-3);outdoorStage.add(tr);}
// 足場：刈った 草の まるい 広場と、ふちの 小石
[[1.9,-1.9,1.5],[-1.7,1.7,1.4]].forEach(([x,z,r],k)=>{const tp=grassClone();tp.repeat.set(1.1,1.1);const top=mk(new THREE.CylinderGeometry(r,r+0.12,0.12,40),M(0xffffff,{map:tp,flatShading:false,roughness:1,emissive:0x4a6a28,emissiveIntensity:0.7}),x,0.06,z,outdoorStage,false);top.rotation.y=k;
  const N=26,I=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.11,0),M(0xffffff,{roughness:0.95}),N);I.castShadow=I.receiveShadow=true;for(let i=0;i<N;i++){const a=i/N*6.283+rnd(-0.05,0.05),q=r+0.05;d3.position.set(x+Math.cos(a)*q,0.09,z+Math.sin(a)*q);d3.rotation.set(rnd(0,3),rnd(0,3),0);const c=rnd(0.7,1.35);d3.scale.set(c*1.15,c*0.8,c);d3.updateMatrix();I.setMatrixAt(i,d3.matrix);I.setColorAt(i,cc.setHSL(0.11,0.08,rnd(0.36,0.6)));}I.frustumCulled=false;outdoorStage.add(I);});
const clr=(x,z,m)=>Math.hypot(x-1.9,z+1.9)>1.62+m&&Math.hypot(x+1.7,z-1.7)>1.52+m;
const pts=[];for(let i=0;i<2600;i++){const a=rnd(0,6.28),r=2+Math.pow(Math.random(),0.7)*14;const x=Math.cos(a)*r,z=Math.sin(a)*r-1;if(!clr(x,z,0.05))continue;/* カメラの 手前と 相手との あいだは 低く して、モンスターを かくさない */const near=Math.hypot(x+2.6,z-4.2)<3||Math.hypot(x-0.2,z)<2.4;pts.push([x,z,near?rnd(0.22,0.4):rnd(0.45,0.95)]);}
const I=new THREE.InstancedMesh(tallBlade,tallM,pts.length);pts.forEach(([x,z,h],i)=>{d3.position.set(x,0,z);d3.rotation.set(rnd(-0.2,0.2),rnd(0,6.28),0);d3.scale.set(1.2,h,1.2);d3.updateMatrix();I.setMatrixAt(i,d3.matrix);I.setColorAt(i,cc.setHSL(rnd(0.25,0.32),rnd(0.5,0.65),rnd(0.38,0.56)));});I.frustumCulled=false;I.receiveShadow=true;outdoorStage.add(I);
makeFlowers(outdoorStage,90,[-9,9,-11,3],(x,z)=>clr(x,z,0.15)&&Math.hypot(x+2.6,z-4.2)>2);}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const B={on:false,e:null,p:null,em:null,pm:null,es:{},ps:{},parts:[],ems:[],shake:0,freeze:0,camBase:V(-3.6,2.4,6.2),look:V(0.3,0.7,-0.6),cam:{w:0,pos:V(0,0,0),look:V(0,0,0),tp:V(0,0,0),tl:V(0,0,0)},lastPos:V(0,0,0),lastLook:V(0,0,0),fl:new THREE.PointLight(0xffffff,0,9,2),flD:5};battleScene.add(B.fl);
const EPOS=new THREE.Vector3(1.9,0.12,-1.9),PPOS=new THREE.Vector3(-1.7,0.12,1.7);
function bmsg(t,ms,speaker){$('bSpeaker').textContent=speaker||'';$('bmT').textContent=t;return new Promise(res=>{let done=false;const fin=()=>{if(done)return;done=true;$('bmsg').onpointerdown=null;B.adv=null;res();};B.adv=fin;$('bmsg').onpointerdown=e=>{e.preventDefault();fin();};setTimeout(fin,(ms||1100)/bspd());});}
function tpTag(t){if(!t||!TYPES[t])return '';return '<span class="tp" style="background:'+TYPES[t][1]+'">'+TYPES[t][0]+'</span>';}
function confTag(S){return S&&S.conf>0?'<span class="tp" style="background:#c070d0;border:1px solid #fff">こんらん</span>':'';}
function stTag(m){return m.st&&STATUS_NM[m.st]?'<span class="tp" style="background:'+STATUS_NM[m.st][1]+';border:1px solid #fff">'+STATUS_NM[m.st][0]+'</span>':'';}
function tpTags(m){const [a,b]=typesOf(m);return tpTag(a)+tpTag(b);}
function updB(anim){const e=B.e,p=B.p,es=stat(e),ps=stat(p);$('eN').innerHTML=(!B.tr&&G.dex.caught[e.id])?'<span class="cgt" title="捕まえたことがある"></span>':'';$('eN').append(mName(e));$('eN').insertAdjacentHTML('beforeend',tpTags(e));$('eS').innerHTML=stTag(e)+confTag(B.es);$('eL').textContent='Lv'+e.lv;
$('pN').innerHTML='';$('pN').append(mName(p));$('pN').insertAdjacentHTML('beforeend',tpTags(p));$('pS').innerHTML=stTag(p)+confTag(B.ps);$('pL').textContent='Lv'+p.lv;
const hb=(el,hp,mx)=>{const r=Math.max(0,hp/mx);el.style.width=(r*100)+'%';el.style.background=r>0.5?'#4cd964':r>0.2?'#ffcc00':'#ff3b30';};hb($('eH'),e.hp,es.hp);hb($('pH'),p.hp,ps.hp);$('pHn').textContent=Math.max(0,Math.ceil(p.hp))+' / '+ps.hp;
const lo=p.lv**3,hi=(p.lv+1)**3;$('pX').style.width=Math.min(100,(p.exp-lo)/(hi-lo)*100)+'%';}
function mult(s){return s>=0?(2+s)/2:2/(2-s);}

// 場所ごとの戦闘場。必要になった背景だけを作り、次の戦闘でも使う。
const battleVenues={field:outdoorStage};
function battleVenueFor(map,deep){
  if(map?.battleVenue)return map.battleVenue;
  const area=map&&typeof player!=='undefined'?areaAt(map,player.grp.position.x,player.grp.position.z):(map?.area||'');
  if(/どうくつ|洞窟/.test(area))return 'cave';
  if(deep||/もり|森/.test(area))return 'forest';
  return 'field';
}
function buildBattleVenue(kind){
  const group=new THREE.Group();
  if(kind==='forest'){
    const canopy=leafMat(0x1f4c40),crownG=leafBlobs([[0,0,0,2.4],[1.4,-0.2,0.5,1.6],[-1.3,-0.1,-0.6,1.6]],{size:2.0,den:2.6,seed:61});
    for(let i=0;i<14;i++){
      const a=i/14*Math.PI*2,r=10+(i%3);
      const tree=makeTree(1.8+(i%3)*0.25);
      tree.position.set(Math.cos(a)*r,0,Math.sin(a)*r);
      group.add(tree);
      const crown=leafMk(crownG,canopy,Math.cos(a)*r,5+0.6*(i%3),Math.sin(a)*r,group,false);
      crown.scale.set(1.4,0.5,1.4);crown.rotation.y=i*1.7;
    }
    return group;
  }
  const gym=kind==='gym';
  const slab=M(gym?0x404955:0x343744,{roughness:0.9});
  const side=M(gym?0x2b3240:0x242734);
  const trim=M(gym?0xb19967:0x566079,{metalness:gym?0.35:0,roughness:0.65});
  mk(BX(32,0.28,32),slab,0,-0.14,0,group,false);
  for(const pos of [EPOS,PPOS]){
    mk(CY(1.46,1.54,0.12,gym?40:9),side,pos.x,0.06,pos.z,group,false);
    if(gym){
      const ring=mk(new THREE.RingGeometry(1.23,1.31,48),trim,pos.x,0.122,pos.z,group,false);
      ring.rotation.x=-Math.PI/2;
    }
  }
  if(gym){
    const wall=M(0x293444);
    const slate=M(0x445267);
    const lamp=M(0xffd89d,{emissive:0xffaa55,emissiveIntensity:0.38});
    const grout=M(0x444a55);
    for(let i=-12;i<=12;i+=2){
      mk(BX(0.025,0.002,28),grout,i,0.003,0,group,false);
      mk(BX(28,0.002,0.025),grout,0,0.004,i,group,false);
    }
    for(let i=0;i<4;i++){
      const face=new THREE.Group();
      face.rotation.y=i*Math.PI/2;
      group.add(face);
      mk(BX(25,7,0.4),wall,0,3.5,-11.5,face,false);
      mk(BX(25,0.5,0.66),side,0,0.25,-11.24,face);
      mk(BX(25,0.1,0.5),trim,0,3.7,-11.23,face,false);
      for(const x of [-6.75,-2.25,2.25,6.75]){
        mk(BX(2.48,0.09,0.12),trim,x,1.27,-11.17,face,false);
        mk(BX(2.48,0.09,0.12),trim,x,5.04,-11.17,face,false);
        const shield=mk(new THREE.DodecahedronGeometry(0.70,0),slate,x,3.14,-11.00,face);
        shield.scale.set(0.92,1.12,0.22);
        const stone=mk(new THREE.OctahedronGeometry(0.32,0),trim,x,3.12,-10.81,face,false);
        stone.scale.set(0.81,1.25,0.25);
      }
      for(const x of [-9,-4.5,0,4.5,9]){
        mk(BX(0.88,6.7,0.78),slate,x,3.35,-11.06,face);
        mk(BX(1.16,0.45,0.9),trim,x,0.27,-11.02,face);
        mk(BX(0.28,0.64,0.1),lamp,x,2.5,-10.59,face,false);
      }
    }
    const crest=mk(new THREE.DodecahedronGeometry(0.94,0),trim,0,3,-10.25,group,false);
    crest.scale.z=0.24;
    const center=mk(new THREE.RingGeometry(0.68,0.74,6),trim,0,0.01,0,group,false);
    center.rotation.x=-Math.PI/2;
  }else{
    const rock=[side,slab,M(0x414b60),M(0x292c3c)];
    for(let i=0;i<18;i++){
      const a=i*2.39996,r=3.6+(i%6)*0.65;
      const floor=mk(new THREE.CircleGeometry(0.45+(i%4)*0.30,6),rock[i%4],Math.cos(a)*r,0.004,Math.sin(a)*r,group,false);
      floor.rotation.x=-Math.PI/2;
      floor.scale.x=0.65+(i%5)*0.16;
    }
    for(let i=0;i<26;i++){
      const a=i/26*Math.PI*2;
      const r=8.8+1.3*Math.sin(i*2.2);
      const x=Math.cos(a)*r,z=Math.sin(a)*r;
      const wall=mk(new THREE.DodecahedronGeometry(1,0),rock[i%4],x,2.45,z,group);
      wall.scale.set(1.7+0.4*Math.sin(i),3.6+0.8*Math.cos(i),2.3);
      wall.rotation.set(0.1*Math.cos(i),a,0.22*Math.sin(i));
      const rubble=mk(new THREE.IcosahedronGeometry(1,0),rock[(i+2)%4],x*0.79,0.28,z*0.79,group);
      rubble.scale.set(0.55,0.42,0.72);
      if(i%2===0){
        const point=mk(CO(0.63,2.7,6),rock[(i+1)%4],x*0.79,4.55,z*0.79,group);
        point.rotation.z=Math.PI+0.18*Math.sin(i);
      }
    }
  }
  return group;
}
const battleVenueLighting={
  field:[0xa8dcff,0xfff0d8,1.35,0xbfe3ff,0x6a8840,0.78,20,74],
  forest:[0x466c65,0xf1ffe0,1.04,0xc3e3ae,0x365450,0.82,11,31],
  gym:[0x2a3442,0xffe2ae,1.16,0xbccdeb,0x645954,0.76,18,38],
  cave:[0x1d2335,0xcbdcff,1.05,0xb5a4d4,0x3f4b66,0.72,8,22]
};
function setBattleVenue(kind){
  if(!battleVenueLighting[kind])kind='field';
  if(!battleVenues[kind]){
    battleVenues[kind]=buildBattleVenue(kind);
    battleScene.add(battleVenues[kind]);
  }
  for(const [id,stage] of Object.entries(battleVenues)){
    stage.visible=id===kind||(id==='field'&&kind==='forest');
  }
  const [bg,key,keyPower,sky,ground,fillPower,near,far]=battleVenueLighting[kind];
  battleScene.background.set(bg);
  battleScene.fog.color.set(bg);battleSky.visible=true;skySet(battleSky,bg);
  battleScene.fog.near=near;
  battleScene.fog.far=far;
  bLights.sun.color.set(key);
  bLights.sun.intensity=keyPower;
  bLights.hemi.color.set(sky);
  bLights.hemi.groundColor.set(ground);
  bLights.hemi.intensity=fillPower;
}
