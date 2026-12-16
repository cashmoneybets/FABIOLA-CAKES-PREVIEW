/* Fabiola Cakes — interactions venom : navbar, menu mobile, parallaxe, TravelingCake, reveals */
(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || document).querySelectorAll(s));

  /* ===== Navbar : état scrolled ===== */
  const nav = $('.vn-nav');
  if (nav) {
    const onNav = () => nav.classList.toggle('vn-scrolled', (window.scrollY || 0) > 80);
    window.addEventListener('scroll', onNav, { passive: true });
    onNav();
  }

  /* ===== Menu mobile ===== */
  const burger = $('.vn-burger');
  if (burger) {
    burger.addEventListener('click', () => document.body.classList.toggle('vn-open'));
    $$('.vn-overlay a').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('vn-open')));
  }

  /* ===== Reveals ===== */
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -60px 0px' });
    $$('.rv').forEach((el) => io.observe(el));
  } else {
    $$('.rv').forEach((el) => el.classList.add('in'));
  }

  /* ===== Parallaxe : interpolateur de keyframes =====
     data-a = JSON { prop: [[p, v], ...] }, scope = section [data-scope]
     hero: p = -top/height ('start start' -> 'end start')
     autres: p = (vh - top) / (vh + height) ('start end' -> 'end start') */
  const lerpKeys = (keys, p) => {
    if (p <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (p <= keys[i][0]) {
        const t = (p - keys[i - 1][0]) / Math.max(keys[i][0] - keys[i - 1][0], 1e-6);
        return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * t;
      }
    }
    return keys[keys.length - 1][1];
  };

  const scopes = [];
  $$('[data-scope]').forEach((sc) => {
    const items = $$('[data-a]', sc).map((el) => {
      try { return { el, spec: JSON.parse(el.dataset.a) }; } catch (_) { return null; }
    }).filter(Boolean);
    if (items.length) scopes.push({ sc, items, hero: sc.dataset.scope === 'hero' });
  });

  if (!reduced && scopes.length) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      const sy = window.scrollY || 0;
      for (const { sc, items, hero } of scopes) {
        const r = sc.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const p = hero
          ? Math.min(Math.max(-r.top / Math.max(r.height, 1), 0), 1)
          : Math.min(Math.max((vh - r.top) / (vh + r.height), 0), 1);
        for (const { el, spec } of items) {
          let tf = '';
          if (spec.x) tf += ' translateX(' + lerpKeys(spec.x, p).toFixed(2) + 'px)';
          if (spec.y) tf += ' translateY(' + lerpKeys(spec.y, p).toFixed(2) + 'px)';
          if (tf) el.style.transform = tf.trim();
          if (spec.o) el.style.opacity = Math.min(Math.max(lerpKeys(spec.o, p), 0), 1).toFixed(3);
        }
      }
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ===== TravelingCake : hero -> carte featured ===== */
  const srcImg = document.getElementById('rb-travel-img');
  const anchorA = document.getElementById('rb-travel-a');
  const anchorB = document.getElementById('featured-cake-anchor');
  if (!reduced && srcImg && anchorA && anchorB) {
    const fly = document.createElement('img');
    fly.className = 'vn-fly';
    fly.alt = '';
    fly.setAttribute('aria-hidden', 'true');
    fly.src = srcImg.currentSrc || srcImg.src;
    document.body.appendChild(fly);

    let a = null;
    let b = null;
    let vh = window.innerHeight;

    const measure = () => {
      vh = window.innerHeight;
      const sy = window.scrollY || 0;
      const ra = anchorA.getBoundingClientRect();
      const rb = anchorB.getBoundingClientRect();
      a = { top: ra.top + sy, left: ra.left, w: ra.width };
      b = { top: rb.top + sy, left: rb.left, w: rb.width };
    };

    const lerp = (t, v1, v2) => v1 + (v2 - v1) * t;
    let ticking = false;
    const update = () => {
      ticking = false;
      if (!a || !b || a.w === 0 || b.w === 0) measure();
      if (!a || !b || a.w === 0 || b.w === 0) return;

      const sy = window.scrollY || 0;
      const start = a.top - vh * 0.3;
      const end = b.top - vh * 0.4;
      const p = Math.min(Math.max((sy - start) / Math.max(end - start, 1), 0), 1);

      if (p <= 0 || p >= 1 || sy > b.top) {
        fly.style.opacity = '0';
        srcImg.style.opacity = '1';
        return;
      }

      const edge = Math.min(p / 0.08, (1 - p) / 0.12, 1);
      fly.style.width = lerp(p, a.w, b.w).toFixed(1) + 'px';
      fly.style.left = lerp(p, a.left, b.left).toFixed(1) + 'px';
      fly.style.top = lerp(p, a.top - sy, b.top - sy).toFixed(1) + 'px';
      fly.style.opacity = edge.toFixed(3);
      srcImg.style.opacity = p > 0.02 && p < 0.98 ? '0' : '1';
    };

    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', () => { measure(); update(); });

    const boot = () => { measure(); update(); };
    if (document.readyState === 'complete') boot();
    else window.addEventListener('load', boot);
    setTimeout(boot, 500);
  }
})();
