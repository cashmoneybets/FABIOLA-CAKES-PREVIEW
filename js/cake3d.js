/* Fabiola Cakes — cake 3D CGI, timeline pilotée par le scroll de la section */
(() => {
  'use strict';

  const sec = document.getElementById('anatomie');
  const mount = document.getElementById('rb-cake3d');
  const phaseEl = document.getElementById('rb-phase');
  const barEl = document.getElementById('rb-bar');
  if (!sec || !mount) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';

  const PHASES = ['an.studio', 'build.t1', 'build.t2', 'build.t4', 'process.s4t', 'an.signature'];
  const tr = (key) => {
    try {
      const lang = localStorage.getItem('lang') || 'fr';
      return (I18N[lang] && I18N[lang][key]) || I18N.fr[key] || key;
    } catch (_) {
      return I18N.fr[key] || key;
    }
  };

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = () => rej(new Error('cdn'));
      document.head.appendChild(s);
    });
  }

  let G = null;
  let inView = false;
  let target = 0;
  let current = 0;
  let mx = 0, my = 0, smx = 0, smy = 0;
  let lastCap = '';

  const rng = (seed => () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  })(20260101);

  function build() {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b0d);
    scene.fog = new THREE.FogExp2(0x0b0b0d, 0.028);

    const camera = new THREE.PerspectiveCamera(32, mount.clientWidth / mount.clientHeight, 0.1, 60);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    mount.appendChild(renderer.domElement);

    function buildEnvironment() {
      const env = new THREE.Scene();
      const panel = (hex, k, w, h, pos) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide })
        );
        m.position.copy(pos);
        m.lookAt(0, 0, 0);
        env.add(m);
      };
      panel(0xfff1dd, 7, 7, 7, new THREE.Vector3(-5, 6, 4));
      panel(0xd4af37, 2.2, 3, 7, new THREE.Vector3(6, 2, -4));
      panel(0xcdd8ff, 1.4, 7, 7, new THREE.Vector3(0, -4, -6));
      panel(0xffffff, 1.6, 12, 12, new THREE.Vector3(0, 9, 0));
      const pm = new THREE.PMREMGenerator(renderer);
      const tex = pm.fromScene(env, 0.06).texture;
      pm.dispose();
      return tex;
    }
    scene.environment = buildEnvironment();

    const key = new THREE.DirectionalLight(0xffe8c8, 2.2);
    key.position.set(-4, 7, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -6; key.shadow.camera.right = 6;
    key.shadow.camera.top = 8; key.shadow.camera.bottom = -4;
    key.shadow.bias = -0.0004;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xd4af37, 1.1);
    rim.position.set(5, 3, -5);
    scene.add(rim);
    scene.add(new THREE.AmbientLight(0x8a8a96, 0.25));

    const glowCone = new THREE.Mesh(
      new THREE.ConeGeometry(3.4, 8, 32, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffe8c8, transparent: true, opacity: 0.05,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false,
      })
    );
    glowCone.position.set(-1.2, 4.2, 1.2);
    glowCone.rotation.z = 0.18;
    scene.add(glowCone);

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(14, 48),
      new THREE.MeshStandardMaterial({ color: 0x101014, metalness: 0.45, roughness: 0.32 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const mat = {
      sponge: new THREE.MeshPhysicalMaterial({ color: 0xe3b878, roughness: 0.78, sheen: 0.4, sheenColor: 0xffe9c4 }),
      filling: new THREE.MeshPhysicalMaterial({ color: 0xd06f85, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
      icing: new THREE.MeshPhysicalMaterial({ color: 0xf6eee0, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, sheen: 0.5, sheenColor: 0xffffff }),
      choco: new THREE.MeshPhysicalMaterial({ color: 0x4a2c18, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.18 }),
      berry: new THREE.MeshPhysicalMaterial({ color: 0xa13350, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.24 }),
      ceramic: new THREE.MeshPhysicalMaterial({ color: 0x17171d, metalness: 0.5, roughness: 0.35, clearcoat: 0.6 }),
    };

    function frostedCylinder(r, h) {
      const g = new THREE.CylinderGeometry(r, r, h, 96, Math.max(10, Math.round(h * 30)), false);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const a = Math.atan2(z, x);
        const rr = Math.hypot(x, z);
        if (rr > r * 0.4) {
          const n = Math.sin(a * 9 + y * 5) * 0.5 + Math.sin(a * 19 - y * 8) * 0.3 + Math.sin(a * 33) * 0.2;
          const s = 1 + n * 0.011;
          pos.setX(i, x * s);
          pos.setZ(i, z * s);
        }
        pos.setY(i, y + Math.sin(a * 7) * 0.006 * r);
      }
      g.computeVertexNormals();
      return g;
    }

    const cake = new THREE.Group();
    scene.add(cake);

    const R = 1.5, HS = 0.62, HF = 0.2;
    const PLATE_TOP = 0.22;
    const specs = [
      { h: HS, r: R, m: mat.sponge, y: PLATE_TOP },
      { h: HF, r: R + 0.03, m: mat.filling, y: PLATE_TOP + HS },
      { h: HS, r: R, m: mat.sponge, y: PLATE_TOP + HS + HF },
      { h: HF, r: R + 0.03, m: mat.filling, y: PLATE_TOP + 2 * HS + HF },
      { h: HS, r: R, m: mat.sponge, y: PLATE_TOP + 2 * (HS + HF) },
    ];
    specs.forEach((s) => {
      const m = new THREE.Mesh(frostedCylinder(s.r, s.h), s.m);
      m.position.y = s.y + s.h / 2;
      m.castShadow = true;
      m.receiveShadow = true;
      cake.add(m);
    });

    const CAKE_TOP = PLATE_TOP + 3 * HS + 2 * HF;

    const icing = new THREE.Mesh(frostedCylinder(R + 0.1, CAKE_TOP - PLATE_TOP + 0.08), mat.icing);
    icing.position.y = PLATE_TOP + (CAKE_TOP - PLATE_TOP + 0.08) / 2;
    icing.castShadow = true;
    icing.receiveShadow = true;
    cake.add(icing);

    const topCap = new THREE.Mesh(new THREE.SphereGeometry(R + 0.08, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat.icing);
    topCap.scale.y = 0.16;
    topCap.position.y = CAKE_TOP;
    topCap.castShadow = true;
    topCap.receiveShadow = true;
    cake.add(topCap);

    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + rng() * 0.25;
      const len = 0.14 + rng() * 0.34;
      const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.05 + rng() * 0.022, len, 6, 14), mat.choco);
      d.position.set(Math.cos(a) * (R + 0.075), CAKE_TOP - len / 2 + 0.05, Math.sin(a) * (R + 0.075));
      d.castShadow = true;
      cake.add(d);
    }
    const dripRing = new THREE.Mesh(new THREE.TorusGeometry(R + 0.07, 0.055, 14, 96), mat.choco);
    dripRing.rotation.x = Math.PI / 2;
    dripRing.position.y = CAKE_TOP - 0.02;
    dripRing.castShadow = true;
    cake.add(dripRing);

    const berries = [];
    [[-0.62, 0.35, 0.17], [0.05, 0.75, 0.21], [0.72, -0.3, 0.16], [-0.15, -0.62, 0.15]].forEach(([bx, bz, br]) => {
      const g = new THREE.IcosahedronGeometry(br, 3);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
        const n = v.clone().normalize();
        const bump = Math.abs(Math.sin(n.x * 14) * Math.sin(n.y * 14) * Math.sin(n.z * 14));
        v.addScaledVector(n, bump * br * 0.22);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals();
      const b = new THREE.Mesh(g, mat.berry);
      b.position.set(bx, CAKE_TOP + 0.12 + br, bz);
      b.castShadow = true;
      cake.add(b);
      berries.push(b);
    });

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0.25, 0.25);
    heartShape.bezierCurveTo(0.25, 0.25, 0.2, 0, 0, 0);
    heartShape.bezierCurveTo(-0.3, 0, -0.3, 0.35, -0.3, 0.35);
    heartShape.bezierCurveTo(-0.3, 0.55, -0.1, 0.77, 0.25, 0.95);
    heartShape.bezierCurveTo(0.6, 0.77, 0.8, 0.55, 0.8, 0.35);
    heartShape.bezierCurveTo(0.8, 0.35, 0.8, 0, 0.5, 0);
    heartShape.bezierCurveTo(0.35, 0, 0.25, 0.25, 0.25, 0.25);
    const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 10, bevelEnabled: true, bevelSize: 2.2, bevelThickness: 2.2, bevelSegments: 3 });
    heartGeo.center();
    heartGeo.scale(0.9, 0.9, 0.9);
    const heart = new THREE.Mesh(heartGeo, mat.gold);
    heart.position.y = CAKE_TOP + 0.75;
    heart.castShadow = true;
    cake.add(heart);

    const plate = new THREE.Group();
    const pTop = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.65, 0.14, 72), mat.ceramic);
    pTop.position.y = 0.15;
    pTop.castShadow = true;
    pTop.receiveShadow = true;
    const pRing = new THREE.Mesh(new THREE.TorusGeometry(2.28, 0.028, 14, 96), mat.gold);
    pRing.rotation.x = Math.PI / 2;
    pRing.position.y = 0.23;
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.0, 0.16, 72), mat.ceramic);
    pBase.position.y = 0.05;
    plate.add(pTop, pRing, pBase);
    scene.add(plate);

    return { scene, camera, renderer, cake, heart, berries, key };
  }

  const KEYS = [
    { t: 0.00, th: -0.7, ph: 1.28, r: 9.8, ty: 1.6, rot: 0.0, key: -1.0 },
    { t: 0.16, th: 0.55, ph: 1.18, r: 7.6, ty: 1.6, rot: 0.55, key: -0.2 },
    { t: 0.34, th: 1.85, ph: 1.36, r: 4.9, ty: 2.2, rot: 1.3, key: 0.7 },
    { t: 0.52, th: 3.1, ph: 0.92, r: 5.4, ty: 1.25, rot: 2.2, key: 1.6 },
    { t: 0.72, th: 4.45, ph: 1.22, r: 6.8, ty: 1.7, rot: 3.15, key: 2.5 },
    { t: 1.00, th: 5.85, ph: 1.2, r: 8.6, ty: 1.6, rot: 4.1, key: 3.3 },
  ];
  const PHASE_T = [0.0, 0.16, 0.34, 0.52, 0.72, 0.88];

  const smooth = (k) => k * k * (3 - 2 * k);
  function sample(t) {
    let a = KEYS[0], b = KEYS[KEYS.length - 1];
    for (let i = 0; i < KEYS.length - 1; i++) {
      if (t >= KEYS[i].t && t <= KEYS[i + 1].t) { a = KEYS[i]; b = KEYS[i + 1]; break; }
    }
    const span = Math.max(1e-5, b.t - a.t);
    const k = smooth(Math.min(1, Math.max(0, (t - a.t) / span)));
    const L = (x, y) => x + (y - x) * k;
    return { th: L(a.th, b.th), ph: L(a.ph, b.ph), r: L(a.r, b.r), ty: L(a.ty, b.ty), rot: L(a.rot, b.rot), key: L(a.key, b.key) };
  }

  let fitScale = 1;
  const HALF_VFOV = (32 * Math.PI) / 180;
  function computeFit() {
    const aspect = mount.clientWidth / mount.clientHeight;
    const halfH = Math.atan(Math.tan(HALF_VFOV) * aspect);
    const fit = 2.75 / Math.sin(Math.min(HALF_VFOV, halfH)) * 1.18;
    fitScale = Math.min(2.7, Math.max(1, fit / 9.8));
    if (G && G.scene.fog) G.scene.fog.density = 0.026 / fitScale;
  }

  function onScroll() {
    const rect = sec.getBoundingClientRect();
    const total = Math.max(1, sec.offsetHeight - window.innerHeight);
    target = Math.min(1, Math.max(0, -rect.top / total));
  }

  function updatePhase(t) {
    let idx = 0;
    for (let i = 0; i < PHASE_T.length; i++) if (t >= PHASE_T[i]) idx = i;
    const label = tr(PHASES[idx]);
    if (label !== lastCap && phaseEl) {
      lastCap = label;
      phaseEl.innerHTML = '<b>' + String(idx + 1).padStart(2, '0') + '</b> — ' + label;
    }
  }

  if (matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.55;
      my = (e.clientY / window.innerHeight - 0.5) * 0.35;
    }, { passive: true });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    if (!G) return;
    G.camera.aspect = mount.clientWidth / mount.clientHeight;
    G.camera.updateProjectionMatrix();
    G.renderer.setSize(mount.clientWidth, mount.clientHeight);
    computeFit();
  });

  let last = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (!G || document.hidden || !inView) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;

    current += (target - current) * (1 - Math.exp(-dt * 3.2));
    smx += (mx - smx) * (1 - Math.exp(-dt * 2.5));
    smy += (my - smy) * (1 - Math.exp(-dt * 2.5));

    const s = sample(current);
    const idle = reduced ? 0 : now * 0.00004;

    G.cake.rotation.y = s.rot + idle;
    G.heart.rotation.y = now * 0.0004;
    G.berries.forEach((b, i) => { b.rotation.y = now * 0.0002 * (i % 2 ? -1 : 1); });
    G.key.position.set(Math.sin(s.key) * 6, 7, Math.cos(s.key) * 6 - 1);

    const th = s.th + smx;
    const ph = Math.min(1.52, Math.max(0.55, s.ph + smy * 0.4));
    const rad = s.r * fitScale;
    G.camera.position.set(
      Math.sin(ph) * Math.sin(th) * rad,
      Math.cos(ph) * rad + s.ty,
      Math.sin(ph) * Math.cos(th) * rad
    );
    G.camera.lookAt(smx * 0.6, s.ty - smy * 0.5, 0);

    if (barEl) barEl.style.width = (current * 100).toFixed(2) + '%';
    updatePhase(current);

    G.renderer.render(G.scene, G.camera);
  }

  async function init() {
    if (G) return;
    try {
      if (!window.THREE) await loadScript(CDN);
      G = build();
      computeFit();
      onScroll();
      requestAnimationFrame(loop);
    } catch (e) {
      mount.classList.add('rb-3d-fail');
    }
  }

  const camIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        inView = e.isIntersecting;
        if (e.isIntersecting) init();
      });
    },
    { threshold: 0.05 }
  );
  camIO.observe(sec);

  const langSync = () => { lastCap = ''; };
  document.addEventListener('click', (e) => {
    if (e.target.closest('.lang-btn')) setTimeout(langSync, 30);
  });
})();
