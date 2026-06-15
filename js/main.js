/* ═══════ BIB LEGALTECH — main.js ═══════ */

// ── Scroll progress + nav
const nav      = document.getElementById('nav');
const progress = document.getElementById('scrollProgress');
const backTop  = document.getElementById('backTop');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', scrollY > 20);
  progress.style.width = (scrollY / (document.body.scrollHeight - innerHeight) * 100) + '%';
  backTop.classList.toggle('show', scrollY > innerHeight * .6);
}, { passive: true });
backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ── Mobile menu
const toggle = document.getElementById('navToggle');
const links  = document.getElementById('navLinks');
toggle?.addEventListener('click', () => {
  const o = links.classList.toggle('open');
  toggle.classList.toggle('open', o);
  toggle.setAttribute('aria-expanded', o);
  document.body.style.overflow = o ? 'hidden' : '';
});
links?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  links.classList.remove('open'); toggle.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false'); document.body.style.overflow = '';
}));

// ── Reveal on scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ── Hero title character split
(function splitHeroTitle() {
  const title = document.querySelector('.hero-title');
  if (!title) return;
  title.childNodes.forEach(node => {
    if (node.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    let i = 0;
    for (const ch of node.textContent) {
      if (ch === ' ' || ch === '\n') { frag.appendChild(document.createTextNode(ch === '\n' ? '' : ' ')); i++; continue; }
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = ch;
      s.style.setProperty('--chd', (.2 + i * .03) + 's');
      frag.appendChild(s); i++;
    }
    node.replaceWith(frag);
  });
})();

// ── Cycling subtitle
const cycleWords = ['diferente.', 'con datos.', 'con propósito.', 'con visión 360°.', 'sin límites.'];
let cycleIdx = 0;
const cycleEl = document.getElementById('titleCycle');
if (cycleEl) {
  setInterval(() => {
    cycleEl.classList.add('cycle-out');
    setTimeout(() => {
      cycleIdx = (cycleIdx + 1) % cycleWords.length;
      cycleEl.textContent = cycleWords[cycleIdx];
      cycleEl.classList.remove('cycle-out');
      cycleEl.style.animation = 'none';
      cycleEl.offsetWidth;
      cycleEl.style.animation = '';
    }, 380);
  }, 3200);
}

// ── Blur-number ticker
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
const tickIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el  = e.target;
    const tgt = parseFloat(el.dataset.target);
    const sfx = el.dataset.suffix || '';
    const dec = parseInt(el.dataset.dec || '0');
    const dur = 1600; const t0 = performance.now();
    el.classList.add('an-tick');
    function step(now) {
      const p   = Math.min((now - t0) / dur, 1);
      const val = (tgt * easeOut(p)).toFixed(dec) + sfx;
      el.textContent = val;
      if (p < 1) requestAnimationFrame(step);
      else el.classList.remove('an-tick');
    }
    requestAnimationFrame(step);
    tickIO.unobserve(el);
  });
}, { threshold: .5 });
document.querySelectorAll('.an-num').forEach(el => tickIO.observe(el));

// ── Canvas particle background
(function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], raf;
  function resize() { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function mkP() {
    return {
      x: Math.random() * W, y: H + 5,
      r: Math.random() * 1.4 + .3,
      vy: -(Math.random() * .7 + .2),
      vx: (Math.random() - .5) * .3,
      a: Math.random() * .45 + .1,
      col: Math.random() > .5 ? '0,197,168' : Math.random() > .5 ? '124,58,237' : '201,152,42'
    };
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (particles.length < 55 && Math.random() < .4) particles.push(mkP());
    particles = particles.filter(p => {
      p.x += p.vx; p.y += p.vy; p.a -= .0018;
      if (p.a <= 0 || p.y < -8) return false;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.col},${p.a})`;
      ctx.fill();
      return true;
    });
    raf = requestAnimationFrame(draw);
  }

  const heroEl = document.querySelector('.hero');
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) draw();
    else { cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); }
  }, { threshold: .05 }).observe(heroEl);
})();

// ── FAQ accordion (si existiera)
document.querySelectorAll('.faq-item').forEach(item => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    document.querySelectorAll('.faq-item[open]').forEach(o => { if (o !== item) o.open = false; });
  });
});
