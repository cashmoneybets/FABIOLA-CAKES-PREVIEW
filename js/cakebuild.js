/* Le gâteau se construit — version cinéma (caméra, zooms, panoramique) */
(() => {
  'use strict';

  const stage = document.getElementById('cake-build');
  if (!stage) return;
  const scene = stage.querySelector('.cb-scene');
  const cam = scene && scene.querySelector('.cb-cam');
  const steps = Array.from(stage.querySelectorAll('.cb-step'));
  const replayBtn = document.getElementById('cb-replay');
  if (!scene || !cam || !replayBtn) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = (s) => scene.querySelector(s);
  const qa = (s) => Array.from(scene.querySelectorAll(s));

  let token = 0;

  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));

  function anim(el, frames, opts) {
    const a = el.animate(frames, {
      fill: 'forwards',
      duration: reduced ? 0 : opts.duration || 500,
      easing: opts.easing || 'cubic-bezier(0.33, 0, 0.2, 1)',
      delay: reduced ? 0 : opts.delay || 0,
    });
    return a.finished;
  }

  const CAM = {
    start: 'scale(1.02)',
    genoise: 'translateY(6px) scale(1.1)',
    filling: 'translateX(14px) translateY(10px) scale(1.34)',
    stack: 'translateY(26px) scale(1.14)',
    icing: 'translateY(-4px) scale(1.22)',
    cut: 'translateX(-40px) scale(1.4)',
    follow: 'translateX(-150px) scale(1.06)',
    home: 'scale(1)',
  };

  function moveCam(to, opts) {
    return anim(cam, [{ transform: cam.dataset.cam || CAM.start }, { transform: to }], opts || { duration: 1100, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }).then(() => {
      cam.dataset.cam = to;
    });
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
    delete cam.dataset.cam;
  }

  const dropEase = 'cubic-bezier(0.3, 1.35, 0.45, 1)';

  async function play() {
    const my = ++token;
    const alive = () => my === token;

    reset();
    if (!reduced) stage.classList.add('cb-cine');

    const plate = q('.cb-plate');
    const plate2 = q('.cb-plate2');
    const sp = [q('.cb-sp1'), q('.cb-sp2'), q('.cb-sp3')];
    const fl = [q('.cb-fl1'), q('.cb-fl2')];
    const flCaps = [q('.cb-fl1 .cb-cap'), q('.cb-fl2 .cb-cap')];
    const icing = q('.cb-icing');
    const drip = q('.cb-drip');
    const berries = qa('.cb-berries i');
    const topper = q('.cb-topper');
    const cut = q('.cb-cut');
    const slice = q('.cb-slice');
    const knife = q('.cb-knife');
    if (!plate || !sp.every(Boolean) || !slice || !knife) return;

    moveCam(CAM.start, { duration: 0 });
    await wait(350);
    if (!alive()) return;

    setStep(0);
    moveCam(CAM.genoise);
    await anim(plate, [
      { opacity: 0, transform: 'translateX(-50%) scale(0.75)' },
      { opacity: 1, transform: 'translateX(-50%) scale(1)' },
    ], { duration: 600 });
    if (!alive()) return;
    await wait(200);
    await anim(sp[0], [
      { opacity: 0, transform: 'translateY(-110px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 750, easing: dropEase });
    if (!alive()) return;

    setStep(1);
    moveCam(CAM.filling, { duration: 1200 });
    await wait(500);
    if (!alive()) return;
    await anim(fl[0], [
      { transform: 'scaleX(0)' },
      { transform: 'scaleX(1)' },
    ], { duration: 900, easing: 'cubic-bezier(0.3, 0, 0.25, 1)' });
    anim(flCaps[0], [{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
    if (!alive()) return;

    setStep(2);
    moveCam(CAM.stack);
    await wait(350);
    if (!alive()) return;
    await anim(sp[1], [
      { opacity: 0, transform: 'translateY(-110px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 650, easing: dropEase });
    if (!alive()) return;
    await anim(fl[1], [
      { transform: 'scaleX(0)' },
      { transform: 'scaleX(1)' },
    ], { duration: 700, easing: 'cubic-bezier(0.3, 0, 0.25, 1)' });
    anim(flCaps[1], [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    if (!alive()) return;
    await anim(sp[2], [
      { opacity: 0, transform: 'translateY(-110px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 650, easing: dropEase });
    if (!alive()) return;

    setStep(3);
    moveCam(CAM.icing);
    await wait(300);
    if (!alive()) return;
    await anim(icing, [
      { transform: 'scaleY(0)' },
      { transform: 'scaleY(1)' },
    ], { duration: 1100, easing: 'cubic-bezier(0.4, 0, 0.3, 1)' });
    if (!alive()) return;
    anim(drip, [{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
    berries.forEach((b, i) => {
      anim(b, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
        duration: 380,
        delay: i * 150,
        easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)',
      });
    });
    await wait(650);
    await anim(topper, [
      { transform: 'translateX(-50%) scale(0)' },
      { transform: 'translateX(-50%) scale(1)' },
    ], { duration: 500, easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)' });
    if (!alive()) return;

    setStep(4);
    moveCam(CAM.cut, { duration: 1000 });
    await wait(550);
    if (!alive()) return;
    await anim(knife, [
      { opacity: 0, transform: 'translateY(-210px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 800, easing: 'cubic-bezier(0.55, 0, 0.3, 1)' });
    if (!alive()) return;
    moveCam('translateX(-42px) scale(1.36)', { duration: 120 });
    await moveCam('translateX(-40px) scale(1.4)', { duration: 120 });
    anim(cut, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    await anim(slice, [
      { opacity: 0, transform: 'translateX(0)' },
      { opacity: 1, transform: 'translateX(0)' },
    ], { duration: 250 });
    if (!alive()) return;
    await wait(250);
    anim(knife, [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-210px)' },
    ], { duration: 600 });
    await anim(slice, [
      { transform: 'translateX(0)' },
      { transform: 'translateX(64px)' },
    ], { duration: 700, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
    if (!alive()) return;

    setStep(5);
    moveCam(CAM.follow, { duration: 1100 });
    await wait(800);
    if (!alive()) return;
    await anim(plate2, [
      { opacity: 0, transform: 'translateX(-50%) scale(0.75)' },
      { opacity: 1, transform: 'translateX(-50%) scale(1)' },
    ], { duration: 500 });
    if (!alive()) return;

    const camRect = cam.getBoundingClientRect();
    const camScale = camRect.width / (cam.offsetWidth || 1) || 1;
    const sRect = slice.getBoundingClientRect();
    const pRect = plate2.getBoundingClientRect();
    const dx = ((pRect.left + pRect.width / 2) - (sRect.left + sRect.width / 2)) / camScale;
    const dy = ((pRect.top + pRect.height * 0.3) - sRect.bottom) / camScale;
    await anim(slice, [
      { transform: 'translateX(64px) rotate(0deg)' },
      { transform: `translateX(${64 + dx * 0.5}px) translateY(-100px) rotate(-4deg)`, offset: 0.55 },
      { transform: `translateX(${64 + dx}px) translateY(${dy}px) rotate(0deg)` },
    ], { duration: 1150, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' });
    if (!alive()) return;

    await wait(400);
    moveCam(CAM.home, { duration: 1300, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
    await wait(700);
    if (!alive()) return;

    setStep(6);
    stage.classList.remove('cb-cine');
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
