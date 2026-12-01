#!/usr/bin/env node
// Salt Studios café template: build a café's site from its details file.
//   node build-cafe.mjs clients/<cafe-folder>
// Writes the finished site to clients/<cafe-folder>/site/  (upload that folder to Cloudflare Pages).
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('usage: node build-cafe.mjs clients/<cafe-folder>'); process.exit(1); }
const root = path.dirname(new URL(import.meta.url).pathname);
const c = JSON.parse(fs.readFileSync(path.join(dir, 'client.json'), 'utf8'));
const out = path.join(dir, 'site');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets', 'img'), { recursive: true });

// ---------- helpers ----------
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tel = c.phone.replace(/[^\d+]/g, '');
const year = new Date().getFullYear();
const base = `https://${c.domain}`;
const place = c.suburb || c.town;
const col = { ground: '#f6f1e7', ink: '#2b2622', panel1: '#d9a27a', panel2: '#3f4a3c', panel3: '#6b2e2a', ...(c.colours || {}) };
const time = hm => { const [h, m] = hm.split(':').map(Number); const ap = h < 12 ? 'am' : 'pm'; const h12 = h % 12 || 12; return m ? `${h12}:${String(m).padStart(2, '0')}${ap}` : `${h12}${ap}`; };
const hoursLine = h => `${time(h.open)} – ${time(h.close)}`;
const price = p => typeof p === 'number' ? (Number.isInteger(p) ? String(p) : p.toFixed(1)) : esc(p);
const tagNames = { V: 'Vegetarian', VG: 'Vegan', GF: 'Gluten free', GFO: 'Gluten free option', DF: 'Dairy free' };
const order = c.orderUrl ? { href: c.orderUrl, label: 'Order online' } : null;
const ic = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};

// copy assets and photos
fs.copyFileSync(path.join(root, 'src/cafe/cafe.css'), path.join(out, 'assets/cafe.css'));
fs.copyFileSync(path.join(root, 'src/assets/site.js'), path.join(out, 'assets/site.js'));
const usedPhotos = new Set([c.logo, c.photos.hero, c.photos.about, c.photos.functions, ...(c.photos.strip || []), ...c.knownFor.map(k => k.photo)].filter(Boolean));
for (const f of usedPhotos) fs.copyFileSync(path.join(dir, 'photos', f), path.join(out, 'assets/img', f));
const credits = fs.existsSync(path.join(dir, 'photos/credits.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'photos/credits.json'), 'utf8')).filter(p => usedPhotos.has(p.file)) : [];

// ---------- page shell ----------
const page = ({ title, description, canonical, body }) => `<!doctype html>
<html lang="en-AU">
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
<meta name="theme-color" content="${col.ground}">
${c.logo ? `<link rel="icon" href="assets/img/${esc(c.logo)}">
` : ''}
<link rel="preconnect" href="https://api.fontshare.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/cafe.css">
<style>:root{--ground:${col.ground};--ink:${col.ink};--panel1:${col.panel1};--panel2:${col.panel2};--panel3:${col.panel3}}</style>
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'CafeOrCoffeeShop', name: c.business, description, url: base,
  telephone: c.phone, email: c.email || undefined, image: `${base}/assets/img/${c.photos.hero}`, hasMenu: `${base}/#menu`,
  servesCuisine: ['Coffee', 'Breakfast', 'Brunch'], acceptsReservations: false,
  address: { '@type': 'PostalAddress', streetAddress: c.address, addressLocality: place, addressRegion: 'QLD', addressCountry: 'AU' },
  openingHoursSpecification: c.hours.map(h => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map(d => ({ Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday', Sa: 'Saturday', Su: 'Sunday' })[d]), opens: h.open, closes: h.close })),
})}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${c.concept ? `<div class="demo-banner">A website concept for ${esc(c.business)} by <a href="https://www.saltstudios.com.au">Salt Studios</a>. Not the official site.</div>` : c.demo ? `<div class="demo-banner">Example website for a made-up café, built by <a href="https://www.saltstudios.com.au">Salt Studios</a>. Starter sites from $495.</div>` : ''}
<div class="topbar"><div class="wrap">
  <span class="topbar__hours" data-hours='${esc(JSON.stringify(c.hours))}'>${esc(c.hours.length === 1 && c.hours[0].days.length < 7 ? `Open ${c.hours[0].label}` : 'Open 7 days')}</span>
  <span><a href="${esc(c.mapUrl)}" target="_blank" rel="noopener">${esc(c.address)}</a></span>
</div></div>
<header class="nav"><div class="wrap">
  <a class="nav__logo" href="index.html">${c.logo ? `<img src="assets/img/${esc(c.logo)}" alt="" width="34" height="45">` : ''}<span>${esc(c.logoText || c.business)}</span></a>
  <nav class="nav__links" aria-label="Main">
    <a href="index.html#menu">Menu</a><a href="index.html#about">About</a><a href="index.html#functions">Catering</a><a href="index.html#visit">Find us</a>
  </nav>
  ${order ? `<a class="btn btn--small" href="${esc(order.href)}">${order.label}</a>` : `<a class="btn btn--small" href="tel:${tel}">Call us</a>`}
  <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7h16M2 13h16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
</div></header>
<main id="main">
${body}
</main>
<footer class="footer"><div class="wrap">
  <div class="footer__grid">
    <div><p class="footer__name">${esc(c.business)}</p><p>${esc(c.tagline || `Coffee and brunch in ${place}.`)}</p></div>
    <div><p class="footer__label">Visit</p><p><a href="${esc(c.mapUrl)}" target="_blank" rel="noopener">${esc(c.address)}</a></p></div>
    <div><p class="footer__label">Hours</p>${c.hours.map(h => `<p>${esc(h.label)}<br>${hoursLine(h)}</p>`).join('')}</div>
    <div><p class="footer__label">Contact</p><p><a href="tel:${tel}">${esc(c.phone)}</a>${c.email ? `<br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}${c.instagram ? `<br><a href="${esc(c.instagram)}">Instagram</a>` : ''}${c.facebook ? `<br><a href="${esc(c.facebook)}">Facebook</a>` : ''}</p></div>
  </div>
  <div class="footer__legal"><span>&copy; ${year} ${esc(c.business)}${c.abn ? ` · ABN ${esc(c.abn)}` : ''} · <a href="privacy.html">Privacy</a>${credits.length ? ' · <a href="credits.html">Photo credits</a>' : ''}</span><span>Website by <a href="https://www.saltstudios.com.au">Salt Studios</a></span></div>
</div></footer>
<div class="callbar">${order ? `<a class="btn" href="${esc(order.href)}">${order.label}</a>` : `<a class="btn" href="index.html#menu">Menu</a>`}<a class="btn btn--line" href="${esc(c.mapUrl)}" target="_blank" rel="noopener">${ic.pin}Directions</a></div>
<script src="assets/site.js" defer></script>
<script>${openNowScript}</script>
</body>
</html>
`;

// "Open now until 2pm" in the top bar, worked out in the visitor's browser from the hours.
const openNowScript = `(function(){var el=document.querySelector('.topbar__hours');if(!el)return;try{var hrs=JSON.parse(el.dataset.hours),d=new Date(new Date().toLocaleString('en-US',{timeZone:'Australia/Brisbane'})),code=['Su','Mo','Tu','We','Th','Fr','Sa'][d.getDay()],now=d.getHours()*60+d.getMinutes();var t=function(s){var p=s.split(':');return +p[0]*60+ +p[1]};var f=function(s){var p=s.split(':'),h=+p[0],m=+p[1];return (h%12||12)+(m?':'+('0'+m).slice(-2):'')+(h<12?'am':'pm')};var h=hrs.filter(function(x){return x.days.indexOf(code)>-1})[0];if(h&&now>=t(h.open)&&now<t(h.close)){el.innerHTML='<i class="dot"></i>Open now until '+f(h.close)}else if(h&&now<t(h.open)){el.textContent='Opens today at '+f(h.open)}else{el.textContent='Closed now · '+el.textContent}}catch(e){}})();`;

// ---------- home page ----------
const knownHTML = c.knownFor.map(k => `
    <article class="known__item reveal"><div class="known__img"><img src="assets/img/${esc(k.photo)}" alt="${esc(k.name)} at ${esc(c.business)}" loading="lazy"></div><h3>${esc(k.name)}${k.price ? ` <span class="known__price">${price(k.price)}</span>` : ''}</h3><p>${esc(k.line)}</p></article>`).join('');

const menuHTML = c.menu.map(g => `
    <div class="menu__group reveal">
      <div class="menu__head"><h3>${esc(g.group)}</h3>${g.note ? `<p>${esc(g.note)}</p>` : ''}</div>
      <ul>${g.items.map(i => `
        <li><div class="menu__line"><span class="menu__name">${esc(i.name)}</span><span class="menu__price">${price(i.price)}</span></div>${i.desc ? `<p class="menu__desc">${esc(i.desc)}</p>` : ''}${i.tags && i.tags.length ? `<p class="menu__tags">${i.tags.map(t => `<abbr title="${esc(tagNames[t] || t)}">${esc(t)}</abbr>`).join('')}</p>` : ''}</li>`).join('')}
      </ul>
    </div>`).join('');

const homeBody = `
<section class="split split--hero">
  <div class="split__panel" style="--panel:var(--panel1)"><div class="split__text">
    <h1 class="rise">${esc(c.headline)}</h1>
    <p class="rise">${esc(c.intro)}</p>
    <div class="actions rise">${order ? `<a class="btn" href="${esc(order.href)}">${order.label}</a>` : ''}<a class="btn btn--line" href="#menu">See the menu</a></div>
  </div></div>
  <div class="split__img"><img src="assets/img/${esc(c.photos.hero)}" alt="Inside ${esc(c.business)}" fetchpriority="high"></div>
</section>

<section class="section known" id="known"><div class="wrap">
  <h2 class="title reveal">What people come back for</h2>
  <div class="known__grid">${knownHTML}
  </div>
</div></section>

<section class="split split--flip" id="about">
  <div class="split__panel" style="--panel:var(--panel2)"><div class="split__text reveal">
    <h2>${esc(c.about.title)}</h2>
    <p>${esc(c.about.text)}</p>
  </div></div>
  <div class="split__img"><img src="assets/img/${esc(c.photos.about)}" alt="Coffee being made at ${esc(c.business)}" loading="lazy"></div>
</section>

<section class="section menu" id="menu"><div class="wrap">
  <div class="menu__top reveal"><h2 class="title">Menu</h2><p>${c.menuNote ? esc(c.menuNote) + ' ' : ''}Prices in dollars. <abbr title="Vegetarian">V</abbr> vegetarian · <abbr title="Vegan">VG</abbr> vegan · <abbr title="Gluten free">GF</abbr> gluten free · <abbr title="Gluten free option">GFO</abbr> gluten free option. Tell us about any allergies when you order.</p></div>
  <div class="menu__grid">${menuHTML}
  </div>
</div></section>

${c.rating || (c.reviews || []).length ? `<section class="section reviews" id="reviews"><div class="wrap">
  <div class="reviews__top reveal">${c.rating ? `<p class="reviews__score">${esc(c.rating.score)}<span aria-hidden="true">★★★★★</span></p><p class="reviews__count">From ${esc(c.rating.count)} Google reviews${c.rating.url ? ` · <a href="${esc(c.rating.url)}" target="_blank" rel="noopener">Read them on Google</a>` : ''}</p>` : `<h2 class="title">What people say</h2>`}</div>
  ${(c.reviews || []).length ? `<div class="reviews__grid">${c.reviews.map(r => `<blockquote class="review reveal"><p>“${esc(r.text)}”</p><cite>${esc(r.name)}</cite></blockquote>`).join('')}</div>` : ''}
</div></section>` : ''}

${(c.photos.strip || []).length ? `<section class="strip reveal">${c.photos.strip.map(f => `<img src="assets/img/${esc(f)}" alt="Food at ${esc(c.business)}" loading="lazy">`).join('')}</section>` : ''}

<section class="split" id="functions">
  <div class="split__panel" style="--panel:var(--panel3)"><div class="split__text reveal">
    <h2>${esc(c.functions.title)}</h2>
    <p>${esc(c.functions.text)}</p>
    <div class="actions"><a class="btn btn--light" href="#visit">Send an enquiry</a></div>
  </div></div>
  <div class="split__img"><img src="assets/img/${esc(c.photos.functions)}" alt="The space at ${esc(c.business)}" loading="lazy"></div>
</section>

<section class="section visit" id="visit"><div class="wrap visit__grid">
  <div class="reveal">
    <h2 class="title">Find us</h2>
    <p class="visit__address"><a href="${esc(c.mapUrl)}" target="_blank" rel="noopener">${esc(c.address)}</a></p>
    <dl class="hours">${c.hours.map(h => `<div><dt>${esc(h.label)}</dt><dd>${hoursLine(h)}</dd></div>`).join('')}</dl>
    <div class="actions"><a class="btn" href="${esc(c.mapUrl)}" target="_blank" rel="noopener">${ic.pin}Get directions</a><a class="btn btn--line" href="tel:${tel}">${ic.phone}${esc(c.phone)}</a></div>
  </div>
  <form class="form reveal" method="POST" action="${c.formspreeId ? `https://formspree.io/f/${esc(c.formspreeId)}` : '#visit'}" data-endpoint="${c.formspreeId ? `https://formspree.io/f/${esc(c.formspreeId)}` : ''}" novalidate>
    <h3>Catering and function enquiries</h3>
    <input type="hidden" name="_subject" value="New enquiry from the ${esc(c.business)} website">
    <p hidden><label>Leave this empty: <input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></p>
    <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required aria-describedby="e-name"><p class="field__error" id="e-name" hidden>Please add your name.</p></div>
    <div class="field"><label for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>
    <div class="field field--full"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required aria-describedby="e-email"><p class="field__error" id="e-email" hidden>Please add an email address with an @.</p></div>
    <div class="field field--full"><label for="f-msg">Date, number of people and what you need</label><textarea id="f-msg" name="message" required aria-describedby="e-msg"></textarea><p class="field__error" id="e-msg" hidden>Please add a few details.</p></div>
    <div class="form__foot"><button class="btn" type="submit">Send enquiry</button><p class="form__status" role="status"></p></div>
  </form>
</div></section>
`;

const write = (file, html) => fs.writeFileSync(path.join(out, file), html);
const desc = c.description || `${c.business} is a café in ${place}, ${c.town}. Coffee, breakfast and lunch, open 7 days. See the menu, opening hours and directions.`;
write('index.html', page({ title: c.title || `${c.business} | Café in ${place}, ${c.town}`, description: desc, canonical: '', body: homeBody }));

const simple = (title, inner) => `
<section class="section"><div class="wrap narrow"><h1 class="title">${esc(title)}</h1>${inner}</div></section>`;
write('privacy.html', page({ title: `Privacy | ${c.business}`, description: `How ${c.business} handles your personal information.`, canonical: 'privacy.html', body: simple('Privacy', `
  <p>When you send an enquiry through this website, we collect the details you give us (your name, phone, email and message) so we can reply. Form submissions are handled by Formspree and delivered to our email. We don't sell or share your details, and we won't send you marketing without asking. To see, correct or delete your information, contact us on ${esc(c.phone)}${c.email ? ` or ${esc(c.email)}` : ''}.</p>`) }));
if (credits.length) write('credits.html', page({ title: `Photo credits | ${c.business}`, description: 'Photo credits.', canonical: 'credits.html', body: simple('Photo credits', `
  <ul>${credits.map(p => `<li>${esc(p.file)}: ${p.photographer ? esc(p.photographer) + ', ' : ''}${esc(p.licence)}, <a href="${esc(p.source)}">source</a></li>`).join('')}</ul>`) }));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${base}/</loc></url>\n</urlset>\n`);
write('robots.txt', c.demo ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);

console.log(`built ${c.business} -> ${out}`);
if (!c.formspreeId) console.log('note: no formspreeId yet, so the form shows a demo message instead of sending');
