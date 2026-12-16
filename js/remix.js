/* Fabiola Cakes — remix : parallaxe des coins + TravelingCake (technique inspirée, implémentation originale) */
(() => {
  'use strict';

  const hero = document.getElementById('accueil');
  if (!hero) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Coins : parallaxe à vitesses différentes */
  const corners = Array.prototype.slice.call(document.querySelectorAll('.rb-corner'));
  if (!reduced && corners.length) {
    const factors = corners.map((c) => parseFloat(c.dataset.rate || '0.3'));
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      if (y > (hero.offsetHeight || 1) * 1.25) return;
      for (let i = 0; i < corners.length; i++) {
        corners[i].style.transform = 'translate3d(0,' + (y * factors[i]).toFixed(1) + 'px,0)';
      }
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* TravelingCake : le gâteau du hero vole vers la section saveurs */
  const srcImg = document.getElementById('rb-travel-img');
  const anchorA = document.getElementById('rb-travel-a');
  const anchorB = document.getElementById('rb-travel-b');
  if (reduced || !srcImg || !anchorA || !anchorB) return;

  const fly = document.createElement('img');
  fly.className = 'rb-travel-fly';
  fly.alt = '';
  fly.setAttribute('aria-hidden', 'true');
  fly.src = srcImg.currentSrc || srcImg.src;
  document.body.appendChild(fly);

  let a = null;
  let b = null;
  let vh = window.innerHeight;

  const measure = () => {
    vh = window.innerHeight;
    const sy = window.scrollY || window.pageYOffset || 0;
    const ra = anchorA.getBoundingClientRect();
    const rb = anchorB.getBoundingClientRect();
    a = { top: ra.top + sy, left: ra.left, w: ra.width };
    b = { top: rb.top + sy, left: rb.left, w: rb.width };
  };

  const lerp = (p, v1, v2) => v1 + (v2 - v1) * p;

  let ticking = false;
  const update = () => {
    ticking = false;
    if (!a || !b || a.w === 0 || b.w === 0) measure();
    if (!a || !b || a.w === 0 || b.w === 0) return;

    const sy = window.scrollY || window.pageYOffset || 0;
    const start = a.top - vh * 0.3;
    const end = b.top - vh * 0.4;
    const span = Math.max(end - start, 1);
    const p = Math.min(Math.max((sy - start) / span, 0), 1);

    if (p <= 0 || p >= 1 || sy > b.top) {
      fly.style.opacity = '0';
      srcImg.style.opacity = '1';
      return;
    }

    const edge = Math.min(p / 0.08, (1 - p) / 0.12, 1);
    const w = lerp(p, a.w, b.w);
    const left = lerp(p, a.left, b.left);
    const top = lerp(p, a.top - sy, b.top - sy);

    fly.style.width = w.toFixed(1) + 'px';
    fly.style.left = left.toFixed(1) + 'px';
    fly.style.top = top.toFixed(1) + 'px';
    fly.style.opacity = edge.toFixed(3);
    srcImg.style.opacity = p > 0.02 && p < 0.98 ? '0' : '1';
  };

  const onScroll = () => {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  };

  const onResize = () => { measure(); update(); };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);

  const boot = () => { measure(); update(); };
  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
  setTimeout(boot, 500);
})();
