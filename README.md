# Salt Studios tradie template ($495 Starter site)

One fixed, proven website design for trades. Each new client is just a details file and their photos;
a script builds the finished site in seconds.

## Make a new client site (about 1 to 2 hours, mostly gathering their info)

1. Copy the demo client folder and rename it:
   `clients/pioneer-carpentry` → `clients/smith-plumbing`
2. Replace the photos in `clients/smith-plumbing/photos/` with the client's own
   (`hero.webp` plus 4 work photos; landscape, at least 1600 px wide). Delete `credits.json` if
   they're all the client's own photos.
3. Fill in `clients/smith-plumbing/client.json`:
   - `business`, `tradeType` (carpenter, builder, electrician, plumber or landscaper), `town`, `region`
   - `phone`, `email`, `domain`, `licence`, `abn`, `since`, `about` (2–3 sentences in their words)
   - `areas`: every suburb or town they cover
   - `locationPages`: the areas that get their own page (the $75 add-on); leave `[]` for none
   - `reviews`: only real ones, e.g. `[{"name": "Sarah", "suburb": "Andergrove", "text": "..."}]`
   - `theme`: timber, navy, steel, forest or red
   - `formspreeId`: from a new form at formspree.io (the part after `/f/`)
   - `overrides`: optional. Change any wording, e.g. `{"h1": "Decks and pergolas in Mackay"}` or
     your own `services`, `why` or `faq` lists.
4. Build it: `node build.mjs clients/smith-plumbing`
5. The finished site is in `clients/smith-plumbing/site/`. Put that folder in its own private GitHub
   repository, connect it to Cloudflare Pages (free, no monthly cost) and add the client's domain.
6. Add the site to Google Search Console and submit `sitemap.xml`.

Or skip the typing: paste the client's answers into Claude Code and ask it to fill in `client.json`,
build the site and show you screenshots.

## What every site gets

- Phone number in the top bar, a "Call" and "Free quote" bar fixed to the bottom on phones
- Hero naming the trade and town ("Plumber in Mackay"), the headline Google weighs most
- About, services with photos, why choose us, recent projects, areas served, reviews (if any),
  FAQ, quote form (Formspree), privacy page
- Google-ready: page titles and descriptions, local business details for Google, sitemap,
  one page per location for the add-on
- Five colour themes, one font (Satoshi), subtle fade-ins that switch off for reduced motion

## Adding a trade

Add an entry to `src/trades.json` (copy an existing one and change the wording).

## Keep it a $495 job

Fixed design, one round of changes, the client supplies text and photos. Anything custom is the
$990 custom website instead.
