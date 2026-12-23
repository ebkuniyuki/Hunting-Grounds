from h import *
import http.server,threading,functools
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/home/claude/hunting-grounds')
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/hunting-grounds',**k)
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),Q); threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':700,'height':340}); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)))
    g.goto('http://localhost:8123/index.html'); g.wait_for_function("window.HG&&HG.ui?.name==='menu'",timeout=90000); g.evaluate("navigator.serviceWorker.ready.then(()=>1)"); g.wait_for_timeout(1500)
    sv.shutdown(); sv.server_close(); g.reload(); g.wait_for_function("window.HG&&HG.ui?.name==='menu'",timeout=90000); print('offline reload ok',errs)
    q=c.new_page(); q.on('pageerror',lambda e:errs.append(str(e))); q.goto('file:///home/claude/hg/dist/artifact.html'); q.wait_for_function("window.HG&&HG.ui?.name==='menu'",timeout=90000); print('artifact build ok',errs); b.close()
