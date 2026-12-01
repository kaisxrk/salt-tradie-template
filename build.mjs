#!/usr/bin/env node
// Salt Studios tradie template: build a client's site from their details file.
//   node build.mjs clients/<client-folder>
// Writes the finished site to clients/<client-folder>/site/  (upload that folder to Cloudflare Pages).
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('usage: node build.mjs clients/<client-folder>'); process.exit(1); }
const root = path.dirname(new URL(import.meta.url).pathname);
const c = JSON.parse(fs.readFileSync(path.join(dir, 'client.json'), 'utf8'));
const trades = JSON.parse(fs.readFileSync(path.join(root, 'src/trades.json'), 'utf8'));
const t = trades[c.tradeType];
if (!t) { console.error(`unknown tradeType "${c.tradeType}". Choose one of: ${Object.keys(trades).join(', ')}`); process.exit(1); }
const o = c.overrides || {};
const out = path.join(dir, 'site');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets', 'img'), { recursive: true });

// ---------- helpers ----------
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const tel = c.phone.replace(/[^\d+]/g, '');
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const areasList = list(c.areas);
const services = o.services || t.services;
const why = o.why || t.why;
const faq = (o.faq || t.faq).map(f => ({ q: f.q, a: f.a.replace('{areasList}', areasList) }));
const year = new Date().getFullYear();
const base = `https://${c.domain}`;
const photos = c.photos.work;
const ic = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
};

// copy assets and photos
fs.copyFileSync(path.join(root, 'src/assets/site.css'), path.join(out, 'assets/site.css'));
fs.copyFileSync(path.join(root, 'src/assets/site.js'), path.join(out, 'assets/site.js'));
for (const f of [c.photos.hero, ...photos]) fs.copyFileSync(path.join(dir, 'photos', f), path.join(out, 'assets/img', f));
const credits = fs.existsSync(path.join(dir, 'photos/credits.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'photos/credits.json'), 'utf8')) : [];

// ---------- page shell ----------
const page = ({ file, title, description, h1, lead, body, canonical }) => `<!doctype html>
<html lang="en-AU" data-theme="${esc(c.theme || 'timber')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${c.demo ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<link rel="canonical" href="${base}/${canonical}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${base}/assets/img/${esc(c.photos.hero)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://api.fontshare.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=satoshi@500,700,800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', name: c.business,
  description, url: base, telephone: c.phone, email: c.email || undefined, image: `${base}/assets/img/${c.photos.hero}`,
  address: { '@type': 'PostalAddress', addressLocality: c.town, addressRegion: 'QLD', addressCountry: 'AU' },
  areaServed: c.areas.map(a => ({ '@type': 'City', name: a })),
})}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${c.demo ? `<div class="demo-banner">Example website for a made-up business, built by <a href="https://www.saltstudios.com.au">Salt Studios</a>. Starter sites from $495.</div>` : ''}
<div class="topbar"><div class="wrap"><span>${esc(t.trade)} servicing ${esc(c.region || c.town)}</span><span><a href="tel:${tel}">${esc(c.phone)}</a>${c.email ? ` <span class="topbar__email">&nbsp;·&nbsp; <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></span>` : ''}</span></div></div>
<header class="nav"><div class="wrap">
  <a class="nav__logo" href="index.html">${esc(c.logoText || c.business)}</a>
  <nav class="nav__links" aria-label="Main">
    <a href="index.html#services">Services</a><a href="index.html#projects">Projects</a><a href="index.html#about">About</a><a href="index.html#areas">Areas</a><a href="index.html#faq">FAQ</a><a href="index.html#quote">Contact</a>
  </nav>
  <a class="btn" href="index.html#quote">Free quote</a>
  <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6h16M2 14h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
</div></header>
<main id="main">
<section class="hero">
  <img class="hero__img" src="assets/img/${esc(c.photos.hero)}" alt="" fetchpriority="high">
  <div class="wrap">
    <span class="eyebrow">${esc(c.business)}</span>
    <h1>${esc(h1)}</h1>
    <p>${esc(lead)}</p>
    <div class="hero__actions"><a class="btn" href="index.html#quote">Get a free quote</a><a class="btn btn--line" href="tel:${tel}">${ic.phone}Call ${esc(c.phone)}</a></div>
  </div>
</section>
<div class="trust"><div class="wrap"><ul>
  <li>${ic.check}${c.licence ? 'Licensed &amp; insured' : 'Fully insured'}</li>
  <li>${ic.check}Locally owned in ${esc(c.town)}</li>
  <li>${ic.check}Free, no-obligation quotes</li>
  <li>${ic.check}${c.since ? `Trusted since ${esc(c.since)}` : 'Quality workmanship'}</li>
</ul></div></div>
${body}
<section class="quote" id="quote"><div class="wrap quote__grid">
  <div class="quote__side">
    <span class="eyebrow">Free quote</span>
    <h2>Tell us about your job</h2>
    <p>Send through a few details and we'll get back to you with a free, no-obligation quote. Prefer to chat? Give us a call.</p>
    <a class="quote__call" href="tel:${tel}">${ic.phone}${esc(c.phone)}</a>
  </div>
  <form class="form" method="POST" action="${c.formspreeId ? `https://formspree.io/f/${esc(c.formspreeId)}` : '#quote'}" data-endpoint="${c.formspreeId ? `https://formspree.io/f/${esc(c.formspreeId)}` : ''}" novalidate>
    <input type="hidden" name="_subject" value="New quote request from the ${esc(c.business)} website">
    <p hidden><label>Leave this empty: <input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></p>
    <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required aria-describedby="e-name"><p class="field__error" id="e-name" hidden>Please add your name.</p></div>
    <div class="field"><label for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" required aria-describedby="e-phone"><p class="field__error" id="e-phone" hidden>Please add a phone number.</p></div>
    <div class="field field--full"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required aria-describedby="e-email"><p class="field__error" id="e-email" hidden>Please add an email address with an @.</p></div>
    <div class="field field--full"><label for="f-suburb">Suburb</label><input id="f-suburb" name="suburb"></div>
    <div class="field field--full"><label for="f-msg">What do you need done?</label><textarea id="f-msg" name="message" required aria-describedby="e-msg"></textarea><p class="field__error" id="e-msg" hidden>Please tell us a little about the job.</p></div>
    <div class="form__foot"><button class="btn" type="submit">Send enquiry</button><p class="form__status" role="status"></p></div>
  </form>
</div></section>
</main>
<footer class="footer"><div class="wrap">
  <div class="footer__grid">
    <div><strong>${esc(c.business)}</strong><p style="margin-top:10px">${esc(t.trade)} in ${esc(c.town)}, servicing ${esc(areasList)}.</p></div>
    <div><ul><li><a href="tel:${tel}">${esc(c.phone)}</a></li>${c.email ? `<li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>` : ''}${c.facebook ? `<li><a href="${esc(c.facebook)}">Facebook</a></li>` : ''}${c.instagram ? `<li><a href="${esc(c.instagram)}">Instagram</a></li>` : ''}</ul></div>
    <div><ul>${(c.locationPages || []).map(a => `<li><a href="${slug(t.tradeLower + '-' + a)}.html">${esc(t.trade)} ${esc(a)}</a></li>`).join('')}<li><a href="privacy.html">Privacy</a></li></ul></div>
  </div>
  <div class="footer__legal"><span>&copy; ${year} ${esc(c.business)}${c.licence ? ` · ${esc(c.licence)}` : ''}${c.abn ? ` · ABN ${esc(c.abn)}` : ''}</span><span>${credits.length ? '<a href="credits.html">Photo credits</a> · ' : ''}Website by <a href="https://www.saltstudios.com.au">Salt Studios</a></span></div>
</div></footer>
<div class="callbar"><a class="btn" href="tel:${tel}">${ic.phone}Call</a><a class="btn btn--line" style="color:#fff" href="index.html#quote">Free quote</a></div>
<script src="assets/site.js" defer></script>
</body>
</html>
`;

// ---------- home page body ----------
const servicesHTML = services.map((s, i) => `
    <article class="service reveal"><div class="service__img"><img src="assets/img/${esc(photos[i % photos.length])}" alt="" loading="lazy"></div><div class="service__body"><h3>${esc(s.name)}</h3><p>${esc(s.line)}</p></div></article>`).join('');
const galleryHTML = photos.slice(0, 4).map(f => `<figure><img src="assets/img/${esc(f)}" alt="Recent ${esc(t.tradeLower)} work by ${esc(c.business)}" loading="lazy"></figure>`).join('');
const reviewsHTML = (c.reviews || []).length ? `
<section class="section" id="reviews"><div class="wrap">
  <div class="head reveal"><div><span class="eyebrow">Reviews</span><h2>What our clients say</h2></div></div>
  <div class="reviews">${c.reviews.map(r => `<blockquote class="review reveal"><div class="review__stars" aria-label="5 stars">★★★★★</div><p>${esc(r.text)}</p><cite>${esc(r.name)}${r.suburb ? `, ${esc(r.suburb)}` : ''}</cite></blockquote>`).join('')}</div>
</div></section>` : '';
const areaItem = a => (c.locationPages || []).includes(a) ? `<li>${ic.pin}<a href="${slug(t.tradeLower + '-' + a)}.html">${esc(a)}</a></li>` : `<li>${ic.pin}${esc(a)}</li>`;

const homeBody = `
<section class="section" id="about"><div class="wrap intro">
  <div class="reveal"><span class="eyebrow">About us</span><h2>Your local ${esc(t.tradeLower)} in ${esc(c.town)}</h2><p>${esc(c.about)}</p>
    <div class="intro__facts">${c.licence ? `<span>${esc(c.licence)}</span>` : ''}${c.since ? `<span>Since ${esc(c.since)}</span>` : ''}<span>${esc(c.town)} based</span></div></div>
  <div class="intro__img reveal"><img src="assets/img/${esc(photos[0])}" alt="${esc(c.business)} at work" loading="lazy"></div>
</div></section>

<section class="section" id="services"><div class="wrap">
  <div class="head reveal"><div><span class="eyebrow">Services</span><h2>What we do</h2></div><p>${esc(o.servicesIntro || `From small jobs to bigger projects, we handle ${t.tradeLower} work right across ${c.region || c.town}.`)}</p></div>
  <div class="services">${servicesHTML}
  </div>
</div></section>

<section class="why"><div class="wrap">
  <div class="head reveal"><div><span class="eyebrow">Why choose us</span><h2>Why ${esc(c.town)} locals choose ${esc(c.business)}</h2></div></div>
  <ul class="why__list">${why.map(w => `<li class="reveal"><h3>${esc(w.title)}</h3><p>${esc(w.line)}</p></li>`).join('')}</ul>
</div></section>

<section class="section" id="projects"><div class="wrap">
  <div class="head reveal"><div><span class="eyebrow">Recent projects</span><h2>Our work</h2></div><p>A few recent jobs from around ${esc(c.region || c.town)}.</p></div>
  <div class="gallery reveal">${galleryHTML}</div>
</div></section>
${reviewsHTML}
<section class="section" id="areas"><div class="wrap areas">
  <div class="reveal"><span class="eyebrow">Areas we service</span><h2 style="font-size:clamp(30px,3.6vw,46px);margin-bottom:16px">${esc(t.trade)} servicing ${esc(c.region || c.town)}</h2><p style="color:var(--muted)">Based in ${esc(c.town)}, we work across the surrounding suburbs and towns. Not sure if we cover you? Just ask.</p></div>
  <ul class="reveal">${c.areas.map(areaItem).join('')}</ul>
</div></section>

<section class="section faq" id="faq"><div class="wrap">
  <div class="head reveal"><div><span class="eyebrow">FAQ</span><h2>Common questions</h2></div></div>
  <div class="reveal">${faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>
</div></section>
`;

const write = (file, html) => fs.writeFileSync(path.join(out, file), html);
write('index.html', page({
  file: 'index.html', canonical: '',
  title: o.title || `${c.business} | ${t.trade} in ${c.town}`,
  description: o.description || `${c.business} is a local ${t.tradeLower} in ${c.town}, servicing ${areasList}. Free quotes. Call ${c.phone}.`,
  h1: o.h1 || `${t.trade} in ${c.town}`,
  lead: o.lead || t.headlineTail,
  body: homeBody,
}));

// ---------- location pages (the $75 add-on) ----------
const made = [];
for (const area of c.locationPages || []) {
  const file = `${slug(t.tradeLower + '-' + area)}.html`;
  const body = `
<section class="section"><div class="wrap intro">
  <div class="reveal"><span class="eyebrow">${esc(area)}</span><h2>Your local ${esc(t.tradeLower)} in ${esc(area)}</h2>
    <p>${esc(c.business)} looks after ${esc(t.tradeLower)} work in ${esc(area)} and the surrounding area, from small jobs to bigger projects. We're based in ${esc(c.town)}, so we're close by and easy to get hold of.</p>
    <p>Call us on <a href="tel:${tel}">${esc(c.phone)}</a> or send through the form below for a free quote.</p></div>
  <div class="intro__img reveal"><img src="assets/img/${esc(photos[1 % photos.length])}" alt="${esc(t.trade)} work in ${esc(area)}" loading="lazy"></div>
</div></section>
<section class="section"><div class="wrap">
  <div class="head reveal"><div><span class="eyebrow">Services</span><h2>${esc(t.trade)} services in ${esc(area)}</h2></div></div>
  <div class="services">${servicesHTML}</div>
</div></section>`;
  write(file, page({
    file, canonical: file,
    title: `${t.trade} ${area} | ${c.business}`,
    description: `Need a ${t.tradeLower} in ${area}? ${c.business} offers local ${t.tradeLower} services across ${area} and the ${c.region || c.town}. Free quotes.`,
    h1: `${t.trade} in ${area}`, lead: t.headlineTail, body,
  }));
  made.push(file);
}

// ---------- privacy, credits, sitemap, robots ----------
write('privacy.html', page({ file: 'privacy.html', canonical: 'privacy.html', title: `Privacy | ${c.business}`, description: `How ${c.business} handles your personal information.`, h1: 'Privacy policy', lead: `How ${c.business} handles your information.`, body: `
<section class="section"><div class="wrap" style="max-width:760px">
  <p>When you send an enquiry through this website, we collect the details you give us (your name, phone, email, suburb and message) so we can reply and quote your job. Form submissions are handled by Formspree and delivered to our email. We don't sell or share your details, and we won't send you marketing without asking. To see, correct or delete your information, contact us on ${esc(c.phone)}${c.email ? ` or ${esc(c.email)}` : ''}.</p>
</div></section>` }));
if (credits.length) write('credits.html', page({ file: 'credits.html', canonical: 'credits.html', title: `Photo credits | ${c.business}`, description: 'Photo credits.', h1: 'Photo credits', lead: 'Photos used on this website.', body: `
<section class="section"><div class="wrap" style="max-width:760px"><ul>${credits.map(p => `<li>${esc(p.file)}: ${esc(p.photographer)} (${esc(p.licence)}) <a href="${esc(p.source)}">source</a></li>`).join('')}</ul></div></section>` }));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...made].map(f => `  <url><loc>${base}/${f}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', c.demo ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);

console.log(`built ${c.business} -> ${out}`);
console.log(`pages: index.html${made.length ? ', ' + made.join(', ') : ''}, privacy.html${credits.length ? ', credits.html' : ''}`);
if (!c.formspreeId) console.log('note: no formspreeId yet, so the form shows a demo message instead of sending');
