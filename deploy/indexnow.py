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

# The engines share what they receive with each other, so one acceptance is enough.
ENGINES = ['api.indexnow.org', 'yandex.com', 'search.seznam.cz']
for i in range(0, len(send), 10000):
    batch = send[i:i + 10000]
    body = json.dumps({'host': 'smartassfacts.com', 'key': KEY, 'keyLocation': f'{SITE}/{KEY}.txt',
                       'urlList': batch}).encode()
    accepted = 0
    for engine in ENGINES:
        req = urllib.request.Request(f'https://{engine}/indexnow', body,
                                     {'Content-Type': 'application/json; charset=utf-8', 'User-Agent': 'indexnow-submit'})
        try:
            status = urllib.request.urlopen(req, timeout=60).status
            accepted += 1
        except OSError as e:
            status = getattr(e, 'code', e)
        print(f'indexnow: {len(batch)} pages to {engine}, answer {status}')
    if not accepted:
        sys.exit('indexnow: no engine accepted, will try again next run')

old.update(now)
with open(STATE, 'w') as f:
    json.dump(old, f)
print(f'indexnow: {len(send)} of {len(urls)} pages were new or changed')
