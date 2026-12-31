// objects：どの町でも 使う 建物・看板・街灯・ベンチ・花だん・柵・門・岩・家のまわりの 小物（2026-12-23 作り直し）。props.js の あと、areas の 前に 読む
// 大きさと 当たり判定は 前と 同じ（道が ふさがらないように）。形だけ 作りこむ
const HC={stone:0x8f8a7e,tim:0x5e3f26,wood:0x8a6038,old:0x74583c,iron:0x34363c,rope:0xb89a62};
/* ---------- 屋根：かわらを 1枚ずつ ならべる ---------- */
function hkRoof(K,len,run,rise,y0,c,o){o=o||{};const SL=Math.hypot(run,rise),a=Math.atan2(rise,run),n=Math.max(3,Math.round(SL/0.36)),pr=SL/n,tw=0.40,nx=Math.ceil(len/tw)+1,base=pkCol(c),dark=pkCol(0x3a2a1e);
  /* 下じき（すきまを ふさぐ） */const u=0.05;for(const s of[-1,1]){K.face([[-len/2+0.03,-u,s*(run-0.03)],[len/2-0.03,-u,s*(run-0.03)],[len/2-0.03,rise-u,0],[-len/2+0.03,rise-u,0]].map(v=>[v[0],v[1]+y0,v[2]]),K.M,[0,y0-9,0],base.map(v=>v*0.32),PKM.tile+0.5,null,1);
    K.face([[-len/2+0.03,-u-0.05,s*(run-0.03)],[len/2-0.03,-u-0.05,s*(run-0.03)],[len/2-0.03,rise-u-0.05,0],[-len/2+0.03,rise-u-0.05,0]].map(v=>[v[0],v[1]+y0,v[2]]),K.M,[0,y0+9,0],dark,PKM.wood+0.3,null,1);
    const M=K.M,ca=Math.cos(a),sa=Math.sin(a);const at=(x,d,h)=>[x,y0+d*sa+h*ca,s*(run-d*ca+h*sa)];/* d：軒から 上への 長さ、h：屋根から うく 高さ */
    for(let j=0;j<n;j++){const d0=j*pr-0.05,d1=d0+pr*1.22,of=(j%2)*tw/2;for(let i=-1;i<nx;i++){let x0=-len/2+i*tw+of,x1=x0+tw;x0=Math.max(x0,-len/2);x1=Math.min(x1,len/2);if(x1-x0<0.05)continue;const g=0.008,xa=x0+g,xb=x1-g,xm=(xa+xb)/2,k=0.80+K.rn()*0.38,wm=(K.rn()-0.5)*0.10,col=[base[0]*(k+wm),base[1]*k,base[2]*(k-wm)],kw=PKM.tile+K.rn()*0.97,lf=0.052+K.rn()*0.014,q=0.045,dn=d0+(K.rn()-0.5)*0.03,la=v=>[v[0],v[1],v[2]];
        const A=at(xa,dn,lf),B=at(xm,dn-0.025,lf+q),C=at(xb,dn,lf),D=at(xa,d1,0.012),E=at(xm,d1,0.012+q),F=at(xb,d1,0.012),up=[0,y0-20,0];K.face([A,B,E,D],M,up,col,kw,la,1.03);K.face([B,C,F,E],M,up,col,kw,la,0.93);
        const A2=at(xa,dn,0.0),C2=at(xb,dn,0.0);K.face([A,B,C,C2,A2],M,[xm,y0+d0*sa,0],col,kw,la,1.16);}}}
  /* むね（いちばん 上の かわら） */const rn=Math.ceil(len/0.42);for(let i=0;i<rn;i++){const x=-len/2+(i+0.5)*len/rn;K.lathe([[0.135,-len/rn/2],[0.115,len/rn/2+0.03]],6,x,y0+rise+0.02,0,{rz:-Math.PI/2,k:'tile',c:pkTone(c,0.95,0.86),j:0.13,b:0,bot:true});}
}
/* 切妻の 飾り：はふ板・たるき・軒の 板 */
function hkGable(K,len,run,rise,y0,tim){const SL=Math.hypot(run,rise),a=Math.atan2(rise,run);for(const e of[-1,1]){for(const s of[-1,1])K.box(0.09,0.20,SL+0.06,e*(len/2-0.02),y0+rise/2-0.10,s*run/2,{rx:s*a,c:tim,g:'z',b:0.02});K.box(0.14,0.34,0.14,e*(len/2-0.01),y0+rise-0.14,0,{c:tim});}
  for(const s of[-1,1]){K.box(len-0.1,0.10,0.05,0,y0-0.03,s*(run-0.05),{c:tim});const m=Math.floor(len/0.62);for(let i=0;i<=m;i++)K.box(0.075,0.085,0.42,-len/2+0.16+i*(len-0.32)/m,y0-0.02+0.16*Math.sin(a),s*(run-0.24),{rx:s*a,c:pkTone(tim,1,1.15),b:0,g:'z'});}}
/* 窓：わく・さん・ガラス・よろい戸・花台。向きは 外が +z */
function hkWindow(K,x,y,z,o){o=o||{};const w=o.w||0.78,h=o.h||0.64,fr=o.fr||0xe9e0cc;K.push(x,y,z,o.ry||0);K.box(w,h,0.03,0,0,0.015,{k:'glass',c:o.gl||0x5f88a8,b:0,j:0.03});
  /* カーテン */if(!o.nc)[-1,1].forEach(s=>K.box(w*0.23,h*0.92,0.012,s*w*0.36,0.0,0.034,{k:'cloth',c:o.cur||0xf0e6cc,b:0}));
  [[0,h/2+0.045,w+0.2,0.09],[0,-h/2-0.045,w+0.2,0.09]].forEach(q=>K.box(q[2],q[3],0.11,q[0],q[1],0.03,{k:'board',c:fr}));[-1,1].forEach(s=>K.box(0.09,h,0.11,s*(w/2+0.045),0,0.03,{k:'board',c:fr}));K.box(0.04,h,0.05,0,0,0.045,{k:'board',c:fr,b:0});K.box(w,0.04,0.05,0,h*0.08,0.045,{k:'board',c:fr,b:0});
  K.box(w+0.3,0.06,0.2,0,-h/2-0.11,0.09,{k:'board',c:fr});
  if(o.sh!=null){const sw=o.sw||0.27;[-1,1].forEach(s=>{const X=s*(w/2+0.09+sw/2);K.push(X,0,0.045,-s*0.10);[-1,1].forEach(e=>{K.box(0.045,h+0.1,0.045,e*(sw/2-0.02),0,0,{k:'board',c:o.sh});K.box(sw,0.05,0.045,0,e*(h/2+0.025),0,{k:'board',c:o.sh});});for(let i=0;i<6;i++)K.box(sw-0.07,h/6*1.05,0.018,0,-h/2+(i+0.5)*h/6,0,{k:'board',c:o.sh,rx:-0.45,b:0});K.pop();});}
  if(o.fl){K.box(w+0.24,0.16,0.20,0,-h/2-0.25,0.17,{c:0x7a5230});for(let i=0;i<8;i++){const X=-w/2+(i+0.3+K.rn()*0.4)*w/8;K.leaf(X,-h/2-0.19,0.18,K.r(0,6.28),0.7,0.17,0.09,{c:0x4c8a34});K.flower(X,-h/2-0.18,0.18+K.r(-0.04,0.06),K.r(0.07,0.15),0.062,o.fl[i%o.fl.length],{lv:1});}}
  K.pop();}
/* 戸：たて板・鉄の 帯・取っ手・石だん・ひさし・あかり */
function hkDoor(K,z,o){o=o||{};const c=o.c||0x7a4e2c,H=1.70;K.box(1.02,H,0.05,0,H/2+0.02,z,{c:0x2e2016,b:0});for(let i=0;i<5;i++)K.box(0.192,H-0.04,0.06,-0.39+i*0.195,H/2+0.02,z+0.035,{k:o.paint?'board':'wood',c,j:0.13,b:0.012});
  [0.42,1.32].forEach(y=>{K.box(0.74,0.065,0.02,-0.12,y,z+0.075,{k:'metal',c:HC.iron,b:0.006});for(let i=0;i<3;i++)K.box(0.03,0.03,0.02,-0.42+i*0.26,y,z+0.09,{k:'metal',c:0x5a5c62,b:0});});
  K.box(0.07,0.18,0.02,0.37,0.90,z+0.075,{k:'metal',c:0x8a6a34,b:0.006});K.ball(0.045,0.37,0.90,z+0.115,{k:'gold',c:0xd8a840});
  [-1,1].forEach(s=>K.box(0.13,H+0.10,0.17,s*0.575,H/2+0.05,z+0.04,{c:HC.tim}));K.box(1.42,0.17,0.20,0,H+0.13,z+0.05,{c:HC.tim});
  K.box(1.34,0.10,0.42,0,0.05,z+0.26,{k:'stone',c:0xa39c8c,j:0.06});
  if(o.eave){const y=H+0.42,D=0.62;[-1,1].forEach(s=>{K.bar([s*0.66,y-0.44,z+0.03],[s*0.66,y-0.10,z+D-0.12],0.035,4,{c:HC.tim});K.box(0.08,0.08,D,s*0.66,y-0.09,z+D/2,{c:HC.tim,g:'z',rx:0.32});});
    const M=K.M,b=pkCol(o.eave);for(let j=0;j<3;j++)for(let i=0;i<5;i++){const w=0.33,x=-0.66+i*w+(j%2?0.0:0),k=0.82+K.rn()*0.34,col=b.map(v=>v*k),z0=z+D+0.05-j*0.23,z1=z0-0.29,y0=y-0.16+j*0.076,q=0.035,kw=PKM.tile+K.rn()*0.9;const xa=x-w/2+0.006,xb=x+w/2-0.006;
      K.face([[xa,y0+0.04,z0],[x,y0+0.04+q,z0+0.02],[x,y0+0.10+q,z1],[xa,y0+0.10,z1]],M,[x,-9,z],col,kw,null,1.03);K.face([[x,y0+0.04+q,z0+0.02],[xb,y0+0.04,z0],[xb,y0+0.10,z1],[x,y0+0.10+q,z1]],M,[x,-9,z],col,kw,null,0.93);K.face([[xa,y0+0.04,z0],[x,y0+0.04+q,z0+0.02],[xb,y0+0.04,z0],[xb,y0,z0],[xa,y0,z0]],M,[x,y0,z0-1],col,kw,null,1.16);}
    K.box(1.56,0.05,D,0,y-0.13,z+D/2,{c:HC.old,rx:0.32,b:0});}
  /* かべの あかり */if(o.lamp!==false){const X=-0.86,Y=1.52;K.box(0.05,0.18,0.04,X,Y+0.10,z+0.03,{k:'metal',c:HC.iron,b:0});K.bar([X,Y+0.16,z+0.03],[X,Y+0.18,z+0.20],0.014,4,{k:'metal',c:HC.iron});K.box(0.12,0.17,0.12,X,Y+0.03,z+0.20,{k:'glow',c:0xffc860,b:0.01});K.lathe([[0.11,0],[0.03,0.08],[0.02,0.11]],4,X,Y+0.12,z+0.20,{k:'metal',c:HC.iron});K.box(0.15,0.03,0.15,X,Y-0.07,z+0.20,{k:'metal',c:HC.iron,b:0});}
}
/* レンガの えんとつ */
function hkChimney(K,x,y,z,top){const h=top-y;K.box(0.50,h,0.50,x,y+h/2,z,{k:'brick',c:0x9a5a42,b:0.02});K.box(0.62,0.10,0.62,x,top+0.02,z,{k:'stone',c:0x9a9488});K.box(0.56,0.07,0.56,x,top-0.14,z,{k:'stone',c:0x8a857a});K.lathe([[0.15,0],[0.13,0.26],[0.10,0.26],[0.10,0.05]],8,x,top+0.06,z,{k:'tile',c:0xa86244,in:[2]});}
/* つた */
function hkIvy(K,x,z,dx,dz,h,n){const c=[0x3f7a34,0x55923c,0x35682e];for(let i=0;i<n;i++){const t=Math.pow(K.rn(),0.8),w=(1-t*0.7)*0.62,a=K.r(-w,w),y=0.08+t*h,nx=dz?0:Math.sign(dx),nz=dz?Math.sign(dz):0;K.leaf(x+(nz?a:nx*0.05),y,z+(nx?a:nz*0.05),Math.atan2(nx,nz)+K.r(-0.9,0.9),K.r(-0.9,0.2),K.r(0.13,0.22),K.r(0.12,0.19),{c:c[i%3]});}}
/* 家。w 幅・d おくゆき・h かべの 高さ（屋根の 高さは d×0.45）。style：0 木組み、1 板ばり、2 レンガ、3 石づみ */
const HOUSE_N={n:0};
function makeHouse(w,d,h,roofC,wallC,o){o=o||{};const g=new THREE.Group(),seed=((roofC||1)%977)*3+Math.round(w*7+d*13+h*17),st=o.style!=null?o.style:seed%4,key='house'+[w,d,h,roofC,wallC,st,o.kind||''].join('_');
  const geo=pkGeo(key,K=>{const rc=pkTone(roofC,0.62,0.86),wc=wallC==null||wallC===0xffffff?0xf0e4ca:pkTone(wallC,0.95,0.95),X=w/2,Z=d/2,tim=[0x5e3f26,0x6b4a2c,0x523722,0x5a4530][st],shc=pkTone(roofC,0.55,0.80),wx=w/2-w*0.22,wy=h*0.58,sw=w<5.6?0.20:0.27;
    /* 土台の 石 */const ring=(y,hh,out)=>{for(const s of[-1,1]){let x=-X-out;while(x<X+out-0.05){const L=Math.min(K.r(0.30,0.56),X+out-x);K.box(L-0.02,hh*K.r(0.86,1.06),0.20,x+L/2,y+hh/2,s*(Z+out-0.08),{k:'stone',c:HC.stone,j:0.15,b:0.035});x+=L;}let z=-Z+0.1;while(z<Z-0.15){const L=Math.min(K.r(0.30,0.56),Z-0.1-z);K.box(0.20,hh*K.r(0.86,1.06),L-0.02,s*(X+out-0.08),y+hh/2,z+L/2,{k:'stone',c:HC.stone,j:0.15,b:0.035});z+=L;}}};
    ring(-0.04,0.36,0.10);
    /* かべ */K.box(w-0.06,h,d-0.06,0,h/2,0,{k:st===2?'brick':st===3?'plaster':'plaster',c:st===2?pkTone(0xa8644a,1,1):wc,b:0,j:0});
    if(st===1){const n=Math.round((h-0.3)/0.235),ph=(h-0.3)/n;for(let i=0;i<n;i++){const y=0.3+(i+0.5)*ph;for(const s of[-1,1]){K.box(w-0.02,ph+0.02,0.045,0,y,s*(Z-0.01),{k:'board',c:wc,rx:s*0.10,b:0.008,j:0.07});K.box(0.045,ph+0.02,d-0.02,s*(X-0.01),y,0,{k:'board',c:wc,rz:-s*0.10,b:0.008,j:0.07});}}}
    if(st===2){[-1,1].forEach(s=>K.box(w+0.02,0.10,0.06,0,h*0.93,s*(Z+0.0),{k:'stone',c:0xc8bda6}));}
    if(st===3){ring(0.30,0.32,0.05);ring(0.60,0.30,0.03);}
    /* 柱と 横木 */[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>K.box(0.21,h-0.02,0.21,a*(X-0.02),h/2,b*(Z-0.02),{c:tim,b:0.03}));[-1,1].forEach(s=>{K.box(w+0.12,0.17,0.13,0,h-0.09,s*(Z+0.0),{c:tim});K.box(0.13,0.17,d+0.1,s*(X+0.0),h-0.09,0,{c:tim});});
    if(st===0||st===3){[-1,1].forEach(s=>{K.box(w,0.13,0.09,0,0.40,s*Z,{c:tim});K.box(0.09,0.13,d,s*X,0.40,0,{c:tim});K.box(0.09,0.13,d,s*X,h*0.60,0,{c:tim,b:0.015});});if(st===0){[-1,1].forEach(s=>{const xi=0.78,xo=X-0.12,L=Math.hypot(0.42,h*0.30);K.box(0.10,h-0.5,0.07,s*xi,0.42+(h-0.5)/2,Z,{c:tim});K.box(w*0.5-xi,0.11,0.07,s*(xi+X)/2,h*0.88-0.05,Z,{c:tim});K.bar([s*(xo-0.40),0.45,Z+0.0],[s*xo,h*0.30,Z+0.0],0.05,4,{c:tim});
        [-1,1].forEach(b=>{K.box(0.08,h-0.5,0.09,s*X,0.42+(h-0.5)/2,b*d*0.20,{c:tim});K.bar([s*X,0.45,b*(Z-0.1)],[s*X,h*0.58,b*(d*0.22)],0.05,4,{c:tim});});K.bar([s*(X-0.1),0.45,-Z],[s*(X*0.45),h*0.86,-Z],0.05,4,{c:tim});});K.box(0.10,h-0.5,0.07,0,0.42+(h-0.5)/2,-Z,{c:tim});}}
    /* 窓・戸 */const fls=[[0xf06a86,0xffffff],[0xf2b83a,0xe86a4a],[0xb48ae0,0xffffff],[0xf08aa8,0xf2d05a]][seed%4];[-1,1].forEach(s=>hkWindow(K,s*wx,wy,Z,{sh:shc,sw,fl:fls,w:w<5.6?0.70:0.80,cur:seed%2?0xf0e6cc:0xe8c8c0}));
    const back=[-1,1];back.forEach(s=>hkWindow(K,s*wx,wy,-Z,{ry:Math.PI,sh:shc,sw,w:0.7}));if(d>3.4)[-1,1].forEach(s=>hkWindow(K,s*X,wy,0,{ry:s*Math.PI/2,sh:shc,sw:0.22,w:0.62,h:0.6}));
    hkDoor(K,Z-0.02,{c:o.door||[0x7a4e2c,0x4a6a5a,0x6a3c2a,0x5a5a72][seed%4],paint:seed%4===1||seed%4===3,eave:h>=2.75?rc:0});
    /* 屋根 */const ov=0.45,rh=d*0.45,run=Z+ov,len=w+ov*2,sl=rh/run,gy=h+0.0;
    [-1,1].forEach(e=>{const xx=e*(X-0.05),hz=Z,top=h+rh-ov*sl-0.03;const G=(V,c,k,sh)=>K.face(V,[1,0,0,0,0,1,0,0,0,0,1,0],[0,h,0],c,k,null,sh);G([[xx,h-0.05,-hz],[xx,h-0.05,hz],[xx,h+0.25,hz],[xx,top+0.42,0],[xx,h+0.25,-hz]],pkCol(st===1?wc:wc).map(v=>v*0.96),PKM.plaster+0.4,1);
      K.box(0.09,0.12,d*0.62,xx+e*0.02,h+rh*0.36,0,{c:tim});K.box(0.09,rh*0.62,0.12,xx+e*0.02,h+rh*0.32,0,{c:tim});K.lathe([[0.17,0],[0.17,0.05]],8,xx+e*0.05,h+rh*0.60,0,{rz:-e*Math.PI/2,k:'glass',c:0x4a6a84,b:0});K.lathe([[0.22,0],[0.22,0.07],[0.16,0.07],[0.16,0.0]],8,xx+e*0.03,h+rh*0.60,0,{rz:-e*Math.PI/2,c:tim,open:true,in:[2]});});
    hkRoof(K,len,run,rh+0.02,h,rc);hkGable(K,len,run,rh,h,tim);
    if(o.kind!=='center'&&o.kind!=='gym')hkChimney(K,w*0.28,h+rh*0.30,-d*0.15,h+rh+0.42);
    if(seed%3===0||o.ivy){hkIvy(K,X,Z*0.35,1,0,h*0.92,70);hkIvy(K,X-0.4,Z,0,1,h*0.55,34);}
    /* 雨どい */K.bar([-X-0.10,0.12,Z+0.10],[-X-0.10,h-0.05,Z+0.10],0.045,6,{k:'metal',c:0x6a6e72});K.bar([-X-0.10,h-0.05,Z+0.10],[-X-0.05,h+0.02,Z+0.38],0.045,6,{k:'metal',c:0x6a6e72});K.lathe([[0.06,0],[0.06,len-0.04]],6,-len/2+0.02,h-0.05,Z+ov+0.05,{rz:-Math.PI/2,k:'metal',c:0x6a6e72,b:0,bot:true});
  },seed);
  mk(geo,PROPM,0,0,0,g);g.userData.house={w,d,h,seed};return g;}

/* ---------- 看板：字は 前と 同じ 大きさ。板の 絵を 木目に ---------- */
function signTex(l1,l2,W,H,o){o=o||{};const c=document.createElement('canvas');c.width=W;c.height=H;c._l=[l1,l2];/* 点検の 道具が 矢印を 読む */const k=c.getContext('2d'),F=' "M PLUS Rounded 1c",sans-serif',n=o.rows||3;
  /* 字は 板の はばと 高さに おさまる いちばん 大きい 寸法。長い 名前は 自動で 小さくなる */
  const fit=(t,m)=>{k.font='800 100px'+F;const n0=(t.match(/[←→↑↓]/g)||[]).length,p=t.replace(/[←→↑↓]/g,''),q=k.measureText&&k.measureText(p),w=(q&&q.width>0?q.width:p.length*100)+n0*100;return Math.floor(Math.min(m,W*0.90/w*100));};
  const draw=()=>{let sd=(l1+l2).length*77+13;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};k.globalAlpha=1;if(o.city){k.fillStyle='#f6f8fa';k.fillRect(0,0,W,H);k.fillStyle='#2f6aa8';k.fillRect(0,0,W,H*0.07);k.fillRect(0,H*0.93,W,H*0.07);k.textAlign='center';k.textBaseline='middle';write();return;}k.fillStyle=o.bg||'#dcb884';k.fillRect(0,0,W,H);for(let i=0;i<n;i++){const y=i*H/n;k.globalAlpha=0.08+rn()*0.08;k.fillStyle=i%2?'#5a3a1c':'#f0d0a0';k.fillRect(0,y,W,H/n);k.globalAlpha=1;}
  for(let i=0;i<W*0.30;i++){const y=rn()*H,x=rn()*W,l=30+rn()*W*0.35;k.globalAlpha=0.05+rn()*0.09;k.strokeStyle=rn()<0.65?'#4a2c12':'#ffe6bc';k.lineWidth=0.8+rn()*1.6;k.beginPath();k.moveTo(x,y);k.bezierCurveTo(x+l*0.3,y+rn()*5-2.5,x+l*0.7,y+rn()*5-2.5,x+l,y+rn()*4-2);k.stroke();}
  k.globalAlpha=0.28;k.fillStyle='#2e1a0a';for(let i=1;i<n;i++)k.fillRect(0,i*H/n-1.2,W,2.4);
  const gr=k.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(40,22,8,.22)');gr.addColorStop(0.16,'rgba(40,22,8,0)');gr.addColorStop(0.86,'rgba(40,22,8,0)');gr.addColorStop(1,'rgba(40,22,8,.28)');k.globalAlpha=1;k.fillStyle=gr;k.fillRect(0,0,W,H);k.textAlign='center';k.textBaseline='middle';
write();};
  const write=()=>{/* 矢印は 書体に よって 細いので、太い 絵で 描く */const arrow=(ch,x,y,f)=>{const a={'→':0,'↓':1,'←':2,'↑':3}[ch]*Math.PI/2,h=f*0.40;k.save();k.translate(x,y);k.rotate(a);k.beginPath();[[-h,-h*0.34],[h*0.05,-h*0.34],[h*0.05,-h*0.92],[h*1.05,0],[h*0.05,h*0.92],[h*0.05,h*0.34],[-h,h*0.34]].forEach((p,i)=>i?k.lineTo(p[0],p[1]):k.moveTo(p[0],p[1]));k.closePath();k.fillStyle=o.city?'#d8452c':'#a8341c';k.fill();k.restore();};
  const T=(t,x,y,f)=>{k.font='800 '+f+'px'+F;if(/[←→↑↓]/.test(t)&&k.save&&k.rotate){const q=t.split(/([←→↑↓])/).filter(s=>s!==''),w=q.map(s=>/^[←→↑↓]$/.test(s)?f:(k.measureText(s)||{}).width||s.length*f),W0=w.reduce((a,b)=>a+b,0);let X=x-W0/2;q.forEach((s,i)=>{if(/^[←→↑↓]$/.test(s))arrow(s,X+w[i]/2,y,f);else if(s.trim())T(s,X+w[i]/2,y,f);X+=w[i];});return;}k.lineJoin='round';k.strokeStyle=o.city?'rgba(255,255,255,.9)':'rgba(255,236,200,.75)';k.lineWidth=f*0.12;k.strokeText&&k.strokeText(t,x,y);k.fillStyle=o.fg||(o.city?'#1c2a3c':'#241206');k.fillText(t,x,y);};
  const f1=fit(l1,H*(l2?0.48:0.56));T(l1,W/2,l2?H*0.36:H*0.52,f1);if(l2)T(l2,W/2,H*0.77,Math.min(f1*0.72,fit(l2,H*0.26)));};
  draw();const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
  /* 日本語の 書体は 字ごとに あとから とどく。とどいたら 描き直す（先に 描くと 別の 書体の ままに なる） */
  if(document.fonts&&document.fonts.load&&document.fonts.check){const f='800 40px'+F.split(',')[0],q=l1+(l2||'');try{if(!document.fonts.check(f,q))document.fonts.load(f,q).then(()=>{draw();t.needsUpdate=true;}).catch(()=>{});}catch(e){}}
  return t;}
const signM=t=>new THREE.MeshStandardMaterial({map:t,roughness:0.9});
const SIGN_RX=-0.46;/* 板を 上へ 向ける 角度：カメラは 斜め上から 見るので、まっすぐ 立てると 字が つぶれる */
function makeSign(l1,l2){const G0=new THREE.Group();G0.userData.sign=1;const ct=/^(conc|dark)$/.test(CITY_ON),g=new THREE.Group(),v=(l1.length*3+(l2||'').length)%3;
  if(CITY_ON==='sea')pkPut(g,'signKm',kmSignGeo,0,0,0);else if(ct)pkPut(g,'signC',citySignGeo,0,0,0);else pkPut(g,'sign'+v,K=>{[-0.66,0.66].forEach((x,i)=>{K.box(0.14,1.30,0.14,x,0.62,-0.17,{c:HC.tim,rz:K.r(-0.015,0.015),b:0.025});K.bar([x,0.42,-0.16],[x,0.80,0.12],0.035,4,{c:HC.old});for(let q=0;q<4;q++)K.rock(K.r(0.09,0.15),K.r(0.07,0.12),K.r(0.09,0.14),x+Math.cos(q*1.6+v)*0.16,0.03,-0.17+Math.sin(q*1.6+v)*0.15,{c:0x8d887a,j:0.15});});
    K.push(0,1.12,0,0,SIGN_RX);[-0.29,0,0.29].forEach(y=>K.box(1.90,0.285,0.075,0,y,-0.01,{c:0x8a6038,j:0.12}));[-1,1].forEach(s=>K.box(2.06,0.085,0.13,0,s*0.475,0,{c:HC.tim}));[-1,1].forEach(s=>{K.box(0.085,1.03,0.13,s*0.99,0,0,{c:HC.tim});[-1,1].forEach(q=>K.ball(0.030,s*0.99,q*0.475,0.070,{k:'metal',c:0x6a6c74,lo:1}));});K.pop();
    for(let i=0;i<9;i++){const s=i%2?1:-1;K.leaf(s*0.66+K.r(-0.24,0.24),0,-0.17+K.r(-0.16,0.2),K.r(0,6.28),K.r(0.9,1.4),K.r(0.16,0.32),0.045,{c:0x5a9a3c});}},0,0,0);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(1.88,0.86),signM(signTex(l1,l2,656,300,ct?{city:1}:{bg:CITY_ON==='sea'?'#d6e8ee':'#cfa468'})));f.position.set(0,1.12+0.034*Math.sin(-SIGN_RX),0.034*Math.cos(SIGN_RX));f.rotation.x=SIGN_RX;f.receiveShadow=true;g.add(f);g.scale.setScalar(1.18);G0.add(g);return G0;}

/* ---------- 街灯：台座・飾り輪・うで・ガラスの ランタン ---------- */
function lampPost(mp,x,z){if(CITY_ON==='onsen')return yhAndon(mp,x,z);if(CITY_ON==='wind')return tkLamp(mp,x,z);if(CITY_ON==='hana')return hnLamp(mp,x,z);if(CITY_ON==='aqua')return seLamp(mp,x,z);if(CITY_ON==='dragon')return boTorch(mp,x,z);if(/^(conc|dark)$/.test(CITY_ON))return cityLamp(mp,x,z);const g=new THREE.Group();pkPut(g,'lamp',K=>{const ir={k:'metal',c:0x2c3436,j:0.05};K.lathe([[0.24,0],[0.24,0.10],[0.17,0.16],[0.15,0.42],[0.17,0.46],[0.10,0.56]],8,0,0,0,ir);K.lathe([[0.062,0.5],[0.048,2.20]],8,0,0,0,ir);[0.95,1.75].forEach(y=>K.lathe([[0.055,-0.05],[0.085,0],[0.055,0.05]],8,0,y,0,ir));
    K.bar([-0.24,2.02,0],[0.24,2.02,0],0.018,5,ir);[-1,1].forEach(s=>K.ball(0.034,s*0.25,2.02,0,ir));K.lathe([[0.05,0],[0.15,0.10],[0.15,0.14]],6,0,2.18,0,ir);K.lathe([[0.115,0],[0.165,0.34]],6,0,2.32,0,{k:'glow',c:0xffd27a,open:true});for(let i=0;i<6;i++){const a=i/6*6.283;K.bar([Math.cos(a)*0.12,2.31,Math.sin(a)*0.12],[Math.cos(a)*0.172,2.67,Math.sin(a)*0.172],0.012,3,ir);}
    K.lathe([[0.23,0],[0.20,0.04],[0.10,0.16],[0.05,0.19],[0.045,0.24],[0.0,0.32]],6,0,2.66,0,ir);},0,0,0);g.position.set(x,0,z);mp.g.add(g);mp.circles.push([x,z,0.2]);return g;}
/* ---------- ベンチ：鋳物の 足・板ばり ---------- */
function bench(mp,x,z,ry){const g=new THREE.Group();pkPut(g,'bench'+(Math.round(x*3+z)&1),K=>{const ir={k:'metal',c:0x2f3a3a,j:0.05};[-0.70,0.70].forEach(s=>{K.bar([s,0.0,0.24],[s,0.43,0.17],0.030,5,ir);K.bar([s,0.0,-0.28],[s,0.43,-0.16],0.030,5,ir);K.bar([s,0.41,0.24],[s,0.41,-0.20],0.026,5,ir);K.bar([s,0.42,-0.17],[s,0.97,-0.33],0.028,5,ir);K.bar([s,0.64,0.23],[s,0.67,-0.22],0.024,5,ir);K.bar([s,0.42,0.22],[s,0.64,0.23],0.020,5,ir);K.ball(0.042,s,0.64,0.25,ir);K.bar([s,0.18,0.20],[s,0.24,-0.21],0.016,4,ir);[0.24,-0.28].forEach(q=>K.box(0.07,0.03,0.10,s,0.015,q,ir));});K.bar([-0.7,0.21,0],[0.7,0.21,0],0.014,4,ir);
    for(let i=0;i<4;i++)K.box(1.66,0.045,0.105,0,0.455,0.19-i*0.118,{c:0x96683c,j:0.13,b:0.014});for(let i=0;i<3;i++)K.box(1.66,0.115,0.04,0,0.60+i*0.145,-0.215-i*0.040,{c:0x96683c,j:0.13,rx:-0.28,b:0.014});},0,0,0);
  g.position.set(x,0,z);g.rotation.y=ry||0;mp.g.add(g);const ns=Math.abs(Math.sin(ry||0))>0.5;mp.blocks.push(ns?[x-0.3,x+0.3,z-0.85,z+0.85]:[x-0.85,x+0.85,z-0.3,z+0.3]);return g;}
/* ---------- 花だん：レンガの ふち・土の もりあがり・葉つきの 花。wilt／revive は 花屋の 水やり ---------- */
function flowerBed(mp,r,cols){const w=r[1]-r[0],d=r[3]-r[2],cx=(r[0]+r[1])/2,cz=(r[2]+r[3])/2,g=new THREE.Group(),sd=Math.abs(Math.round(cx*131+cz*17))+3;g.position.set(cx,0,cz);mp.g.add(g);
  const K=new PK(sd);const row=(x0,x1,z,vert)=>{for(let q=0;q<2;q++){let x=x0;const L0=0.30;if(q)K.box(vert?0.17:0.15,0.13,vert?0.17:0.15,vert?z:x0+0.07,0.20,vert?x0+0.07:z,{k:'stone',c:0xa8674c,j:0.16,b:0.018}),x+=0.15;while(x<x1-0.04){const L=Math.min(L0,x1-x);const p=x+L/2;K.box(vert?0.16:L-0.015,0.125,vert?L-0.015:0.16,vert?z:p,0.068+q*0.13,vert?p:z,{k:'stone',c:0xa8674c,j:0.18,b:0.018});x+=L;}}};
  row(-w/2,w/2,-d/2+0.08);row(-w/2,w/2,d/2-0.08);row(-d/2+0.16,d/2-0.16,-w/2+0.08,1);row(-d/2+0.16,d/2-0.16,w/2-0.08,1);
  /* 土 */const nx=Math.max(3,Math.round(w/0.3)),nz=Math.max(3,Math.round(d/0.3)),H=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const e=i===0||j===0||i===nx||j===nz;H.push(e?0.17:0.23+K.r(0,0.055));}const X=i=>-w/2+0.12+i*(w-0.24)/nx,Zz=j=>-d/2+0.12+j*(d-0.24)/nz,hc=pkCol(0x5a3c24),I=[1,0,0,0,0,1,0,0,0,0,1,0];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=(a,b)=>[X(a),H[b*(nx+1)+a],Zz(b)];const c=hc.map(v=>v*K.r(0.8,1.15)),kw=PKM.earth+0.3;K.face([q(i,j),q(i+1,j),q(i+1,j+1)],I,[0,-9,0],c,kw);K.face([q(i,j),q(i+1,j+1),q(i,j+1)],I,[0,-9,0],c,kw);}K.mesh(g);
  /* 花（生きいき・しおれの 2とおり。しおれは つかう ときだけ 作る） */
  const plants=(wilt)=>{const F=new PK(sd+9),n=Math.floor(w*d*8);for(let i=0;i<n;i++){const u=(i*0.61803)%1,v=(i+0.5)/n,x=(u-0.5)*(w-0.5)+F.r(-0.05,0.05),z=(v-0.5)*(d-0.5)+F.r(-0.05,0.05),c=cols[(Math.floor(u*cols.length*0.999)+(F.rn()<0.15?1:0))%cols.length];if(wilt){F.leaf(x,0.24,z,F.r(0,6.28),0.35,0.22,0.08,{c:0x8a7a48});F.flower(x,0.23,z,F.r(0.10,0.16),0.075,0x9a8460,{g:0x7a7040,lv:2});}
      else{const h=F.r(0.20,0.36);for(let q=0;q<3;q++)F.leaf(x,0.23,z,F.r(0,6.28),F.r(0.5,1.0),F.r(0.16,0.28),0.09,{c:[0x4c8a34,0x5a9a3c,0x3f7a30][q]});F.flower(x,0.23,z,h,F.r(0.085,0.115),c,{lv:1});}}return F.mesh(g,0,0,0,0,PROPSWAY);};
  const live=plants(false);let dead=null;mp.blocks.push(r);return {r,wilt(){if(!dead)dead=plants(true);dead.visible=true;live.visible=false;},revive(){if(dead)dead.visible=false;live.visible=true;}};}

/* ---------- 柵：先の とがった くいと、少し ずれた 横木（近くの ものを まとめて 描く） ---------- */
function fenceLine(mp,x0,z0,x1,z1,y){(mp.fl=mp.fl||[]).push([x0,z0,x1,z1,y||0]);}
function finishFences(mp,m){if(!mp.fl)return;const c=m&&m.color?m.color.clone().multiplyScalar(0.86):0x8a6440,ch={};for(const [x0,z0,x1,z1,y] of mp.fl){const L=Math.hypot(x1-x0,z1-z0),parts=Math.max(1,Math.ceil(L/14));for(let p=0;p<parts;p++){const a=p/parts,b=(p+1)/parts,q=[x0+(x1-x0)*a,z0+(z1-z0)*a,x0+(x1-x0)*b,z0+(z1-z0)*b,y,p===0];const k=Math.floor((q[0]+q[2])/32)+','+Math.floor((q[1]+q[3])/32);(ch[k]=ch[k]||[]).push(q);}}mp.fl=null;
  Object.values(ch).forEach((list,ci)=>{const K=new PK(Math.abs(Math.round(list[0][0]*37+list[0][1]*91))+5);const X0=list[0][0],Z0=list[0][1];for(const [x0,z0,x1,z1,y,first] of list){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.4)),ry=Math.atan2(x1-x0,z1-z0);K.push(x0-X0,y,z0-Z0,ry);for(let i=first?0:1;i<=n;i++){const z=i*L/n,h=K.r(0.84,0.95);K.box(0.13,h,0.13,0,h/2-0.02,z,{c,j:0.14,b:0.022,rx:K.r(-0.03,0.03),rz:K.r(-0.03,0.03)});K.lathe([[0.092,0],[0,0.09]],4,0,h-0.02,z,{c,j:0.1,ry:Math.PI/4});}
      for(let i=0;i<n;i++)[0.36,0.68].forEach((h,q)=>K.box(0.05,0.10,L/n+0.10,0.075*(q?1:1),h+K.r(-0.02,0.02),(i+0.5)*L/n,{c,j:0.15,g:'z',b:0.015,rx:K.r(-0.018,0.018)}));K.pop();}K.mesh(mp.g,X0,0,Z0);});}

/* ---------- 門：石の 台・太い 柱・かわら屋根・つりランタン ---------- */
function entranceGate(mp,x,z,ry,a1,b1,a2,b2){const g=new THREE.Group(),ct=/^(conc|dark|aqua)$/.test(CITY_ON);if(ct)pkPut(g,'gateC',cityGateGeo,0,0,0);else pkPut(g,'gate',K=>{const c=0x7a4e2c;[-2.3,2.3].forEach(s=>{K.box(0.66,0.30,0.66,s,0.15,0,{k:'stone',c:0x9a9486,b:0.05});K.box(0.52,0.16,0.52,s,0.38,0,{k:'stone',c:0xa8a294,b:0.04});K.box(0.33,3.2,0.33,s,2.0,0,{c,b:0.045});[0.72,2.55].forEach(y=>K.box(0.37,0.07,0.37,s,y,0,{k:'metal',c:0x3a3c42,b:0.01}));
      [-1,1].forEach(q=>K.bar([s,2.62,0],[s+q*0.62,3.46,0],0.055,4,{c:0x5e3a1e}));for(let q=0;q<5;q++)K.rock(K.r(0.10,0.18),K.r(0.08,0.14),K.r(0.10,0.17),s+Math.cos(q*1.3+s)*0.42,0.03,Math.sin(q*1.3+s)*0.42,{c:0x8d887a,j:0.15});
      /* ランタン */[1,-1].forEach(f=>{const Z=f*0.34;K.bar([s,2.95,f*0.12],[s,2.95,Z],0.022,4,{k:'metal',c:HC.iron});K.bar([s,2.95,Z],[s,2.82,Z],0.010,3,{k:'metal',c:HC.iron});K.lathe([[0.03,0],[0.13,-0.06]].reverse(),6,s,2.82,Z,{k:'metal',c:HC.iron});K.lathe([[0.085,0],[0.105,0.22]],6,s,2.53,Z,{k:'glow',c:0xffc766,open:true});K.lathe([[0.05,-0.05],[0.10,0]],6,s,2.53,Z,{k:'metal',c:HC.iron,bot:true});});});
    K.box(5.5,0.26,0.30,0,3.56,0,{c:0x5e3a1e,b:0.04});[-1.0,1.0].forEach(s=>K.bar([s*1.3,3.50,0.0],[s*1.3,3.14,0],0.02,4,{k:'metal',c:HC.iron}));
    hkRoof(K,6.1,0.50,0.34,3.74,0x5a6a78);hkGable(K,6.1,0.50,0.34,3.74,0x5e3a1e);
    /* 板の わく */[2.06,3.14].forEach(y=>K.box(3.56,0.12,0.24,0,y,0,{c:0x5e3a1e}));[-1,1].forEach(s=>K.box(0.12,1.16,0.24,s*1.73,2.60,0,{c:0x5e3a1e}));K.box(3.4,1.02,0.14,0,2.60,0,{c:HC.wood,b:0});},0,0,0);
  const board=(t1,t2,f)=>{if(!t1)return;const p=new THREE.Mesh(new THREE.PlaneGeometry(3.36,0.98),signM(signTex(t1,t2,704,206,ct?{city:1}:{bg:'#e6d3ab'})));p.position.set(0,2.60,f*0.078);if(f<0)p.rotation.y=Math.PI;p.receiveShadow=true;g.add(p);};if(Math.abs(Math.sin(ry||0))>0.5){board(a1,b1,-1);board(a2,b2,1);}else{board(a1,b1,1);board(a2,b2,-1);}
  /* 東西の 門は 板が 横を 向いて カメラから 読めない。門の 北わきに、矢印の 看板を カメラへ 向けて 立てる。東西の 門は a＝この先の 名前、b＝今いる 所の 名前（外がわの 板）*/
  if(Math.abs(Math.sin(ry||0))>0.5&&mp.bounds){const out=Math.sin(ry)>0?1:-1,X=x-out*2.1,Z=z-3.8,q=makeSign(out>0?a1+' →':'← '+a1,b1||'');q.position.set(X,0,Z);mp.g.add(q);mp.blocks.push([X-1.0,X+1.0,Z-0.3,Z+0.3]);mp.inter.push({x:X,z:Z+0.6,fz:Z,r:1.3,act:()=>say(['看板に 書いてある。','「'+(out>0?a1+' →':'← '+a1)+'」'+(b1?' '+b1:'')])});}
  g.position.set(x,0,z);g.rotation.y=ry||0;if(Math.abs(Math.sin(ry||0))<0.5)g.userData.sign=2;mp.g.add(g);const c=Math.cos(ry||0),s=Math.sin(ry||0);[-2.3,2.3].forEach(o=>mp.circles.push([x+o*c,z-o*s,0.32]));
  // 門の名前の板に木がかぶらないよう、門のまわり（横に4.6・前後に3）には木を植えない（2026-12-07）。門より後に植える木に効く
  {const hx=4.6*Math.abs(c)+3*Math.abs(s),hz=4.6*Math.abs(s)+3*Math.abs(c);(mp.clear=mp.clear||[]).push([x-hx,x+hx,z-hz,z+hz]);}return g;}
