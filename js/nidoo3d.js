/* NiDoo 3D: huevo holográfico del hero y figuras propias (hechas con geometría, sin modelos externos) */
import * as T from '/js/three.module.min.js';
import {RoomEnvironment} from '/js/RoomEnvironment.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DPR = Math.min(devicePixelRatio || 1, 2);

function makeStage(canvas, {fov = 30, z = 6.4, alpha = true} = {}) {
  const r = new T.WebGLRenderer({canvas, antialias: true, alpha});
  r.setPixelRatio(DPR);
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(fov, 1, .1, 50);
  cam.position.set(0, .15, z);
  const pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    r.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(canvas);
  size();
  return {r, scene, cam};
}

const lathe = (pts, seg = 96) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);

/* ---------- materiales ---------- */
const PASTEL = {
  rosa: '#f7b9cf', menta: '#b8e8d4', cielo: '#b5d8f5', beige: '#eadcc8', lila: '#d3c4f3', holo: '#ffffff'
};
function bodyMat(key) {
  const m = new T.MeshPhysicalMaterial({
    color: PASTEL[key], roughness: .38, metalness: 0, clearcoat: .6, clearcoatRoughness: .25,
    sheen: 1, sheenRoughness: .5, sheenColor: new T.Color('#ffffff')
  });
  if (key === 'holo') Object.assign(m, {roughness: .12, clearcoat: 1, clearcoatRoughness: .05, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 620], metalness: .15});
  return m;
}
const dark = new T.MeshPhysicalMaterial({color: '#1d1d1f', roughness: .15, clearcoat: 1});
const white = new T.MeshBasicMaterial({color: '#ffffff'});
const blush = new T.MeshStandardMaterial({color: '#ff9fb8', roughness: .8, transparent: true, opacity: .75});

/* cara: ojos con brillo, cachetes y sonrisa */
function face(g, {y = 0, x = .26, z = 1, s = 1, mouth = true, cheeks = true}) {
  const f = new T.Group();
  for (const sx of [-1, 1]) {
    const e = new T.Mesh(new T.SphereGeometry(.07 * s, 24, 16), dark);
    e.scale.set(.85, 1.15, .55);
    e.position.set(sx * x * s, 0, 0);
    const h = new T.Mesh(new T.SphereGeometry(.02 * s, 12, 8), white);
    h.position.set(sx * x * s + .018 * s, .03 * s, .035 * s);
    f.add(e, h);
    if (cheeks) {
      const c = new T.Mesh(new T.SphereGeometry(.07 * s, 20, 12), blush);
      c.scale.set(1.3, .75, .3);
      c.position.set(sx * (x + .17) * s, -.1 * s, -.005 * s);
      f.add(c);
    }
  }
  if (mouth) {
    const m = new T.Mesh(new T.TorusGeometry(.055 * s, .014 * s, 8, 24, Math.PI), dark);
    m.rotation.z = Math.PI;
    m.position.set(0, -.06 * s, 0);
    f.add(m);
  }
  f.position.set(0, y, z);
  g.add(f);
  return f;
}

/* ---------- figuras propias ---------- */
const FIG = {};

FIG.huevito = {
  nombre: 'Huevito', desc: 'El que empezó todo. Liso, redondo y con una carita que te sigue.',
  build(mat) {
    const g = new T.Group(), pts = [];
    for (let i = 0; i <= 64; i++) {
      const th = Math.PI * i / 64, u = -Math.cos(th);
      pts.push([Math.max(Math.sin(th) * (.95 - .16 * u), .0001), u * 1.15]);
    }
    const body = new T.Mesh(lathe(pts), mat);
    g.add(body);
    const parts = [body];
    for (const sx of [-1, 1]) {
      const f = new T.Mesh(new T.SphereGeometry(.2, 24, 16), mat);
      f.scale.set(1.2, .6, 1.5); f.position.set(sx * .38, -1.12, .22);
      g.add(f); parts.push(f);
    }
    g.userData.body = parts;
    face(g, {y: .08, z: .9, s: 1.5, x: .24});
    g.position.y = .15;
    return g;
  }
};

FIG.nubi = {
  nombre: 'Nubi', desc: 'Blanda por fuera, tranquila por dentro. Se queda en cualquier escritorio.',
  build(mat) {
    const g = new T.Group(), parts = [];
    [[-.62, -.12, 0, .55], [.62, -.12, 0, .55], [0, .22, 0, .72], [-.3, -.3, .05, .6], [.3, -.3, .05, .6], [-.3, .02, -.1, .55], [.3, .02, -.1, .55]]
      .forEach(([x, y, z, r]) => {
        const m = new T.Mesh(new T.SphereGeometry(r, 48, 32), mat);
        m.position.set(x, y, z); parts.push(m); g.add(m);
      });
    g.userData.body = parts;
    face(g, {y: -.05, z: .76, s: 1.35, x: .26});
    g.position.y = .12;
    return g;
  }
};

FIG.gotita = {
  nombre: 'Gotita', desc: 'Una gota que no moja. Suave al tacto y con mucha onda.',
  build(mat) {
    const g = new T.Group(), pts = [];
    for (let i = 0; i <= 80; i++) {
      const t = Math.PI * (1 - i / 80);              // de abajo hacia la punta
      const x = Math.sin(t) * Math.pow(Math.sin(t / 2), 1.15);
      pts.push([Math.max(x * 1.05, .0001), Math.cos(t) * 1.15]);
    }
    const body = new T.Mesh(lathe(pts), mat);
    body.position.y = -.1;
    g.add(body);
    g.userData.body = [body];
    face(g, {y: -.32, z: .78, s: 1.4, x: .25});
    g.position.y = .1;
    return g;
  }
};

FIG.hongui = {
  nombre: 'Hongui', desc: 'Sombrerito de lunares y pie redondito. El más simpático del grupo.',
  build(mat) {
    const g = new T.Group();
    const cap = new T.Mesh(new T.SphereGeometry(1.05, 64, 40, 0, Math.PI * 2, 0, Math.PI / 2), mat);
    cap.scale.y = .78; cap.position.y = .05;
    const under = new T.Mesh(new T.CircleGeometry(1.04, 64), new T.MeshStandardMaterial({color: '#f6efe2', roughness: .7}));
    under.rotation.x = Math.PI / 2; under.position.y = .05;
    const stem = new T.Mesh(lathe([[.0001, -.95], [.34, -.94], [.46, -.82], [.4, -.4], [.33, .05], [.0001, .05]], 64), new T.MeshPhysicalMaterial({color: '#fbf6ec', roughness: .5, clearcoat: .3}));
    g.add(cap, under, stem);
    [[0, .8, 0, .2], [.55, .6, .1, .15], [-.5, .62, .25, .17], [.2, .45, .85, .13], [-.62, .35, -.5, .13], [.6, .35, -.55, .15], [0, .5, -.85, .13]].forEach(([nx, ny, nz, r]) => {
      const n = new T.Vector3(nx, ny, nz).normalize();
      const p = n.clone().multiplyScalar(1.06); p.y *= .78; p.y += .05 - .003;
      const d = new T.Mesh(new T.SphereGeometry(r, 24, 16), new T.MeshPhysicalMaterial({color: '#ffffff', roughness: .4, clearcoat: .5}));
      d.scale.y = .35; d.position.copy(p);
      d.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n);
      g.add(d);
    });
    g.userData.body = [cap];
    face(g, {y: -.42, z: .42, s: 1.15, x: .22});
    g.position.y = .12;
    return g;
  }
};

FIG.estrella = {
  nombre: 'Estrellita', desc: 'Cinco puntas redondeadas, cero bordes filosos. Hecha para jugar.',
  build(mat) {
    const g = new T.Group(), sh = new T.Shape(), n = 5, R = 1.12, r = .62, pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = Math.PI / 2 + i * Math.PI / n, rad = i % 2 ? r : R;
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m0 = mid(pts[pts.length - 1], pts[0]);
    sh.moveTo(m0[0], m0[1]);
    for (let i = 0; i < pts.length; i++) {
      const nx = pts[(i + 1) % pts.length], m = mid(pts[i], nx);
      sh.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]);
    }
    const geo = new T.ExtrudeGeometry(sh, {depth: .22, bevelEnabled: true, bevelThickness: .26, bevelSize: .2, bevelSegments: 12, curveSegments: 40});
    geo.center();
    const body = new T.Mesh(geo, mat);
    g.add(body);
    g.userData.body = [body];
    face(g, {y: -.02, z: .4, s: 1.25, x: .22});
    g.position.y = .08;
    return g;
  }
};

export const FIGURAS = Object.keys(FIG).map(k => ({id: k, nombre: FIG[k].nombre, desc: FIG[k].desc}));

/* ---------- visor de figuras ---------- */
export function initFiguras(canvas, ui) {
  let st;
  try { st = makeStage(canvas, {fov: 28, z: 7}); } catch (e) { return false; }
  const {r, scene, cam} = st;
  const key = new T.DirectionalLight('#fff3f0', 1.6); key.position.set(3, 4, 5);
  const rim = new T.DirectionalLight('#cfe6ff', 1.1); rim.position.set(-4, 2, -3);
  scene.add(key, rim);

  /* sombra suave en el piso */
  const c2 = document.createElement('canvas'); c2.width = c2.height = 128;
  const x2 = c2.getContext('2d'), gr = x2.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(60,40,80,.38)'); gr.addColorStop(1, 'rgba(60,40,80,0)');
  x2.fillStyle = gr; x2.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(new T.PlaneGeometry(2.8, 2.8), new T.MeshBasicMaterial({map: new T.CanvasTexture(c2), transparent: true, depthWrite: false}));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.32;
  scene.add(shadow);

  const mats = {};
  const getMat = k => mats[k] || (mats[k] = bodyMat(k));
  const S = {fig: ui.start || 'huevito', col: ui.color || 'rosa', obj: null, rotY: -.5, vel: 0, rotX: 0, drag: false, lastX: 0, t0: performance.now(), swap: 1, vis: true, px: 0, py: 0, idle: 0};
  const holder = new T.Group(); scene.add(holder);

  function mount(id) {
    if (S.obj) holder.remove(S.obj);
    S.fig = id;
    S.obj = FIG[id].build(getMat(S.col));
    holder.add(S.obj);
    S.swap = 0;
  }
  function recolor(k) {
    S.col = k;
    const m = getMat(k);
    S.obj.userData.body.forEach(b => b.material = m);
  }
  mount(S.fig);
  ui.onChange && ui.onChange(S.fig, S.col);

  canvas.addEventListener('pointerdown', e => { S.drag = true; S.lastX = e.clientX; S.vel = 0; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grab'); });
  canvas.addEventListener('pointermove', e => {
    const b = canvas.getBoundingClientRect();
    S.px = (e.clientX - b.left) / b.width - .5; S.py = (e.clientY - b.top) / b.height - .5;
    if (!S.drag) return;
    const dx = e.clientX - S.lastX; S.lastX = e.clientX;
    S.rotY += dx * .011; S.vel = dx * .011;
  });
  const up = () => { S.drag = false; canvas.classList.remove('grab'); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { S.px = S.py = 0; });

  new IntersectionObserver(es => { S.vis = es[0].isIntersecting; }, {rootMargin: '200px'}).observe(canvas);

  function loop(now) {
    requestAnimationFrame(loop);
    if (!S.vis) return;
    const t = (now - S.t0) / 1000;
    if (!S.drag) {
      S.rotY += S.vel; S.vel *= .94;
      if (!RM && Math.abs(S.vel) < .002) S.rotY += .0035;
    }
    S.swap = Math.min(1, S.swap + .06);
    const e = 1 - Math.pow(1 - S.swap, 3), k = e < 1 ? e * (1 + .12 * Math.sin(e * Math.PI)) : 1;
    const bob = RM ? 0 : Math.sin(t * 1.6) * .06;
    holder.scale.setScalar(.4 + .6 * k);
    holder.position.y = bob;
    holder.rotation.y = S.rotY + S.px * .35;
    holder.rotation.x += ((S.py * .25) - holder.rotation.x) * .08;
    shadow.scale.setScalar(1 - bob * .8);
    r.render(scene, cam);
  }
  requestAnimationFrame(loop);

  return {
    set(id) { if (id !== S.fig) { const c = S.col; mount(id); recolor(c); ui.onChange && ui.onChange(S.fig, S.col); } },
    color(k) { recolor(k); ui.onChange && ui.onChange(S.fig, S.col); },
    get fig() { return S.fig; }
  };
}

/* ---------- huevo holográfico del hero ---------- */
export function initHero(canvas) {
  let st;
  try { st = makeStage(canvas, {fov: 26, z: 11}); } catch (e) { return false; }
  const {r, scene, cam} = st;
  scene.environmentIntensity = .55;
  const pts = [];
  for (let i = 0; i <= 96; i++) {
    const th = Math.PI * i / 96, u = -Math.cos(th);
    pts.push([Math.max(Math.sin(th) * (.95 - .16 * u), .0001), u * 1.15]);
  }
  const mat = new T.MeshPhysicalMaterial({color: '#7d74a8', roughness: .08, metalness: .6, clearcoat: 1, clearcoatRoughness: .03, iridescence: 1, iridescenceIOR: 2.0, iridescenceThicknessRange: [250, 800], envMapIntensity: 1.3});
  const egg = new T.Mesh(lathe(pts, 128), mat);
  const holder = new T.Group(); holder.add(egg); scene.add(holder);
  const l1 = new T.PointLight('#ff9ad5', 40, 14); l1.position.set(-3, 2, 3);
  const l2 = new T.PointLight('#8fe0ff', 40, 14); l2.position.set(3, -1, 3);
  const l3 = new T.PointLight('#c8b6ff', 30, 14); l3.position.set(0, 3, -2);
  scene.add(l1, l2, l3);
  const S = {px: 0, py: 0, vis: true, sy: 0, t0: performance.now(), pop: 0};
  addEventListener('pointermove', e => { S.px = e.clientX / innerWidth - .5; S.py = e.clientY / innerHeight - .5; }, {passive: true});
  addEventListener('scroll', () => { S.sy = Math.min(1, scrollY / innerHeight); }, {passive: true});
  canvas.addEventListener('pointerdown', () => { S.pop = 1; });
  new IntersectionObserver(es => { S.vis = es[0].isIntersecting; }).observe(canvas);
  function loop(now) {
    requestAnimationFrame(loop);
    if (!S.vis) return;
    const t = (now - S.t0) / 1000;
    S.pop *= .92;
    const intro = Math.min(1, t / 1.4), ie = 1 - Math.pow(1 - intro, 4);
    holder.position.y = (RM ? 0 : Math.sin(t * 1.2) * .07) + (1 - ie) * 4 - S.sy * .6 + .5;
    holder.rotation.y = (RM ? .4 : t * .35) + S.px * .6;
    holder.rotation.x = S.py * .3 + Math.sin(t * .8) * .03;
    holder.rotation.z = (1 - ie) * -.6;
    const sq = 1 + Math.sin(S.pop * 9) * .06 * S.pop;
    holder.scale.set(sq * (1 - S.sy * .15), (2 - sq) * (1 - S.sy * .15), sq);
    l1.position.x = -3 + Math.sin(t * .7) * 2; l2.position.x = 3 + Math.cos(t * .6) * 2;
    r.render(scene, cam);
  }
  requestAnimationFrame(loop);
  return true;
}
