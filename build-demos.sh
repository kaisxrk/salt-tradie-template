#!/usr/bin/env bash
# Rebuild both demo sites and gather them into demo-site/ for demo.saltstudios.com.au:
#   /       the carpentry demo (Pioneer Carpentry)
#   /cafe/  the café demo (Low Tide Coffee)
#   /common-room/  concept for The Common Room Espresso Bar (a real café, pitch mockup)
#   /stillnmotion/  concept for Still n Motion (a real videographer, pitch mockup; hand-built, not a template)
#   /woodmans-axe/  concept for Woodman's Axe Espresso (real café, pitch mockup; hand-built)
set -euo pipefail
cd "$(dirname "$0")"
node build.mjs clients/pioneer-carpentry
node build-cafe.mjs clients/low-tide-coffee
rm -rf demo-site
cp -r clients/pioneer-carpentry/site demo-site
cp -r clients/low-tide-coffee/site demo-site/cafe
node build-cafe.mjs clients/common-room
cp -r clients/common-room/site demo-site/common-room
rm demo-site/common-room/robots.txt demo-site/common-room/sitemap.xml
cp -r concepts/stillnmotion demo-site/stillnmotion
cp -r concepts/woodmans-axe demo-site/woodmans-axe
rm demo-site/cafe/robots.txt demo-site/cafe/sitemap.xml
echo "demo-site ready"
