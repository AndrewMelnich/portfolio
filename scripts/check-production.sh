#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../frontend"

export CI=true PUBLIC_ENV=production PUBLIC_HOST=https://andrewmelnichenko.com
export PUBLIC_API_HOST="$PUBLIC_HOST" PUBLIC_FIGMA_TOKEN='' PUBLIC_FIGMA_FILE_ID=''

pnpm install --frozen-lockfile
if [[ "${GITHUB_ACTIONS:-}" == true ]]; then
    pnpm exec playwright install --with-deps chromium
else
    pnpm exec playwright install chromium
fi
pnpm pwa-icons
pnpm build
test -s build/sitemap.xml
pnpm tsc
pnpm test:ci
pnpm test:html
export FSTACK_VERIFY_PORT
FSTACK_VERIFY_PORT=$(node -e "const s = require('net').createServer()
s.listen(0, '127.0.0.1', () => { console.log(s.address().port); s.close() })")
PORTFOLIO_PREBUILT=1 pnpm test:e2e --retries=0 --forbid-only
