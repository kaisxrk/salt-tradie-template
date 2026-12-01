#!/usr/bin/env bash
# Rebuild both demo sites and gather them into demo-site/ for demo.saltstudios.com.au:
#   /       the carpentry demo (Pioneer Carpentry)
#   /cafe/  the café demo (Low Tide Coffee)
set -euo pipefail
cd "$(dirname "$0")"
node build.mjs clients/pioneer-carpentry
node build-cafe.mjs clients/low-tide-coffee
rm -rf demo-site
cp -r clients/pioneer-carpentry/site demo-site
cp -r clients/low-tide-coffee/site demo-site/cafe
rm demo-site/cafe/robots.txt demo-site/cafe/sitemap.xml
echo "demo-site ready"
