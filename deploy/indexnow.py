#!/usr/bin/env python3
"""Tells Bing and the other IndexNow search engines about new or changed pages.
Runs on the server after each publish and every night. Use --all to send every page again."""
import hashlib, json, os, re, sys, urllib.request

SITE = 'https://smartassfacts.com'
KEY = '62078e68f8b94444914f7df815d3c23f'  # public by design: served at /<KEY>.txt
PUBLIC = '/var/www/web/public'
STATE = '/root/indexnow-state.json'

xml = urllib.request.urlopen('http://127.0.0.1:3002/sitemap.xml', timeout=120).read().decode()
urls = [u.replace('&amp;', '&') for u in re.findall(r'<loc>([^<]+)</loc>', xml)]
if not urls:
    sys.exit('indexnow: sitemap is empty, nothing sent')


def fingerprint(url):
    """Content hash for the hand-written pages; other pages only count as new once."""
    path = os.path.join(PUBLIC, url[len(SITE):].strip('/'), 'index.html')
    if not os.path.isfile(path):
        return ''
    with open(path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


old = json.load(open(STATE)) if os.path.exists(STATE) else {}
now = {u: fingerprint(u) for u in urls}
send = urls if '--all' in sys.argv else [u for u in urls if old.get(u) != now[u]]

for i in range(0, len(send), 10000):
    body = json.dumps({'host': 'smartassfacts.com', 'key': KEY, 'keyLocation': f'{SITE}/{KEY}.txt',
                       'urlList': send[i:i + 10000]}).encode()
    req = urllib.request.Request('https://api.indexnow.org/indexnow', body,
                                 {'Content-Type': 'application/json; charset=utf-8', 'User-Agent': 'indexnow-submit'})
    status = urllib.request.urlopen(req, timeout=60).status  # raises on an error status
    print(f'indexnow: {len(send[i:i + 10000])} pages sent, answer {status}')

old.update(now)
with open(STATE, 'w') as f:
    json.dump(old, f)
print(f'indexnow: {len(send)} of {len(urls)} pages were new or changed')
