/* 3D-Dallah für die Kaffee-Seite: eine Messing-Dallah gießt Kaffee in einen Fildžan.
   Three.js (MIT-Lizenz, © three.js authors) – lokal gebündelt, keine Netzwerkzugriffe, keine fremden Dateien.
   Übernimmt die Bühne (.badge) nur, wenn WebGL 2 läuft und app.js nicht schon auf die SVG-Fassung umgeschaltet hat. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Sprite, Vector2, Vector3,
  LatheGeometry, TorusGeometry, CircleGeometry, PlaneGeometry, BufferGeometry, Float32BufferAttribute,
  CatmullRomCurve3, CubicBezierCurve3, QuadraticBezierCurve3,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, SpriteMaterial,
  CanvasTexture, SRGBColorSpace, DoubleSide, PMREMGenerator, NeutralToneMapping, DirectionalLight
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';


/* ---------- Formen ---------- */

// Profil (r, y) → weich gerundete Punkte für LatheGeometry
function profile(pts, n) {
  const c = new CatmullRomCurve3(pts.map(([r, y]) => new Vector3(r, y, 0)), false, 'centripetal');
  return c.getSpacedPoints(n).map(v => new Vector2(Math.max(0, v.x), v.y));
}

// r auf Höhe y entlang einer Punktfolge (linear)
function radiusAt(pts, y) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if ((y - a.y) * (y - b.y) <= 0 && a.y !== b.y) return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y);
  }
  return pts[pts.length - 1].x;
}

// Rohr entlang einer Kurve mit abnehmendem Radius; Indizes laufen entlang der Kurve (für drawRange)
function taperTube(curve, segs, radial, r0, r1, power) {
  const frames = curve.computeFrenetFrames(segs, false);
  const pos = [], nor = [], idx = [];
  const p = new Vector3(), d = new Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    curve.getPointAt(t, p);
    const r = r1 + (r0 - r1) * Math.pow(1 - t, power);
    const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2, s = Math.sin(a), c = -Math.cos(a);
      d.set(c * N.x + s * B.x, c * N.y + s * B.y, c * N.z + s * B.z).normalize();
      nor.push(d.x, d.y, d.z);
      pos.push(p.x + r * d.x, p.y + r * d.y, p.z + r * d.z);
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  return g;
}

function ring(R, tube, y) {
  const g = new TorusGeometry(R, tube, 12, 72);
  g.rotateX(Math.PI / 2);
  g.translate(0, y, 0);
  return g;
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const inOut = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOut = x => 1 - (1 - x) * (1 - x);
const easeIn = x => x * x;

/* ---------- Szene ---------- */

function start(stage) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const darkMQ = matchMedia('(prefers-color-scheme: dark)');

  const canvas = document.createElement('canvas');
  canvas.className = 'scene3d';
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3)); // kleine Bühne (224×168): auch 3-fach scharf ist günstig
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = NeutralToneMapping;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  if (room.dispose) room.dispose();
  pmrem.dispose();

  const key = new DirectionalLight(0xfff4e6, 1.5);
  key.position.set(-12, 30, 22);
  scene.add(key);
  const rim = new DirectionalLight(0xffe2b8, 0.9);
  rim.position.set(24, 14, -16);
  scene.add(rim);

  // Materialien
  const brass = new MeshStandardMaterial({ color: 0xd9a54c, metalness: 1, roughness: 0.26, side: DoubleSide });
  const porcelain = new MeshPhysicalMaterial({ color: 0xfffaf2, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  const bandMat = new MeshPhysicalMaterial({ color: 0x0f766e, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  const streamMat = new MeshPhysicalMaterial({ color: 0x4a2611, roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 0.6 });

  const table = new Group();
  table.rotation.y = 0.32;
  scene.add(table);

  /* Fildžan (Tasse ohne Henkel) auf kleinem Teller */
  const CUP_X = -10, PLATE = 0.42;
  const cup = new Group();
  cup.position.set(CUP_X, 0, 0);
  table.add(cup);

  const plate = new Mesh(new LatheGeometry(profile([[0, 0], [3.6, 0], [3.85, 0.12], [4.3, 0.3], [6.3, 0.52], [6.8, 0.78], [6.75, 0.9], [6.3, 0.72], [4.3, 0.5], [0, PLATE]], 60), 72), porcelain);
  cup.add(plate);
  cup.add(new Mesh(ring(6.74, 0.07, 0.84), brass));

  const cupPts = profile([
    [0, 0], [2.6, 0], [2.85, 0.15], [2.9, 0.55], [2.7, 0.85], [3.05, 1.25], [3.75, 2.5], [4.35, 4.2], [4.8, 5.9], [5.05, 7.2],
    [5.15, 7.75], [5.05, 7.95], [4.85, 7.85],
    [4.72, 7.5], [4.5, 6.2], [4.05, 4.6], [3.4, 3.0], [2.6, 1.85], [1.4, 1.45], [0, 1.4]
  ], 140);
  let top = 0;
  cupPts.forEach((p, i) => { if (p.y > cupPts[top].y) top = i; });
  const outer = cupPts.slice(0, top + 1), inner = cupPts.slice(top);
  const finjan = new Group();
  finjan.position.y = PLATE;
  cup.add(finjan);
  finjan.add(new Mesh(new LatheGeometry(cupPts, 72), porcelain));
  const band = [];
  for (let y = 5.0; y <= 5.85; y += 0.05) band.push(new Vector2(radiusAt(outer, y) + 0.03, y));
  finjan.add(new Mesh(new LatheGeometry(band, 72), bandMat));
  finjan.add(new Mesh(ring(4.98, 0.12, 7.87), brass));

  // Kaffee mit feinem Schaum (wie bosnische Kahva): heller Kern, dunkler Rand, kleine Bläschen
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const foam = canvasTex(128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, '#a5733f'); gr.addColorStop(0.55, '#875629'); gr.addColorStop(0.85, '#5b3216'); gr.addColorStop(1, '#341707');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 240; i++) {
      const a = rnd() * 6.2832, r = Math.sqrt(rnd()) * w * 0.4;
      g.fillStyle = 'rgba(255,238,214,' + (0.06 + rnd() * 0.14).toFixed(2) + ')';
      g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, 0.6 + rnd() * 1.5, 0, 6.2832); g.fill();
    }
  });
  const coffeeMat = new MeshStandardMaterial({ map: foam, roughness: 0.5, metalness: 0, envMapIntensity: 0.4 });
  const LEVEL_EMPTY = 1.46, LEVEL_FULL = 6.9;
  const coffee = new Mesh(new CircleGeometry(1, 56).rotateX(-Math.PI / 2), coffeeMat);
  finjan.add(coffee);
  function setLevel(y) {
    coffee.visible = y > LEVEL_EMPTY + 0.02;
    coffee.position.y = y;
    const r = radiusAt(inner, y) - 0.02;
    coffee.scale.set(r, 1, r);
  }

  /* Dallah aus Messing */
  const S = 0.8;                                  // Größe der Dallah
  const BASE = new Vector3(8.5, 0, 0);            // Standplatz
  const Q = new Vector3(5, 15, 0);                // Drehpunkt (Hand am Griff), in Dallah-Maßen
  const TILT = 0.95;                              // Kippwinkel beim Gießen (rad)
  const pivot = new Group();
  table.add(pivot);
  const pot = new Group();
  pot.scale.setScalar(S);
  pot.position.copy(Q).multiplyScalar(-S);
  pivot.add(pot);

  pot.add(new Mesh(new LatheGeometry(profile([
    [0, 0], [5.6, 0], [6.2, 0.3], [6.35, 0.85], [5.9, 1.5], [5.6, 2.2],
    [6.6, 3.4], [8.0, 5.2], [8.7, 7.2], [8.5, 9.2], [7.4, 10.9], [5.8, 12.2], [4.6, 13.2], [4.2, 13.9],
    [4.4, 14.6], [5.1, 16.0], [5.9, 17.4], [6.5, 18.5], [6.75, 19.1], [6.8, 19.5], [6.4, 19.6], [0, 19.6]
  ], 170), 72), brass));
  pot.add(new Mesh(new LatheGeometry(profile([
    [0, 19.45], [6.55, 19.45], [6.7, 19.7], [6.3, 20.2], [5.4, 21.4], [4.2, 22.8], [3.0, 24.0], [1.9, 25.0], [1.0, 25.8], [0.55, 26.3],
    [0.45, 26.8], [0.5, 27.4], [1.05, 27.9], [1.1, 28.35], [0.8, 28.85], [0.35, 29.3], [0, 30.1]
  ], 120), 64), brass));
  pot.add(new Mesh(ring(5.65, 0.28, 2.2), brass));
  pot.add(new Mesh(ring(4.25, 0.32, 13.9), brass));
  pot.add(new Mesh(ring(6.82, 0.2, 19.35), brass));
  pot.add(new Mesh(ring(5.0, 0.16, 21.0), brass));

  // Lange, sichelförmige Schnabeltülle – das Erkennungszeichen der Dallah
  const spoutCurve = new CubicBezierCurve3(
    new Vector3(-7.9, 7.4, 0), new Vector3(-14.0, 8.4, 0), new Vector3(-17.0, 13.6, 0), new Vector3(-19.6, 18.4, 0));
  pot.add(new Mesh(taperTube(spoutCurve, 72, 20, 2.0, 0.5, 1.2), brass));
  const handleCurve = new CatmullRomCurve3([
    new Vector3(5.6, 17.8, 0), new Vector3(8.6, 18.4, 0), new Vector3(10.6, 16.6, 0), new Vector3(11.2, 13.4, 0),
    new Vector3(10.4, 10.4, 0), new Vector3(8.9, 8.6, 0), new Vector3(7.8, 7.8, 0)]);
  pot.add(new Mesh(taperTube(handleCurve, 64, 14, 0.55, 0.55, 1), brass));

  // Haltung: p = 0 steht, p = 1 gießt. Drehpunkt wandert so, dass die Tülle über der Tasse ist.
  const restPivot = BASE.clone().addScaledVector(Q, S);
  const tipLocal = spoutCurve.getPoint(1);
  const tipTarget = new Vector3(CUP_X + 2.4, PLATE + 7.95 + 2.3, 0);
  const rot = v => new Vector3(v.x * Math.cos(TILT) - v.y * Math.sin(TILT), v.x * Math.sin(TILT) + v.y * Math.cos(TILT), 0);
  const pourPivot = tipTarget.clone().sub(rot(tipLocal.clone().sub(Q).multiplyScalar(S)));
  function setPose(p) {
    pivot.position.lerpVectors(restPivot, pourPivot, p);
    pivot.rotation.z = TILT * p;
  }

  /* Kaffeestrahl: Bogen von der Tülle in die Tasse */
  const tipDir = rot(spoutCurve.getTangent(1)).normalize();
  const streamEnd = new Vector3(CUP_X - 0.3, PLATE + LEVEL_EMPTY + 0.1, 0);
  const streamCurve = new QuadraticBezierCurve3(
    tipTarget.clone().addScaledVector(tipDir, 0.15), tipTarget.clone().addScaledVector(tipDir, 2.2), streamEnd);
  const STREAM_SEGS = 60, STREAM_RAD = 12, STREAM_IDX = STREAM_SEGS * STREAM_RAD * 6;
  const stream = new Mesh(taperTube(streamCurve, STREAM_SEGS, STREAM_RAD, 0.34, 0.22, 1), streamMat);
  table.add(stream);
  function setStream(from, to) {
    const a = Math.round(from * STREAM_SEGS) * STREAM_RAD * 6, b = Math.round(to * STREAM_SEGS) * STREAM_RAD * 6;
    stream.visible = b > a;
    stream.geometry.setDrawRange(a, b - a);
  }

  /* Weiche Schatten auf dem Tisch */
  const blob = canvasTex(128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.5, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  const shadowGeo = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const cupShadow = new Mesh(shadowGeo, new MeshBasicMaterial({ color: 0x000000, map: blob, transparent: true, depthWrite: false }));
  cupShadow.position.set(CUP_X, 0.01, 0.4);
  cupShadow.scale.set(16, 1, 12);
  table.add(cupShadow);
  const potShadow = new Mesh(shadowGeo, new MeshBasicMaterial({ color: 0x000000, map: blob, transparent: true, depthWrite: false }));
  potShadow.position.set(BASE.x, 0.01, 0.4);
  table.add(potShadow);

  /* Dampf */
  const wisp = canvasTex(64, 128, (g) => {
    g.translate(-1000, 0);
    g.shadowOffsetX = 1000; g.shadowBlur = 12; g.shadowColor = '#fff';
    g.strokeStyle = '#fff'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(32, 116);
    g.bezierCurveTo(14, 92, 50, 74, 32, 50);
    g.bezierCurveTo(18, 32, 42, 22, 34, 10);
    g.stroke();
  });
  const steam = [0, 1, 2].map(i => {
    const s = new Sprite(new SpriteMaterial({ map: wisp, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData = { dx: (i - 1) * 1.5, phase: i / 3 };
    table.add(s);
    return s;
  });

  function theme() {
    const dark = darkMQ.matches;
    steam.forEach(s => s.material.color.set(dark ? 0xf3e7da : 0x8f6c4d));
    cupShadow.material.opacity = dark ? 0.5 : 0.2;
    potShadow.userData.base = dark ? 0.55 : 0.24;
  }
  theme();

  // Ausschnitt so gewählt, dass Tasse und Dallah zu jedem Zeitpunkt (auch beim Gießen) ganz auf dem runden Teller bleiben
  const camera = new PerspectiveCamera(33.3, 4 / 3, 1, 400);
  camera.position.set(-3.2, 34, 70);
  camera.lookAt(-3.2, 14.2, 0);

  /* ---------- Ablauf (Sekunden) ---------- */
  const END = 11;
  function apply(t) {
    const p = t < 2.8 ? inOut(span(t, 0.3, 1.1)) : 1 - inOut(span(t, 2.8, 3.7));
    setPose(p);
    const lift = pivot.position.y - restPivot.y;
    potShadow.position.x = BASE.x + (pivot.position.x - restPivot.x) * 0.6;
    const k = 1 + lift * 0.05;
    potShadow.scale.set(19 * k, 1, 14 * k);
    potShadow.material.opacity = potShadow.userData.base / (k * k);

    setStream(easeIn(span(t, 2.7, 2.95)), easeIn(span(t, 1.02, 1.3)));
    const level = LEVEL_EMPTY + (LEVEL_FULL - LEVEL_EMPTY) * easeOut(span(t, 1.18, 2.8));
    setLevel(level);

    const env = span(t, 3.1, 4.0) * (1 - span(t, END - 2.2, END - 0.2));
    steam.forEach((s, i) => {
      const u = ((Math.max(0, t - 3.1) / 2.6) + s.userData.phase) % 1;
      s.material.opacity = env * Math.sin(Math.PI * u) * 0.55;
      s.visible = s.material.opacity > 0.005;
      s.position.set(CUP_X + s.userData.dx + Math.sin(u * 6.28 + i) * 0.3, PLATE + level + 2.4 + u * 4.2, 0);
      s.scale.set(2.2 + u * 1.0, 4.2 + u * 1.6, 1);
    });
  }

  let raf = 0, t0 = -1;
  function size() {
    const w = stage.clientWidth || 224, h = stage.clientHeight || 168;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function frame(now) {
    if (t0 < 0) t0 = now;
    const t = (now - t0) / 1000;
    apply(Math.min(t, END));
    renderer.render(scene, camera);
    raf = t < END ? requestAnimationFrame(frame) : 0;
  }
  function play() {
    if (calm) return;
    cancelAnimationFrame(raf);
    t0 = -1;
    raf = requestAnimationFrame(frame);
  }
  function still(t) { apply(t); renderer.render(scene, camera); }

  // Erstes Bild fertig rechnen, erst dann sichtbar machen
  size();
  still(calm ? END : 0);
  if (stage.dataset.fallback) { renderer.dispose(); return; }
  stage.appendChild(canvas);
  stage.classList.add('is-3d');
  stage.dispatchEvent(new Event('dallah3d-ready'));

  stage.addEventListener('click', play);
  window.addEventListener('resize', () => { size(); if (!raf) renderer.render(scene, camera); });
  darkMQ.addEventListener && darkMQ.addEventListener('change', () => { theme(); if (!raf) renderer.render(scene, camera); });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    stage.classList.remove('is-3d');
    canvas.remove();
  });
  play();
}

/* ---------- Start (am Ende, damit alle Hilfsfunktionen schon bereitstehen) ---------- */
const stage = document.querySelector('.badge');
if (stage && !stage.dataset.fallback) {
  try { start(stage); } catch (e) { stage.dispatchEvent(new Event('dallah3d-fail')); }
}
