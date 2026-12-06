import sys,base64,json,asyncio
from playwright.async_api import async_playwright
jobs=json.loads(sys.argv[1])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
    pg=await b.new_page();await pg.goto('file:///tmp/sil/r.html')
    for j in jobs:
      d=await pg.evaluate('a=>render(...a)',j['a']);open(j['o'],'wb').write(base64.b64decode(d.split(',')[1]))
    await b.close()
asyncio.run(main())
