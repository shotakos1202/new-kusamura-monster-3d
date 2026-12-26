# くさモン3D の BGM の 楽譜（すべて オリジナル・2026-12-22 作曲）
# 書き方：1小節ごとに | で 区切る。「音名オクターブ:拍数」。拍数を 省くと 直前と 同じ。R は 休み。
# 主題（くさむらのテーマ）：ソ・ド・レ・ミ と 上がる 形。タイトル・1ばんどうろ・三神・マウントフジ などに 姿を 変えて 出てくる
S={}
def song(name,title,bpm,beats,chA,mA,chB,mB,lay,form='A1 A2 B3 A4',rev=0.22,**k):S[name]=dict(title=title,bpm=bpm,beats=beats,A=(chA,mA),B=(chB,mB),lay=lay,form=form,rev=rev,**k)
# 層：(楽器, 弾き方, 音量, 左右 -1〜1, 出る場面1〜4, 音域の ずらし)

song('title','くさむらの朝（メインテーマ）',92,4,
 'D|G|A|D/F#|G A|F#m Bm|Em7 A7|D',
 'F#5:1.5 E5:.5 E5 D5 A4:1|B4:1.5 D5:.5 D5:1 C#5:.5 D5|E5:1.5 F#5:.5 G5:1 F#5:.5 E5|F#5:2.5 A4:.5 D5 E5|G5:1.5 F#5:.5 E5:1 C#5|A5:1.5 F#5:.5 D5:1 F#5|G5:1 F#5:.5 E5 C#5:1 E5|D5:2.5 A4:.5 D5 E5',
 'D|Em|F#m Bm|A|G|D/F#|Em G|A7sus A7',
 'A5:1.5 B5:.5 A5:1 F#5|G5:1.5 A5:.5 G5:1 E5|F#5:1.5 G5:.5 F#5 E5 D5:1|C#5:1 D5 E5:2|B5:1.5 A5:.5 G5 A5 B5:1|A5:1.5 G5:.5 F#5 E5 D5:1|E5:1 F#5 G5 B5|A5:2.5 A4:.5 D5 E5',
 [('flute','mel',96,-.1,'1',0),('oboe','mel',62,.2,'2',0),('violins','mel',92,-.25,'234',0),('horn','cnt',74,.3,'234',0),('trumpet','mel',66,.15,'4',0),('strings','pad',62,0,'1234',0),('harp','arp8',70,-.45,'123',0),('harp','arp16',58,-.45,'4',0),('cello','bass:x.......x.......',84,.2,'12',0),('contrabass','bass:x...x...x...x...',84,.1,'34',0),('choir','pad',46,0,'34',0),('glock','mel',34,.5,'4',12),('timpani','timp',70,.1,'34',0),('kit','dr:orch',66,0,'34',0)],form='A1 A2 B3 A4 B3 A4',rev=.34)

song('village','とよっちょむら',104,4,
 'F|Dm7|Bb|C7|F/A|Bb|Gm7 C7|F',
 'C5:1 F5:.5 G5 A5:1 G5:.5 F5|D5:1.5 F5:.5 A5:1 F5|Bb4:.5 D5 F5 D5 G5:1 F5|E5:1.5 D5:.5 C5:2|C5:1 F5:.5 G5 A5:1 C6|D6:1.5 C6:.5 A5 F5 G5:1|Bb5:.5 A5 G5 F5 E5 G5 C5 E5|F5:3 R:1',
 'Bb|C|Am7|D7|Gm|Bbm6|F/C Gm7|C7sus C7',
 'D6:1 C6:.5 Bb5 F5:1 D5|E5:1 G5 C6:1.5 Bb5:.5|A5:1 G5:.5 E5 C5:1 E5|F#5:1 A5 D6:2|Bb5:1.5 A5:.5 G5:1 D5|Db5:1 F5 Bb5 Db6|C6:1.5 A5:.5 Bb5:1 D5|G5:2 E5:1 G5',
 [('recorder','mel',88,-.1,'12',0),('clarinet','har',58,.35,'24',0),('violins','mel',76,-.25,'34',0),('flute','mel',70,.1,'4',0),('nylon','pick',84,.35,'1234',0),('strings','pad',50,0,'234',0),('acbass','bass:x.......x...x...',88,0,'1234',0),('bassoon','cnt',56,-.35,'34',0),('glock','mel',26,.5,'4',12),('kit','dr:soft',52,0,'234',0)])

song('route','旅立ちの道',126,4,
 'C|G/B|Am|F G|C|E7/G#|Am D7|G7',
 'G4:.5 C5 D5 E5 G5:1 E5|D5:.5 E5 D5 B4 G4:2|C5:.5 D5 E5 A5 G5:1 E5|F5:.5 E5 D5 C5 D5:1 B4|G4:.5 C5 D5 E5 G5:1 C6|B5:.5 C6 B5 G#5 E5:2|A5:.5 B5 C6 A5 F#5:1 A5|G5:2 F5:1 D5',
 'F|G|Em7|Am|Dm7|G|C Am|Dm7 G',
 'C6:1.5 B5:.5 A5 G5 F5 A5|B5:1.5 A5:.5 G5 F5 D5 G5|G5:1 E5:.5 G5 B5:1 A5:.5 G5|A5:1 C6 E6:1.5 D6:.5|D6:1 C6:.5 A5 F5:1 A5|G5:.5 A5 B5 D6 B5:1 G5|E6:1 C6 A5:.5 B5 C6 E6|D6:1 C6:.5 A5 B5:1 G5',
 [('trumpet','mel',78,-.1,'14',0),('flute','mel',84,.1,'24',0),('violins','mel',86,-.2,'34',0),('horn','cnt',72,.3,'234',0),('oboe','har',54,.35,'2',0),('strings','pad',52,0,'1234',0),('piano','stab:x..x..x...x.x...',54,-.35,'1234',0),('steel','strum',50,.45,'234',0),('fbass','bass:x...x.x.x...x.x.',92,0,'1234',0),('tamb','perc',46,.4,'34',0),('kit','dr:march',78,0,'1234',0)],form='A1 A2 B3 A4 B3 A4')

song('routeSea','潮風ハイウェイ',118,4,
 'G|D/F#|Em7|Cmaj7|G/B|C|Am7|D7',
 'B4:.75 D5 G5:1.5 F#5:.5 G5|A5:1.5 F#5:.5 D5:2|G5:.75 F#5 E5:.5 B4:1 E5|D5:1.5 E5:.5 G5:2|B5:.75 A5 G5:.5 D5:1 G5|E5:.75 G5 C6:1 B5:.5 A5:1|C6:1.5 B5:.5 A5 G5 E5:1|F#5:1 A5:.5 C6 A5:1 F#5',
 'C|D|Bm7|Em|C|D|G/B C|Am7 D7',
 'E6:1.5 D6:.5 C6:1 G5|F#5:1 A5 D6:1.5 C6:.5|B5:1.5 A5:.5 F#5:1 D5|E5:1 G5 B5:2|C6:.75 B5 A5:.5 G5:1 E5|F#5:.75 G5 A5:.5 D6:2|B5:1 G5 E5:.5 G5 C6:1|A5:1.5 G5:.5 F#5:1 A5',
 [('soprano','mel',74,-.05,'12',0),('violins','mel',84,-.2,'34',0),('flute','har',58,.3,'24',0),('steel','strum',66,-.4,'1234',0),('clean','arp8',50,.45,'234',0),('strings','pad',56,0,'234',0),('horn','cnt',58,.25,'34',0),('piano','stab:x..x..x.x..x..x.',50,.3,'1234',0),('fbass','bass:x..x..x.x..x..x.',94,0,'1234',0),('kit','dr:pop',78,0,'1234',0)],form='A1 A2 B3 A4 B3 A4')

song('routeHero','風を追いこして',142,4,
 'Dm|Bb|C|Am|Dm|Bb|Gm7|A7',
 'D5:.5 E5 F5 A5 D6:1.5 C6:.5|Bb5:1 A5:.5 F5 D5:2|E5:.5 F5 G5 C6 E6:1.5 D6:.5|C6:1 A5:.5 E5 C5:2|D5:.5 E5 F5 A5 D6:1 F6|F6:1 D6:.5 Bb5 F5:1 Bb5|A5:.5 Bb5 D6 Bb5 G5:1 D5|C#5:.5 E5 A5 C#6 E6:1 C#6',
 'F|C/E|Dm|Bb|F|C|Bb|A7sus A7',
 'A5:1.5 C6:.5 F6:1 E6:.5 C6|G5:1.5 C6:.5 E6:1 D6:.5 C6|D6:1.5 A5:.5 F5:1 A5|Bb5:1 D6 F6:1.5 D6:.5|C6:1.5 A5:.5 C6:1 F6|E6:1.5 D6:.5 C6:1 G5|D6:1 C6:.5 Bb5 D6:1 F6|E6:2 C#6',
 [('violins','mel',90,-.2,'1234',0),('trumpet','mel',70,.1,'34',0),('horn','cnt',80,.3,'1234',0),('strings','ost',54,.2,'124',0),('strings','pad',54,0,'34',0),('piano','arp16',44,-.35,'234',0),('od','power',40,.4,'34',-12),('trombone','stab:x.....x.x.......',50,.3,'4',-12),('fbass','bass:x.xxx.xxx.xxx.xx',90,0,'1234',0),('timpani','timp',64,0,'34',0),('kit','dr:drive',80,0,'1234',0)],form='A1 A2 B3 A4 B3 A4')

song('hanasaki','花とワルツと',142,3,
 'G|Em|Am7|D7|Bm|Em|Am7|D7|G|G7/B|C|Cm6|G/D|E7|Am7 D7|G',
 'D5:1 G5 B5|B5:1.5 A5:.5 G5:1|E5:1 A5 C6|C6:1.5 B5:.5 A5:1|F#5:1 B5 D6|D6:1.5 B5:.5 G5:1|A5:.5 B5 C6:1 E5|F#5:2 D5:1|D5:1 G5 B5|D6:1.5 C6:.5 B5:1|E6:1 D6 C6|Eb6:1.5 D6:.5 C6:1|B5:1 D6 G5|G#5:1 B5 E5|C6:.5 B5 A5:1 F#5|G5:3',
 'C|C|G/B|G/B|Am|D7|G|G7|C|Cm|Bm7|E7|Am7|Am7|D7sus|D7',
 'E6:2 D6:1|C6:1 G5 E5|D6:2 B5:1|B5:1 G5 D5|C6:2 B5:1|A5:1 F#5 A5|G5:1 B5 D6|F5:3|E5:1 G5 C6|Eb6:2 C6:1|D6:1 B5 F#5|G#5:1 B5 D6|C6:1.5 B5:.5 A5:1|E5:1 G5 C6|A5:2 G5:1|F#5:1 A5 C6',
 [('accordion','mel',70,-.1,'124',0),('violins','mel',84,-.25,'34',0),('clarinet','har',54,.35,'24',0),('flute','mel',52,.2,'4',0),('nylon','waltz',72,.35,'1234',0),('pizz','waltz',60,-.35,'234',0),('strings','pad',48,0,'34',0),('cello','cnt',60,.2,'34',-12),('acbass','bass:x...........',90,0,'1234',0),('glock','mel',26,.5,'4',12),('kit','dr:waltz',50,0,'234',0)])

song('seseragi','水のまちのうた',92,4,
 'Ebmaj7|Cm7|Abmaj7|Bb|Gm7|Cm7|Fm7|Bb7',
 'Bb5:2 G5:1 Eb5|F5:1 G5 Bb4:2|C5:1 Eb5 G5 C6|Bb5:1.5 Ab5:.5 F5:2|D6:1.5 C6:.5 Bb5:1 G5|Eb5:1 G5 C6:2|Ab5:1 G5 F5 C5|D5:1 F5 Ab5 Bb5',
 'Ab|Bb/Ab|Gm7|Cm|Fm7|Bb7|Eb Gm7|Fm7 Bb7',
 'C6:1.5 Bb5:.5 Ab5:1 Eb5|D5:1 F5 Bb5:2|Bb5:1 D6 F6 D6|Eb6:3 C6:1|Ab5:1 C6 Eb6:1.5 C6:.5|D6:1 C6 Bb5 F5|G5:1 Bb5 D6 Bb5|C6:1 Ab5 F5 D5',
 [('flute','mel',86,-.1,'14',0),('oboe','mel',74,.15,'2',0),('violins','mel',74,-.2,'34',0),('harp','arp16',72,.35,'1234',0),('ep','pad',44,-.3,'1234',0),('strings','pad',54,0,'234',0),('horn','cnt',48,.3,'34',0),('fretless','bass:x.......x.....x.',84,0,'1234',0),('vibes','cnt',40,.4,'2',12),('kit','dr:soft',48,0,'234',0)],rev=.32)

song('mirai','ミライ・シティライト',108,4,
 'Gmaj7|F#7|Bm7|Am7 D7|Gmaj7|A7|Bm7|E7',
 'R:.5 B5 B5 A5 F#5:1 D5|C#5:.5 E5 F#5 A#5 C#6:1 B5:.5 A#5|B5:1.5 F#5:.5 R D5 E5 F#5|G5:.5 E5 C5 E5 F#5:1 A5|R:.5 B5 B5 A5 F#5:1 B5|C#6:.5 B5 A5 G5 E5:1 A5|F#5:1.5 D5:.5 B4:1 D5|E5:.5 G#5 B5 D6 C#6:1 B5',
 'Em7|A7|Dmaj7|Bm7|Em7|A7|Dmaj7|F#7',
 'G5:1.5 F#5:.5 E5 G5 B5 D6|C#6:1.5 B5:.5 A5:1 G5|F#5:1 A5:.5 C#6 E6:1 D6:.5 C#6|D6:2 B5:1 F#5|G5:.5 B5 D6 E6 D6:1 B5|C#6:.5 A5 G5 E5 C#6:1 D6|A5:3 F#5:1|A#5:1 C#6 E6 C#6',
 [('alto','mel',80,-.05,'124',0),('trumpet','mel',60,.15,'3',0),('synbrass','stab:..x..x....x..x..',40,.35,'34',0),('ep','stab:x..x..x..x..x...',68,-.35,'1234',0),('clean','stab:..x.x..x..x.x..x',46,.45,'1234',0),('strings','pad',52,0,'234',12),('vibes','har',38,.4,'24',0),('slap','bass:x..x.xo.x..x.o.x',88,0,'1234',0),('kit','dr:funk',80,0,'1234',0)],form='A1 A2 B3 A4 B3 A4',rev=.18)

song('yunohama','湯けむり小唄',90,4,
 'Em7|D|Em7|D|G|D/F#|Am7|Em',
 'B4:1 D5:.5 E5 G5:2|A5:1 G5:.5 E5 D5:2|E5:1 G5:.5 A5 B5:1 D6|B5:1 A5:.5 G5 A5:2|D6:1.5 B5:.5 G5:1 B5|A5:1.5 G5:.5 E5:1 D5|E5:.5 G5 A5 G5 E5:1 D5|B4:3 R:1',
 'C|D|Bm7|Em|C|D|Em|Em',
 'E6:1.5 D6:.5 B5:1 G5|A5:1 B5 D6:2|B5:1.5 A5:.5 G5 A5 B5:1|G5:1 E5 B4:2|E5:.5 G5 A5 B5 D6:1 B5|A5:.5 B5 A5 G5 E5:1 D5|E5:1.5 G5:.5 A5 G5 E5 D5|E5:3 R:1',
 [('shaku','mel',78,-.1,'134',0),('koto','mel',84,.25,'24',0),('koto','arp8',62,.35,'13',0),('shamisen','stab:x...x.x.x...x.x.',46,-.4,'234',0),('strings','pad',48,0,'1234',0),('violins','mel',50,-.2,'4',0),('acbass','bass:x.......x...x...',84,0,'1234',0),('cello','cnt',50,.2,'34',-12),('glock','har',22,.5,'24',12),('kit','dr:wa',56,0,'1234',0)],rev=.28)

song('takane','風車のジグ',150,3,
 'Em|D|Em|Bm|C|G|Am|D|Em|D|Em|G|C|D|Em D|Em',
 'E5:.5 F#5 G5 B5:1 G5:.5|A5:.5 G5 F#5 D5:1 F#5:.5|E5:.5 G5 B5 E6:1 B5:.5|D6:.5 C#6 B5 F#5:1 B5:.5|C6:.5 B5 A5 G5:1 E5:.5|D5:.5 G5 B5 D6:1 B5:.5|C6:.5 A5 E5 A5:1 C6:.5|B5:.5 A5 F#5 D5:1.5|E5:.5 F#5 G5 B5:1 G5:.5|A5:.5 B5 A5 F#5:1 D5:.5|E5:.5 G5 B5 E6:1 F#6:.5|G6:.5 F#6 D6 B5:1 D6:.5|E6:.5 D6 C6 G5:1 C6:.5|B5:.5 A5 F#5 A5:1 F#5:.5|E5:.5 F#5 G5 F#5:1 D5:.5|E5:3',
 'G|D/F#|Em|C|G|D|Am|B7|C|G/B|Am|Em|C|D|Em|Em',
 'B5:1.5 D6|A5:1.5 F#5:1 A5:.5|G5:1.5 B5:1 E6:.5|E6:1.5 D6:1 C6:.5|B5:1.5 G5:1 B5:.5|A5:1.5 D6|C6:.5 B5 A5 E5:1 A5:.5|B5:1.5 D#5|E6:1.5 C6:1 G5:.5|D6:1.5 B5:1 G5:.5|C6:1 B5:.5 A5:1 E5:.5|G5:1.5 B5|C6:.5 D6 E6 G6:1 E6:.5|F#6:.5 E6 D6 A5:1 D6:.5|E6:3|R:1.5 B4:.5 D5 B4',
 [('whistle','mel',62,-.1,'14',0),('fiddle','mel',84,.15,'24',0),('violins','mel',80,-.2,'3',0),('accordion','har',42,.35,'24',0),('steel','jig',70,-.35,'1234',0),('harp','arp8',54,.4,'13',0),('strings','pad',52,0,'234',0),('horn','cnt',54,.3,'34',0),('acbass','bass:x.....x.....',92,0,'1234',0),('kit','dr:jig',66,0,'1234',0)])

song('oami','十字路のにぎわい',132,4,
 'Cm7|Cm7|Fm7|Bb7|Ebmaj7|Abmaj7|Dm7b5|G7',
 'G5:.5 R C6 Bb5 R G5 F5 Eb5|G5:1.5 Eb5:.5 C5:2|Ab5:.5 R C6 Bb5 R Ab5 G5 F5|D5:.5 F5 Ab5 C6 Bb5:2|G5:.5 R Bb5 D6 C6:1 Bb5:.5 G5|Eb5:.5 G5 C6 Eb6 D6:1 C6|Ab5:.5 F5 D5 F5 C6:1 Ab5|B5:.5 D6 F6 D6 B5:1 G5',
 'Fm7|Bb7|Ebmaj7|Cm7|Fm7|G7|Cm7|G7',
 'C6:2 Ab5:1 F5|D6:1.5 C6:.5 Bb5:1 F5|G5:1 Bb5 D6:1.5 Bb5:.5|Eb6:2 C6:1 G5|Ab5:.5 C6 Eb6 F6 Eb6:1 C6|D6:.5 B5 G5 B5 D6:1 F6|Eb6:1 D6:.5 C6 G5:1 C6|B5:2 G5',
 [('trumpet','mel',76,-.1,'14',0),('tenor','mel',70,.15,'24',0),('violins','mel',70,-.25,'3',0),('trombone','har',52,.3,'4',-12),('piano','stab:x..x..x..x.x..x.',72,-.35,'1234',0),('jazzgtr','stab:....x.......x...',56,.4,'1234',0),('brass','stab:x.......x..x....',44,.25,'34',0),('strings','pad',42,0,'3',0),('acbass','bass:x..x..x.x..x..x.',98,0,'1234',0),('kit','dr:latin',74,0,'1234',0)],form='A1 A2 B3 A4 B3 A4',rev=.16)

song('bousou','竜の里の太鼓',98,4,
 'Am|G|F|G|Am|Dm7|Em7|Am',
 'A4:.5 C5 E5 A5 G5:1 E5|D5:.5 E5 G5 E5 D5 B4 G4:1|C5:.5 F5 A5 C6 A5:1 F5|G5:.5 A5 G5 D5 B4:2|A5:1.5 B5:.5 C6 B5 A5 E5|F5:1 A5 D6:1.5 C6:.5|B5:.5 A5 G5 E5 D5:1 E5|A4:3 R:1',
 'F|G|Em|Am|F|G|E7sus|E7',
 'A5:1.5 C6:.5 F6:1 C6|D6:1.5 B5:.5 G5:2|E6:1 D6:.5 B5 G5:1 B5|C6:1.5 B5:.5 A5:2|A5:.5 C6 F6 E6 C6:1 A5|B5:.5 D6 G6 F6 D6:1 B5|E6:2 D6:1 B5|G#5:1 B5 E6:2',
 [('shaku','mel',80,-.1,'14',0),('shamisen','mel',80,.2,'24',0),('violins','mel',84,-.2,'34',0),('koto','arp8',56,.35,'1234',0),('strings','ost',46,.2,'24',0),('strings','pad',50,0,'34',0),('horn','cnt',70,.3,'34',0),('contrabass','bass:x.....x.x.......',88,0,'1234',0),('taiko','taiko',92,0,'1234',0),('kit','dr:wa',50,0,'34',0)],rev=.28)

song('kamogawa','海の底の灯り',74,4,
 'Fmaj7|G/F|Em7|Am7|Dm7|G7|Cmaj7|Cmaj7',
 'E6:2 C6:1 A5|B5:2 D6:1 G5|G5:1 B5 D6 E6|C6:3 B5:1|A5:1 F5 C6 A5|B5:1.5 A5:.5 F5:1 D5|E5:1 G5 B5 D6|C6:2 G5',
 'Abmaj7|Bb|Gm7|Cm7|Fm7|Bb7|Ebmaj7|G7sus G7',
 'C6:1.5 Eb6:.5 G6:2|F6:1 D6 Bb5:2|D6:1.5 C6:.5 Bb5:1 F5|G5:1 Bb5 Eb6:2|C6:1 Ab5 Eb6 C6|D6:1 F6 Ab5 Bb5|G5:3 Bb5:1|C6:2 B5',
 [('celesta','mel',84,-.1,'124',0),('flute','mel',68,.1,'34',0),('ooh','mel',46,.2,'4',-12),('ep','arp8',64,-.35,'1234',0),('harp','arp16',46,.45,'34',0),('warm','pad',50,0,'1234',0),('strings','pad',52,0,'34',0),('cello','cnt',50,.25,'234',-12),('fretless','bass:x.......x.......',82,0,'1234',0),('kit','dr:mist',40,0,'34',0)],rev=.42)

song('forest','まよいの森',82,4,
 'Am|F#m7b5|Fmaj7|E7|Am|Bb|Bm7b5|E7',
 'E5:1 A5:.5 B5 C6:1 B5|A5:1 E5 F#5 A5|C6:1.5 A5:.5 E5:1 F5|G#5:1 B5 E5:2|A5:.5 B5 C6 D6 E6:1 C6|D6:1.5 Bb5:.5 F5:2|F5:.5 A5 B5 D6 B5:1 A5|B5:2 G#5',
 'Dm7|G7|Cmaj7|Fmaj7|Bm7b5|E7|Am|E7',
 'F5:1 A5 D6 C6|B5:1.5 A5:.5 G5:2|E5:1 G5 C6 B5|A5:3 C6:1|D6:1.5 C6:.5 B5:1 F5|E5:1 G#5 B5 D6|C6:2 A5|R:1 E5 G#5 B5',
 [('clarinet','mel',80,-.1,'13',0),('celesta','mel',80,.2,'24',0),('flute','har',50,.3,'34',0),('harp','arp8',62,.4,'1234',0),('trem','pad',38,-.2,'1234',0),('strings','pad',44,0,'34',0),('pizz','stab:x.....x...x.....',62,-.35,'234',0),('bassoon','cnt',58,-.3,'234',-12),('contrabass','bass:x.......x.......',74,.1,'1234',0),('kit','dr:mist',40,0,'34',0)],rev=.38)

song('cave','ひびきの石',72,4,
 'Cm|Abmaj7|Fm|G|Cm|Db|Fm|G',
 'G5:1 R:.5 C6 R:1 Eb6|D6:1 C6 R G5|Ab5:1 R:.5 F5 R:1 C6|B5:2 R|G5:.5 Ab5 G5 R Eb5:1 C5|Db5:.5 F5 Ab5 R C6:2|Ab5:1 G5 F5 C5|D5:3 R:1',
 'Ab|Bb|Cm|Cm|Ab|Bb|G|G',
 'Eb6:2 C6|D6:2 Bb5|C6:1 G5 Eb5 G5|C5:3 R:1|Eb5:1 Ab5 C6 Eb6|F6:1 D6 Bb5 F5|G5:1 B5 D6 F6|D6:3 R:1',
 [('vibes','mel',88,-.1,'1234',0),('marimba','arp8',58,.35,'1234',0),('warm','pad',52,0,'1234',0),('ooh','pad',40,0,'34',0),('cello','cnt',56,-.3,'234',-12),('celesta','har',44,.45,'24',12),('contrabass','bass:x...............',84,0,'1234',0),('kit','dr:mist',44,0,'234',0)],rev=.5)

song('beach','セセラギビーチ・ボッサ',122,4,
 'Cmaj7|Am7|Dm7|G7|Em7|A7|Dm7|G7',
 'G5:.75 E5 G5:.5 A5 G5 E5:1|C5:.75 E5 A5:1.5 R:1|F5:.75 A5 C6:.5 B5 A5 F5:1|G5:2.5 D5:.5 F5:1|E5:.75 G5 B5:.5 D6 B5 G5:1|C#6:.75 A5 E5:1.5 G5:1|F5:.5 A5 D6 C6 A5:1 F5|D5:.75 F5 B5:1.5 A5:1',
 'Fmaj7|Fm6|Em7|A7|Dm7|G7|Cmaj7|G7',
 'A5:1.5 C6:.5 E6:2|D6:1.5 C6:.5 Ab5:2|G5:1 B5 D6:1.5 B5:.5|C#6:1.5 B5:.5 A5:2|F5:.75 A5 D6:1.5 C6:1|B5:.75 A5 G5:.5 F5:1 D5|E5:3 G5:1|F5:.5 D5 B4 D5 G5:2',
 [('steeldrum','mel',74,-.1,'14',0),('flute','mel',78,.1,'234',0),('nylon','stab:x..x..x...x..x..',80,.35,'1234',0),('marimba','har',46,-.4,'24',0),('strings','pad',44,0,'34',0),('vibes','stab:....x.....x.....',42,.45,'234',0),('acbass','bass:x..xx..xx..xx..x',94,0,'1234',0),('kit','dr:bossa',66,0,'1234',0)],rev=.18)

song('crag','竜のねむる峰',134,4,
 'Em|C|D|Bm|Em|C|Am|B',
 'E5:1 B5:.5 A5 G5 F#5 E5:1|G5:1.5 F#5:.5 E5:2|F#5:1 A5:.5 D6 C6 B5 A5:1|B5:1.5 A5:.5 F#5:2|E5:1 B5:.5 D6 E6:1 D6:.5 B5|C6:1.5 B5:.5 G5:2|A5:.5 B5 C6 E6 D6 C6 B5 A5|B5:2 D#6',
 'C|D|Em|Em|C|D|G|B7',
 'E6:2 D6:1 C6|D6:1.5 C6:.5 A5:1 F#5|G5:1 B5 E6:2|R:1 B5:.5 E6 F#6:1 G6|G6:1.5 E6:.5 C6:2|F#6:1.5 D6:.5 A5:2|B5:1 D6 G6 D6|F#6:2 D#6',
 [('horn','mel',96,.2,'124',0),('violins','mel',88,-.2,'234',0),('trumpet','mel',58,.05,'4',0),('strings','ost',58,.15,'1234',0),('choir','pad',52,0,'34',0),('trombone','cnt',58,.35,'34',-12),('contrabass','bass:x..x..x.x..x..x.',90,0,'1234',0),('taiko','taiko',84,0,'234',0),('timpani','timp',66,0,'34',0),('kit','dr:orch',60,0,'34',0)],rev=.34)

song('fuji','三神の頂',68,4,
 'Bm|G|D|A|Bm|G|Em|F#',
 'F#4:.5 B4 C#5 D5:1.5 C#5:1|B4:2 D5|F#5:1.5 E5:.5 D5:1 A4|C#5:1 E5 A5:2|B5:1.5 A5:.5 F#5:1 D5|G5:2 B5:1 A5|G5:1 F#5 E5 B4|C#5:2 A#4',
 'G|A|F#m|Bm|G|A|D|F#7',
 'D6:2 B5|C#6:2 E6:1 C#6|A5:1.5 C#6:.5 F#6:2|D6:3 C#6:1|B5:1 D6 G6:2|E6:1 C#6 A5:2|F#6:1.5 E6:.5 D6:1 A5|A#5:2 C#6',
 [('ooh','mel',84,0,'12',0),('english','mel',60,-.2,'1',0),('horn','mel',74,.25,'24',0),('violins','mel',88,-.2,'34',0),('choir','pad',70,0,'234',0),('strings','pad',58,0,'1234',0),('harp','arp8',62,.4,'1234',0),('tubular','bell',50,-.3,'1234',0),('cello','cnt',58,.3,'34',-12),('contrabass','bass:x.......x.......',84,0,'1234',0),('timpani','timp',66,0,'34',0),('kit','dr:orch',50,0,'4',0)],rev=.5)

song('gym','挑戦者の門',128,4,
 'Em|Em|C|D|Em|Em|Am|B7',
 'E5:.5 R E5 G5 B5:1 A5:.5 G5|A5:.5 G5 E5 D5 E5:2|C6:.5 R G5 C6 E6:1 D6:.5 C6|D6:.5 C6 A5 F#5 D5:2|E5:.5 R E5 G5 B5:1 D6|E6:.5 D6 B5 G5 E5:2|A5:.5 C6 E6 C6 A5:1 G5|F#5:.5 A5 B5 D#6 F#6:1 D#6',
 'C|D|Bm|Em|C|D|B7sus|B7',
 'G5:1 E6 D6 C6|A5:1 F#6 E6 D6|D6:1.5 B5:.5 F#5:2|G5:1 B5 E6:2|E6:1.5 D6:.5 C6:1 G5|F#6:1.5 E6:.5 D6:1 A5|E6:1 B5 F#5 E5|D#5:.5 F#5 A5 B5 D#6:2',
 [('brass','mel',72,0,'124',0),('violins','mel',86,-.2,'34',0),('synlead','mel',26,.2,'24',0),('strings','ost',58,.2,'1234',0),('strings','pad',46,0,'3',0),('horn','cnt',68,.3,'34',0),('mute','ostmute',54,-.4,'1234',0),('od','power',38,.4,'34',-12),('pick','bass:x.x.x.x.x.x.x.x.',90,0,'1234',0),('kit','dr:rock',82,0,'1234',0)],form='A1 A2 B3 A4 B3 A4')

song('center','ひとやすみ',100,4,
 'Bbmaj7|Gm7|Ebmaj7|F7|Dm7|Gm7|Cm7|F7',
 'F5:1 D5:.5 F5 Bb5:1 A5|G5:1.5 F5:.5 D5:2|Eb5:.5 G5 Bb5 D6 C6:1 Bb5|A5:1 C6 F5:2|F5:1 A5:.5 C6 D6:1 C6|Bb5:1.5 A5:.5 G5:1 D5|Eb5:.5 F5 G5 Bb5 D6:1 C6|A5:1 F5 C5 Eb5',
 'Eb|F/Eb|Dm7|Gm|Cm7|F7|Bb|F7',
 'G5:1 Bb5 Eb6:1.5 D6:.5|C6:1 A5 F5:2|F5:1 A5 D6:1.5 C6:.5|Bb5:2 G5|Eb5:1 G5 C6 Bb5|A5:1 G5 F5 C6|Bb5:3 F5:1|R:1 C5 Eb5 A5',
 [('vibes','mel',78,-.1,'14',0),('flute','mel',74,.1,'234',0),('ep','stab:x.....x...x.....',68,-.3,'1234',0),('nylon','pick',58,.4,'234',0),('pizz','stab:....x.......x...',56,.3,'1234',0),('strings','pad',46,0,'34',0),('clarinet','cnt',50,-.35,'34',0),('acbass','bass:x.....x.x.......',86,0,'1234',0),('glock','har',24,.5,'4',12),('kit','dr:soft',52,0,'1234',0)])

song('shop','いらっしゃいませ',116,4,
 'D|B7|Em7|A7|D|G|Em7 A7|D',
 'F#5:.5 A5 F#5 D5 A4:1 D5|D#5:.5 F#5 A5 F#5 B5:2|G5:.5 B5 G5 E5 B4:1 E5|C#5:.5 E5 G5 E5 A5:2|F#5:.5 A5 D6 A5 F#5:1 A5|B5:.5 A5 G5 F#5 D5:1 G5|E5:.5 G5 F#5 E5 C#5:1 E5|D5:3 R:1',
 'G|Gm|D/F#|B7|Em7|E7|A7sus|A7',
 'B5:1 D6 G5:2|Bb5:1 D6 G5:2|A5:.5 F#5 D5 F#5 A5:1 D6|B5:1 A5 F#5 D#5|E5:.5 F#5 G5 A5 B5:1 G5|G#5:.5 A5 B5 C#6 D6:1 B5|A5:2 D6|C#6:1 B5 A5 G5',
 [('clarinet','mel',80,-.1,'13',0),('xylo','mel',52,.2,'24',0),('flute','har',52,.3,'24',0),('piano','stab:..x...x...x...x.',58,-.3,'1234',0),('pizz','arp8',52,.35,'234',0),('strings','pad',38,0,'3',0),('bassoon','cnt',48,-.35,'34',-12),('acbass','bass:x...o...x...o...',94,0,'1234',0),('kit','dr:swing',54,0,'1234',0)],swing=.12)

song('inside','ただいま',78,4,
 'G|D/F#|Em|C|G/B|C|Am7 D7|G',
 'D5:1 G5:.5 A5 B5:1 G5|A5:1.5 G5:.5 F#5:1 D5|E5:1 G5:.5 B5 D6:1 B5|C6:1.5 B5:.5 G5:2|D5:1 G5:.5 B5 D6:1 G5|E5:1 G5 C6 B5|A5:.5 G5 E5 G5 F#5:1 A5|G5:3 R:1',
 'C|G/B|Am7|D|C|Cm|G/D|D7',
 'E5:1 G5 C6:2|D6:1 B5 G5:2|C6:1 B5:.5 A5 E5:1 G5|F#5:3 R:1|E6:1 D6:.5 C6 G5:1 C6|Eb6:1.5 D6:.5 C6:2|B5:1 G5 D5 G5|A5:2 F#5',
 [('piano','mel',86,-.05,'124',0),('musicbox','mel',48,.3,'24',12),('oboe','mel',64,.1,'3',0),('piano','arp8',56,-.15,'1234',-12),('strings','pad',48,0,'234',0),('cello','cnt',56,.25,'34',-12),('nylon','pick',42,.4,'24',0),('contrabass','bass:x.......x.......',62,0,'234',0)],rev=.28)

song('battle','とびだせ！',168,4,
 'Am|Am|F|G|Am|Am|Dm|E7',
 'A5:1 E5:.5 A5 C6:1 B5:.5 A5|B5:.5 C6 B5 G5 E5:2|A5:1 F5:.5 A5 C6:1 D6:.5 C6|B5:.5 A5 G5 B5 D6:2|E6:1 C6:.5 A5 E6:1 D6:.5 C6|D6:.5 C6 B5 A5 E5:2|F5:.5 A5 D6 F6 E6:1 D6|B5:.5 G#5 B5 D6 E6:2',
 'F|G|Em|Am|F|G|C|E7',
 'C6:1.5 D6:.5 E6 D6 C6 A5|B5:1.5 C6:.5 D6 C6 B5 G5|E6:1.5 D6:.5 B5:1 G5|A5:1 C6 E6:2|F6:1.5 E6:.5 D6 C6 A5 C6|D6:1.5 E6:.5 D6 B5 G5 B5|C6:.5 E6 G6 E6 C6:1 E6|D6:1 B5 G#5 E5',
 [('violins','mel',92,-.2,'1234',0),('trumpet','mel',72,.1,'24',0),('synlead','mel',24,.25,'34',0),('strings','ost',60,.2,'01234',0),('brass','stab:x.....x.....x...',54,.3,'0234',0),('horn','cnt',72,.3,'34',0),('piano','arp16',42,-.35,'34',0),('od','power',42,.4,'0234',-12),('pick','bass:x.xxx.xxx.xxx.xx',92,0,'01234',0),('timpani','timp',68,0,'04',0),('kit','dr:drive',84,0,'01234',0)],form='V0 A1 A2 B3 A4 V0 B3 A4',intro=4,rev=.16)

song('trainer','目と目があったら',160,4,
 'Cm|Ab|Bb|G7|Cm|Ab|Fm|G7',
 'C5:.5 Eb5 G5 C6 R C6 Bb5 G5|Ab5:1.5 G5:.5 Eb5:1 C5|D5:.5 F5 Bb5 D6 R D6 C6 Bb5|B5:1 D6 G5:2|C6:.5 Bb5 C6 Eb6 R Eb6 D6 C6|Eb6:1 C6 Ab5:2|F5:.5 Ab5 C6 F6 Eb6:1 C6|D6:.5 B5 D6 F6 G6:2',
 'Ab|Bb|Gm|Cm|Ab|Bb|Eb|G7',
 'C6:1 Eb6 Ab6:1.5 G6:.5|F6:1 D6 Bb5:2|G5:.5 Bb5 D6 G6 F6:1 D6|Eb6:3 D6:1|C6:.5 Bb5 Ab5 C6 Eb6:1 C6|D6:.5 C6 Bb5 D6 F6:1 D6|G6:1.5 F6:.5 Eb6:1 Bb5|B5:1 D6 F6:2',
 [('trumpet','mel',84,0,'124',0),('violins','mel',84,-.2,'234',0),('trombone','har',60,.3,'24',-12),('brass','stab:x..x..x...x.x...',56,.25,'01234',0),('strings','ost',50,.2,'034',0),('organ','stab:..x...x...x...x.',34,-.4,'1234',0),('od','power',46,.4,'01234',-12),('pick','bass:x..xx.x.x..xx.x.',94,0,'01234',0),('kit','dr:rock',86,0,'01234',0)],form='V0 A1 A2 B3 A4 V0 B3 A4',intro=4,rev=.14)

song('leader','ジムリーダーの誇り',174,4,
 'F#m|D|E|C#m|F#m|D|Bm|C#7',
 'F#5:.5 F#5 A5 C#6 F#6:1 E6:.5 C#6|D6:1.5 C#6:.5 A5:2|E5:.5 E5 G#5 B5 E6:1 D6:.5 B5|C#6:1.5 B5:.5 G#5:2|F#5:.5 A5 C#6 F#6 A6:1 G#6:.5 F#6|F#6:1 D6 A5 D6|B5:.5 D6 F#6 D6 B5:1 D6|C#6:.5 F6 G#6 F6 C#6:2',
 'D|E|C#m|F#m|D|E|A|C#7',
 'F#6:2 E6:1 D6|E6:2 D6:1 B5|G#5:1 C#6 E6:1.5 C#6:.5|A5:1 C#6 F#6:2|A6:1.5 G#6:.5 F#6:1 D6|G#6:1.5 F#6:.5 E6:1 B5|C#6:1 E6 A6 E6|F6:2 G#6',
 [('violins','mel',94,-.2,'1234',0),('trumpet','mel',76,.05,'134',0),('synlead','mel',28,.25,'24',0),('horn','cnt',84,.3,'234',0),('strings','ost',58,.2,'01234',0),('choir','pad',56,0,'034',0),('trombone','stab:x.......x..x....',58,.3,'0234',-12),('dist','power',42,-.4,'01234',-12),('od','power',34,.4,'34',0),('pick','bass:x.xxx.xxx.xxx.xx',94,0,'01234',0),('timpani','timp',72,0,'034',0),('kit','dr:heavy',88,0,'01234',0)],form='V0 A1 A2 B3 A4 V0 B3 A4',intro=4,rev=.2)

song('rival','ライバル・タツヤ',154,4,
 'A|E/G#|F#m|D|A|C#7|F#m B7|E',
 'E5:.5 A5 B5 C#6 E6:1 C#6|B5:.5 C#6 B5 G#5 E5:2|F#5:.5 A5 C#6 F#6 E6:1 C#6|D6:.5 C#6 B5 A5 F#5:2|E5:.5 A5 B5 C#6 E6:1 A6|G#6:.5 F6 C#6 F6 G#5:2|A5:.5 C#6 F#6 E6 D#6:1 B5|E6:2 D6:1 B5',
 'D|E|C#m|F#m|D|E|A|E',
 'F#6:1.5 E6:.5 D6 C#6 A5 D6|E6:1.5 D6:.5 B5:1 G#5|G#5:.5 C#6 E6 C#6 G#6:1 E6|F#6:1 C#6 A5:2|D6:.5 F#6 A6 F#6 D6:1 A5|B5:.5 E6 G#6 E6 B5:1 E6|C#6:1 E6 A6:1.5 E6:.5|D6:1 B5 G#5 B5',
 [('trumpet','mel',82,-.05,'124',0),('violins','mel',86,-.2,'34',0),('alto','har',58,.3,'24',0),('piano','stab:x..x..x.x..x..x.',62,-.35,'01234',0),('od','power',46,.4,'01234',-12),('strings','pad',44,0,'34',0),('strings','ost',44,.2,'024',0),('fbass','bass:x.x.xx.xx.x.xx.x',94,0,'01234',0),('kit','dr:drive',86,0,'01234',0)],form='V0 A1 A2 B3 A4 V0 B3 A4',intro=4,rev=.14)

song('legend','神々のめざめ',146,4,
 'Cm|Db|Cm|Bbm|Ab|Fm|Db|G',
 'C5:1.5 G5:.5 Eb5:1 C5|Db5:1 F5 Ab5:2|G5:1.5 C6:.5 Bb5 Ab5 G5:1|F5:1 Db5 Bb4:2|C6:1.5 Eb6:.5 Ab5:2|Ab5:1 C6 F6:1.5 Eb6:.5|Db6:1 F6 Ab6 F6|G6:3 D6:1',
 'Eb|Bb/D|Cm|Ab|Eb/G|Ab|Fm|G7',
 'Bb5:.5 Eb6 F6 G6:1.5 F6:1|D6:1.5 F6:.5 Bb5:2|G5:.5 C6 D6 Eb6:1.5 D6:1|C6:2 Eb6|Bb5:.5 Eb6 F6 G6:1.5 Bb6:1|Ab6:1.5 G6:.5 Eb6:1 C6|F6:1 Eb6 C6 Ab5|B5:1 D6 G6:2',
 [('choir','mel',92,0,'1234',0),('violins','mel',90,-.2,'234',0),('trumpet','mel',66,.1,'34',0),('horn','cnt',88,.3,'1234',0),('strings','ost',62,.2,'01234',0),('trombone','stab:x.....x.x.....x.',66,.3,'01234',-12),('organ','pad',38,0,'34',0),('tubular','bell',52,-.3,'0134',0),('contrabass','bass:x..x..x.x..x..x.',94,0,'01234',0),('taiko','taiko',92,0,'01234',0),('timpani','timp',78,0,'01234',0),('kit','dr:orch',72,0,'0234',0)],form='V0 A1 A2 B3 A4 V0 B3 A4',intro=4,rev=.34)

song('shadow','仮面の男',100,4,
 'Dm|Dm|Eb|A7|Dm|Bb|Gm|A',
 'D4:1.5 F4:.5 A4:1 G#4|A4:2 F4|Bb4:1.5 G4:.5 Eb4:2|E4:1 G4 C#5:2|D5:1.5 C#5:.5 D5 F5 E5:1|D5:1 Bb4 F4:2|G4:.5 A4 Bb4 D5 C#5:1 Bb4|A4:3 R:1',
 'Bb|A|Gm|Dm|Eb|Dm|E7|A7',
 'F5:2 D5|E5:1.5 C#5:.5 A4:2|D5:1 Bb4 G4 Bb4|A4:3 R:1|G5:1.5 F5:.5 Eb5:1 Bb4|D5:1 F5 A5:2|G#5:1.5 E5:.5 B4:1 D5|C#5:2 E5',
 [('clarinet','mel',84,-.1,'12',0),('english','mel',72,.15,'23',0),('violins','mel',74,-.2,'34',0),('trem','pad',48,.1,'1234',0),('pizz','stab:x...x..x..x.x...',66,.35,'1234',0),('trombone','cnt',52,.3,'34',-12),('harp','arp8',46,.45,'24',0),('contrabass','bass:x.....x.x.......',88,0,'1234',0),('timpani','timp',56,0,'34',0),('kit','dr:mist',50,0,'234',0)],rev=.34)

song('victory','やったね！',124,4,
 'F|Bb|C|F|Dm|Gm7|Bb C|F',
 'A5:.5 C6 F6:1 C6:.5 A5 F5:1|G5:.5 Bb5 D6:1 Bb5:.5 G5 D5:1|E5:.5 G5 C6:1 E6:.5 D6 C6:1|A5:2 C6:1 R|F6:.5 E6 D6:1 A5 D6|D6:.5 C6 Bb5:1 G5 Bb5|D6:1 F6 E6 G6|F6:2 C6:1 R',
 'F','F5:4',
 [('trumpet','mel',84,-.05,'14',0),('violins','mel',74,-.25,'24',0),('flute','mel',56,.15,'24',0),('horn','cnt',66,.3,'1234',0),('strings','pad',50,0,'1234',0),('piano','stab:x..x..x...x.x...',52,-.3,'1234',0),('acbass','bass:x...x...x...x...',92,0,'1234',0),('glock','mel',28,.45,'4',12),('timpani','timp',56,0,'14',0),('kit','dr:march',74,0,'1234',0)],form='A1 A2')

# 終章（2026-12-23）：最終バトル・再会・エンディング。どれも 主題の 形を 変えたもの
song('last','願いの はて',156,4,
 'Em|C|D|B7|Em|G|Am7|B7',
 'E5:.5 F#5 G5 B5 E6:1.5 D6:.5|C6:1 B5:.5 G5 E5:2|D5:.5 E5 F#5 A5 D6:1.5 C6:.5|B5:1 D#6 F#6:2|G6:1.5 F#6:.5 E6:1 B5|D6:1.5 C6:.5 B5:1 G5|C6:.5 B5 A5 C6 E6:1 G6|F#6:1.5 E6:.5 D#6:1 B5',
 'C|D|Bm|Em|Am|D|G B7/D#|B7sus B7',
 'E6:1.5 D6:.5 C6:1 G5|F#6:1.5 E6:.5 D6:1 A5|D6:1 F#6 B5 D6|E6:1.5 G6:.5 B6:2|C6:1 E6 A6:1.5 G6:.5|F#6:1 A6 D6 F#6|G6:1.5 F#6:.5 D#6:1 F#6|E6:2 D#6:1 F#6',
 [('violins','mel',92,-.2,'1234',0),('choir','mel',84,0,'34',0),('trumpet','mel',74,.1,'24',0),('horn','cnt',86,.3,'1234',0),('strings','ost',62,.2,'01234',0),('piano','arp16',48,-.35,'134',0),('trombone','stab:x..x..x.x..x.x..',62,.3,'01234',-12),('od','power',50,.4,'0234',-12),('contrabass','bass:x.xx.xx.x.xx.xx.',92,0,'01234',0),('fbass','bass:x.xx.xx.x.xx.xx.',78,0,'234',0),('taiko','taiko',84,0,'0134',0),('timpani','timp',78,0,'01234',0),('kit','dr:heavy',80,0,'01234',0)],form='V0 A1 A2 B3 A4 V0 B3 A4',intro=4,rev=.26)

song('kizuna','やさしい 手の ひら',72,4,
 'G|D/F#|Em|Bm|C|G/B|Am7|D7sus D7',
 'B4:1 D5:.5 G5 F#5:1 D5|A5:1.5 G5:.5 F#5:1 D5|G5:1 B5:.5 A5 G5:1 E5|F#5:3 D5:1|E5:1 G5:.5 C6 B5:1 G5|D5:1 G5 B5:2|C6:1.5 B5:.5 A5:1 G5|A5:3 R:1',
 'C|D|Bm|Em|C|D|G|G',
 'E5:1 G5 C6:1.5 B5:.5|A5:2 F#5:1 D5|D5:1 F#5 B5:1.5 A5:.5|G5:3 B5:1|C6:1.5 B5:.5 G5:1 E5|A5:1 B5 C6 A5|B5:1.5 A5:.5 G5:2|G5:3 R:1',
 [('piano','mel',86,-.05,'12',0),('violinsolo','mel',70,.2,'2',0),('violins','mel',82,-.2,'34',0),('oboe','har',52,.25,'3',0),('piano','arp8',54,-.3,'1234',0),('strings','pad',62,0,'1234',0),('horn','cnt',58,.3,'34',0),('cello','bass:x.......x.......',78,.15,'1234',0),('harp','arp8',44,.4,'34',0),('glock','mel',26,.45,'4',12)],form='A1 A2 B3 A4 B3',rev=.42)

song('ending','ただいまの 空',104,4,
 'D|G|A|D/F#|G A|F#m Bm|Em7 A7|D',
 'A4:.5 D5 E5 F#5:1.5 E5:1|D5:1.5 B4:.5 G5:1.5 F#5:.5|E5:.5 F#5 G5 A5:1.5 E5:1|F#5:3 A5:1|B5:1.5 A5:.5 C#6:1 A5|A5:1 F#5 D6:1.5 C#6:.5|B5:1 G5 E5:.5 F#5 G5:1|F#5:2 D5:1 R',
 'G|A/G|F#m|Bm|Em|A|D D/F#|G A7',
 'D6:1.5 C#6:.5 B5:1 G5|C#6:1.5 B5:.5 A5:1 E5|A5:1 C#6 F#6:1.5 E6:.5|D6:3 F#6:1|G6:1.5 F#6:.5 E6:1 B5|E6:1 F#6 G6 E6|F#6:1.5 E6:.5 D6:1 A5|B5:1 D6 E6:.5 C#6 A5:1',
 [('piano','mel',84,-.05,'1',0),('flute','mel',62,.2,'12',0),('violins','mel',90,-.2,'234',0),('trumpet','mel',58,.12,'4',0),('horn','cnt',72,.3,'234',0),('strings','pad',62,0,'1234',0),('piano','arp8',52,-.3,'1234',0),('harp','arp16',46,-.45,'34',0),('harp','arp8',44,.4,'12',0),('choir','pad',48,0,'34',0),('fretless','bass:x.....x.x...x...',84,0,'1234',0),('glock','mel',30,.5,'4',12),('timpani','timp',58,0,'34',0),('kit','dr:soft',58,0,'2',0),('kit','dr:pop',62,0,'34',0)],form='A1 A2 B3 A4 B3 A4 A2 A1',rev=.32)

# ---------- 2026-12-27 に 足した 曲：敵・塔・遺跡・リーグ・はざま ----------
# 場面 C＝3つめの 旋律（省ける）。form の 数字のあとに +2 などと 書くと 移調。リフは riff:／rbass:（根音からの 半音・16分）
def retro(ch,m):
  # さかさ読み：小節も 音も うしろから
  return '|'.join(' '.join(b.split()[::-1]) for b in ch.split('|')[::-1]),'|'.join(' '.join(f'{k}:{d}' for k,d in _full(b)[::-1]) for b in m.split('|')[::-1])
def _full(b):
  o=[];d='1'
  for k in b.split():
    if ':' in k:k,d=k.split(':')
    o.append((k,d))
  return o

song('kuro','しのびよる 黒服',138,4,
 'Cm|Cm|Db|Cm|Cm|Cm|Ab|G7',
 'C5:.5 R Eb5 D5 C5:1 R:.5 G4|C5:.5 R Eb5 F5 F#5:1 G5|Ab5:1.5 G5:.5 F5:1 Db5|Eb5:.5 D5 C5 B4 C5:2|C5:.5 R Eb5 D5 C5:1 R:.5 G5|C6:.5 B5 Bb5 A5 G5:1 Eb5|F5:.5 Ab5 C6 Eb6 D6:1 C6|B5:1 Ab5:.5 F5 D5:1 B4',
 'Fm|Cm|Db|Ab|Fm|Cm|D7|G7',
 'C6:1.5 Ab5:.5 F5:1 Ab5|G5:1.5 Eb5:.5 C5:2|F5:1 Ab5 Db6:1.5 C6:.5|C6:1 Eb6 Ab5:2|Ab5:.5 C6 F6 Eb6 C6:1 Ab5|G5:.5 C6 Eb6 D6 C6:1 G5|F#5:1 A5 C6 Eb6|D6:1.5 B5:.5 G5:1 F5',
 [('bari','mel',84,-.1,'124',-12),('mute','mel',72,.15,'245',0),('violins','mel',84,-.2,'346',0),('trombone','har',58,.3,'346',-12),('pizz','riff:0,_,0,_,3,_,0,_,6,_,5,_,3,_,1,_',64,.35,'012456',0),('bassoon','riff:0,_,0,_,3,_,0,_,6,_,5,_,3,_,1,_',50,-.35,'0125',-12),('clav','stab:....x..x....x...',46,-.4,'1246',0),('brass','stab:x.....x.........',56,.25,'0346',0),('trem','pad',46,0,'0356',0),('strings','ost',44,.2,'346',0),('acbass','rbass:0,.,_,0,_,.,0,.,_,.,3,.,0,.,1,.',92,0,'0125',0),('fbass','rbass:0,.,0,0,_,0,0,.,6,.,5,.,3,.,1,.',92,0,'346',0),('timpani','timp',58,0,'0346',0),('kit','dr:sneak',76,0,'0125',0),('kit','dr:drive',84,0,'346',0)],
 C=('Cm|Cm|Cm|Cm|Db|Db|G7|G7','C5:.5 R Eb5 R F#5 R G5 R|F#5:.5 R Eb5 R C5:2|C5:.5 R Eb5 R G5 R Bb5 R|A5:.5 R F#5 R Eb5:2|Ab5:.5 R F5 R Db5 R F5 R|Ab5:1 B5 Db6:2|D6:.5 B5 Ab5 F5 D5 F5 Ab5 B5|D6:1 F6 B5:2'),
 form='V0 A1 A2 B3 C5 A4 B6',rev=.18)

song('kanbu','幹部の 牙',150,4,
 'Gm|Gm|Eb|F|Gm|Gm|Ab|D7',
 'G5:1.5 D5:.5 G5 A5 Bb5:1|A5:.5 Bb5 A5 F#5 G5:2|G5:1 Bb5 Eb6:1.5 D6:.5|C6:1.5 A5:.5 F5:2|G5:.5 A5 Bb5 D6 G6:1 F6|D6:.5 C6 Bb5 A5 Bb5:1 G5|C6:1 Eb6 Ab6:1.5 G6:.5|F#6:1.5 Eb6:.5 D6:1 A5',
 'Eb|F|Dm|Gm|Cm|Ab|A7|D7',
 'Bb5:1 Eb6 G6:1.5 F6:.5|C6:1 F6 A6:1.5 G6:.5|F6:1.5 E6:.5 D6:1 A5|Bb5:1 D6 G5:2|Eb6:.5 D6 C6 D6 Eb6:1 G6|C6:.5 Bb5 Ab5 Bb5 C6:1 Eb6|C#6:1 E6 G6 E6|F#6:2 D6:1 C6',
 [('trumpet','mel',84,-.05,'124',-12),('trombone','mel',74,.2,'124',-24),('violins','mel',88,-.2,'3456',0),('horn','cnt',80,.3,'3456',0),('brass','stab:x..x..x.....x.x.',58,.25,'0246',0),('od','riff:0,0,.,0,3,.,0,.,5,.,3,.,1,.,0,.',62,-.4,'012346',-12),('dist','power',38,.4,'346',-12),('strings','ost',52,.2,'0346',0),('choir','pad',50,0,'56',0),('organ','stab:x...........x...',34,-.3,'346',0),('pick','rbass:0,0,.,0,3,.,0,.,5,.,3,.,1,.,0,.',94,0,'012346',0),('contrabass','bass:x.......x.......',88,0,'5',0),('taiko','taiko',80,0,'0256',0),('timpani','timp',66,0,'0456',0),('kit','dr:heavy',86,0,'012346',0),('kit','dr:half',80,0,'5',0)],
 C=('Gm|Ab|Gm|Ab|Cm|Eb|A7|D7','D6:3 Bb5:1|C6:3 Ab5:1|D6:2 G6|Ab6:1.5 G6:.5 Eb6:2|G6:1.5 F6:.5 Eb6:1 C6|Bb5:1.5 C6:.5 D6:1 Eb6|E6:1 C#6 A5 C#6|D6:1 F#6 A6:2'),
 form='V0 A1 A2 B3 C5 A4 B6',rev=.18)

song('kiyoshi','黒き 翼の 王',164,4,
 'Bm|G|A|F#m|Bm|G|Em|F#7',
 'F#6:1.5 E6:.5 D6:1 C#6|D6:1.5 C#6:.5 B5:1 G5|C#6:1.5 B5:.5 A5:1 E5|A5:1 C#6 F#5:2|B5:.5 C#6 D6 F#6 B6:1 A6|G6:1.5 F#6:.5 D6:1 B5|E6:.5 F#6 G6 E6 B5:1 E6|C#6:1 E6 A#5:2',
 'G|A|F#m|Bm|Em|A|D|F#7',
 'B5:1 D6 G6:1.5 F#6:.5|E6:1.5 C#6:.5 A5:1 C#6|F#6:1 A6 C#6:2|D6:1.5 C#6:.5 B5:1 F#5|G5:.5 B5 E6 G6 F#6:1 E6|C#6:1.5 D6:.5 E6:1 A6|F#6:1.5 E6:.5 D6:1 A5|A#5:1 C#6 F#6:2',
 [('violins','mel',92,-.2,'12346',0),('trumpet','mel',70,.1,'346',-12),('choir','mel',62,0,'46',-12),('piano','mel',86,-.05,'5',0),('violinsolo','mel',72,.2,'67',0),('cello','cnt',74,.25,'57',0),('horn','cnt',82,.3,'2346',0),('piano','arp16',54,-.35,'12346',0),('piano','arp8',56,-.2,'57',-12),('strings','ost',56,.2,'01234',0),('strings','pad',56,0,'567',0),('organ','pad',36,0,'0346',0),('trombone','stab:x..x..x...x.x...',60,.3,'0346',-12),('dist','power',42,-.4,'012346',-12),('od','power',32,.4,'346',0),('pick','bass:x.xxx.xxx.xxx.xx',94,0,'012346',0),('contrabass','bass:x.......x.......',80,0,'57',0),('timpani','timp',72,0,'03467',0),('tubular','bell',46,-.3,'0346',0),('kit','dr:blast',86,0,'0346',0),('kit','dr:heavy',86,0,'12',0)],
 C=('G|D/F#|Em|Bm|G|A|F#7sus|F#7','D5:1 G5 B5:1.5 A5:.5|F#5:3 D5:1|G5:1 F#5:.5 E5 B5:2|D5:3 F#5:1|B5:1 D6 G6:1.5 F#6:.5|E6:3 C#6:1|B5:1.5 C#6:.5 E6:2|C#6:2 A#5:1 C#6'),
 form='V0 A1 A2 B3 C5 C7 A4 B6',rev=.24)

song('kamen','仮面の 奥の ひとみ',156,4,
 'Fm|Db|Eb|C7|Fm|Db|Bbm|C7',
 'C5:.5 F5 G5 Ab5 C6:1 Ab5|F5:.5 Ab5 Bb5 Ab5 F5:2|G5:.5 Bb5 Eb6 D6 Bb5:1 G5|E5:1 G5 C6:2|C5:.5 F5 G5 Ab5 C6:1 F6|Eb6:.5 Db6 C6 Db6 Ab5:2|Db6:.5 C6 Bb5 F5 Bb5:1 Db6|C6:1.5 Bb5:.5 G5:1 E5',
 'Ab|Eb/G|Fm|Db|Ab|Eb|Db|C7',
 'Eb5:.5 Ab5 Bb5 C6 Eb6:1.5 C6:.5|Bb5:1.5 Ab5:.5 G5:1 Eb5|F5:.5 G5 Ab5 C6 F6:1.5 Eb6:.5|Db6:1.5 C6:.5 Ab5:2|Eb5:.5 Ab5 Bb5 C6 Eb6:1 Ab6|G6:1.5 F6:.5 Eb6:1 Bb5|F6:1 Eb6:.5 Db6 C6:1 Ab5|G5:1 C6 E6:2',
 [('fiddle','mel',84,.12,'14',0),('violins','mel',90,-.2,'2346',0),('trumpet','mel',68,.1,'46',0),('english','mel',84,-.1,'5',0),('horn','cnt',82,.3,'346',0),('nylon','strum',62,-.4,'1246',0),('harpsi','arp16',50,.4,'0124',0),('harp','arp8',62,.35,'5',0),('strings','ost',56,.2,'012346',0),('trem','pad',46,0,'05',0),('strings','pad',52,0,'36',0),('brass','stab:x..x..x..x..x.x.',56,.25,'0346',0),('fbass','rbass:0,.,_,0,_,0,0,.,0,.,_,0,_,0,7,.',94,0,'012346',0),('contrabass','bass:x.......x.......',80,0,'5',0),('timpani','timp',68,0,'0456',0),('kit','dr:drive',84,0,'012346',0),('kit','dr:mist',46,0,'5',0)],
 C=('Fm|Fm|Gb|Gb|Fm|Fm|Gb|C7','C6:3 Ab5:1|F5:4|Db6:3 Bb5:1|Gb5:4|C6:1.5 Db6:.5 C6:1 Ab5|F5:1 Ab5 C6 F6|Eb6:1.5 Db6:.5 Bb5:2|C6:1 E6 G6:2'),
 form='V0 A1 A2 B3 C5 A4 B6',rev=.2)

_TW=('Em|Em|F|F|Em|Em|Bb|B7',
 'B4:1.5 E5:.5 G5:1 F#5|E5:3 R:1|A5:1.5 G5:.5 F5:1 C5|C5:3 R:1|B4:1 E5 G5 B5|A#5:1 B5:2 G5:1|D6:1.5 C6:.5 Bb5:1 F5|D#5:1 F#5 A5:2',
 'Am|Em|F|C|Am|Em|F#m7b5|B7',
 'C6:2 B5:1 A5|B5:2 G5:1 E5|A5:1.5 C6:.5 F6:1 E6|E6:1 D6 C6:2|C6:1 E6 A6:1.5 G6:.5|G6:1.5 F#6:.5 E6:2|E6:1 C6 A5 F#5|B5:1 A5 F#5 D#5')
song('tower','ブラックタワー',112,4,*_TW,
 [('square','mel',52,-.1,'14',0),('mute','mel',72,.15,'24',0),('violins','mel',78,-.2,'35',0),('horn','cnt',62,.3,'35',0),('synbass2','rbass:0,0,_,0,0,_,0,_,0,0,_,0,1,_,0,_',90,0,'12345',0),('marimba','riff:0,_,7,_,6,_,7,_,0,_,7,_,10,_,6,_',60,.4,'1245',0),('ostmute','ostmute',52,-.4,'2345',0),('atmos','arp8',46,-.35,'135',0),('metalpad','pad',44,0,'1245',0),('trem','pad',46,.1,'35',0),('tubular','bell',50,-.3,'1235',0),('trombone','stab:x.......x.......',54,.3,'45',-12),('kit','dr:indus',74,0,'12345',0)],form='A1 A2 B3 A4 B5',rev=.28)
song('tower2','ブラックタワー 最上階',124,4,*_TW,
 [('violins','mel',86,-.2,'2356',0),('trumpet','mel',70,.12,'146',0),('choir','mel',58,0,'56',-12),('horn','cnt',76,.3,'2356',0),('synbass2','rbass:0,0,_,0,0,_,0,_,0,0,_,0,1,_,0,_',92,0,'123456',0),('contrabass','bass:x...x...x...x...',80,.1,'356',0),('marimba','riff:0,_,7,_,6,_,7,_,0,_,7,_,10,_,6,_',56,.4,'126',0),('strings','ost',58,.2,'123456',0),('od','power',38,-.4,'456',-12),('organ','pad',36,0,'356',0),('trem','pad',44,.1,'14',0),('tubular','bell',52,-.3,'123456',0),('trombone','stab:x..x....x..x..x.',58,.3,'2456',-12),('taiko','taiko',78,0,'456',0),('timpani','timp',64,0,'356',0),('kit','dr:indus',80,0,'123456',0)],form='A1+2 A2+2 B3+2 A4+2 B5+2 A6+2',rev=.28)

song('ruins','ねむれる 神殿',66,4,
 'Dm|Bb/D|Gm/D|Dm|F|C|Bb|A7sus A7',
 'A5:2 F5:1 D5|D5:1 F5 Bb5:2|D6:1.5 C6:.5 Bb5:1 G5|A5:3 R:1|C6:1.5 D6:.5 F6:1 C6|E6:1 D6 C6 G5|D6:1 C6:.5 Bb5 F5:2|E5:1 D5 C#5 E5',
 'Bbmaj7|C|Am7|Dm|Gm7|Bb|A7sus|A7',
 'F6:2 D6:1 A5|E6:2 C6:1 G5|C6:1 E6 G6:1.5 E6:.5|F6:1 E6 D6:2|Bb5:1 D6 F6 D6|D6:1.5 F6:.5 Bb6:2|A6:1.5 G6:.5 E6:1 D6|C#6:2 E6',
 [('ooh','mel',84,0,'14',0),('glass','mel',50,.3,'124',0),('flute','mel',74,-.15,'34',0),('crystal','mel',40,.45,'2',0),('harp','arp8',62,.4,'1234',0),('celesta','arp16',34,-.45,'34',12),('halo','pad',48,0,'1234',0),('strings','pad',52,0,'34',0),('cello','cnt',56,.25,'34',-12),('contrabass','bass:x...............',82,0,'1234',0),('tubular','bell',46,-.3,'124',0),('kit','dr:mist',42,0,'234',0)],
 C=('Dm|Dm|Eb|Eb|Dm|Dm|Gm|A7','D6:.5 A5 F5 A5 D6:2|R:4|Eb6:.5 Bb5 G5 Bb5 Eb6:2|R:4|F6:.5 D6 A5 D6 F6:2|E6:1 D6 A5:2|Bb5:1 D6 G6:2|E6:2 C#6'),
 form='A1 C2 B3 A4',rev=.55)

song('league','光の スタジアム',132,4,
 'Bb|Bb/D|Eb|F|Gm|Eb|C7|F7',
 'F5:.5 F5 Bb5 C6 D6:1 Bb5|F6:1.5 D6:.5 Bb5:2|G5:.5 Bb5 Eb6 D6 Eb6:1 G6|F6:1.5 Eb6:.5 C6:2|D6:1 Bb5:.5 D6 G6:1 F6|Eb6:1 G5:.5 Bb5 Eb6:2|E6:1 D6:.5 C6 Bb5:1 G5|A5:1 C6 Eb6 F6',
 'Eb|F|Dm|Gm|Eb|F|Bb|F7',
 'G6:1.5 F6:.5 Eb6:1 Bb5|A5:1 C6 F6:1.5 Eb6:.5|D6:1.5 C6:.5 A5:1 F5|G5:1 Bb5 D6:2|Eb6:.5 F6 G6 Eb6 Bb5:1 G6|A6:1.5 G6:.5 F6:1 C6|D6:1 F6 Bb6:1.5 F6:.5|Eb6:1 C6 A5 C6',
 [('trumpet','mel',86,-.05,'1246',0),('violins','mel',86,-.2,'346',0),('flute','har',54,.2,'26',0),('horn','cnt',80,.3,'12346',0),('trombone','mel',72,.25,'5',-12),('trombone','stab:x...x..xx...x...',58,.3,'346',-12),('brass','stab:x.....x.x.....x.',48,-.25,'46',0),('strings','ost',46,.2,'35',0),('strings','pad',50,0,'12346',0),('piano','stab:x..x..x...x.x...',46,-.35,'346',0),('tuba','bass:x...x...x...x...',88,0,'125',0),('fbass','bass:x...x.x.x...x.x.',90,0,'346',0),('glock','mel',26,.5,'46',12),('timpani','timp',68,0,'13456',0),('kit','dr:parade',74,0,'125',0),('kit','dr:march',80,0,'346',0)],
 C=('Gm|Gm|Eb|Eb|Cm|Cm|F7sus|F7','G5:.5 G5 Bb5 G5 D6:2|C6:.5 Bb5 A5 Bb5 G5:2|Bb5:.5 Bb5 Eb6 Bb5 G6:2|F6:.5 Eb6 D6 Eb6 Bb5:2|C6:.5 C6 Eb6 C6 G6:2|F6:.5 Eb6 D6 Eb6 C6:2|F6:1 Eb6 C6 Bb5|A5:1 C6 Eb6 F6'),
 form='A1 A2 B3 C5 A4 B6',rev=.3)

song('final','やくそくの 決勝',168,4,
 'C#m|A|E|B|C#m|A|F#m|G#7',
 'G#5:.5 C#6 D#6 E6 G#6:1 E6|C#6:1.5 B5:.5 A5:2|B5:.5 E6 F#6 G#6 B6:1 G#6|F#6:1.5 D#6:.5 B5:2|G#5:.5 C#6 D#6 E6 G#6:1 B6|A6:1 G#6:.5 F#6 E6:1 C#6|A5:.5 C#6 F#6 E6 C#6:1 A5|C6:1 D#6 F#6:2',
 'E|B/D#|C#m|A|E|G#7|C#m F#7|B',
 'B4:.5 E5 F#5 G#5 B5:1 G#5|F#5:.5 G#5 F#5 D#5 B4:2|C#5:.5 E5 G#5 C#6 B5:1 G#5|A5:.5 G#5 F#5 E5 C#5:2|B4:.5 E5 F#5 G#5 B5:1 E6|D#6:.5 C6 G#5 C6 D#5:2|E5:.5 G#5 C#6 B5 A#5:1 F#5|B5:2 A5:1 F#5',
 [('violins','mel',92,-.2,'123456',0),('trumpet','mel',80,.05,'1346',0),('alto','mel',56,.25,'35',0),('choir','mel',60,0,'46',-12),('flute','mel',44,.2,'6',0),('horn','cnt',84,.3,'2456',0),('strings','ost',54,.2,'01246',0),('strings','pad',50,0,'356',0),('piano','stab:x..x..x.x..x..x.',58,-.35,'012356',0),('brass','stab:x..x..x...x.x...',50,.25,'046',0),('od','power',46,.4,'0123456',-12),('dist','power',30,-.4,'046',0),('pick','bass:x.xxx.xxx.xxx.xx',94,0,'0123456',0),('timpani','timp',70,0,'0456',0),('tamb','perc',42,.4,'356',0),('kit','dr:drive',88,0,'0123456',0)],
 C=('A|B|G#m|C#m|A|B|E|G#7','E6:1.5 C#6:.5 A5:1 E6|F#6:1.5 D#6:.5 B5:1 F#6|G#6:1.5 F#6:.5 D#6:1 B5|E6:1 G#6 C#6:2|C#6:.5 E6 A6 G#6 E6:1 C#6|D#6:.5 F#6 B6 A6 F#6:1 D#6|G#6:1.5 F#6:.5 E6:1 B5|C6:1 D#6 G#6:2'),
 form='V0 A1 A2 B3 C4 B5 A2 C6',rev=.22)

_HZ=('Emaj7|F#/E|Emaj7|F#/E|C#m7|G#m|A|B7sus',
 'B5:1.5 G#5:.5 D#6:2|C#6:1 A#5 F#5:2|G#5:1 B5 D#6 G#6|F#6:1.5 C#6:.5 A#5:2|E6:1.5 D#6:.5 B5:1 G#5|D#6:3 B5:1|C#6:1 E6 A5:2|F#5:1 A5 B5 E6',
 'G|A/G|F#m|Bm|Em|A7|D|B7',
 'D6:1.5 B5:.5 G5:2|E6:1.5 C#6:.5 A5:2|C#6:1 A5 F#5 A5|D6:2 F#6|G6:1.5 F#6:.5 E6:1 B5|C#6:1 E6 G6:2|F#6:1.5 E6:.5 D6:1 A5|D#6:1 F#6 A6 F#6')
song('hazama','はざまの 星空',76,4,*_HZ,
 [('flute','mel',76,-.1,'13',0),('glass','mel',50,.2,'124',0),('crystal','mel',36,.35,'14',0),('celesta','mel',60,-.3,'2',0),('violins','mel',74,-.2,'34',0),('ooh','mel',48,.15,'24',-12),('echo','arp8',46,-.4,'1234',0),('harp','arp16',40,.45,'34',0),('sweep','pad',48,0,'1234',0),('strings','pad',48,0,'34',0),('cello','cnt',52,.25,'234',-12),('fretless','bass:x.......x.......',80,0,'1234',0),('tubular','bell',38,-.3,'134',0),('kit','dr:mist',42,0,'234',0)],rev=.5)
song('hzVoid','なにも ない 果て',72,4,
 'Bm|G|A|F#m|Bm|G|Em|F#7',
 'F#5:1.5 E5:.5 D5:1 C#5|D5:1.5 C#5:.5 B4:1 G4|C#5:1.5 B4:.5 A4:1 E4|A4:1 C#5 F#4:2|B4:.5 C#5 D5 F#5 B5:1 A5|G5:1.5 F#5:.5 D5:1 B4|E5:.5 F#5 G5 E5 B4:1 E5|C#5:1 E5 A#4:2',
 'G|D/F#|Em|Bm|G|A|F#7sus|F#7',
 'D5:1 G5 B5:1.5 A5:.5|F#5:3 D5:1|G5:1 F#5:.5 E5 B5:2|D5:3 F#5:1|B5:1 D6 G6:1.5 F#6:.5|E6:3 C#6:1|B5:1.5 C#6:.5 E6:2|C#6:2 A#5:1 C#6',
 [('piano','mel',84,-.05,'124',0),('violinsolo','mel',62,.2,'3',0),('glass','mel',38,.35,'4',0),('piano','arp8',48,-.2,'23',-12),('halo','pad',46,0,'1234',0),('strings','pad',46,0,'34',0),('cello','cnt',56,.25,'34',-12),('contrabass','bass:x...............',74,0,'234',0),('timpani','timp',34,0,'4',0)],rev=.5)
song('void','さけめの 主',162,4,
 'Cm|F#m|Cm|F#m|Ab|E|Fm|G7',
 'C6:1.5 G5:.5 Eb5:1 G5|C#6:1.5 A5:.5 F#5:2|Eb6:1.5 C6:.5 G5:1 Eb6|F#6:1.5 C#6:.5 A5:2|C6:.5 Eb6 Ab6 G6 Eb6:1 C6|B5:.5 E6 G#6 F#6 E6:1 B5|Ab5:.5 C6 F6 Eb6 C6:1 Ab5|B5:1 D6 F6:2',
 'Cm|Eb|F#|A|Cm|Ab|Db|G7',
 'G6:2 Eb6:1 C6|Bb5:1 Eb6 G6:2|A#6:2 F#6:1 C#6|C#6:1 E6 A6:2|G6:1 Eb6 C6 G5|Ab5:1 C6 Eb6 Ab6|F6:1.5 Eb6:.5 Db6:1 Ab5|D6:1 F6 B5:2',
 [('violins','mel',90,-.2,'12346',0),('choir','mel',90,0,'3456',-12),('trumpet','mel',70,.1,'246',-12),('horn','cnt',86,.3,'12346',0),('strings','ost',60,.2,'012346',0),('metalpad','pad',46,0,'05',0),('organ','pad',42,0,'346',0),('orchhit','stab:x.........x.....',44,.2,'0246',-12),('trombone','stab:x..x..x..x..x.x.',62,.3,'0346',-12),('dist','power',44,-.4,'012346',-12),('synbass','rbass:0,.,0,0,.,0,0,.,0,0,.,0,6,.,1,.',94,0,'0123456',0),('taiko','taiko',84,0,'0256',0),('timpani','timp',76,0,'0456',0),('tubular','bell',54,-.3,'05346',0),('kit','dr:blast',86,0,'012346',0)],
 C=('Cm|Cm|F#m|F#m|Cm|Cm|Db|G7','C5:4|Eb5:2 G5|F#5:4|A5:2 C#6|C6:4|Eb6:2 G6|Ab6:2 F6:1 Db6|B5:1 D6 F6 G6'),
 form='V0 A1 A2 B3 C5 A4 B6',rev=.3)
# はざまの 中の 場所：もとの 町の 曲の 姿を 変えたもの
_v=S['village'];_a=retro(*_v['A']);_b=retro(*_v['B'])
song('hzVillage','さかさの とよっちょむら',84,4,*_a,*_b,
 [('kalimba','mel',84,-.1,'13',0),('musicbox','mel',70,.2,'24',0),('glass','mel',40,.3,'34',0),('echo','arp8',44,-.4,'234',0),('halo','pad',46,0,'1234',0),('strings','pad',42,0,'34',0),('clarinet','cnt',50,-.3,'34',-12),('fretless','bass:x.......x.......',78,0,'1234',0),('kit','dr:mist',42,0,'234',0)],rev=.45)
_h=S['hanasaki']
song('hzWater','水の底の ハナサキ',96,3,*_h['A'],*_h['B'],
 [('celesta','mel',78,-.1,'124',0),('ooh','mel',56,.15,'34',0),('vibes','har',42,.35,'24',0),('harp','waltz',62,.4,'1234',0),('atmos','arp8',40,-.4,'34',0),('halo','pad',48,0,'1234',0),('cello','cnt',52,.2,'34',-12),('fretless','bass:x...........',82,0,'1234',0)],rev=.5)
song('hzNight','終わらない 夜',74,4,
 'Gm|Dm/F|Eb|Cm|Gm/Bb|Cm|Am7b5 D7|Gm',
 'D5:1 G5:.5 A5 Bb5:1 G5|A5:1.5 G5:.5 F5:1 D5|Eb5:1 G5:.5 Bb5 D6:1 Bb5|C6:1.5 Bb5:.5 G5:2|D5:1 G5:.5 Bb5 D6:1 G5|Eb5:1 G5 C6 Bb5|A5:.5 G5 Eb5 G5 F#5:1 A5|G5:3 R:1',
 'Eb|Gm/Bb|Cm|D7|Cm|Eb|Gm/D|D7',
 'Eb5:1 G5 C6:2|D6:1 Bb5 G5:2|C6:1 Bb5:.5 A5 Eb5:1 G5|F#5:3 R:1|Eb6:1 D6:.5 C6 G5:1 C6|Eb6:1.5 D6:.5 Bb5:2|Bb5:1 G5 D5 G5|A5:2 F#5',
 [('musicbox','mel',84,-.05,'14',0),('piano','mel',74,-.1,'2',0),('english','mel',70,.15,'3',0),('violins','mel',56,-.2,'4',0),('piano','arp8',46,-.2,'234',-12),('trem','pad',36,.1,'134',0),('strings','pad',48,0,'234',0),('cello','cnt',58,.25,'34',-12),('contrabass','bass:x...............',74,0,'1234',0),('kit','dr:mist',36,0,'34',0)],rev=.45)

# よく 聴く 曲に 3つめの 旋律を 足す
def add(n,ch,m,form):S[n]['C']=(ch,m);S[n]['form']=form
S['cave']['lim']=.5 # ビブラフォンの 出だしが とがるので おさえる
add('battle','Dm|Dm|Am|Am|F|G|E7sus|E7','D6:.5 D6 F6 D6 A5:1 F5|E5:.5 F5 A5 D6 F6:2|C6:.5 C6 E6 C6 A5:1 E5|G5:.5 A5 C6 E6 A6:2|A6:1 G6:.5 F6 C6:1 F6|B6:1 A6:.5 G6 D6:1 G6|E6:.5 B5 A5 B5 E6:1 A6|G#6:1 E6 B5 G#5','V0 A1 A2 B3 C2 A4 B3 A4')
add('trainer','Fm|Gm|Ab|Eb|Fm|Gm|Ab|G7','Ab5:1 C6 F6:1.5 Eb6:.5|D6:1.5 Bb5:.5 G5:2|C6:1 Eb6 Ab6:1.5 G6:.5|G6:1 Eb6 Bb5:2|F6:.5 Eb6 C6 Ab5 C6:1 F6|G6:.5 F6 D6 Bb5 D6:1 G6|Ab6:1 G6:.5 Eb6 C6:1 Eb6|D6:.5 B5 G5 B5 D6:1 F6','V0 A1 A2 B3 C2 A4 B3 A4')
add('leader','Bm|E|A|D|Bm|G#m7b5|C#7sus|C#7','D6:1 F#6 B6:1.5 A6:.5|G#6:1.5 F#6:.5 E6:1 B5|C#6:1 E6 A6:1.5 G#6:.5|F#6:2 D6:1 A5|B5:.5 C#6 D6 F#6 B6:1 F#6|D6:.5 B5 G#5 B5 D6:1 F#6|F#6:1.5 G#6:.5 F#6:1 C#6|F6:1 G#6 C#6:2','V0 A1 A2 B3 C2 A4 B3 A4')
add('rival','F#m|D|A|E|Bm|D|E7sus|E7','C#6:.5 A5 F#5 A5 C#6:1 F#6|E6:.5 D6 A5 D6 F#6:2|E6:.5 C#6 A5 C#6 E6:1 A6|G#6:1.5 F#6:.5 E6:2|F#6:.5 D6 B5 D6 F#6:1 B6|A6:1.5 F#6:.5 D6:1 F#6|E6:1 D6 B5 A5|G#5:.5 B5 E6 G#6 B6:1 G#6','V0 A1 A2 B3 C2 A4 B3 A4')
add('route','Am|Em|F|C|Dm|G|Em A7|Dm7 G7','C5:1 E5 A5:1.5 B5:.5|B5:1 G5 E5:2|A5:1 C6 F5:1.5 G5:.5|G5:1 E5 C5:2|D5:.5 F5 A5 D6 C6:1 A5|B5:.5 D6 G5 B5 D6:2|E6:1 B5 C#6 A5|C6:1 A5 B5 D6','A1 A2 B3 C2 A4 B3 A4')
add('routeSea','Em|Bm|C|G|Am|Bm|C|D7sus D7','E5:1 G5 B5:1.5 A5:.5|F#5:1.5 D5:.5 F#5:2|E5:1 G5 C6:1.5 B5:.5|D6:1.5 B5:.5 G5:2|A5:.75 C6 E6:1.5 C6:1|B5:.75 D6 F#6:1.5 D6:1|E6:1 D6 C6 G5|A5:1 G5 F#5 A5','A1 A2 B3 C2 A4 B3 A4')
add('routeHero','Gm|Dm|Bb|F|Gm|Bb|C|A7','Bb5:1 D6 G6:1.5 F6:.5|F6:1 D6 A5:2|D6:1 F6 Bb5:1.5 C6:.5|C6:1.5 A5:.5 F5:2|G5:.5 A5 Bb5 D6 G6:1 F6|F6:.5 D6 Bb5 D6 F6:2|E6:.5 F6 G6 E6 C6:1 G5|A5:1 C#6 E6 A6','A1 A2 B3 C2 A4 B3 A4')

# 短い 効果曲（くり返さない）：(楽器, 音量, [(音, 開始拍, 長さ)])
J={
 'heal':(112,[('ep',80,'F5:0:.5 Bb5:.5:.5 D6:1:.5 F6:1.5:1.5'),('flute',74,'F5:0:.5 Bb5:.5:.5 D6:1:.5 F6:1.5:1.6'),('harp',72,'Bb4:0:1 D5:.25:1 F5:.5:1 Bb5:.75:1 D6:1.25:1 F6:1.5:2 Bb6:1.75:2'),('strings',60,'Bb4:0:3.2 D5:0:3.2 F5:0:3.2'),('glock',50,'Bb6:1.5:1 D7:1.75:1')]),
 'get':(132,[('trumpet',84,'G4:0:.4 C5:.5:.4 E5:1:.4 G5:1.5:1.6'),('horn',74,'E4:0:.4 G4:.5:.4 C5:1:.4 E5:1.5:1.6'),('strings',64,'C4:1.5:1.8 G4:1.5:1.8 C5:1.5:1.8'),('glock',52,'G6:1.5:1 C7:1.75:1 E7:2:1'),('timpani',70,'G2:1.25:.2 C3:1.5:1.2')]),
 'win':(132,[('trumpet',84,'C5:0:.3 C5:.33:.3 C5:.66:.3 F5:1:1.6'),('horn',74,'A4:0:.3 A4:.33:.3 A4:.66:.3 C5:1:1.6'),('strings',60,'F4:1:1.8 A4:1:1.8 C5:1:1.8'),('timpani',72,'C3:.66:.3 F2:1:1.4')]),
 'levelUp':(140,[('trumpet',76,'D5:0:.3 F#5:.33:.3 A5:.66:.3 D6:1:1.8'),('horn',66,'F#4:1:1.8 A4:1:1.8'),('strings',56,'D4:1:2 A4:1:2 F#5:1:2'),('harp',72,'D5:0:1 F#5:.17:1 A5:.33:1 D6:.5:1 F#6:.67:1 A6:.83:1 D7:1:2'),('glock',50,'D7:1:1.5 A6:1.25:1')]),
 'catch':(126,[('trumpet',84,'G4:0:.2 G4:.25:.2 C5:.5:.45 E5:1:.45 D5:1.5:.2 E5:1.75:.2 G5:2:2'),('horn',74,'E4:0:.2 E4:.25:.2 G4:.5:.45 C5:1:.45 B4:1.5:.2 B4:1.75:.2 E5:2:2'),('strings',62,'C4:2:2.2 G4:2:2.2 C5:2:2.2'),('glock',54,'C7:2:1 E7:2.25:1 G7:2.5:1'),('timpani',72,'G2:1.75:.2 C3:2:1.5')]),
 'badge':(108,[('trumpet',88,'D5:0:.7 A4:.75:.2 D5:1:.45 E5:1.5:.45 F#5:2:.9 E5:3:.45 F#5:3.5:.45 A5:4:3'),('horn',80,'A4:0:.9 F#4:1:.9 A4:2:.9 G4:3:.9 F#4:4:3'),('strings',70,'D4:0:2 A4:0:2 G4:2:2 B4:2:2 D4:4:3.2 A4:4:3.2 F#5:4:3.2'),('glock',52,'D7:4:1 F#7:4.25:1 A7:4.5:1.5'),('timpani',80,'D3:0:1 G2:2:1 A2:3.5:.4 D3:4:2.4')]),
 'flute':(66,[('shaku',92,'A4:0:.5 D5:.5:.5 E5:1:.5 F#5:1.5:1.4 E5:3:.5 D5:3.5:.5 A5:4:1.5 G5:5.5:.5 F#5:6:.5 E5:6.5:.5 D5:7:2.6'),('harp',46,'D4:3:1 A4:3.25:1 D5:3.5:1 G4:5.5:1 B4:5.75:1 D5:6:1 D4:7:2 F#4:7.25:2 A4:7.5:2 D5:7.75:2'),('strings',44,'D4:4:3 F#4:4:1.5 A4:4:1.5 G4:5.5:1.5 B4:5.5:1.5 D4:7:3 F#4:7:3 A4:7:3')]),
}
