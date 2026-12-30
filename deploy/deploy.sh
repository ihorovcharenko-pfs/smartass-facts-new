#!/bin/bash
# Publishes the current commit of the website to the VPS. Run from the repo root: bash deploy/deploy.sh
# Builds in a separate folder first, so a failed build never touches the live site.
set -euo pipefail
HOST=root@104.207.67.106
KEY=$HOME/.ssh/smartass_deploy
ssh -i "$KEY" $HOST 'rm -rf /var/www/web-new && mkdir -p /var/www/web-new'
git archive HEAD | ssh -i "$KEY" $HOST 'tar -x -C /var/www/web-new'
ssh -i "$KEY" $HOST 'set -e
cd /var/www/web-new
export API_INTERNAL_URL=http://127.0.0.1:3000 NEXT_TELEMETRY_DISABLED=1
npm ci --no-audit --no-fund
npm run build
rm -rf /var/www/web-old
[ -d /var/www/web ] && mv /var/www/web /var/www/web-old
mv /var/www/web-new /var/www/web
cd /var/www/web
# The site runs on Node 24: on Node 20 and 22 memory grew with every new page until it crashed.
pm2 delete smartass-web >/dev/null 2>&1 || true
API_INTERNAL_URL=http://127.0.0.1:3000 CAMPAIGN_API_URL=http://127.0.0.1:3000 NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 \
  pm2 start node_modules/next/dist/bin/next --name smartass-web --cwd /var/www/web --max-memory-restart 900M --interpreter /opt/node24/bin/node -- start -p 3002   # no -H: page rewrites fail with it; the firewall keeps 3002 private
pm2 save'
# Tell search engines what changed. A failure here never fails the publish.
ssh -i "$KEY" $HOST 'sleep 8; python3 /var/www/web/deploy/indexnow.py' || echo "IndexNow not sent; the nightly run will retry"
