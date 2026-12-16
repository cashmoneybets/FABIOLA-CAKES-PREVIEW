/* Le gâteau se construit — timeline d'animation (montage → glaçage → découpe → assiette) */
(() => {
  'use strict';

  const stage = document.getElementById('cake-build');
  if (!stage) return;
  const scene = stage.querySelector('.cb-scene');
  const steps = Array.from(stage.querySelectorAll('.cb-step'));
  const replayBtn = document.getElementById('cb-replay');
  if (!scene || !replayBtn) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = (s) => scene.querySelector(s);
  const qa = (s) => Array.from(scene.querySelectorAll(s));

  let token = 0;

  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));

  function anim(el, frames, opts) {
    const a = el.animate(frames, {
      fill: 'forwards',
      duration: reduced ? 0 : opts.duration || 400,
      easing: opts.easing || 'cubic-bezier(0.22, 1, 0.36, 1)',
      delay: reduced ? 0 : opts.delay || 0,
    });
    return a.finished;
  }

  function setStep(i) {
    steps.forEach((s, j) => {
      s.classList.toggle('active', j === i);
      s.classList.toggle('done', j < i);
    });
  }

  function reset() {
    scene.querySelectorAll('*').forEach((el) => {
      if (el.getAnimations) el.getAnimations().forEach((a) => a.cancel());
    });
  }

  const drop = { duration: 600, easing: 'cubic-bezier(0.25, 1.4, 0.45, 1)' };

  async function play() {
    const my = ++token;
    const alive = () => my === token;

    reset();
    const plate = q('.cb-plate');
    const plate2 = q('.cb-plate2');
    const sp = [q('.cb-sp1'), q('.cb-sp2'), q('.cb-sp3')];
    const fl = [q('.cb-f1'), q('.cb-f2')];
    const icing = q('.cb-icing');
    const drip = q('.cb-drip');
    const berries = qa('.cb-berries i');
    const topper = q('.cb-topper');
    const cut = q('.cb-cut');
    const slice = q('.cb-slice');
    const knife = q('.cb-knife');
    if (!plate || !sp.every(Boolean) || !slice || !knife) return;

    setStep(0);
    await anim(plate, [
      { opacity: 0, transform: 'translateX(-50%) scale(0.7)' },
      { opacity: 1, transform: 'translateX(-50%) scale(1)' },
    ], { duration: 500 });
    if (!alive()) return;
    await wait(150);
    await anim(sp[0], [
      { opacity: 0, transform: 'translateY(-90px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], drop);
    if (!alive()) return;

    setStep(1);
    await wait(120);
    await anim(fl[0], [
      { transform: 'scaleX(0)' },
      { transform: 'scaleX(1)' },
    ], { duration: 450 });
    if (!alive()) return;

    setStep(2);
    await wait(150);
    await anim(sp[1], [
      { opacity: 0, transform: 'translateY(-90px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], drop);
    if (!alive()) return;
    await anim(fl[1], [
      { transform: 'scaleX(0)' },
      { transform: 'scaleX(1)' },
    ], { duration: 400 });
    if (!alive()) return;
    await anim(sp[2], [
      { opacity: 0, transform: 'translateY(-90px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], drop);
    if (!alive()) return;

    setStep(3);
    await wait(200);
    await anim(icing, [
      { transform: 'scaleY(0)' },
      { transform: 'scaleY(1)' },
    ], { duration: 650 });
    if (!alive()) return;
    anim(drip, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
    berries.forEach((b, i) => {
      anim(b, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
        duration: 300,
        delay: i * 120,
        easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)',
      });
    });
    await wait(500);
    await anim(topper, [
      { transform: 'translateX(-50%) scale(0)' },
      { transform: 'translateX(-50%) scale(1)' },
    ], { duration: 450, easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)' });
    if (!alive()) return;

    setStep(4);
    await wait(300);
    await anim(knife, [
      { opacity: 0, transform: 'translateY(-170px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 550, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' });
    if (!alive()) return;
    anim(cut, [{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
    await anim(slice, [
      { opacity: 0, transform: 'translateX(0)' },
      { opacity: 1, transform: 'translateX(0)' },
    ], { duration: 200 });
    await wait(250);
    anim(knife, [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-170px)' },
    ], { duration: 450 });
    await anim(slice, [
      { transform: 'translateX(0)' },
      { transform: 'translateX(64px)' },
    ], { duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
    if (!alive()) return;

    setStep(5);
    await wait(200);
    await anim(plate2, [
      { opacity: 0, transform: 'translateX(-50%) scale(0.7)' },
      { opacity: 1, transform: 'translateX(-50%) scale(1)' },
    ], { duration: 400 });
    if (!alive()) return;

    const sceneScale = scene.getBoundingClientRect().width / (scene.offsetWidth || 1) || 1;
    const sRect = slice.getBoundingClientRect();
    const pRect = plate2.getBoundingClientRect();
    const dx = ((pRect.left + pRect.width / 2) - (sRect.left + sRect.width / 2)) / sceneScale;
    const dy = ((pRect.top + pRect.height * 0.3) - sRect.bottom) / sceneScale;
    await anim(slice, [
      { transform: 'translateX(64px)' },
      { transform: `translateX(${64 + dx * 0.5}px) translateY(-90px)`, offset: 0.55 },
      { transform: `translateX(${64 + dx}px) translateY(${dy}px)` },
    ], { duration: 950, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' });
    if (!alive()) return;

    setStep(6);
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
  io.observe(scene);

  replayBtn.addEventListener('click', play);
})();
