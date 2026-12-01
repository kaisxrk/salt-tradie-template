// Tradie template: phone menu, gentle section fade-ins, and the quote form (Formspree).
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const nav = document.querySelector('.nav');
const toggle = nav && nav.querySelector('.nav__toggle');
if (toggle) {
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(nav.classList.toggle('is-open'))));
  nav.querySelectorAll('.nav__links a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }));
}

if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-in'));
}

const form = document.querySelector('form[data-endpoint]');
if (form) {
  const status = form.querySelector('.form__status');
  const fields = [...form.querySelectorAll('[required]')];
  const check = el => {
    const ok = el.type === 'email' ? /.+@.+\..+/.test(el.value.trim()) : el.value.trim() !== '';
    el.setAttribute('aria-invalid', String(!ok));
    const err = document.getElementById(el.getAttribute('aria-describedby'));
    if (err) err.hidden = ok;
    return ok;
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = fields.filter(el => !check(el));
    if (bad.length) { status.textContent = bad.length === 1 ? '1 field to fix.' : `${bad.length} fields to fix.`; bad[0].focus(); return; }
    if (!form.dataset.endpoint) { status.textContent = 'This is a demo form. It will send once the site is live.'; return; }
    const btn = form.querySelector('[type="submit"]'); btn.disabled = true; status.textContent = 'Sending…';
    try {
      const r = await fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      form.reset(); status.textContent = "Thanks, your enquiry is in. We'll be in touch soon.";
    } catch { status.textContent = "That didn't send. Please try again, or give us a call."; }
    finally { btn.disabled = false; }
  });
}
