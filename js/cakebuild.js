/* Le film Fabiola Cakes — vraies photos, mouvements de caméra, fondus enchaînés */
(() => {
  'use strict';

  const stage = document.getElementById('cake-build');
  if (!stage) return;
  const film = stage.querySelector('.cb-film');
  const steps = Array.from(stage.querySelectorAll('.cb-step'));
  const replayBtn = document.getElementById('cb-replay');
  if (!film || !replayBtn) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SRC = (typeof PHOTOS_FULL !== 'undefined' ? PHOTOS_FULL : []).slice(0, 6);
  const shots = SRC.length ? SRC : Array.from({ length: 6 }, (_, i) => `images/gallery/photo-${String(i + 1).padStart(2, '0')}.jpg`);

  const els = shots.map((src, i) => {
    const img = new Image();
    img.src = src;
    img.alt = '';
    img.loading = i < 2 ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.draggable = false;
    film.appendChild(img);
    return img;
  });

  const progress = document.createElement('div');
  progress.className = 'cb-progress';
  progress.innerHTML = '<i></i>';
  stage.appendChild(progress);
  const bar = progress.querySelector('i');

  let token = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));

  const anim = (el, frames, opts) => {
    const a = el.animate(frames, {
      fill: 'forwards',
      duration: reduced ? 0 : opts.duration,
      easing: opts.easing || 'cubic-bezier(0.25, 0.1, 0.25, 1)',
      delay: reduced ? 0 : opts.delay || 0,
    });
    return a.finished;
  };

  function setStep(i) {
    steps.forEach((s, j) => {
      s.classList.toggle('active', j === i);
      s.classList.toggle('done', j < i);
    });
  }

  const MOVES = [
    [{ transform: 'scale(1.06)' }, { transform: 'scale(1.18) translate(-1.5%, 1%)' }],
    [{ transform: 'scale(1.18) translate(1.5%, -1%)' }, { transform: 'scale(1.05)' }],
    [{ transform: 'scale(1.04) translate(0%, 1.5%)' }, { transform: 'scale(1.16) translate(-1%, -1.5%)' }],
    [{ transform: 'scale(1.16) translate(-2%, 0%)' }, { transform: 'scale(1.05) translate(1%, 1%)' }],
    [{ transform: 'scale(1.05) translate(1%, -1%)' }, { transform: 'scale(1.17) translate(0.5%, 1.5%)' }],
    [{ transform: 'scale(1.16) translate(0%, -1.5%)' }, { transform: 'scale(1.04)' }],
  ];

  const SHOT = 3400;
  const FADE = 1100;

  function reset() {
    els.forEach((img) => {
      if (img.getAnimations) img.getAnimations().forEach((a) => a.cancel());
      img.classList.remove('on');
      img.style.opacity = '';
      img.style.transform = '';
    });
    if (bar.getAnimations) bar.getAnimations().forEach((a) => a.cancel());
    bar.style.width = '0';
  }

  async function preload() {
    await Promise.race([
      Promise.all(
        els.map(
          (img) =>
            new Promise((res) => {
              if (img.complete) return res();
              img.onload = img.onerror = res;
            })
        )
      ),
      wait(2600),
    ]);
  }

  async function play() {
    const my = ++token;
    const alive = () => my === token;
    reset();

    if (!reduced) stage.classList.add('cb-cine');
    setStep(-1);
    await wait(500);
    if (!alive()) return;
    await preload();
    if (!alive()) return;

    const total = (shots.length - 1) * SHOT + FADE + 600;
    if (!reduced) {
      anim(bar, [{ width: '0%' }, { width: '100%' }], { duration: total, easing: 'linear' });
    }

    for (let i = 0; i < shots.length; i++) {
      if (!alive()) return;
      setStep(i);
      const img = els[i];
      img.classList.add('on');
      anim(img, [
        { opacity: 0, transform: MOVES[i][0].transform },
        { opacity: 1, transform: MOVES[i][0].transform },
      ], { duration: i === 0 ? 1400 : FADE, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
      anim(img, [MOVES[i][0], MOVES[i][1]], {
        duration: i === shots.length - 1 ? SHOT + 800 : SHOT + FADE,
        easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
      });
      if (i > 0) {
        const prev = els[i - 1];
        anim(prev, [{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
      }
      await wait(SHOT);
    }

    await wait(FADE + 500);
    if (!alive()) return;
    setStep(6);
    stage.classList.remove('cb-cine');
    if (!reduced) {
      anim(bar, [{ width: '100%' }, { width: '100%', opacity: 0 }], { duration: 600 });
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          io.disconnect();
          play();
        }
      });
    },
    { threshold: 0.35 }
  );
  io.observe(film);

  replayBtn.addEventListener('click', play);
})();
