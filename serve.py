#!/usr/bin/env python3
"""Serve only the PWA assets. Audio imports stay in the browser."""
import argparse, functools, http.server, pathlib, ssl, socket
ROOT = pathlib.Path(__file__).resolve().parent / 'pwa'
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()
    def list_directory(self, path):
        self.send_error(403, 'Directory listing disabled')
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js':'text/javascript', '.webmanifest':'application/manifest+json'}
def lan_ip():
    try:
        with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as s:
            s.connect(('192.0.2.1', 80)); return s.getsockname()[0]
    except OSError:
        return 'YOUR-MAC-IP'
def main():
    p=argparse.ArgumentParser();p.add_argument('--host',default='0.0.0.0');p.add_argument('--port',default=8766,type=int);p.add_argument('--cert');p.add_argument('--key');a=p.parse_args()
    if bool(a.cert)!=bool(a.key):p.error('Supply both --cert and --key')
    server=http.server.ThreadingHTTPServer((a.host,a.port),Handler);scheme='http'
    if a.cert:
        context=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); context.load_cert_chain(a.cert,a.key);server.socket=context.wrap_socket(server.socket,server_side=True);scheme='https'
    print(f'Gouri: {scheme}://localhost:{a.port}/',flush=True)
    if a.host=='0.0.0.0':print(f'LAN:   {scheme}://{lan_ip()}:{a.port}/',flush=True)
    if scheme=='http': print('LAN HTTP is for playback/import/dictation testing. Trusted HTTPS is needed for full PWA and microphone testing.',flush=True)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
if __name__=='__main__':main()
