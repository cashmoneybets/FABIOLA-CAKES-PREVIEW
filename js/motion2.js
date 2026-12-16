(function () {
  'use strict';

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const lang = localStorage.getItem('lang') || 'fr';
  const tr = (key) => (I18N[lang] && I18N[lang][key]) || I18N.fr[key] || key;

  /* ---------- Loader ---------- */
  const loaderEl = $('.lux-loader');
  if (loaderEl) {
    document.documentElement.classList.add('is-loading');
    const done = () => {
      document.documentElement.classList.remove('is-loading');
      document.documentElement.classList.add('is-loaded');
    };
    if (document.readyState === 'complete') setTimeout(done, 550);
    else {
      window.addEventListener('load', () => setTimeout(done, 400));
      setTimeout(done, 2300);
    }
  } else {
    document.documentElement.classList.add('is-loaded');
  }

  /* ---------- Titre lettre par lettre ---------- */
  function splitChars(el) {
    const text = el.textContent;
    el.textContent = '';
    const frag = document.createDocumentFragment();
    for (const ch of text) {
      const s = document.createElement('span');
      s.className = 'char';
      s.textContent = ch === ' ' ? '\u00A0' : ch;
      frag.appendChild(s);
    }
    el.appendChild(frag);
    return $$('.char', el);
  }

  const title = $('.hero .hero-title');
  if (title && !title.dataset.chars) {
    const nameSpan = title.querySelector('span');
    const firstText = (title.firstChild.textContent || '').trim();
    title.firstChild.textContent = ' ';
    const strong = document.createElement('span');
    strong.className = 'lux-chars-first';
    strong.textContent = firstText;
    title.insertBefore(strong, title.firstChild);
    if (nameSpan) {
      nameSpan.classList.add('lux-name-accent');
      nameSpan.setAttribute('data-chars-target', '1');
    }
    title.dataset.chars = '1';
  }

  if (hasGsap && !reduceMotion && title) {
    const groups = $$('.lux-chars-first, [data-chars-target]', title).map(splitChars);
    groups.forEach((chars, gi) => {
      gsap.set(chars, { yPercent: 60, autoAlpha: 0, filter: 'blur(8px)' });
      gsap.to(chars, {
        yPercent: 0, autoAlpha: 1, filter: 'blur(0px)',
        duration: 0.85, ease: 'expo.out', stagger: 0.035, delay: 0.75 + gi * 0.5
      });
    });
    gsap.from($$('.hero .hero-logo, .hero .hero-over, .hero .hero-sub, .hero .hero-ctas, .hero .hero-badges'),
      { y: 22, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 1.35 });
  }

  /* ---------- Parallaxe hero (scrub) ---------- */
  if (hasGsap && !reduceMotion) {
    const bg = $('.hero .hero-bg');
    if (bg) {
      gsap.to(bg, {
        yPercent: 18, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
    const content = $('.hero .hero-content');
    if (content) {
      gsap.to(content, {
        yPercent: -8, autoAlpha: 0.25, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true }
      });
    }
  }

  /* ---------- Reveals au scroll (une seule famille, cohérente) ---------- */
  if (hasGsap && !reduceMotion) {
    $$('[data-lux]').forEach((el, i) => {
      gsap.from(el, {
        y: 36, autoAlpha: 0, duration: 1, ease: 'expo.out',
        delay: (i % 4) * 0.07,
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
  }

  /* ---------- Carrousel : construction ---------- */
  const rail = $('#lux-rail');
  if (rail && typeof PHOTOS !== 'undefined') {
    const n = Math.min(12, PHOTOS.length);
    rail.innerHTML = PHOTOS.slice(0, n).map((thumb, i) => `
      <a class="lux-ccard" href="galerie.html" data-tilt="7" aria-label="${tr('gallery.title')} ${i + 1}">
        <span class="lux-num">${String(i + 1).padStart(2, '0')}</span>
        <img src="${thumb}" alt="Gâteau ${i + 1}" loading="lazy" decoding="async">
        <span class="lux-sheen"></span>
      </a>
    `).join('') + `
      <a class="lux-rail-end" href="galerie.html" data-lux>
        <span class="lux-arrow">→</span>
        <strong>${tr('hero.discover')}</strong>
        <span>${tr('gallery.count')}</span>
      </a>
    `;
  }

  /* ---------- Tilt 3D ---------- */
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  function bindTilt(card) {
    const max = parseFloat(card.dataset.tilt) || 7;
    if (finePointer) {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100) + '%');
        card.style.setProperty('--my', (py * 100) + '%');
        card.style.transform = 'perspective(720px) rotateX(' + ((0.5 - py) * max).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * max).toFixed(2) + 'deg)';
      });
      card.addEventListener('pointerleave', () => {
        card.style.transition = 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)';
        card.style.transform = '';
        setTimeout(() => { card.style.transition = ''; }, 700);
      });
    } else {
      card.addEventListener('touchstart', () => { card.style.transform = 'scale(0.985)'; }, { passive: true });
      card.addEventListener('touchend', () => { card.style.transform = ''; }, { passive: true });
    }
  }
  $$('[data-tilt]').forEach(bindTilt);
  if (typeof MutationObserver !== 'undefined' && !reduceMotion) {
    new MutationObserver((muts) => {
      muts.forEach((m) => m.addedNodes.forEach((n) => {
        if (n.nodeType === 1) {
          if (n.matches && n.matches('[data-tilt]')) bindTilt(n);
          $$('[data-tilt]', n).forEach(bindTilt);
        }
      }));
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- Drag rail (souris) avec inertie ---------- */
  if (rail && finePointer) {
    let down = false, startX = 0, startScroll = 0, moved = false, vel = 0, lastX = 0;
    rail.addEventListener('pointerdown', (e) => {
      down = true; moved = false;
      startX = lastX = e.clientX; startScroll = rail.scrollLeft;
      rail.classList.add('dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      vel = e.clientX - lastX; lastX = e.clientX;
      rail.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      rail.classList.remove('dragging');
      if (Math.abs(vel) > 4) {
        let v = vel;
        (function glide() {
          v *= 0.94;
          rail.scrollLeft -= v;
          if (Math.abs(v) > 0.6) requestAnimationFrame(glide);
        })();
      }
      if (moved) rail.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true });
    });
  }

  /* ---------- Dérive automatique douce du rail ---------- */
  if (rail && !reduceMotion) {
    let paused = false, dir = 1;
    rail.addEventListener('pointerenter', () => { paused = true; });
    rail.addEventListener('pointerleave', () => { paused = false; });
    rail.addEventListener('touchstart', () => { paused = true; }, { passive: true });
    setInterval(() => {
      if (paused || document.hidden) return;
      const max = rail.scrollWidth - rail.clientWidth;
      if (max <= 0) return;
      rail.scrollLeft += dir * 0.6;
      if (rail.scrollLeft >= max - 1) dir = -1;
      if (rail.scrollLeft <= 1) dir = 1;
    }, 40);
  }

})();
