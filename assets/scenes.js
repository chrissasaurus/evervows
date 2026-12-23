/* EverVows 3D: one shared WebGL canvas draws every 3D view on the page.
   Each view renders only inside its placeholder element, and only while it is on screen. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 700 || (navigator.hardwareConcurrency || 8) <= 4;
const ready = () => window.dispatchEvent(new Event('ev3d-ready'));

let renderer;
try {
  const c = document.createElement('canvas');
  c.id = 'ev3d'; c.setAttribute('aria-hidden', 'true');
  renderer = new THREE.WebGLRenderer({ canvas: c, antialias: !small, alpha: true, powerPreference: 'high-performance' });
  document.body.appendChild(c);
} catch (e) { ready(); throw e; }
root.classList.add('webgl');
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const views = [];
const ease = t => 1 - Math.pow(1 - t, 3);

/* ---------- View 1: interlocking rings, petals and gold dust (hero) ---------- */
function rings(el) {
  const scene = new THREE.Scene(); scene.environment = env;
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100); cam.position.set(0, 0, 8.5);
  const key = new THREE.DirectionalLight(0xfff1dd, 1.6); key.position.set(3, 4, 5); scene.add(key, new THREE.AmbientLight(0xffffff, 0.35));

  const group = new THREE.Group(); scene.add(group);
  const torus = new THREE.TorusGeometry(1.15, 0.11, small ? 32 : 48, small ? 110 : 160);
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xD4AF6A, metalness: 1, roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.15 });
  const rose = new THREE.MeshPhysicalMaterial({ color: 0xE8B4A8, metalness: 1, roughness: 0.26, clearcoat: 0.6, clearcoatRoughness: 0.15 });
  const r1 = new THREE.Mesh(torus, gold); r1.position.x = -0.62; r1.rotation.y = 0.5;
  const r2 = new THREE.Mesh(torus, rose); r2.position.x = 0.62; r2.rotation.set(Math.PI / 2.2, -0.5, 0);
  const stone = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: 1, thickness: 0.4, ior: 2.4 }));
  stone.position.set(0, 1.27, 0); r1.add(stone);
  group.add(r1, r2);

  const DUST = small ? 220 : 450, dPos = new Float32Array(DUST * 3), dSpd = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) { dPos[i*3] = (Math.random()-.5)*10; dPos[i*3+1] = (Math.random()-.5)*8; dPos[i*3+2] = (Math.random()-.5)*5; dSpd[i] = .1 + Math.random()*.3; }
  const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  const g = dot.getContext('2d'), grd = g.createRadialGradient(16,16,0,16,16,16);
  grd.addColorStop(0, 'rgba(255,230,170,1)'); grd.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = grd; g.fillRect(0,0,32,32);
  const dotTex = new THREE.CanvasTexture(dot);
  scene.add(new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.07, map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xD9B57A })));

  const shape = new THREE.Shape(); shape.moveTo(0,0); shape.bezierCurveTo(.18,.08,.2,.32,0,.42); shape.bezierCurveTo(-.2,.32,-.18,.08,0,0);
  const pGeo = new THREE.ShapeGeometry(shape, 8); pGeo.translate(0, -.21, 0);
  const PET = small ? 22 : 36;
  const petals = new THREE.InstancedMesh(pGeo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .6 }), PET);
  const pal = [0xE2B9BB, 0xF0D3CF, 0xD9A3A6, 0xF6E4DA], P = [];
  for (let i = 0; i < PET; i++) { P.push({ x:(Math.random()-.5)*9, y:Math.random()*8-4, z:(Math.random()-.5)*3, vy:.25+Math.random()*.35, sx:Math.random()*6, rx:Math.random()*6, ry:Math.random()*6, vr:.4+Math.random()*.8, s:.7+Math.random()*.6, b:0, bx:0, by:0 }); petals.setColorAt(i, new THREE.Color(pal[i % 4])); }
  scene.add(petals);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();

  let tx = 0, ty = 0, px = 0, py = 0, spin = 0, intro = reduce ? 1 : 0;
  const host = el.closest('section') || el;
  host.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; }, { passive: true });
  host.addEventListener('pointerleave', () => { tx = ty = 0; });
  el.addEventListener('click', () => { spin = 1; P.forEach(p => { p.b = 1; p.x = 0; p.y = 0; p.z = 0; const a = Math.random()*Math.PI*2, s = 2 + Math.random()*3; p.bx = Math.cos(a)*s; p.by = Math.sin(a)*s + 1.5; }); });

  return { el, scene, cam, update(dt, t) {
    const ld = document.getElementById('loader');
    if (!root.classList.contains('js-loading') || (ld && ld.classList.contains('leave'))) intro = Math.min(1, intro + dt / 1.6);
    const k = ease(intro);
    px += (tx - px) * Math.min(1, dt * 3); py += (ty - py) * Math.min(1, dt * 3);
    cam.position.x = px * 0.7; cam.position.y = -py * 0.5; cam.lookAt(0, 0, 0);
    spin = Math.max(0, spin - dt * 0.6);
    group.rotation.y = t * 0.25 + spin * Math.PI * 2 * ease(1 - spin) + (1 - k) * 2.5;
    const sy = Math.max(-1, Math.min(1, el.getBoundingClientRect().top / innerHeight));
    group.rotation.x = Math.sin(t * 0.4) * 0.15 - sy * 0.6;
    group.position.z = (1 - k) * -14;
    r2.rotation.z = Math.sin(t * 0.6) * 0.2; stone.rotation.y = t * 1.5;
    for (let i = 0; i < DUST; i++) { dPos[i*3+1] += dSpd[i] * dt * 0.4; if (dPos[i*3+1] > 4) dPos[i*3+1] = -4; }
    dGeo.attributes.position.needsUpdate = true;
    P.forEach((p, i) => {
      if (p.b > 0) { p.x += p.bx * dt; p.y += p.by * dt; p.by -= 3 * dt; p.bx *= .985; p.b -= dt * .35; }
      else { p.y -= p.vy * dt; p.x += Math.sin(t * .8 + p.sx) * dt * .3; if (p.y < -4.5) { p.y = 4.5; p.x = (Math.random()-.5)*9; } }
      if (p.y < -6) { p.b = 0; p.y = 4.5; }
      e3.set(p.rx + t * p.vr, p.ry + t * p.vr * .7, t * .3); q.setFromEuler(e3);
      m4.compose(v3.set(p.x, p.y, p.z), q, s3.setScalar(p.s * k)); petals.setMatrixAt(i, m4);
    });
    petals.instanceMatrix.needsUpdate = true;
  } };
}

/* ---------- View 2: a globe of gold dots, with one link travelling from Kerala ---------- */
function globe(el) {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100); cam.position.set(0, 0, 10);
  const world = new THREE.Group(); scene.add(world);
  const R = 2;
  world.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 32), new THREE.MeshBasicMaterial({ color: 0x2A2232 })));
  const N = small ? 900 : 1600, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963; pos[i*3] = Math.cos(th) * r * R; pos[i*3+1] = y * R; pos[i*3+2] = Math.sin(th) * r * R; }
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  world.add(new THREE.Points(gGeo, new THREE.PointsMaterial({ size: 0.035, color: 0xE2B9BB, transparent: true, opacity: 0.75 })));

  const ll = (lat, lon, r = R) => { const p = (90 - lat) * Math.PI / 180, l = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(l), r * Math.cos(p), r * Math.sin(p) * Math.sin(l)); };
  const home = ll(10.0, 76.3);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: 0xF2D59B })); pin.position.copy(home); world.add(pin);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.1, 40), new THREE.MeshBasicMaterial({ color: 0xF2D59B, transparent: true, side: THREE.DoubleSide }));
  halo.position.copy(home.clone().multiplyScalar(1.002)); halo.lookAt(home.clone().multiplyScalar(2)); world.add(halo);

  const places = [[25.2, 55.3], [25.3, 51.5], [24.7, 46.7], [12.97, 77.6], [51.5, -0.1], [43.7, -79.4], [-33.9, 151.2], [1.35, 103.8]];
  const arcs = places.map(([la, lo], i) => {
    const end = ll(la, lo), mid = home.clone().add(end).multiplyScalar(0.5);
    mid.setLength(R + 0.25 + home.distanceTo(end) * 0.35);
    const curve = new THREE.QuadraticBezierCurve3(home, mid, end);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)), new THREE.LineBasicMaterial({ color: 0xC9A46A, transparent: true, opacity: 0.55 }));
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0xFFF1D0 }));
    const endDot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0xE2B9BB })); endDot.position.copy(end);
    world.add(line, spark, endDot);
    return { curve, spark, off: i / places.length };
  });

  const baseY = Math.atan2(-home.x, home.z);
  let drag = null, vy = 0, offY = 0, rotX = 0.12;
  el.addEventListener('pointerdown', e => { drag = e.clientX; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (drag !== null) { vy = (e.clientX - drag) * 0.004; offY += vy; drag = e.clientX; } });
  el.addEventListener('pointerup', () => { drag = null; });

  return { el, scene, cam, update(dt, t) {
    if (drag === null) { vy *= 0.95; offY += vy; offY *= 1 - Math.min(1, dt * 0.15); }
    world.rotation.set(rotX, baseY + Math.sin(t * 0.25) * 0.7 + offY, 0);
    halo.scale.setScalar(1 + (t * 0.8 % 1) * 2.2); halo.material.opacity = 1 - (t * 0.8 % 1);
    arcs.forEach(a => { const u = (t * 0.22 + a.off) % 1; a.spark.position.copy(a.curve.getPoint(u)); a.spark.visible = u < 0.98; });
  } };
}

document.querySelectorAll('[data-3d="rings"]').forEach(el => views.push(rings(el)));
document.querySelectorAll('[data-3d="globe"]').forEach(el => views.push(globe(el)));

/* ---------- Shared loop ---------- */
const clock = new THREE.Clock();
let running = true, first = true;
function draw() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime + 1.2;
  const W = innerWidth, H = innerHeight, c = renderer.domElement;
  if (c.width !== Math.floor(W * renderer.getPixelRatio()) || c.height !== Math.floor(H * renderer.getPixelRatio())) renderer.setSize(W, H, false);
  renderer.setScissorTest(false); renderer.clear();
  renderer.setScissorTest(true);
  for (const v of views) {
    const r = v.el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W || r.width < 2) continue;
    v.update(reduce ? 0 : dt, t);
    v.cam.aspect = r.width / r.height; v.cam.updateProjectionMatrix();
    renderer.setViewport(r.left, H - r.bottom, r.width, r.height);
    renderer.setScissor(r.left, H - r.bottom, r.width, r.height);
    renderer.render(v.scene, v.cam);
  }
  if (first) { first = false; ready(); }
}
function loop() { if (!running) return; draw(); if (!reduce) requestAnimationFrame(loop); }
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { clock.getDelta(); loop(); } });
if (reduce) { addEventListener('scroll', draw, { passive: true }); addEventListener('resize', draw); }
loop();
