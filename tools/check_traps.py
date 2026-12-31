"""落ちたら 出られない 場所（段の すき間 など）が ないか、ぜんぶの マップを 0.2m きざみで 調べる。
入口から 歩く・ジャンプ・落ちる・はしご・はねる キノコで 行ける 所を 全部 たどり、そこから 出口へ もどれない 所を 出す。
使い方: python3 tools/build_game.py && python3 tools/check_traps.py [マップ名 …]（1つも なければ 終了コード 0）"""
import asyncio,sys,subprocess,os,json
from playwright.async_api import async_playwright
TH=open('/tmp/th/build/three.min.js').read()
INIT=r"""(async()=>{await DATA_READY;localStorage.clear();G.team=[newMon('hinokon',12)];G.party=G.team[0];G.flags.starter='hinokon';document.getElementById('title').style.display='none';window.fieldUpdate=()=>{};return Object.keys(BUILD);})()"""
ONE=r"""(async(name)=>{let mp;try{mp=BUILD[name]();}catch(e){return{name,err:String(e).slice(0,120)};}
G.map=mp;G.mapName=name;const S=0.2,A=mp.areas||[mp.bounds];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;A.forEach(b=>{x0=Math.min(x0,b[0]);x1=Math.max(x1,b[1]);z0=Math.min(z0,b[2]);z1=Math.max(z1,b[3]);});
x0-=3;x1+=3;z0-=3;z1+=3;const nx=Math.ceil((x1-x0)/S),nz=Math.ceil((z1-z0)/S);if(nx*nz>9e6)return{name,err:'広すぎ '+nx+'x'+nz};
const npc=mp.npcs;mp.npcs=[];const ok=new Uint8Array(nx*nz),h=new Float32Array(nx*nz),q=[];
for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const x=x0+i*S,z=z0+k*S,c=k*nx+i;if(walkable(x,z,player)){ok[c]=1;h[c]=isWater(x,z)?0:groundAt(x,z);}}
mp.npcs=npc;const id=(x,z)=>{const i=Math.round((x-x0)/S),k=Math.round((z-z0)/S);return i<0||k<0||i>=nx||k>=nz?-1:k*nx+i;};
const UP=mp.noJump?0.42:1.6,N=[1,-1,nx,-nx];const inR2=(r,c)=>{const x=x0+(c%nx)*S,z=z0+((c/nx)|0)*S;return x>=r[0]-0.1&&x<=r[1]+0.1&&z>=r[2]-0.1&&z<=r[3]+0.1;};
const lift=new Float32Array(nx*nz);(mp.ladders||[]).forEach(l=>{for(let c=0;c<nx*nz;c++)if(ok[c]&&inR2(l.r,c))lift[c]=Math.max(lift[c],l.top||9);});(mp.bouncers||[]).forEach(b=>{const v=b.v||12.5;for(let c=0;c<nx*nz;c++){const x=x0+(c%nx)*S,z=z0+((c/nx)|0)*S;if(ok[c]&&Math.hypot(x-b.c[0],z-b.c[1])<b.c[2]+2.5)lift[c]=Math.max(lift[c],b.top+v*v/40);}});
const can=(a,b)=>ok[a]&&ok[b]&&h[b]<=Math.max(h[a]+UP,lift[a]);
const seeds=[];Object.values(mp.spawns||{}).forEach(s=>{const c=id(s[0],s[1]);if(c>=0&&ok[c])seeds.push(c);});const ex=[...seeds];mp.triggers.forEach(t=>{for(let x=t.r[0];x<=t.r[1]+.01;x+=S)for(let z=t.r[2];z<=t.r[3]+.01;z+=S){const c=id(x,z);if(c>=0&&ok[c])ex.push(c);}});
const run=(st,f)=>{const m=new Uint8Array(nx*nz),Q=[];st.forEach(c=>{if(!m[c]){m[c]=1;Q.push(c);}});while(Q.length){const c=Q.pop(),i=c%nx;for(const d of N){const e=c+d;if(e<0||e>=nx*nz||(d===1&&i===nx-1)||(d===-1&&i===0)||m[e]||!f(c,e))continue;m[e]=1;Q.push(e);}}return m;};
const R=run(seeds,(a,b)=>can(a,b)),B=run(ex,(a,b)=>can(b,a));const seen=new Uint8Array(nx*nz),out=[];
for(let c=0;c<nx*nz;c++)if(R[c]&&!B[c]&&!seen[c]){const Q=[c];seen[c]=1;let n=0,sx=0,sz=0;while(Q.length){const a=Q.pop();n++;sx+=x0+(a%nx)*S;sz+=z0+((a/nx)|0)*S;for(const d of N){const e=a+d;if(e>=0&&e<nx*nz&&!seen[e]&&R[e]&&!B[e]){seen[e]=1;Q.push(e);}}}out.push([+(sx/n).toFixed(1),+(sz/n).toFixed(1),n,+h[c].toFixed(2)]);}
try{mp.g.traverse(o=>{if(o.geometry&&o.isInstancedMesh)o.dispose&&o.dispose();});}catch(e){}
return{name,seeds:seeds.length,reach:R.reduce((a,b)=>a+b,0),out};})"""
async def main():
  root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));srv=subprocess.Popen([sys.executable,'-m','http.server','8797'],cwd=root+'/dist/game',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);bad=0
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
      async def page():
        pg=await b.new_page(service_workers='block',viewport={'width':200,'height':150});await pg.route('**/three.min.js',lambda r:r.fulfill(body=TH,content_type='application/javascript'));await pg.route('**/*google*/**',lambda r:r.abort())
        await pg.goto('http://localhost:8797/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(2500);return pg,await pg.evaluate(INIT)
      pg,names=await page();want=sys.argv[1:] or names;k=0
      for n in want:
        k+=1
        if k%25==0:await pg.close();pg,_=await page()
        try:r=await asyncio.wait_for(pg.evaluate(ONE+'('+json.dumps(n)+')'),90)
        except Exception as e:
          print('？',n,str(e)[:90]);await pg.close();pg,_=await page();continue
        if r.get('err'):print('？',n,r['err']);continue
        if not r['seeds']:print('？',n,'入口が 見つからない')
        for x,z,c,y in r['out']:bad+=1;print('NG',n,'x',x,'z',z,'広さ %.2fm2'%(c*.04),'高さ',y)
      print('マップ',len(want),'出られない 場所',bad);await b.close()
  finally:srv.terminate()
  return bad
if __name__=='__main__':sys.exit(1 if asyncio.run(main()) else 0)
