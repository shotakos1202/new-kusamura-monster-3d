#!/usr/bin/env python3
# v10 で 新しく のせる 字幕の 透明PNG（v9 と 同じ 書体・大きさ・影）。使い方：sub10.py 出力.png 文
import sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H=1280,720;f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',34,index=0);t=sys.argv[2]
im=Image.new('RGBA',(W,H));px=im.load()
for y in range(534,H):
  a=int(150*((y-534)/(H-534))**1.2)
  for x in range(W):px[x,y]=(0,0,0,a)
b=f.getbbox(t);x=(W-(b[2]-b[0]))//2-b[0];y=631-b[1]
s=Image.new('RGBA',(W,H));ImageDraw.Draw(s).text((x+1,y+2),t,font=f,fill=(0,0,0,230));s=s.filter(ImageFilter.GaussianBlur(3));im=Image.alpha_composite(Image.alpha_composite(im,s),s);ImageDraw.Draw(im).text((x,y),t,font=f,fill=(255,255,255,255));im.save(sys.argv[1])
