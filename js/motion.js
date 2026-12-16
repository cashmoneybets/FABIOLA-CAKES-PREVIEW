(function () {
  'use strict';

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------- Loader ---------- */
  const loaderEl = $('.lux-loader');
  if (loaderEl) {
    document.documentElement.classList.add('is-loading');
    const done = () => {
      document.documentElement.classList.remove('is-loading');
      document.documentElement.classList.add('is-loaded');
    };
    if (document.readyState === 'complete') setTimeout(done, 500);
    else {
      window.addEventListener('load', () => setTimeout(done, 350));
      setTimeout(done, 2200);
    }
  } else {
    document.documentElement.classList.add('is-loaded');
  }

  /* ---------- Texte : titres découpés en lignes/mots ---------- */
  function splitLines(el) {
    const spans = $$('.lux-line > span', el);
    return spans.length ? spans : null;
  }
  function splitWords(el) {
    if (el.dataset.split) return $$('.w > i', el);
    const words = el.textContent.trim().split(/\s+/);
    const accent = el.dataset.accent;
    el.innerHTML = words.map((w, i) => {
      const last = i === words.length - 1;
      const text = accent && last ? `<em>${w}</em>` : w;
      return `<span class="w"><i>${text}</i></span>`;
    }).join(' ');
    el.dataset.split = '1';
    return $$('.w > i', el);
  }

  /* ---------- Hero ---------- */
  const heroTitle = $('.hero-lux .hero-title');
  if (hasGsap && !reduceMotion && heroTitle) {
    const lines = splitLines(heroTitle);
    if (lines) {
      gsap.set(lines, { yPercent: 110 });
      gsap.to(lines, {
        yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.14, delay: 0.55
      });
    }
    const seq = ['.hero-over', '.hero-tagline', '.hero-sub', '.hero-ctas', '.hero-badges']
      .map((s) => $('.hero-lux ' + s)).filter(Boolean);
    gsap.from(seq, { y: 26, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.09, delay: 1 });
    gsap.fromTo('.hero-lux .hero-media img',
      { scale: 1.2 },
      { scale: 1.06, duration: 2.4, ease: 'expo.out', delay: 0.2 });
  }

  /* ---------- Parallaxe multi-couches ---------- */
  if (hasGsap && !reduceMotion) {
    $$('.hero-lux .hero-media').forEach((el) => {
      gsap.to(el, {
        yPercent: 14, ease: 'none',
        scrollTrigger: { trigger: '.hero-lux', start: 'top top', end: 'bottom top', scrub: true }
      });
    });
    $$('.lux-parallax-slow').forEach((el) => {
      gsap.to(el, {
        yPercent: 10, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    $$('.lux-parallax-fast').forEach((el) => {
      gsap.fromTo(el, { yPercent: -6 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* ---------- Reveals génériques (variés, jamais identiques) ---------- */
  if (hasGsap && !reduceMotion) {
    $$('[data-lux="rise"]').forEach((el, i) => {
      gsap.from(el, {
        y: 44, autoAlpha: 0, duration: 1.05, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%' },
        delay: (i % 3) * 0.06
      });
    });
    $$('[data-lux="blur"]').forEach((el) => {
      gsap.from(el, {
        y: 30, autoAlpha: 0, filter: 'blur(14px)', duration: 1.1, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 86%' }
      });
    });
    $$('[data-lux="clip"]').forEach((el) => {
      gsap.from(el, {
        clipPath: 'inset(0 0 100% 0)', duration: 1.25, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 84%' }
      });
    });
    $$('[data-lux="depth"]').forEach((el, i) => {
      gsap.from(el, {
        y: 60, autoAlpha: 0, scale: 0.92, duration: 1.15, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%' },
        delay: (i % 2) * 0.12
      });
    });
    $$('.lux-step').forEach((el) => {
      gsap.from(el, {
        x: -34, autoAlpha: 0, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 86%' },
        onComplete: () => el.classList.add('in')
      });
      ScrollTrigger.create({
        trigger: el, start: 'top 80%',
        onEnter: () => el.classList.add('in')
      });
    });
  }

  /* ---------- Titres word-by-word ---------- */
  if (hasGsap && !reduceMotion) {
    $$('[data-words]').forEach((el) => {
      const words = splitWords(el);
      if (!words) return;
      gsap.set(words, { yPercent: 120 });
      gsap.to(words, {
        yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05,
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });
  }

  /* ---------- Section cinéma : l'image grandit avec le scroll ---------- */
  const cinemaImg = $('.lux-cinema-sticky .lux-cinema-img');
  if (hasGsap && !reduceMotion && cinemaImg) {
    gsap.fromTo(cinemaImg,
      { scale: 0.62, borderRadius: '28px' },
      {
        scale: 1, width: '100vw', height: '100vh', aspectRatio: 'auto', borderRadius: '0px',
        ease: 'none',
        scrollTrigger: {
          trigger: '.lux-cinema-frame', start: 'top top', end: 'bottom bottom', scrub: 0.6
        }
      });
    gsap.fromTo('.lux-cinema-caption', { autoAlpha: 0, y: 30 }, {
      autoAlpha: 1, y: 0,
      scrollTrigger: { trigger: '.lux-cinema-frame', start: '55% bottom', end: 'bottom bottom', scrub: true }
    });
  }

  /* ---------- Carrousel des créations ---------- */
  const railEl = $('#lux-rail');
  if (railEl && typeof PHOTOS !== 'undefined') {
    const n = Math.min(12, PHOTOS.length);
    railEl.innerHTML = PHOTOS.slice(0, n).map((thumb, i) => `
      <a class="lux-card" href="galerie.html" data-tilt="7" aria-label="Photo ${i + 1}">
        <span class="lux-card-num">${String(i + 1).padStart(2, '0')}</span>
        <img src="${thumb}" alt="Gâteau ${i + 1}" loading="lazy" decoding="async">
        <span class="lux-card-shine"></span>
      </a>
    `).join('') + `
      <a class="lux-rail-end" href="galerie.html">
        <span class="lux-arrow">→</span>
        <strong data-i18n="hero.cta2">Voir les créations</strong>
        <span data-i18n="gallery.count">${PHOTOS.length} photos</span>
      </a>
    `;
    const lang = localStorage.getItem('lang') || 'fr';
    $$('[data-i18n]', railEl).forEach((el) => {
      el.textContent = (I18N[lang] && I18N[lang][el.dataset.i18n]) || I18N.fr[el.dataset.i18n] || el.textContent;
    });
  }

  /* ---------- Cartes 3D tilt (desktop + tactile doux) ---------- */
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  $$('[data-tilt]').forEach((card) => {
    const max = parseFloat(card.dataset.tilt) || 7;
    if (finePointer) {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100) + '%');
        card.style.setProperty('--my', (py * 100) + '%');
        card.style.transform =
          'perspective(700px) rotateX(' + ((0.5 - py) * max) + 'deg) rotateY(' + ((px - 0.5) * max) + 'deg) translateY(-4px)';
      });
      card.addEventListener('pointerleave', () => {
        card.style.transition = 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)';
        card.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg)';
        setTimeout(() => { card.style.transition = ''; }, 700);
      });
    } else {
      card.addEventListener('touchstart', () => {
        card.style.transform = 'scale(0.985)';
      }, { passive: true });
      card.addEventListener('touchend', () => {
        card.style.transform = '';
      }, { passive: true });
    }
  });

  /* ---------- Rail drag (souris) + inertie ---------- */
  const rail = $('.lux-rail');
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
        const glide = () => {
          v *= 0.94;
          rail.scrollLeft -= v;
          if (Math.abs(v) > 0.6) requestAnimationFrame(glide);
        };
        requestAnimationFrame(glide);
      }
      if (moved) {
        rail.addEventListener('click', (e) => e.stopPropagation(), { once: true, capture: true });
      }
    });
  }

  /* ---------- Boutons magnétiques ---------- */
  if (finePointer && !reduceMotion) {
    $$('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = 'translate(' + (dx * 0.14) + 'px,' + (dy * 0.18 - 2) + 'px)';
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
        btn.style.transform = '';
        setTimeout(() => { btn.style.transition = ''; }, 600);
      });
    });
  }

  /* ---------- Curseur lumière (desktop) ---------- */
  if (finePointer && !reduceMotion) {
    const glow = document.createElement('div');
    glow.className = 'lux-cursor-glow';
    document.body.appendChild(glow);
    let gx = -200, gy = -200, tx = gx, ty = gy;
    window.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
      glow.style.transform = 'translate(' + (gx - 160) + 'px,' + (gy - 160) + 'px)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Duplication du bandeau défilant ---------- */
  const track = $('.lux-marquee-track');
  if (track) track.innerHTML += track.innerHTML;

})();
