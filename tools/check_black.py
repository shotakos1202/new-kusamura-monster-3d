"""暗転（画面が 黒い）のまま 会話・選択肢・話の おわりに なる 所が ないか、コードの 並びで 調べる（2026-12-31 ヴォイドレムの あと 戻らない 不具合から）。
fade(1) の あと、fade(0) や goMap（自分で 明るくする）より 先に say / kfSay / choose / qEnd などが 来たら NG。
使い方: python3 tools/check_black.py"""
import re,glob,os,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T=re.compile(r"(?<![\w.$])(?:(fade|cF)\((\d)\)|(goMap)\(([^()]*(?:\([^()]*\))?[^()]*)\)|(say|kfSay|choose|qEnd|qPay|kfEnd|fsJoin|startBattle|kfBattle|trainerBattle)\(|(style\.opacity=1)|(async function|=async\(|async [a-z]+=>|async\())")
# わざと 黒い 画面で 話す 所（会話の 枠は 黒より 手前に 出る）
OK={('areas/hotel.js','ふと、目が さめた')}
ng=[];n=0
for f in sorted(glob.glob(os.path.join(R,'game/js/**/*.js'),recursive=True)):
    b=os.path.relpath(f,os.path.join(R,'game/js'));s=open(f,encoding='utf-8').read();bk=0
    for m in T.finditer(s):
        n+=1
        if m.group(1):bk=m.group(2)=='1'
        elif m.group(3):
            if not m.group(4).rstrip().endswith('true'):bk=0
        elif m.group(6):
            if 'fade' in s[max(0,m.start()-14):m.start()]:bk=1
        elif m.group(7):bk=0 if 'function' in m.group(7) else bk
        elif bk:
            k=m.group(5);after=s[m.end():m.end()+70].replace('\n',' ')
            if k in('startBattle','kfBattle','trainerBattle'):bk=0;continue
            if k=='kfEnd' and re.match(r"\);G\.mode='trans';",after):continue
            if any(b==a and w in after for a,w in OK):continue
            ng.append('%s:%d %s(%s'%(b,s.count('\n',0,m.start())+1,k,after))
rd=lambda p:open(os.path.join(R,p),encoding='utf-8').read()
def ck(c,t):
    if not c:ng.append(t)
ck("else{/*" in rd('game/js/battle_flow.js') and "await fade(0);G.mode='field';" in rd('game/js/battle_flow.js'),'戦いの あと、明るく なる 前に 歩ける 状態に している（同じ イベントが 二重に はじまる）')
ck('mp.kzRun' in rd('game/js/areas/kurofuku.js'),'kfZone の 話が 二重に はじまる')
z=rd('game/index.html');zi=lambda i:int(re.search(r'#%s\{position:fixed;[^}]*z-index:(\d+)'%i,z).group(1))
ck(min(zi('dlg'),zi('choice'),zi('toast'))>zi('fade'),'会話・選択肢・お知らせが 黒い 画面の 下に かくれる')
for q in ng:print('NG ',q)
print('暗転の 点検：%d か所、問題 %d件'%(n,len(ng)));sys.exit(1 if ng else 0)
