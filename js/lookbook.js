/* Lookbook profondeur — Fabiola Cakes (v3, d'après le concept runway) */
(() => {
  'use strict';

  const stage = document.getElementById('stage');
  const line = document.getElementById('lb-line');
  const rollEl = document.getElementById('lb-roll');
  const railcol = document.getElementById('lb-railcol');
  const ring = document.getElementById('lb-ring');
  const prevBtn = document.getElementById('lb-prev');
  const nextBtn = document.getElementById('lb-next');
  if (!stage || !line || !rollEl || !railcol) return;

  const N = 12;
  const SRC = Array.from({ length: N }, (_, i) =>
    `images/gallery-thumbs/photo-${String(i + 1).padStart(2, '0')}.jpg`
  );

  const KX = [0.0, 0.27, 0.46, 0.61, 0.744, 0.9, 1.0];
  const KF = [0.58, 0.72, 0.84, 0.94, 1.0, 0.96, 0.9];
  const KH = [0.0, 0.003, 0.018, 0.0, -0.004, 0.0, 0.0];
  const KB = [1.0, 0.82, 0.6, 0.32, 0.0, 0.0, 0.0];
  const KO = [0.0, 0.28, 0.44, 0.52, 0.62, 0.7, 0.75];

  const wrap = (x, n) => ((x % n) + n) % n;
  const lerp = (a, b, t) => a + (b - a) * t;
  const table = (K, t) => {
    const s = Math.floor(t);
    if (s >= K.length - 1) return K[K.length - 1];
    return lerp(K[s], K[s + 1], t - s);
  };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const tr = (key) => {
    try {
      const lang = localStorage.getItem('lang') || 'fr';
      return (I18N[lang] && I18N[lang][key]) || I18N.fr[key] || key;
    } catch (_) {
      return I18N.fr[key] || key;
    }
  };

  const R = 0.74;
  const models = SRC.map((src, i) => {
    const m = document.createElement('div');
    m.className = 'lb-m';
    const photo = document.createElement('div');
    photo.className = 'lb-photo';
    const img = document.createElement('img');
    img.src = src;
    img.alt = `Création ${String(i + 1).padStart(2, '0')}`;
    img.loading = i < 5 ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.draggable = false;
    photo.appendChild(img);
    m.appendChild(photo);
    line.appendChild(m);
    return m;
  });

  const cards = SRC.map((src, i) => {
    const card = document.createElement('article');
    card.className = 'lb-card';
    const thumb = document.createElement('div');
    thumb.className = 'lb-thumb';
    const timg = document.createElement('img');
    timg.src = src;
    timg.alt = '';
    timg.loading = 'lazy';
    timg.decoding = 'async';
    timg.draggable = false;
    thumb.appendChild(timg);
    const info = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'lb-card-name';
    const sub = document.createElement('div');
    sub.className = 'lb-card-sub';
    sub.textContent = 'Luxembourg · Sur mesure';
    const cta = document.createElement('a');
    cta.className = 'lb-card-cta';
    cta.href = '#configurateur';
    cta.textContent = tr('look.configure') + ' →';
    info.appendChild(name);
    info.appendChild(sub);
    info.appendChild(cta);
    card.appendChild(thumb);
    card.appendChild(info);
    railcol.appendChild(card);
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      go(i, true);
    });
    return { card, name, cta };
  });

  let W = 0;
  let H = 0;
  let RW = 0;
  let RH = 0;
  let rollStep = 44;

  function measure() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    RW = railcol.clientWidth;
    RH = railcol.clientHeight;
    const first = rollEl.querySelector('b');
    if (first) rollStep = parseFloat(getComputedStyle(first).lineHeight) || 44;
    paint(true);
  }

  const RAILN = 3;

  function paint(snap) {
    const railVisible = window.innerWidth > 900;
    for (let i = 0; i < N; i++) {
      const d = wrap(i - Math.round(p) + 2, N) - 2;
      const dd = d === 3 ? -3 : d === -4 ? 4 : d;
      const ds = Math.max(-1, Math.min(5, dd));
      const f = table(KF, ds + Math.sign(ds) * 0);
      const h = 0.832 * H * f;
      const w = h * R;
      const x = W * table(KX, ds) - w * 0.5;
      const y = H * (0.9 - 0.86 * f) + table(KH, ds) * H;
      const blur = table(KB, ds);
      const op = table(KO, ds);
      const m = models[i];
      m.style.width = `${w}px`;
      m.style.height = `${h}px`;
      m.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      m.style.filter = blur > 0.05 ? `blur(${(blur * 14).toFixed(2)}px)` : 'none';
      m.style.opacity = op.toFixed(3);
      m.style.zIndex = String(100 - Math.round(ds * 10));
    }
    const cardH = RH / RAILN;
    for (let i = 0; i < N; i++) {
      const off = wrap(i - Math.floor(p) + 1, N);
      const y = (off - 1) * cardH;
      const c = cards[i];
      c.card.style.transform = `translate3d(0, ${y}px, 0)`;
      const isActive = wrap(Math.round(p), N) === i;
      c.name.textContent = `${tr('look.word')} ${String(i + 1).padStart(2, '0')}`;
      c.card.style.opacity = railVisible && isActive ? '1' : railVisible ? '0.55' : '0.8';
    }
    if (!paint.rollBuilt) {
      for (let i = -1; i <= N; i++) {
        const b = document.createElement('b');
        b.textContent = String(wrap(i, N) + 1).padStart(2, '0');
        rollEl.appendChild(b);
      }
      paint.rollBuilt = true;
    }
    const step = rollStep || 44;
    const yRoll = -(Math.floor(p) + 1) * step;
    rollEl.style.transform = `translateY(${reduced ? -(wrap(Math.round(p), N) + 1) * step : yRoll}px)`;
  }

  let p = 0;
  let target = 0;
  let last = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartP = 0;
  let moved = false;
  let hoverStage = false;
  let autoTimer = 0;

  function go(dir, user) {
    target = Math.round(target) + dir;
    if (user) restartAuto();
  }

  function jumpTo(i) {
    const cur = Math.round(target);
    const diff = wrap(i - cur, N);
    target = cur + (diff > N / 2 ? diff - N : diff);
    restartAuto();
  }

  function restartAuto() {
    if (autoTimer) clearInterval(autoTimer);
    if (reduced) return;
    autoTimer = setInterval(() => {
      if (!dragging && !hoverStage && document.visibilityState === 'visible') go(1, false);
    }, 5200);
  }

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    dragging = true;
    moved = false;
    dragStartX = e.clientX;
    dragStartP = target;
    stage.classList.add('lb-dragging');
    if (matchMedia('(hover:hover)').matches) ring.classList.add('drag');
  });

  window.addEventListener('pointermove', (e) => {
    if (matchMedia('(hover:hover)').matches) {
      const r = stage.getBoundingClientRect();
      const inside =
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      ring.classList.toggle('show', inside && !dragging);
      if (inside && !dragging) {
        ring.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
      }
    }
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 6) moved = true;
    target = dragStartP - dx / Math.max(220, W * 0.28);
  });

  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('lb-dragging');
    ring.classList.remove('drag');
    target = Math.round(target);
  });

  stage.addEventListener('click', (e) => {
    if (moved || e.target.closest('a, button')) return;
    const r = stage.getBoundingClientRect();
    const side = e.clientX > r.left + r.width * 0.55 ? 1 : -1;
    go(side, true);
  });

  prevBtn.addEventListener('click', () => go(-1, true));
  nextBtn.addEventListener('click', () => go(1, true));
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1, true); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1, true); }
  });
  stage.addEventListener('pointerenter', () => { hoverStage = true; });
  stage.addEventListener('pointerleave', () => { hoverStage = false; });

  const ready = Promise.all(
    SRC.map(
      (src) =>
        new Promise((res) => {
          const im = new Image();
          im.onload = im.onerror = () => res();
          im.src = src;
        })
    )
  );

  let started = false;
  function start() {
    if (started) return;
    started = true;
    measure();
    requestAnimationFrame(tick);
    const loader = document.querySelector('.lux-loader');
    if (loader) loader.classList.add('lux-loader-done');
  }

  ready.then(() => setTimeout(start, 350));
  setTimeout(start, 2500);

  function tick(now) {
    const dt = Math.min(50, now - last || 16);
    last = now;
    if (reduced) p = target;
    else {
      p += (target - p) * (1 - Math.exp(-dt / 138));
      if (Math.abs(target - p) < 0.012) p = target;
    }
    paint(false);
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', measure);
  restartAuto();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') restartAuto();
  });

  const syncCtas = () => {
    cards.forEach((c) => {
      c.cta.textContent = tr('look.configure') + ' →';
    });
  };
  window.addEventListener('languagechange', syncCtas);
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.lang-btn');
    if (btn) setTimeout(syncCtas, 30);
  });
})();
