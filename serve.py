import http.server,os
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a): super().__init__(*a,directory='dist')
    def do_POST(s): d=s.rfile.read(int(s.headers['Content-Length'])); open('shots/'+os.path.basename(s.path),'wb').write(d); s.send_response(200); s.send_header('Content-Length','0'); s.end_headers()
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(('127.0.0.1',5472),H).serve_forever()
