"""ストーリー管理ツール（storytool.html）用に、ゲームのコードから台本（say の会話・choose の選択肢）とフラグを集める。
build_game.py から呼ばれ、dist/game/js/story_index.js を書き出す。ゲームのコードを直せば、ツールにもそのまま反映される。
動きのある文（名前などが入るところ）は「〈…〉」で表す。"""
import os,re,json
AREA={'areas/village.js':'とよっちょむら・1ばんどうろ','areas/route1.js':'1ばんどうろ','areas/hanasaki.js':'ハナサキタウン','areas/homes.js':'民家',
  'areas/route2.js':'2ばんどうろ','areas/forest.js':'まよいのもり','areas/seseragi.js':'3ばんどうろ・セセラギシティ','areas/beach.js':'セセラギビーチ',
  'areas/side.js':'お願いごと（各地の サブミッション）','quests.js':'お願いごとの しくみ',
  'areas/shumaku.js':'終章（深海の 遺跡・マウントフジ・エンディング）','areas/fuji_movie.js':'終章 ムービー','areas/sorry_movie.js':'クリアの あと ムービー（父さんが 村の みんなに あやまる）','areas/ruins_movie.js':'深海の遺跡 ムービー（さざなみの目覚め）','areas/mask_movie.js':'山頂 ムービー（仮面が外れる）','areas/anokata_movie.js':'山頂 ムービー（あの方）','areas/ending_movie.js':'エンディング ムービー（帰宅・スタッフロール・ごはん）','areas/tower_movie.js':'ブラックタワー屋上 ムービー','areas/yuno_movie.js':'ユノハマ ムービー（ミネゾーウ飛来）','areas/raid_movie.js':'村の襲撃 ムービー','areas/route7_movie.js':'7ばんどうろ ムービー（……テルイ。）','areas/kurofuku.js':'黒服の集団のイベント・ブラックタワー','story.js':'物語のイベント（家・長老・門番など）','title.js':'オープニング・タイトル','trainers.js':'トレーナー','field.js':'フィールド','items.js':'どうぐ','menu.js':'メニュー',
  'battle_flow.js':'バトル','follower.js':'連れ歩き','world.js':'共通（町の部品）'}
ORDER=['title.js','story.js','areas/village.js','areas/route1.js','areas/hanasaki.js','areas/route2.js','areas/forest.js','areas/seseragi.js','areas/beach.js','areas/homes.js','trainers.js','field.js','follower.js','items.js','menu.js','battle_flow.js','world.js']
SKIP={'dev.js','maptool.js','storytool.js','story_plan.js','story_index.js','scenes.js'}
def scan_str(s,i):
  q=s[i];j=i+1;out=[]
  while j<len(s):
    c=s[j]
    if c=='\\':out.append(s[j+1] if j+1<len(s) else '');j+=2;continue
    if c==q:return ''.join(out),j+1
    if q=='`' and c=='$' and s[j+1:j+2]=='{':
      d=0
      while j<len(s):
        if s[j]=='{':d+=1
        elif s[j]=='}':
          d-=1
          if d==0:break
        j+=1
      out.append('〈…〉');j+=1;continue
    out.append(c);j+=1
  return ''.join(out),j
def match_close(s,i):
  """s[i] が ( [ { のとき、対応する閉じかっこの位置"""
  d=0;j=i
  while j<len(s):
    c=s[j]
    if c in'\'"`':_,j=scan_str(s,j);continue
    if c in'([{':d+=1
    elif c in')]}':
      d-=1
      if d==0:return j
    j+=1
  return -1
def split_top(s):
  parts=[];d=0;st=0;j=0
  while j<len(s):
    c=s[j]
    if c in'\'"`':_,j=scan_str(s,j);continue
    if c in'([{':d+=1
    elif c in')]}':d-=1
    elif c==','and d==0:parts.append(s[st:j]);st=j+1
    j+=1
  parts.append(s[st:]);return [p for p in (x.strip() for x in parts) if p]
def render(expr):
  """式を表示用の文字列に。文字列の部分はそのまま、それ以外は〈…〉"""
  out=[];j=0;other=False
  while j<len(expr):
    c=expr[j]
    if c in'\'"`':
      if other:out.append('〈…〉');other=False
      t,j=scan_str(expr,j);out.append(t);continue
    if not c.isspace() and c not in'+':other=True
    j+=1
  if other:out.append('〈…〉')
  t=''.join(out)
  t=re.sub(r'(〈…〉)+','〈…〉',t)
  return t
# 関数名などを、ツールで読みやすい名前に（書いていないものはそのまま）
CTX_NAME={'fmFather':'ムービー：父さんの最後','fmRescue':'ムービー：笛と三神','fmVoid':'ムービー：闇の中','startGame':'ゲーム開始（朝の家）','momTalk':'ママに話しかけたとき','elderTalk':'長老に話しかけたとき','guardTalk':'門番に話しかけたとき','blockExit':'相棒なしで村を出ようとしたとき',
  'pickStarter':'相棒を選ぶ','rivalBargeIn':'タツヤ乱入','forestTatsuya':'タツヤ戦（まよいのもり）','forestUppy':'森の神ウッピー','forestTablet':'森の石碑','buildHisuiHollow':'ヒスイコの洞',
  'buildSesOld':'セセラギの古い家','buildSesGym':'セセラギジム','beachFish':'釣り','hmGive':'どうぐをもらう','npcTrade':'交換','flowerBedAct':'花壇の水やり','showFieldDrops':'落とし物',
  'startBattle':'バトル開始','hs_iwai':'ジムリーダー イワイ','sg_shizuku':'ジムリーダー シズク','trainerTalk':'トレーナーに話しかけたとき'}
CTX=re.compile(r'(?:async\s+)?function\s+(\w+)\s*\(|(\w+)\.onTalk\s*=|mp\.inter\.push\(\{x:\s*([-\d.]+)\s*,\s*z:\s*([-\d.]+)|(\w+):\{cls:')
def context(s,pos):
  best=None
  for m in CTX.finditer(s,max(0,pos-6000),pos):best=m
  if not best:return ''
  if best.group(1):return CTX_NAME.get(best.group(1),best.group(1))
  if best.group(2):return best.group(2)+' に話しかけたとき'
  if best.group(3):return '調べたとき（'+best.group(3)+', '+best.group(4)+'）'
  return CTX_NAME.get(best.group(5),best.group(5))
def speaker(s,arg,pos):
  if not arg:return ''
  a=arg.strip()
  if a[0] in'\'"`':return render(a)
  if re.fullmatch(r'\w+',a):
    m=None
    for m2 in re.finditer(r'\b'+re.escape(a)+r"\s*=\s*'([^']*)'",s[max(0,pos-4000):pos]):m=m2
    if m:return m.group(1)
  return render(a)
def collect(game):
  js=os.path.join(game,'js');files=[]
  for root,_,fs in os.walk(js):
    for f in fs:
      if f.endswith('.js'):
        rel=os.path.relpath(os.path.join(root,f),js).replace(os.sep,'/')
        if rel not in SKIP and not rel.startswith('fx'):files.append(rel)
  files.sort(key=lambda r:(ORDER.index(r) if r in ORDER else 99,r))
  blocks=[];flags={}
  for rel in files:
    s=open(os.path.join(js,rel),encoding='utf-8').read()
    for m in re.finditer(r"\b(?:(say|choose)|kfSay)\((?:\s*[\w.]+\s*,\s*'\w*'\s*,)?\s*\[",s):
      kind=m.group(1) or 'say';po=m.end()-1;close=match_close(s,po)
      if close<0:continue
      elems=[render(e) for e in split_top(s[po+1:close])]
      elems=[e for e in elems if e and e!='〈…〉']
      if not elems:continue
      call_close=match_close(s,s.index('(',m.start()))
      rest=split_top(s[close+1:call_close]) if call_close>close else []
      line=s.count('\n',0,m.start())+1
      blocks.append({'f':rel,'a':AREA.get(rel,rel),'c':context(s,m.start()),'k':kind,'w':speaker(s,rest[0] if (rest and kind=='say') else '',m.start()),'l':elems,'n':line})
    # ムービーの字幕：cineCap(名前,'せりふ',…)
    for m in re.finditer(r"\bcineCap\(\s*('[^']*'|\w+)\s*,\s*('(?:[^'\\]|\\.)*')",s):
      l=render(m.group(2).replace(chr(92)+'n',''))
      if l:blocks.append({'f':rel,'a':AREA.get(rel,rel),'c':context(s,m.start()),'k':'say','w':speaker(s,m.group(1),m.start()),'l':[l],'n':s.count('\n',0,m.start())+1})
    if rel.startswith('areas/') or rel in('story.js','field.js','items.js','trainers.js','title.js','menu.js','battle_flow.js','follower.js'):
      for fm in re.finditer(r'(?:\bF|G\.flags)\.([a-zA-Z_]\w*)',s):
        k=fm.group(1)
        if k in('hasOwnProperty',):continue
        flags.setdefault(k,set()).add(AREA.get(rel,rel))
  return blocks,{k:sorted(v) for k,v in sorted(flags.items())}
def write(game,out):
  blocks,flags=collect(game)
  data={'blocks':blocks,'flags':flags}
  with open(out,'w',encoding='utf-8') as f:
    f.write('// story_index：ビルド時に tools/story_index.py がゲームのコードから自動で作る（手で書きかえない）\nconst STORY_INDEX='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
  return len(blocks),len(flags)
if __name__=='__main__':
  import sys;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
  print(write(os.path.join(R,'game'),sys.argv[1] if len(sys.argv)>1 else '/tmp/story_index.js'))
