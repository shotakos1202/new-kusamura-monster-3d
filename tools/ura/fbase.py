import base64,glob,http.server,threading,sys,subprocess,time
from playwright.sync_api import sync_playwright
import os
GD=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
class Q(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*a):super().__init__(*a,directory=GD+'dist/game')
  def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=sv.serve_forever,daemon=True).start()
N=os.environ.get('THREE_NPM','/tmp/m/three/node_modules/three')+'/'  # npm i three@0.128.0 の 置き場
def start(p,w,h):
  b=p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')[0],args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_context(service_workers='block',viewport={'width':w,'height':h}).new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:400]));pg.on('console',lambda m:print('C',m.text[:600]) if m.type in('error','log') and 'ERR_' not in m.text and '403' not in m.text else None)
  def rt(r):
    u=r.request.url
    if '127.0.0.1' in u:return r.continue_()
    if 'three.min.js' in u:return r.fulfill(path=N+'build/three.min.js',content_type='text/javascript')
    if 'GLTFLoader' in u:return r.fulfill(path=N+'examples/js/loaders/GLTFLoader.js',content_type='text/javascript')
    return r.abort()
  pg.route('**/*',rt);pg.goto('http://127.0.0.1:%d/index.html'%sv.server_port);pg.wait_for_timeout(2500);pg.add_script_tag(path=GD+'tools/opening/film.js')
  pg.evaluate("async()=>{await DATA_READY;heroTone=()=>{};hookFilm();$('title').style.display='none';document.head.insertAdjacentHTML('beforeend','<style>*{transition:none!important}#hud,#mute,.ab,#zone,#devBtn,#mnuBtn,#base,#pills,#fade{display:none!important}</style>');}")
  return b,pg
