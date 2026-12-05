import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import * as TX from './textures.js';
import { S, ledFor } from '../state.js';
import { WIRE_COLORS as WC, PARTS } from '../data.js';

/* Units are centimetres. Cabinet: x −50…50 (width), y 0…180 (height), z −22.5…22.5 (front is +z).
   Kiosk column x −50…−15. Lockers: two columns (centres x 1.25 and 33.75), three rows (bottoms y 115, 85, 55).
   Equipment bay y 8…55. Header sign y 145…180. */
const ZF = 22.5, ZB = -22.5;
const COLX = [1.25, 33.75], ROWY = [115, 85, 55];
const LED = { free: 0x1fa35b, busy: 0xe0412f, open: 0xf2a900, alarm: 0xff2d1a, off: 0x2a2f33 };

export function createScene(host, { onPick, onHover } = {}) {
  const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- renderer, camera, lights ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(mobile ? 1.6 : 2, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  host.prepend(renderer.domElement);

  const labelR = new CSS2DRenderer();
  labelR.domElement.className = 'labels';
  host.appendChild(labelR.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(34, 1, 2, 6000);
  camera.position.set(230, 170, 330);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x7d8a96, 0.9));
  const sun = new THREE.DirectionalLight(0xfff6ec, 1.9);
  sun.position.set(160, 320, 220);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -260, right: 260, top: 260, bottom: -260, near: 50, far: 900 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xcfe2ff, 0.7); rim.position.set(-260, 160, -200); scene.add(rim);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.target.set(15, 80, 0);
  controls.minDistance = 18; controls.maxDistance = 900;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.screenSpacePanning = true;
  controls.rotateSpeed = mobile ? 0.7 : 0.9;

  const root = new THREE.Group(); scene.add(root);

  /* ---------- material + mesh helpers ---------- */
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.1, ...o });
  const xrayMats = [];
  const xr = m => { m.userData.xray = true; xrayMats.push(m); return m; };
  const M = {
    steel: xr(std(0xdfe3e4, { roughness: 0.5, metalness: 0.25 })),
    inner: xr(std(0xc9ced1, { roughness: 0.6, metalness: 0.2 })),
    doorMat: xr(std(0xeef0f0, { roughness: 0.42, metalness: 0.2 })),
    kiosk: xr(std(0x27313b, { roughness: 0.5, metalness: 0.2 })),
    dark: std(0x313a42, { roughness: 0.6, metalness: 0.3 }),
    plinth: std(0x2a3138, { roughness: 0.7, metalness: 0.2 }),
    metal: std(0xaab1b6, { metalness: 0.85, roughness: 0.32 }),
    chrome: std(0xe8ebee, { metalness: 1, roughness: 0.14 }),
    rubber: std(0x1d2227, { roughness: 0.92 }),
    black: std(0x16191c, { roughness: 0.5 }),
    plastic: std(0x23292e, { roughness: 0.45 }),
    white: std(0xf2f4f5, { roughness: 0.5 }),
    nylon: std(0xf3efe2, { roughness: 0.7 }),
    pcbG: std(0x1f6e43, { roughness: 0.55 }),
    pcbB: std(0x1d5fbf, { roughness: 0.55 }),
    pcbK: std(0x1a1d21, { roughness: 0.55 }),
    copper: std(0xc8743a, { metalness: 0.9, roughness: 0.35 }),
    gold: std(0xd9b44a, { metalness: 0.9, roughness: 0.3 }),
    acrylic: new THREE.MeshPhysicalMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.24, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false }),
    ferrite: std(0x34373a, { roughness: 0.85 }),
    ribbon: std(0xb7bcc0, { roughness: 0.7 }),
    red: std(0xd8342a, { roughness: 0.45 }),
    yellow: std(0xf2b705, { roughness: 0.4, metalness: 0.1 }),
    cable: std(0x15181b, { roughness: 0.8 })
  };

  const pickables = [];
  const byKey = {};
  const reg = (m, key) => { if (!key) return m; m.userData.key = key; pickables.push(m); (byKey[key] ||= []).push(m); return m; };
  const geoBox = (w, h, d, r) => r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)) : new THREE.BoxGeometry(w, h, d);
  function box(w, h, d, mat, x = 0, y = 0, z = 0, key, parent = root, r = 0) {
    const m = new THREE.Mesh(geoBox(w, h, d, r), mat); m.position.set(x, y, z); parent.add(m); return reg(m, key);
  }
  function cyl(r1, r2, h, mat, x = 0, y = 0, z = 0, key, parent = root, axis = 'y', seg = 24) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y, z);
    if (axis === 'x') m.rotation.z = Math.PI / 2; if (axis === 'z') m.rotation.x = Math.PI / 2;
    parent.add(m); return reg(m, key);
  }
  function plane(w, h, mat, x, y, z, key, parent = root) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); parent.add(m); return reg(m, key);
  }
  const V = (a) => new THREE.Vector3(...a);
  function tube(pts, r, mat, key, parent = root, seg = 40, rad = 8) {
    const curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'centripetal');
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, rad, false), mat); parent.add(m); reg(m, key); m.userData.curve = curve; return m;
  }
  function rod(a, b, r, mat, key, parent = root, seg = 12) {
    const A = V(a), B = V(b), len = A.distanceTo(B);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    parent.add(m); return reg(m, key);
  }
  const texMat = (tex, o = {}) => std(0xffffff, { map: tex, roughness: 0.55, metalness: 0, ...o });
  const glow = (color, i = 1.4) => std(color, { emissive: color, emissiveIntensity: i, roughness: 0.3 });

  /* ---------- labels ---------- */
  const labels = [];
  function label(text, key, pos, group = 'main', parent = root) {
    const el = document.createElement('button');
    el.className = 'lbl lbl-' + group; el.type = 'button'; el.textContent = text;
    el.addEventListener('pointerdown', e => e.stopPropagation());
    el.addEventListener('click', e => { e.stopPropagation(); select(key); });
    const o = new CSS2DObject(el); o.position.set(...pos); o.userData.group = group; o.visible = false;
    parent.add(o); labels.push(o); return o;
  }

  /* ---------- floor ---------- */
  const floorAlpha = TX.canvasTex(256, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, w * 0.18, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  }).t;
  floorAlpha.colorSpace = THREE.NoColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(700, 700),
    new THREE.MeshStandardMaterial({ map: TX.floorTex().t, alphaMap: floorAlpha, transparent: true, roughness: 0.92, metalness: 0, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.renderOrder = -1; scene.add(floor);
  // invisible pick zone over the queue lane
  const lane = plane(42, 170, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), -33, 0.3, 115, 'queue');
  lane.rotation.x = -Math.PI / 2;

  /* ---------- cabinet shell ---------- */
  box(97, 7, 41, M.plinth, 0, 4.5, 0, 'anchor');
  [-44, 44].forEach(x => [-17, 17].forEach(z => {
    cyl(2.4, 2.8, 1.4, M.rubber, x, 0.7, z, 'anchor');
    cyl(0.7, 0.7, 2.4, M.chrome, x, 2.2, z, 'anchor');
  }));
  [-1, 1].forEach(s => [-12, 12].forEach(z => {
    box(4.2, 0.45, 6, M.metal, s * 52.1, 0.25, z, 'anchor');
    box(0.45, 6, 6, M.metal, s * 50.25, 3.2, z, 'anchor');
    cyl(1.0, 1.0, 0.8, M.chrome, s * 52.8, 0.8, z, 'anchor', root, 'y', 6);
  }));
  box(1.2, 172, 45, M.steel, -49.4, 94, 0, 'shell', root, 0.3);
  box(1.2, 172, 45, M.steel, 49.4, 94, 0, 'shell', root, 0.3);
  box(100, 172, 1.2, M.steel, 0, 94, ZB + 0.6, 'shell');
  box(100, 1.2, 45, M.steel, 0, 179.4, 0, 'shell');
  box(102, 1.8, 47, M.plinth, 0, 181, 0, 'shell', root, 0.6);
  box(100, 1.2, 44, M.steel, 0, 55, 0, 'shell');
  box(100, 1.2, 44, M.steel, 0, 145, 0, 'shell');
  box(1.2, 90, 43, M.steel, -15, 100, 0, 'shell');
  // side louvres over the equipment bay
  [-1, 1].forEach(s => { for (let k = 0; k < 8; k++) { const l = box(0.8, 1.1, 22, M.dark, s * 50.15, 18 + k * 3.4, 0, 'shell'); l.rotation.z = s * 0.5; } });
  // header sign
  box(100, 34, 1.2, M.steel, 0, 162.4, ZF - 0.6, 'sign');
  plane(99, 34, xr(texMat(TX.signTex().t, { roughness: 0.6 })), 0, 162.4, ZF + 0.02, 'sign');
  // kiosk front panel
  box(35, 90, 1.2, M.kiosk, -32.5, 100, ZF - 0.6, 'howto');
  // internal locker walls
  box(1.2, 90, 41, M.inner, 17.5, 100, 2, 'shell');
  box(65, 1.2, 41, M.inner, 17.5, 85, 2, 'shell');
  box(65, 1.2, 41, M.inner, 17.5, 115, 2, 'shell');
  box(65, 90, 0.8, M.inner, 17.5, 100, -18.6, 'spine');
  // rear cord gland + rating plate
  cyl(1.7, 1.7, 1.6, M.black, 40, 16, ZB - 0.8, 'gland', root, 'z');
  cyl(2.4, 2.4, 0.5, M.metal, 40, 16, ZB - 0.25, 'gland', root, 'z', 6);
  const rate = TX.canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#f4f5f5'; x.fillRect(0, 0, w, h); x.fillStyle = '#15202b'; x.font = '700 30px "Atkinson Hyperlegible", Arial'; x.fillText('230 V ~ 60 Hz', 14, 44); x.fillText('Max 1.6 A', 14, 82); x.font = '400 22px Arial'; x.fillText('Earth required', 14, 114); });
  const rp = plane(12, 6, xr(texMat(rate.t)), 25, 22, ZB - 0.02, 'gland'); rp.rotation.y = Math.PI;

  /* ---------- equipment bay door ---------- */
  const bayPiv = new THREE.Group(); bayPiv.position.set(-49.4, 31.6, ZF); root.add(bayPiv);
  box(98.6, 45.6, 1.2, M.steel, 49.3, 0, -0.6, 'bay', bayPiv);
  plane(98, 45, xr(texMat(TX.ventTex(['Para sa staff lamang', 'Staff only: power and controls']).t, { metalness: 0.2 })), 49.3, 0, 0.02, 'bay', bayPiv);
  cyl(1.6, 1.6, 1.0, M.chrome, 91, 0, 0.5, 'staffkey', bayPiv, 'z');
  box(0.4, 1.6, 0.3, M.black, 91, 0, 1.05, 'staffkey', bayPiv);
  cyl(0.45, 0.45, 44, M.chrome, 0, 0, 0.15, 'bay', bayPiv);
  let bayAng = 0;

  /* ---------- kiosk ---------- */
  const screen = TX.screenTex();
  // tablet, upright, in a lockable steel enclosure
  const scrG = new THREE.Group(); scrG.position.set(-32.5, 124, ZF + 1.6); scrG.rotation.x = -0.12; root.add(scrG);
  box(20, 30.5, 2.6, M.dark, 0, -0.2, 0, 'screen', scrG, 0.8);
  box(17, 26.6, 0.8, M.black, 0, -0.4, 1.4, 'screen', scrG, 0.5);
  const scrMat = std(0xffffff, { map: screen.t, emissive: 0xffffff, emissiveMap: screen.t, emissiveIntensity: 0.85, roughness: 0.25 });
  plane(15.2, 24.3, scrMat, 0, -1.2, 1.82, 'screen', scrG);
  [[-9.4, 14.3], [9.4, 14.3], [-9.4, -14.7], [9.4, -14.7]].forEach(([x, y]) => cyl(0.45, 0.45, 0.3, M.chrome, x, y, 1.35, 'screen', scrG, 'z', 6));
  box(1.6, 2.4, 0.5, M.chrome, 9.9, -10, 0, 'screen', scrG);
  box(10, 6, 2, M.dark, 0, 0, -1.8, 'screen', scrG);
  // the tablet's own front camera
  const camG = new THREE.Group(); camG.position.set(0, 12.3, 1.85); scrG.add(camG);
  cyl(0.55, 0.55, 0.1, std(0x0a1622, { metalness: 0.6, roughness: 0.05 }), 0, 0, 0, 'camera', camG, 'z');
  const privLed = cyl(0.18, 0.18, 0.1, glow(0x38d17a, 2), 1.4, 0, 0, 'camera', camG, 'z');
  // ring light above the enclosure
  const ringG = new THREE.Group(); ringG.position.set(-32.5, 143.6, ZF + 1.2); root.add(ringG);
  box(3, 3.2, 1.6, M.dark, 0, -3.6, -0.4, 'camera', ringG);
  cyl(3.4, 3.4, 0.6, M.black, 0, 0, 0, 'camera', ringG, 'z', 40);
  const ringMat = glow(0xfff1dc, 1.0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.42, 12, 48), ringMat); ring.position.z = 0.5; ringG.add(ring); reg(ring, 'camera');
  // face-scan cone
  const coneMat = new THREE.MeshBasicMaterial({ color: 0x7cc4ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(26, 70, 40, 1, true), coneMat);
  cone.rotation.x = -Math.PI / 2 + 0.22; cone.position.set(0, 8, 34); camG.add(cone);
  let coneT = 0, coneCol = 0x7cc4ff;

  const tapG = new THREE.Group(); tapG.position.set(-32.5, 96, ZF + 1.2); tapG.rotation.x = -0.35; root.add(tapG);
  box(13, 9.6, 2.4, M.plastic, 0, 0, 0, 'tap', tapG, 0.8);
  plane(12, 8.9, texMat(TX.tapTex().t, { roughness: 0.4 }), 0, 0, 1.22, 'tap', tapG);
  const tapLedMat = glow(0x1fa35b, 1.6);
  box(9, 0.5, 0.4, tapLedMat, 0, 4.2, 1.25, 'tap', tapG);
  box(14, 1.2, 4.5, M.dark, 0, -5.4, -0.6, 'tap', tapG);
  const ripples = [0, 1, 2].map(k => {
    const m = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.6, 40), new THREE.MeshBasicMaterial({ color: 0x7cc4ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    m.position.z = 1.6; tapG.add(m); return m;
  });
  let rippleT = -1, rippleCol = 0x7cc4ff;

  plane(21, 29, texMat(TX.howtoTex().t, { roughness: 0.7 }), -32.5, 71, ZF + 0.02, 'howto');
  // buzzer
  const buzG = new THREE.Group(); buzG.position.set(-20.5, 139.5, ZF + 0.6); root.add(buzG);
  cyl(2.2, 2.2, 1.2, M.black, 0, 0, 0, 'buzzer', buzG, 'z');
  [0.7, 1.4].forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 6, 24), M.dark); t.position.z = 0.62; buzG.add(t); reg(t, 'buzzer'); });
  const buzRings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.0, 32), new THREE.MeshBasicMaterial({ color: 0xff3b2a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.position.z = 0.9; buzG.add(m); return m; });
  // staff key switch on the kiosk
  cyl(1.4, 1.4, 1.0, M.chrome, -44, 61, ZF + 0.5, 'staffkey', root, 'z');
  box(0.35, 1.3, 0.3, M.black, -44, 61, ZF + 1.05, 'staffkey');

  /* exhaust fan on the back, top */
  const fanG = new THREE.Group(); fanG.position.set(17.5, 163, ZB - 0.2); root.add(fanG);
  box(8.6, 8.6, 2.4, M.black, 0, 0, -1.2, 'fan', fanG, 0.5);
  const blades = new THREE.Group(); blades.position.z = -2.3; fanG.add(blades);
  for (let k = 0; k < 7; k++) { const b = box(3.2, 1.1, 0.2, M.plastic, 0, 0, 0, 'fan', blades); b.geometry.translate(1.9, 0, 0); b.rotation.z = k / 7 * Math.PI * 2; b.rotation.x = 0.35; }
  cyl(1.1, 1.1, 0.6, M.dark, 0, 0, -2.4, 'fan', fanG, 'z');
  [1.5, 2.6, 3.7].forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 6, 36), M.chrome); t.position.z = -2.75; fanG.add(t); reg(t, 'fan'); });
  rod([-3.9, 0, -2.75], [3.9, 0, -2.75], 0.12, M.chrome, 'fan', fanG); rod([0, -3.9, -2.75], [0, 3.9, -2.75], 0.12, M.chrome, 'fan', fanG);
  let fanSpeed = 0;

  /* ---------- door bonding straps: braid from each steel door to the frame, re-shaped as the door swings ---------- */
  const braid = std(0xc08a5a, { metalness: 0.7, roughness: 0.45 });
  const straps = [];
  function strap(piv, onDoor, onFrame) {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), braid); root.add(m); reg(m, 'bond');
    cyl(0.55, 0.55, 0.3, M.chrome, ...onFrame, 'bond', root, 'x', 10);
    cyl(0.55, 0.55, 0.3, M.chrome, ...onDoor, 'bond', piv, 'z', 10);
    straps.push({ piv, m, d: V(onDoor), f: V(onFrame), ang: null });
  }
  function shapeStrap(s) {
    if (s.ang !== null && Math.abs(s.ang - s.piv.rotation.y) < 0.002) return;
    s.ang = s.piv.rotation.y;
    const d = s.d.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), s.ang).add(s.piv.position);
    const mid = d.clone().add(s.f).multiplyScalar(0.5); mid.y -= 1.8;
    s.m.geometry.dispose();
    s.m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([s.f, mid, d]), 14, 0.34, 6, false);
  }
  strap(bayPiv, [2.6, -14, -1.4], [-48.6, 17.6, ZF - 5]);

  /* ---------- lockers ---------- */
  const phoneTexOn = [64, 38, 81, 52].map(p => TX.phoneTex(true, p).t);
  const phoneTexOff = TX.phoneTex(false).t;
  const phoneCols = [0x1c1f24, 0xd9d4cc, 0x2b3a55, 0x6b2f3a];
  const phoneCounts = [3, 2, 4, 3, 2, 4];
  const cardEdge = std(0xf1f2f2);
  const lockers = [];

  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const i = r * 2 + c, n = i + 1, cx = COLX[c], y0 = ROWY[r];
    const wallL = cx - 16.25 + 0.6, wallR = cx + 16.25 - 0.6;
    const L = { i, cx, y0, wallL, wallR, ang: 0, anim: false, field: 0 };

    // front rail with status light
    box(31.3, 3.2, 1.2, M.steel, cx, y0 + 27.8, ZF - 0.6, 'shell');
    L.ledMat = glow(LED.free, 1.6);
    box(13, 1.2, 0.6, L.ledMat, cx + 6.5, y0 + 27.8, ZF + 0.2, 'led', root, 0.25);
    box(13.6, 1.8, 0.4, M.black, cx + 6.5, y0 + 27.8, ZF + 0.05, 'led');

    // door (pivot on the left edge)
    const piv = new THREE.Group(); piv.position.set(cx - 15.65, y0 + 13.4, ZF); root.add(piv); L.piv = piv;
    box(30.9, 25.6, 1.0, M.doorMat, 15.45, 0, -0.5, 'door', piv, 0.35);
    cyl(0.45, 0.45, 25, M.chrome, 0, 0, 0.1, 'door', piv);
    plane(7.6, 7.6, xr(texMat(TX.numberTex(n).t)), 6, 5.6, 0.02, 'door', piv);
    plane(14, 3.5, xr(texMat(TX.doorNoteTex().t)), 18.5, 7.6, 0.02, 'door', piv);
    for (let k = 0; k < 5; k++) box(19, 0.7, 0.3, M.dark, 14, -9.6 + k * 1.5, 0.05, 'door', piv, 0.12);
    [-3.6, 3.6].forEach(y => cyl(0.38, 0.38, 1.6, M.chrome, 28, y, 0.75, 'door', piv, 'z'));
    cyl(0.5, 0.5, 9, M.chrome, 28, 0, 1.5, 'door', piv);
    cyl(0.75, 0.75, 0.5, M.chrome, 28, -8, 0.2, 'lock', piv, 'z');
    box(0.18, 0.9, 0.2, M.black, 28, -8, 0.5, 'lock', piv);
    // strike bracket + magnet on the inside of the door
    box(0.3, 4.2, 2.8, M.metal, 29.6, 3, -2.3, 'strike', piv);
    box(2.2, 4.2, 0.3, M.metal, 28.6, 3, -1.1, 'strike', piv);
    box(1.0, 0.8, 1.0, M.black, 29.9, 11.2, -1.5, 'reed', piv);

    // charger board on the back wall
    const chg = new THREE.Group(); chg.position.set(cx + 4, y0 + 20, -17.6); root.add(chg);
    box(11, 6.5, 0.2, M.pcbG, 0, 0, 0, 'charger', chg);
    for (let k = 0; k < 4; k++) box(1.5, 0.7, 1.6, M.chrome, -4.2 + k * 2.8, -2.3, 0.9, 'charger', chg);
    cyl(1.2, 1.2, 1.0, M.black, -3, 1.4, 0.6, 'charger', chg, 'z');
    cyl(0.5, 0.5, 1.4, std(0x2a3d8f), 0.6, 1.5, 0.8, 'charger', chg, 'z');
    cyl(0.5, 0.5, 1.4, std(0x2a3d8f), 2.2, 1.5, 0.8, 'charger', chg, 'z');
    box(1.6, 1.6, 0.4, M.black, 4, 1.5, 0.3, 'charger', chg);
    L.chgLed = glow(0x38d17a, 2); box(0.5, 0.5, 0.3, L.chgLed, 4.6, -0.6, 0.25, 'charger', chg);
    [[-4.6, 0], [-3.8, 0]].forEach(([x], k) => rod([cx + 4 + x, y0 + 23.2, -17.6], [cx + 4 + x, y0 + 26, -18.2], 0.25, k ? M.black : M.red, 'charger'));

    // phone rack + phones
    box(30, 1.0, 8, M.rubber, cx, y0 + 1.1, -10, 'phone');
    box(30, 1.6, 0.6, M.rubber, cx, y0 + 2.0, -6.2, 'phone');
    const back = box(30, 7, 0.6, M.rubber, cx, y0 + 5, -13.4, 'phone'); back.rotation.x = -0.2;
    for (let k = 0; k <= 4; k++) box(0.5, 3.0, 7, M.rubber, cx - 14.4 + k * 7.2, y0 + 2.6, -10, 'phone');
    L.phones = []; L.screens = [];
    for (let k = 0; k < 4; k++) {
      const px = cx - 10.8 + k * 7.2;
      const g = new THREE.Group(); g.position.set(px, y0 + 8.6, -10.3); g.rotation.x = -0.2; root.add(g);
      box(6.4, 13.4, 0.8, std(phoneCols[k], { roughness: 0.35, metalness: 0.3 }), 0, 0, 0, 'phone', g, 0.45);
      const sm = std(0xffffff, { map: phoneTexOn[k], emissive: 0xffffff, emissiveMap: phoneTexOn[k], emissiveIntensity: 0.7, roughness: 0.15 });
      plane(5.8, 12.6, sm, 0, 0, 0.42, 'phone', g);
      box(2, 2, 0.3, M.black, -1.6, 4.8, -0.5, 'phone', g, 0.4);
      g.visible = false;
      L.phones.push(g); L.screens.push(sm);
      // tethered cable: USB-A port → down to the phone's bottom
      const port = [cx + 4 - 4.2 + k * 2.8, y0 + 17.7, -16.6];
      box(1.4, 0.65, 2.2, M.metal, port[0], port[1], port[2] + 0.9, 'cables');
      tube([[port[0], port[1], port[2] + 2], [port[0], port[1] - 3, -13.5], [px, y0 + 5, -15.6], [px, y0 + 1.9, -12.5], [px, y0 + 1.9, -10.4]], 0.24, k % 2 ? M.cable : M.white, 'cables', root, 32, 6);
    }

    // card pocket assembly on the left inner wall (layers along +x)
    const pk = new THREE.Group(); pk.position.set(wallL, y0 + 15, 4); root.add(pk); L.pk = pk;
    const layer = (x) => { const g = new THREE.Group(); g.position.x = x; g.userData.x0 = x; pk.add(g); return g; };
    const lStand = layer(0), lFer = layer(1.05), lRead = layer(1.4), lPocket = layer(2.3), lCard = layer(2.33); L.lCard = lCard;
    [[-2.8, -2.8], [-2.8, 2.8], [2.8, -2.8], [2.8, 2.8]].forEach(([y, z]) => cyl(0.28, 0.28, 1.3, M.nylon, 0.65, y, z, 'spacer', lStand, 'x', 8));
    box(0.15, 6.6, 6.6, M.ferrite, 0, 0, 0, 'spacer', lFer);
    const rcMat = texMat(TX.rc522Tex().t, { roughness: 0.5 });
    box(0.16, 4.0, 6.0, [rcMat, M.pcbB, M.pcbB, M.pcbB, M.pcbB, M.pcbB], 0, 0, 0, 'reader', lRead);
    for (let k = 0; k < 8; k++) box(0.25, 0.25, 0.9, M.gold, 0.15, -1.6 + k * 0.45, -3.4, 'reader', lRead);
    box(0.5, 3.8, 0.4, M.black, 0.15, 0, -3.15, 'reader', lRead);
    // acrylic sleeve: back plate, front plate (lower), rims
    box(0.25, 6.2, 9.4, M.acrylic, -0.5, 0, 0, 'pocket', lPocket);
    box(0.25, 4.6, 9.4, M.acrylic, 0.55, -0.8, 0, 'pocket', lPocket);
    box(1.3, 0.35, 9.4, M.acrylic, 0.02, -3.1, 0, 'pocket', lPocket);
    [-4.7, 4.7].forEach(z => box(1.3, 6.2, 0.35, M.acrylic, 0.02, 0, z, 'pocket', lPocket));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.3, 6.2, 9.4)), new THREE.LineBasicMaterial({ color: 0x9fd2ff, transparent: true, opacity: 0.8 }));
    lPocket.add(edges);
    // the card
    const mkCard = (num, tint) => {
      const g = new THREE.Group(); g.rotation.y = Math.PI / 2;
      const front = texMat(TX.cardTex(num).t, { roughness: 0.35 });
      if (tint) front.color.set(tint);
      box(8.56, 5.4, 0.08, [cardEdge, cardEdge, cardEdge, cardEdge, front, texMat(TX.cardTex(num, true).t)], 0, 0, 0, 'card', g, 0);
      return g;
    };
    const card = mkCard(n); card.position.set(0, 0.6, 0); lCard.add(card); L.card = card;
    const wrong = mkCard(((i + 3) % 6) + 1, 0xbfe0ff); wrong.position.set(0, 0.6, 0); wrong.visible = false; lCard.add(wrong); L.wrong = wrong;
    // RF field rings
    L.rings = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.0, 40), new THREE.MeshBasicMaterial({ color: 0x5fb4ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.rotation.y = Math.PI / 2; m.position.x = 1.6; pk.add(m); return m;
    });
    L.layers = [[lFer, 2], [lRead, 5], [lPocket, 9], [lCard, 13]];
    if (i === 0) {
      label('Steel wall', 'shell', [-0.6, 4.6, 0], 'explode', pk);
      label('Ferrite + spacer', 'spacer', [0, -4.4, 0], 'explode', lFer);
      label('RC522 reader', 'reader', [0, 3.2, 0], 'explode', lRead);
      label('Acrylic pocket', 'pocket', [0, -4.4, 0], 'explode', lPocket);
      label('Card', 'card', [0, 4.4, 0], 'explode', lCard);
    }
    // live callout: who owns this locker, according to the pocket
    const ps = document.createElement('div'); ps.className = 'pstat';
    const psObj = new CSS2DObject(ps); psObj.position.set(3, 7.2, 0); psObj.visible = false; pk.add(psObj);
    L.pstat = psObj; L.pkey = '';
    // ribbon from reader header back to the spine
    box(0.12, 1.6, 22.4, M.ribbon, wallL + 0.12, y0 + 15, -8.2, 'reader');

    // solenoid lock on the right inner wall
    const lk = new THREE.Group(); lk.position.set(wallR, y0 + 16.4, ZF - 4.6); root.add(lk);
    box(0.3, 6.4, 7.6, M.metal, -0.15, 0, 0, 'lock', lk);
    box(2.6, 4.2, 5.6, M.metal, -1.6, 0, 0, 'lock', lk, 0.25);
    cyl(1.05, 1.05, 3.2, M.copper, -2.95, 0, -0.6, 'lock', lk, 'z');
    const wedge = new THREE.Shape(); wedge.moveTo(0, 0); wedge.lineTo(2.4, 0); wedge.lineTo(2.4, 1.1); wedge.lineTo(1.0, 1.1); wedge.closePath();
    const bg = new THREE.ExtrudeGeometry(wedge, { depth: 1.6, bevelEnabled: false }); bg.translate(0, 0, -0.8); bg.rotateX(Math.PI / 2);
    const bolt = new THREE.Mesh(bg, M.chrome); bolt.position.set(-5.3, 0, 2.3); bolt.userData.x0 = -5.3; lk.add(bolt); reg(bolt, 'lock'); L.bolt = bolt;
    tube([[-1.6, 1.2, -2.8], [-0.6, 1.2, -6], [-0.3, 0.8, -12], [-0.3, 0.8, -ZF + 4.6 - 18.2]], 0.22, M.red, 'lock', lk, 16, 6);
    tube([[-1.6, 0.4, -2.8], [-0.6, 0.4, -6], [-0.3, 0.1, -12], [-0.3, 0.1, -ZF + 4.6 - 18.2]], 0.22, M.cable, 'lock', lk, 16, 6);
    cyl(0.32, 0.32, 1.2, M.black, -0.6, 0.8, -6.4, 'lock', lk, 'y', 10);
    cyl(0.33, 0.33, 0.25, M.chrome, -0.6, 1.25, -6.4, 'lock', lk, 'y', 10);
    // reed switch on the frame, near the top right
    box(0.8, 2.6, 0.8, M.white, wallR - 0.4, y0 + 24.6, ZF - 1.6, 'reed', root, 0.2);
    rod([wallR - 0.3, y0 + 23.3, ZF - 1.6], [wallR - 0.3, y0 + 21, -18], 0.12, M.cable, 'reed');

    strap(piv, [2.4, -8, -1.1], [wallL + 0.2, y0 + 5.4, ZF - 4]);
    lockers.push(L);
  }
  label('Status light', 'led', [COLX[0] + 6.5, ROWY[0] + 31, ZF + 1]);
  label('Card pocket + reader', 'pocket', [COLX[0] - 13, ROWY[0] + 21, 4]);
  label('Solenoid lock', 'lock', [COLX[0] + 13, ROWY[0] + 9, ZF - 4]);
  label('Charger + cables', 'charger', [COLX[0] + 4, ROWY[0] + 26.5, -16]);
  label('Door sensor', 'reed', [COLX[1] + 13, ROWY[0] + 24, ZF]);

  /* ---------- equipment bay contents ---------- */
  box(98, 0.8, 43, M.plinth, 0, 8.4, 0, 'bay');
  // charging PSU (rail A)
  const psuA = new THREE.Group(); psuA.position.set(-30, 8.8, -5); root.add(psuA);
  const psuTop = texMat(TX.psuTex('LRS-350-12', 'Rail A  12 V 29 A').t, { metalness: 0.5, roughness: 0.4 });
  box(21.5, 3.6, 11.5, [M.metal, M.metal, psuTop, M.metal, M.metal, M.metal], 0, 1.8, 0, 'psuA', psuA);
  box(1.8, 2.6, 10.6, M.black, 11.6, 1.5, 0, 'psuA', psuA);
  for (let k = 0; k < 9; k++) cyl(0.35, 0.35, 0.3, M.chrome, 11.6, 2.95, -4.6 + k * 1.15, 'psuA', psuA, 'y', 8);
  const psuALed = glow(0x38d17a, 2.2); box(0.6, 0.6, 0.3, psuALed, 9.6, 3.0, 5.6, 'psuA', psuA);
  // UPS supply (rail B)
  const ups = new THREE.Group(); ups.position.set(4, 8.8, -10); root.add(ups);
  const upsFront = texMat(TX.psuTex('UPS 12 V 5 A', 'Rail B  battery-backed').t, { metalness: 0.4 });
  box(25, 7, 18, [M.dark, M.dark, M.dark, M.dark, upsFront, M.dark], 0, 3.5, 0, 'psuB', ups);
  const upsAc = glow(0x38d17a, 2), upsBat = glow(0xf2a900, 0.2);
  box(0.8, 0.8, 0.3, upsAc, 10, 5.8, 9.05, 'psuB', ups); box(0.8, 0.8, 0.3, upsBat, 11.4, 5.8, 9.05, 'psuB', ups);
  // battery
  const bat = new THREE.Group(); bat.position.set(-30, 8.8, 12); root.add(bat);
  const batFront = texMat(TX.batteryTex().t, { roughness: 0.6 });
  box(15.1, 9.4, 6.5, [M.black, M.black, M.black, M.black, batFront, M.black], 0, 4.7, 0, 'battery', bat);
  box(15.1, 0.8, 6.5, std(0x5d656b), 0, 9.6, 0, 'battery', bat);
  box(0.7, 1.1, 0.8, M.red, -5.4, 10.4, 0, 'battery', bat); box(0.7, 1.1, 0.8, M.black, 5.4, 10.4, 0, 'battery', bat);
  tube([[-30 - 5.4, 20, 12], [-26, 23, 6], [-12, 16, 0], [-8.5, 12, -2]], 0.32, M.red, 'battery', root, 24, 6);
  tube([[-30 + 5.4, 20, 12], [-20, 22, 7], [-10, 15, 1], [-8.5, 11, -2]], 0.32, M.cable, 'battery', root, 24, 6);
  cyl(0.6, 0.6, 3, M.black, -22.5, 22.2, 7.6, 'battery', root, 'x', 10);
  // DIN rail: breaker, surge, terminals
  box(38, 3.5, 0.6, M.chrome, 29, 42, -21.3, 'breaker');
  box(3.6 * 2, 8.4, 6.5, M.white, 17, 42, -17.8, 'breaker', root, 0.3);
  box(2.2, 1.6, 1.2, std(0x1e7be0), 17, 43.4, -14.2, 'breaker');
  box(3.6, 8.4, 6.5, std(0x8a9298), 23, 42, -17.8, 'breaker', root, 0.3);
  box(1.6, 1.0, 0.2, glow(0x38d17a, 1.2), 23, 43.2, -14.5, 'breaker');
  for (let k = 0; k < 6; k++) box(0.85, 6, 5, k === 5 ? std(0x2f9e44) : std(0x9aa1a6), 27.5 + k * 1.0, 42, -18.4, 'breaker');
  box(0.85, 1.2, 5, M.yellow, 32.5, 44.4, -18.4, 'breaker');
  box(8, 1.2, 0.6, M.copper, 41, 36, -21.1, 'breaker');
  // RCD with a lever that drops when it trips, and its T (test) button
  box(7.2, 8.4, 6.5, M.white, 37.6, 42, -17.8, 'rcd', root, 0.3);
  plane(6.8, 8, texMat(TX.rcdTex().t), 37.6, 42, -14.52, 'rcd');
  const rcdLever = new THREE.Group(); rcdLever.position.set(37.6, 42.3, -14.5); root.add(rcdLever);
  box(1.9, 0.9, 2.2, M.plastic, 0, 0, 0.9, 'rcd', rcdLever, 0.2);
  cyl(0.6, 0.6, 0.5, M.yellow, 39.5, 39.2, -14.3, 'rcd', root, 'z', 16);
  // earth stud + green-yellow earth wires
  const earthBase = TX.earthTex().t, earthMats = [];
  function earthWire(pts, r = 0.42, key = 'earth', parent = root) {
    const t = earthBase.clone(), mat = std(0xffffff, { map: t, roughness: 0.6, emissive: 0xc6ff3d, emissiveIntensity: 0 });
    const m = tube(pts, r, mat, key, parent, 48, 8); t.repeat.set(Math.max(2, m.userData.curve.getLength() / 4), 1); t.needsUpdate = true;
    if (key === 'earth') earthMats.push(mat);
    return m;
  }
  const STUD = [34, 25, -20.2];
  cyl(1.3, 1.3, 0.5, M.gold, 34, 25, -21, 'earth', root, 'z', 6);
  cyl(0.5, 0.5, 2.4, M.gold, 34, 25, -20.2, 'earth', root, 'z', 12);
  plane(4.2, 4.2, texMat(TX.earthTagTex().t), 34, 30, -21.2, 'earth');
  earthWire([[40, 16, -21.4], [39.5, 18, -19.6], [36.5, 23, -19.6], STUD], 0.5);
  earthWire([STUD, [32, 29, -19.4], [32, 35, -18.6], [32.5, 39, -17.6]]);
  earthWire([STUD, [29, 23, -19.8], [22, 18.5, -19.8], [14, 17.4, -18], [12, 16, -16]]);
  earthWire([STUD, [28, 21.5, -20], [10, 19.5, -19.8], [-8, 18, -19], [-14, 15, -13], [-18.4, 12.2, -7.3]]);

  // where the cord comes in: live and neutral go up to the RCD, then across to the breaker
  cyl(1.9, 1.9, 1.4, M.black, 40, 16, -20.6, 'gland', root, 'z', 16);
  const liveM = std(0x8a4f26, { roughness: 0.6 }), neutM = std(0x2f74c0, { roughness: 0.6 });
  tube([[40.6, 16.3, -20], [43, 20, -18.6], [42.5, 31, -17], [39.3, 38, -16]], 0.38, liveM, 'cord');
  tube([[40.9, 15.6, -20], [44.2, 20, -18.6], [43.6, 30, -16.6], [36.4, 34.5, -15.6], [36, 38, -16]], 0.38, neutM, 'cord');
  tube([[39.3, 46, -16], [38, 49, -15.8], [19, 49, -15.8], [18.6, 46, -16]], 0.38, liveM, 'breaker');
  tube([[36, 46, -16], [35, 48, -15.2], [16, 48, -15.2], [15.4, 46, -16]], 0.38, neutM, 'breaker');

  // a worn live wire: only appears in the "live wire touches the cabinet" demonstration
  const faultG = new THREE.Group(); faultG.visible = false; root.add(faultG);
  const FP = [-4, 9.3, 8];
  tube([[15, 38, -14.4], [13, 30, -4], [6, 14, 5], [-1, 9.8, 8], FP], 0.45, std(0x9a5a2c), null, faultG);
  tube([[-7, 9.4, 7.8], [-12, 9.8, 5], [-16, 12, -1], [-18.4, 12, -4]], 0.45, std(0x9a5a2c), null, faultG);
  rod(FP, [-7, 9.4, 7.8], 0.3, M.copper, null, faultG);
  const addMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, depthWrite: false });
  const arcs = Array.from({ length: 12 }, (_, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), addMat(k % 3 ? 0xffb020 : 0xffffff)); m.userData.ph = k / 12; m.userData.a = k * 2.4; faultG.add(m); return m; });
  const arcLight = new THREE.PointLight(0xffa030, 0, 60, 1.2); arcLight.position.set(-5, 14, 9); faultG.add(arcLight);
  // fault current: through the steel floor to the stud, down the earth wire and out of the cord
  const earthPath = new THREE.CatmullRomCurve3([FP, [10, 9.4, 17], [36, 9.4, 17], [46, 10, 4], [46, 14, -16], STUD, [38, 20, -19.2], [40, 16, -21]].map(V), false, 'centripetal');
  const leak = Array.from({ length: 34 }, (_, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), new THREE.MeshBasicMaterial({ color: 0xc6ff3d })); m.userData.t = (k % 17) / 17; m.userData.out = k >= 17; m.visible = false; root.add(m); return m; });
  const dz = document.createElement('div'); dz.className = 'pstat busy'; dz.innerHTML = '<b>230 V on every handle</b>if there were no earth wire';
  const dangerTag = new CSS2DObject(dz); dangerTag.position.set(1, 66, ZF + 2); dangerTag.visible = false; root.add(dangerTag);

  // fuse block
  box(11, 6, 2.2, M.black, -2, 44, -20.2, 'fuse', root, 0.3);
  for (let k = 0; k < 6; k++) { box(1.1, 1.7, 0.45, std(0x9a5a2c, { roughness: 0.4 }), -6.2 + k * 1.7, 45, -18.9, 'fuse'); box(0.35, 0.35, 0.3, M.chrome, -6.2 + k * 1.7, 42, -18.9, 'fuse'); }
  // 12 V → USB-C power module that keeps the tablet charged
  const pd = new THREE.Group(); pd.position.set(28, 9.6, 10); root.add(pd);
  box(6.4, 2.2, 4.2, M.black, 0, 1.1, 0, 'buck', pd, 0.4);
  box(1.0, 0.4, 0.3, M.chrome, 0, 1.3, 2.15, 'buck', pd, 0.12);
  box(0.4, 0.4, 0.2, glow(0x5fb4ff, 2), -2.2, 1.6, 2.12, 'buck', pd);
  box(0.4, 0.4, 0.2, glow(0x38d17a, 2), -1.5, 1.6, 2.12, 'buck', pd);
  // two buck converters
  [[16, 8.5]].forEach(([x, z]) => {
    box(4.3, 0.15, 2.1, M.pcbB, x, 9.6, z, 'buck');
    cyl(0.6, 0.6, 0.7, M.black, x - 0.8, 10.0, z, 'buck', root, 'y', 12);
    cyl(0.35, 0.35, 0.9, std(0x2a3d8f), x + 1.1, 10.1, z + 0.4, 'buck', root, 'y', 10);
  });
  // ducts: horizontal in the bay and two in the rear spine
  const dTex = TX.ductTex().t;
  box(84, 2.5, 2.5, std(0xffffff, { map: dTex }), 0, 51.5, -19.8, 'spine');
  [8, 27].forEach(x => { const t = dTex.clone(); t.repeat.set(1, 8); box(2.4, 86, 2.4, std(0xffffff, { map: t }), x, 100, -20.6, 'spine'); });
  // ESP32 + I/O expander + lock driver in the spine
  box(2.8, 6.6, 0.16, M.pcbK, 17.5, 100, -19.2, 'esp');
  box(1.8, 2.6, 0.3, M.chrome, 17.5, 101.4, -19.45, 'esp');
  box(0.9, 0.5, 0.3, M.chrome, 17.5, 96.9, -19.4, 'esp');
  box(2.6, 3.4, 0.16, M.pcbB, 21.8, 105.2, -19.2, 'sd');
  box(1.5, 1.6, 0.25, M.chrome, 21.8, 105.6, -19.4, 'sd');
  box(1.1, 0.12, 1.3, M.black, 21.8, 104.4, -19.9, 'sd');
  box(1.8, 0.7, 0.25, M.pcbK, 17.5, 102.9, -19.4, 'esp');
  box(3.5, 2.6, 0.16, M.pcbG, 21.6, 100, -19.2, 'esp');
  box(1.2, 1.8, 0.3, M.black, 21.6, 100, -19.4, 'esp');
  box(10, 4.2, 0.16, M.pcbK, 17.5, 82, -19.2, 'mosfet');
  for (let k = 0; k < 6; k++) { box(1.4, 1.8, 0.25, M.pcbB, 13.5 + k * 1.6, 82.6, -19.4, 'mosfet'); box(1.2, 0.7, 0.6, std(0x2f9e44), 13.5 + k * 1.6, 80.9, -19.5, 'mosfet'); }
  label('Charging supply (rail A)', 'psuA', [-30, 16, -5], 'bay');
  label('UPS supply (rail B)', 'psuB', [4, 20, -10], 'bay');
  label('Battery 12 V 7 Ah', 'battery', [-30, 24, 12], 'bay');
  label('USB-C power (tablet)', 'buck', [28, 15, 10], 'bay');
  label('Breaker + surge', 'breaker', [17, 49, -16], 'bay');
  label('RCD 30 mA', 'rcd', [38, 49, -14], 'bay');
  label('Earth stud', 'earth', [34, 21, -19], 'bay');
  label('Fuse block', 'fuse', [-2, 50, -19], 'bay');
  label('ESP32-S3 (main brain)', 'esp', [17.5, 94, -20], 'bay');
  label('microSD records', 'sd', [21.8, 110, -20], 'bay');

  /* ---------- outdoor generator ---------- */
  const gen = new THREE.Group(); gen.position.set(168, 0, -48); root.add(gen);
  const genIn = new THREE.Group(); gen.add(genIn);
  const fr = M.plinth;
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => rod([sx * 29, 2, sz * 20], [sx * 29, 45, sz * 20], 1.1, fr, 'generator', genIn)));
  [-1, 1].forEach(sz => { rod([-29, 45, sz * 20], [29, 45, sz * 20], 1.1, fr, 'generator', genIn); rod([-29, 2, sz * 20], [29, 2, sz * 20], 1.1, fr, 'generator', genIn); });
  [-1, 1].forEach(sx => { rod([sx * 29, 45, -20], [sx * 29, 45, 20], 1.1, fr, 'generator', genIn); rod([sx * 29, 2, -20], [sx * 29, 2, 20], 1.1, fr, 'generator', genIn); });
  box(40, 12, 32, M.yellow, 0, 37, 0, 'generator', genIn, 4);
  cyl(3, 3, 1.6, M.black, -10, 43.6, 6, 'generator', genIn);
  box(20, 18, 18, std(0x5b646b, { metalness: 0.5 }), -8, 14, 0, 'generator', genIn, 1);
  for (let k = 0; k < 6; k++) box(12, 0.5, 14, std(0x5b646b, { metalness: 0.5 }), -8, 24 + k * 1.1, -2, 'generator', genIn);
  cyl(7, 7, 4, M.black, -20, 14, 0, 'generator', genIn, 'x');
  box(8, 7, 6, M.black, 2, 24, 12, 'generator', genIn, 1);
  cyl(10, 10, 20, std(0x3b4f63, { metalness: 0.4 }), 14, 14, -2, 'generator', genIn, 'x');
  cyl(4.5, 4.5, 16, std(0x3a3f44, { metalness: 0.7, roughness: 0.4 }), 8, 31, -14, 'generator', genIn, 'x');
  cyl(1.0, 1.0, 4, M.metal, 17, 31, -14, 'generator', genIn, 'x');
  box(22, 16, 1.2, M.dark, 14, 20, 20.2, 'generator', genIn);
  plane(21, 12.4, texMat(TX.genPanelTex().t), 14, 20, 20.85, 'generator', genIn);
  [-1, 1].forEach(sz => cyl(6.5, 6.5, 4, M.rubber, 26, 6.5, sz * 24, 'generator', genIn, 'z'));
  rod([-29, 45, -20], [-36, 50, -20], 1.1, fr, 'generator', genIn); rod([-29, 45, 20], [-36, 50, 20], 1.1, fr, 'generator', genIn); rod([-36, 50, -20], [-36, 50, 20], 1.2, M.rubber, 'generator', genIn);
  const smoke = [0, 1, 2, 3].map(k => { const m = new THREE.Mesh(new THREE.SphereGeometry(3, 12, 10), new THREE.MeshBasicMaterial({ color: 0x9aa3aa, transparent: true, opacity: 0, depthWrite: false })); m.position.set(20, 31, -14); genIn.add(m); m.userData.ph = k / 4; return m; });
  // earth rod, for generators whose manual asks for one
  cyl(0.9, 0.9, 15, M.copper, -44, 7.5, 26, 'genEarth', gen);
  cyl(5, 6, 0.8, std(0x7a6248, { roughness: 1 }), -44, 0.4, 26, 'genEarth', gen);
  box(3, 1.8, 3, M.gold, -44, 12.5, 26, 'genEarth', gen, 0.3);
  earthWire([[-44, 12.5, 26], [-39, 5, 27], [-33, 5, 24], [-29, 10, 21]], 0.6, 'genEarth', gen);
  box(3, 3, 1.2, M.gold, -29, 10, 21.2, 'genEarth', gen, 0.3);
  label('Earth rod', 'genEarth', [124, 22, -22]).userData.only = 'gen';
  // outside wall between the hall and the generator
  const owTex = TX.wallTex('Outside wall').t;
  const outWall = box(2.5, 70, 170, std(0xffffff, { map: owTex, transparent: true, opacity: 0.32, depthWrite: false }), 112, 35, -45, 'generator');
  label('Generator: outdoors, 6 m+ from doors (not to scale)', 'generator', [168, 64, -48]).userData.only = 'gen';

  /* ---------- wall outlet (grid mode) ---------- */
  const grid = new THREE.Group(); root.add(grid);
  box(90, 110, 3, std(0xffffff, { map: TX.wallTex('').t, roughness: 0.9 }), 50, 55, -62, 'outlet', grid);
  box(9, 24, 0.6, M.white, 66, 37.5, -60.2, 'outlet', grid, 0.5);
  box(6, 6, 4, M.yellow, 66, 44.5, -58, 'tester', grid, 0.5);
  plane(5.4, 5.4, texMat(TX.testerTex(true).t, { roughness: 0.5 }), 66, 44.5, -55.97, 'tester', grid);
  label('Outlet tester: earth connected', 'tester', [66, 53, -57]).userData.only = 'grid';
  [[64.5], [67.5]].forEach(([x]) => box(1.6, 3.2, 0.3, M.plastic, x, 34, -59.85, 'outlet', grid));
  box(1.2, 1.2, 0.3, glow(0xff6b1a, 1.2), 66, 28, -59.85, 'outlet', grid);
  label('Grounded wall outlet', 'outlet', [82, 33, -60]).userData.only = 'grid';

  /* ---------- power cords ---------- */
  const cordMat = std(0x1b1e21, { roughness: 0.75 });
  const plug = (pos, rotY, parent) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); box(4, 5, 3.5, M.black, 0, 0, 1.8, 'cord', g, 0.8); return g; };
  const genPlugWorld = new THREE.Vector3(); gen.updateMatrixWorld(true);
  genPlugWorld.set(8, 19.2, 21).applyMatrix4(gen.matrixWorld);
  const gx = genPlugWorld.x, gy = genPlugWorld.y, gz = genPlugWorld.z;
  const cordGen = tube([[40, 16, ZB - 1.6], [41, 10, -27], [44, 0.9, -34], [90, 0.9, -30], [135, 0.9, -8], [gx - 4, 0.9, gz + 14], [gx, gy - 8, gz + 7], [gx, gy, gz + 4]], 0.75, cordMat, 'cord', root, 90, 10);
  const genPlug = plug([gx, gy, gz + 0.3], 0, root);
  const cordGrid = tube([[40, 16, ZB - 1.6], [41, 8, -28], [48, 0.9, -40], [62, 0.9, -55], [65.2, 6, -59], [65.6, 25, -59.2], [66, 31, -58.2]], 0.75, cordMat, 'cord', grid, 60, 10);
  plug([66, 32, -59.6], 0, grid);
  label('Heavy-duty grounded cord', 'cord', [95, 6, -28]);
  const sparks = Array.from({ length: 16 }, (_, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffa040 })); m.userData.t = k / 16; root.add(m); return m; });

  /* ---------- fire extinguisher ---------- */
  const ext = new THREE.Group(); ext.position.set(-70, 0, 6); root.add(ext);
  box(18, 1, 18, M.plinth, 0, 0.5, 0, 'extinguisher', ext, 0.5);
  cyl(7.5, 7.5, 38, std(0xc62a1e, { roughness: 0.35, metalness: 0.2 }), 0, 20.5, 0, 'extinguisher', ext, 'y', 32);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(7.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std(0xc62a1e, { roughness: 0.35, metalness: 0.2 })); dome.position.y = 39.5; ext.add(dome); reg(dome, 'extinguisher');
  box(4, 4.5, 4, M.black, 0, 48, 0, 'extinguisher', ext, 0.6);
  box(1.2, 0.6, 11, M.chrome, 0, 51.4, 2.5, 'extinguisher', ext);
  box(1.2, 0.6, 9, M.chrome, 0, 49.6, 3, 'extinguisher', ext);
  cyl(1.4, 1.4, 0.8, M.white, 2.4, 47.6, 1.6, 'extinguisher', ext, 'x');
  tube([[-2, 48, 0], [-6, 45, 0], [-8.6, 34, 1], [-8.4, 18, 3]], 0.6, M.black, 'extinguisher', ext, 24, 8);
  plane(10, 10, texMat(TX.extLabelTex().t), 0, 24, 7.52, 'extinguisher', ext);
  label('Fire extinguisher', 'extinguisher', [-70, 60, 6]);
  label('Queue lane', 'queue', [-33, 4, 150]);
  label('Floor anchors', 'anchor', [52, 9, 12]);

  // remaining top-level labels
  label('Tablet (face check)', 'screen', [-32.5, 106, ZF + 5]);
  label('Ring light', 'camera', [-32.5, 150, ZF + 3]);
  label('Tap reader (PN532)', 'tap', [-32.5, 88, ZF + 5]);
  label('Equipment bay', 'bay', [30, 46, ZF + 2]);
  label('Exhaust fan', 'fan', [17.5, 171, ZB - 2]);
  label('Cord entry', 'gland', [40, 21, ZB - 2]);

  /* ---------- wiring (shown in wiring mode) ---------- */
  const wireGroup = new THREE.Group(); wireGroup.visible = false; root.add(wireGroup);
  const flows = [];
  const stripeBase = {};
  Object.entries(WC).forEach(([k, c]) => { stripeBase[k] = TX.stripeTex(c); });
  function wire(pts, kind, rail, r = 0.32) {
    const curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'catmullrom', 0.05);
    const len = curve.getLength();
    const tex = stripeBase[kind].clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, len / 7), 1);
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff });
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(12, Math.round(len / 2)), r, 6, false), mat);
    wireGroup.add(m); flows.push({ tex, mat, rail, kind });
  }
  // AC in → RCD → breaker → both supplies
  wire([[40, 16, -21.5], [41, 18, -18], [41, 30, -15.5], [38, 38, -15.5]], 'ac', 'ac', 0.5);
  wire([[36, 38, -15.5], [34, 35, -15], [21, 35, -15], [18, 38, -15.5]], 'ac', 'ac', 0.5);
  wire([[17, 38, -16], [12, 14, -16], [-10, 11, -12], [-18, 11, -8], [-18.5, 11, -5]], 'ac', 'ac', 0.42);
  wire([[18, 38, -15], [20, 20, -13], [17, 12.5, -10]], 'ac', 'ac', 0.42);
  // battery ↔ UPS
  wire([[-35.4, 20, 12], [-26, 23, 6], [-12, 16, 0], [-8.5, 12, -2]], 'v12', 'bat', 0.4);
  // rail A: PSU → fuse block → each charger
  wire([[-18.2, 11, -3], [-12, 22, -15], [-4, 40, -19], [-2, 41, -19]], 'v12', 'A', 0.5);
  wire([[-18.2, 10, -6], [-12, 21, -16], [-4, 39, -20], [-2, 40.5, -20]], 'gnd', 'A', 0.5);
  lockers.forEach((L, i) => {
    const o = i * 0.35, y = L.y0 + 20;
    wire([[-6 + i * 1.7, 47, -19], [-6 + i * 1.7, 52, -20.2], [7.2 + o * 0.5, 54, -20.6], [7.2 + o * 0.5, y + 6, -20.6], [L.cx + 4 - 4, y + 6, -20], [L.cx, y + 6, -18.4]], 'v12', 'A', 0.26);
  });
  // rail B: UPS → buck → ESP32-S3 / readers, UPS → USB-C module → tablet; lock bus
  wire([[16.5, 13, -10], [16, 11, 0], [16, 10, 7]], 'v12', 'B', 0.3);
  wire([[16.5, 13, -9], [22, 12, 2], [27, 11, 7.6]], 'v12', 'B', 0.3);
  wire([[17.5, 10, 9.5], [14, 25, -12], [10, 40, -19.5], [9, 70, -20.4], [15, 98, -19.5]], 'v5', 'B', 0.3);
  wire([[10, 15, -14], [24, 30, -20.3], [26.5, 60, -20.6], [26.5, 80, -20.6], [21, 82, -19.6]], 'v12', 'B', 0.32);
  lockers.forEach((L, i) => {
    const o = i * 0.35, y = L.y0 + 16.4, zl = ZF - 4.6;
    wire([[13.5 + i * 1.6, 80.6, -19.6], [27.8 + o * 0.3, 80, -20.8], [27.8 + o * 0.3, y, -20.8], [L.wallR - 0.4, y, -18.6], [L.wallR - 0.4, y + 0.6, zl - 3]], 'lock', 'B', 0.24);
    // SPI ribbon to the pocket reader
    wire([[17.5, 100, -19.4], [12.5 + o * 0.3, 100, -20.2], [12.5 + o * 0.3, L.y0 + 15, -20.2], [L.wallL + 0.3, L.y0 + 15, -18.6], [L.wallL + 0.3, L.y0 + 15, 0.8]], 'spi', 'D', 0.24);
  });
  // ESP32-S3 ↔ tablet (USB data), tablet charging, ring light, kiosk reader (UART)
  wire([[17.5, 96.6, -19.5], [10, 118, -20.2], [-14, 126, -18.5], [-28, 124, -6], [-32.5, 122, 15]], 'usb', 'D', 0.3);
  wire([[28, 11, 8], [-6, 18, -6], [-22, 50, -16], [-30, 100, 4], [-31.5, 118, 15]], 'v5', 'B', 0.3);
  wire([[-22, 50, -16], [-28, 120, -10], [-32.5, 141, 18]], 'v5', 'B', 0.26);
  wire([[17.5, 97, -19.5], [6, 92, -20.2], [-14, 90, -18.5], [-28, 92, -4], [-32.5, 94, 16]], 'spi', 'D', 0.26);
  // fan
  wire([[-2, 47, -19], [3, 60, -21.6], [6, 150, -21.6], [14, 163, -21.6]], 'v12', 'A', 0.22);

  /* ---------- cast shadows for large meshes ---------- */
  root.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius > 6 && !o.material.transparent) o.castShadow = true; } });

  /* ---------- state that is local to the 3D view ---------- */
  const F = { xray: false, wires: false, labels: false, bayOpen: false, explode: 0, explodeT: 0, source: 'gen', peek: new Set(), heat: false, fieldAll: false, fault: '', tabletOff: false };

  /* ---------- selection / highlight ---------- */
  let hi = [];
  function clearHi() { hi.forEach(m => { m.material = m.userData.mat0; }); hi = []; }
  function highlight(key) {
    clearHi(); if (!key) return;
    (byKey[key] || []).forEach(m => {
      const src = m.material; const one = Array.isArray(src) ? src : [src];
      const cl = one.map(s => { const c = s.clone(); if (c.emissive) { c.emissive = new THREE.Color(0xff6b1a); c.emissiveIntensity = 0.55; } if (c.userData.xray && F.xray) { c.opacity = 0.35; } return c; });
      m.userData.mat0 = src; m.material = Array.isArray(src) ? cl : cl[0]; hi.push(m);
    });
  }
  function select(key) { highlight(key); onPick && onPick(key); }

  /* ---------- picking & hover ---------- */
  const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
  const isShown = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
  function hit(e) {
    const r = renderer.domElement.getBoundingClientRect();
    mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(mv, camera);
    const hits = ray.intersectObjects(pickables, false);
    for (const h of hits) {
      const m = h.object; if (!isShown(m)) continue;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (F.xray && (mat.userData.xray || m.userData.mat0?.userData?.xray)) continue;
      return m.userData.key;
    }
    return null;
  }
  const el = renderer.domElement; let down = null;
  el.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; cancelFly(); });
  el.addEventListener('pointerup', e => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) { const k = hit(e); if (k) select(k); }
    down = null;
  });
  let hoverKey = null, hoverQueued = false, lastMove = null;
  el.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; lastMove = e;
    if (hoverQueued) return; hoverQueued = true;
    requestAnimationFrame(() => {
      hoverQueued = false; if (down) return;
      const k = hit(lastMove);
      if (k !== hoverKey) { hoverKey = k; el.style.cursor = k ? 'pointer' : 'grab'; }
      onHover && onHover(k, lastMove);
    });
  });
  el.addEventListener('pointerleave', () => { hoverKey = null; onHover && onHover(null); });

  /* ---------- camera flights ---------- */
  let fly = null;
  function cancelFly() { fly = null; }
  function flyTo(pos, tgt, dur = 1300) {
    const p0 = camera.position.clone(), t0 = controls.target.clone();
    return new Promise(res => { fly = { p0, t0, p1: V(pos), t1: V(tgt), s: performance.now(), dur: reduce ? 1 : dur, res }; });
  }
  const pocketPos = (i) => { const L = lockers[i]; return new THREE.Vector3(L.wallL + 2, L.y0 + 15, 4); };
  const VIEWS = {
    overview: () => mobile ? [[250, 200, 420], [30, 75, -10]] : [[250, 185, 345], [42, 72, -12]],
    front: () => [[0, 105, 340], [0, 92, 0]],
    side: () => [[340, 120, 60], [0, 90, 0]],
    back: () => [[-90, 140, -330], [10, 95, 0]],
    kiosk: () => [[-60, 132, 112], [-32, 118, 16]],
    kioskWide: () => [[40, 128, 215], [-10, 115, 10]],
    lockers: () => [[95, 118, 215], [18, 100, 10]],
    pocket: (i = 0) => { const p = pocketPos(i); return [[p.x + 30, p.y + 9, p.z + 44], [p.x + 4, p.y - 1, p.z - 1]]; },
    pocketClose: (i = 0) => { const p = pocketPos(i); return [[p.x + 26, p.y + 7, p.z + 30], [p.x + 5, p.y, p.z]]; },
    locker: (i = 0) => { const L = lockers[i]; return [[L.cx + 45, L.y0 + 30, 120], [L.cx, L.y0 + 14, 0]]; },
    power: () => F.source === 'gen' ? [[230, 170, 230], [110, 25, -30]] : [[180, 150, 170], [45, 35, -35]],
    bay: () => [[45, 62, 135], [-2, 26, -2]],
    faultBay: () => mobile ? [[30, 70, 190], [-2, 22, 0]] : [[34, 78, 185], [-8, 28, 0]],
    din: () => [[46, 50, 62], [32, 34, -16]],
    safety: () => [[-215, 150, 260], [-15, 55, 20]],
    spine: () => [[-40, 120, -200], [17, 95, -20]]
  };
  function view(name, arg) {
    const v = VIEWS[name]; if (!v) return Promise.resolve();
    F.bayOpen = ['bay', 'faultBay', 'din'].includes(name);
    return flyTo(...v(arg));
  }
  function focusKey(key) {
    const ms = (byKey[key] || []).filter(isShown); if (!ms.length) return;
    const b = new THREE.Box3(); ms.forEach(m => b.expandByObject(m));
    const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()).length();
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.z < 0.2 && !['fan', 'gland', 'spine', 'esp', 'mosfet'].includes(key)) { dir.z = Math.max(dir.z, 0.6); dir.normalize(); }
    const dist = Math.min(420, Math.max(34, s * 2.4 + 20));
    if (['psuA', 'psuB', 'battery', 'buck', 'breaker', 'fuse', 'rcd', 'earth'].includes(key)) F.bayOpen = true;
    return flyTo(c.clone().add(dir.multiplyScalar(dist)).toArray(), c.toArray());
  }

  /* ---------- tweens ---------- */
  const tweens = new Set();
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function tween(dur, fn) {
    return new Promise(res => tweens.add({ s: performance.now(), dur: reduce ? 1 : dur, fn, res }));
  }

  /* ---------- scripted effects used by tour, simulator and scenarios ---------- */
  const fx = {
    async cardOut(i) {
      const L = lockers[i]; L.anim = true; L.card.visible = true; L.field = 1.6;
      const p0 = L.card.position.clone();
      await tween(700, t => { L.card.position.y = p0.y + t * 6.5; });
      const w0 = L.card.getWorldPosition(new THREE.Vector3());
      root.attach(L.card);
      const w1 = new THREE.Vector3(L.cx + 2, L.y0 + 14, ZF + 22), r0 = L.card.rotation.y;
      await tween(900, t => { L.card.position.lerpVectors(w0, w1, t); L.card.rotation.y = r0 + (0 - r0) * t; });
      await tween(250, t => { L.card.scale.setScalar(1 - t * 0.9); });
      L.card.visible = false; L.card.scale.setScalar(1);
      L.lCard.attach(L.card); L.card.position.copy(p0); L.card.rotation.set(0, Math.PI / 2, 0);
      L.anim = false;
    },
    async cardIn(i) {
      const L = lockers[i]; L.anim = true; L.field = 1.6;
      const home = new THREE.Vector3(0, 0.6, 0);
      root.attach(L.card); L.card.visible = true;
      const w0 = new THREE.Vector3(L.cx + 2, L.y0 + 14, ZF + 22);
      const hi1 = new THREE.Vector3(0, 7.1, 0); L.lCard.localToWorld(hi1);
      L.card.position.copy(w0); L.card.rotation.set(0, 0, 0); L.card.scale.setScalar(0.1);
      await tween(250, t => L.card.scale.setScalar(0.1 + t * 0.9));
      await tween(900, t => { L.card.position.lerpVectors(w0, hi1, t); L.card.rotation.y = t * Math.PI / 2; });
      L.lCard.attach(L.card);
      const y1 = L.card.position.y;
      await tween(600, t => { L.card.position.y = y1 + (home.y - y1) * t; });
      L.card.position.copy(home); L.card.rotation.set(0, Math.PI / 2, 0); L.anim = false;
    },
    async tap(i, ok = true) {
      const L = lockers[i]; L.anim = true;
      root.attach(L.card); L.card.visible = true; L.card.scale.setScalar(1);
      const start = new THREE.Vector3(-14, 84, ZF + 34), at = new THREE.Vector3(0, 0, 2.2); tapG.localToWorld(at);
      L.card.position.copy(start); L.card.rotation.set(-0.35, 0, 0);
      await tween(800, t => L.card.position.lerpVectors(start, at, t));
      rippleT = 0; rippleCol = 0x7cc4ff;
      await tween(500, () => {});
      await tween(600, t => L.card.position.lerpVectors(at, start, t));
      L.card.visible = false; L.lCard.attach(L.card); L.card.position.set(0, 0.6, 0); L.card.rotation.set(0, Math.PI / 2, 0); L.anim = false;
    },
    async face(ok) {
      coneCol = 0x7cc4ff; coneT = 0.001; screen.draw(S.screen, 'scan');
      await tween(1100, () => {});
      coneCol = ok ? 0x1fa35b : 0xe0412f; screen.draw(S.screen, ok ? 'ok' : 'deny');
      await tween(650, () => {});
      coneT = 0;
    },
    ripple(col = 0x7cc4ff) { rippleT = 0; rippleCol = col; },
    field(i, s = 2) { lockers[i].field = s; },
    peek(i, on) { if (on) F.peek.add(i); else F.peek.delete(i); },
    explode(on) { F.explode = on ? 1 : 0; },
    setXray(on) {
      F.xray = on;
      xrayMats.forEach(m => { m.transparent = on; m.opacity = on ? 0.1 : 1; m.depthWrite = !on; m.needsUpdate = true; });
      hi.forEach(m => { const ms = Array.isArray(m.material) ? m.material : [m.material]; ms.forEach(c => { if (c.userData.xray) { c.transparent = on; c.opacity = on ? 0.35 : 1; c.depthWrite = !on; c.needsUpdate = true; } }); });
    },
    setWires(on) { F.wires = on; wireGroup.visible = on; },
    setLabels(on) { F.labels = on; },
    setBay(on) { F.bayOpen = on; },
    setSource(s) { F.source = s; },
    setHeat(on) { F.heat = on; },
    /* '' none · 'spark' wire touches steel · 'noearth' what if there were no earth wire · 'earth' current goes down the earth wire · 'trip' RCD has cut the power */
    fault(stage) { F.fault = stage; },
    screen(mode) { if (!F.tabletOff) screen.draw(S.screen, mode); },
    tablet(on) { F.tabletOff = !on; screen.draw(S.screen, on ? 'normal' : 'off'); scrMat.emissiveIntensity = on ? 0.85 : 0; },
    view, focusKey, highlight, select,
    reset() { F.peek.clear(); F.explode = 0; F.bayOpen = false; F.heat = false; F.fault = ''; if (F.tabletOff) fx.tablet(true); clearHi(); }
  };

  /* ---------- resize + visibility ---------- */
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); labelR.setSize(w, h);
    camera.aspect = w / h; camera.fov = w / h < 0.9 ? 46 : 34; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host); resize();
  let onScreen = true;
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }).observe(host);

  /* ---------- frame loop ---------- */
  let last = performance.now(), lastScreen = '';
  const tmpC = new THREE.Color(), tmpV = new THREE.Vector3();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!onScreen) return;
    const k = reduce ? 1 : Math.min(1, dt * 6);
    const T = now / 1000;
    const powerOn = S.power.on;

    if (fly) {
      const p = Math.min(1, (now - fly.s) / fly.dur), e = ease(p);
      camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
      if (p >= 1) { const r = fly.res; fly = null; r(); }
    }
    controls.update();
    for (const tw of tweens) { const p = Math.min(1, (now - tw.s) / tw.dur); tw.fn(ease(p)); if (p >= 1) { tweens.delete(tw); tw.res(); } }

    if (S.screen !== lastScreen && !F.tabletOff) { lastScreen = S.screen; if (!coneT) screen.draw(S.screen, S.alarm ? 'alarm' : 'normal'); }

    lockers.forEach((L, i) => {
      const s = S.lockers[i];
      const open = s.door || S.allOpen || F.peek.has(i);
      L.ang += ((open ? -1.95 : 0) - L.ang) * (reduce ? 1 : Math.min(1, dt * 4.5));
      L.piv.rotation.y = L.ang;
      // status light
      let st = ledFor(s), inten = 1.7;
      if (S.alarm) { st = 'alarm'; inten = Math.sin(T * 14) > 0 ? 2.4 : 0.2; }
      else if (st === 'open') inten = Math.sin(T * 6) > 0 ? 1.9 : 0.35;
      else if (st === 'alarm') inten = Math.sin(T * 14) > 0 ? 2.4 : 0.2;
      tmpC.setHex(LED[st]); L.ledMat.color.copy(tmpC); L.ledMat.emissive.copy(tmpC); L.ledMat.emissiveIntensity = inten;
      // card in pocket?
      if (!L.anim) { L.card.visible = s.card === 'pocket'; L.wrong.visible = s.card === 'wrong'; }
      // phones + charging
      const loaded = s.st === 'occ' && s.card !== 'pocket';
      L.phones.forEach((p, kk) => {
        p.visible = loaded && kk < phoneCounts[i];
        const want = powerOn ? phoneTexOn[kk] : phoneTexOff;
        if (L.screens[kk].map !== want) { L.screens[kk].map = want; L.screens[kk].emissiveMap = want; L.screens[kk].needsUpdate = true; }
      });
      L.chgLed.emissiveIntensity = powerOn ? 2 : 0; L.chgLed.color.setHex(powerOn ? 0x38d17a : 0x22272b);
      // lock bolt
      const bx = L.bolt.userData.x0 + (s.unlocking ? 1.9 : 0);
      L.bolt.position.x += (bx - L.bolt.position.x) * Math.min(1, dt * 18);
      // RF field rings
      if (F.fieldAll && i === 0) L.field = Math.max(L.field, 0.5);
      L.field = Math.max(0, L.field - dt * 0.6);
      L.rings.forEach((m, kk) => {
        const ph = ((T * 0.8 + kk / 3) % 1);
        m.scale.setScalar(0.6 + ph * 1.6); m.material.opacity = Math.min(1, L.field) * (1 - ph) * 0.8;
        m.visible = L.field > 0;
      });
      // pocket callout
      const pkey = s.card + '|' + s.name;
      if (pkey !== L.pkey) {
        L.pkey = pkey; const el = L.pstat.element;
        el.className = 'pstat ' + (s.card === 'pocket' ? 'free' : s.card === 'wrong' ? 'warn' : 'busy');
        el.innerHTML = s.card === 'pocket' ? '<b>Card in pocket</b>No owner: locker is free' : s.card === 'wrong' ? '<b>Wrong card</b>Belongs to another locker' : `<b>Card gone</b>Owned by ${s.name ? s.name.replace(/[<>&]/g, '') : 'a family'}`;
      }
      L.pstat.visible = L.ang < -0.6 && camera.position.distanceTo(L.pk.getWorldPosition(tmpV)) < 140 && F.explodeT < 0.3;
      // pocket layers explode (only locker 1 shows layered view)
      L.layers.forEach(([g, off]) => { const target = g.userData.x0 + (i === 0 ? F.explodeT * off : 0); g.position.x += (target - g.position.x) * k; });
    });
    F.explodeT += (F.explode - F.explodeT) * k;

    bayAng += ((F.bayOpen ? -1.75 : 0) - bayAng) * (reduce ? 1 : Math.min(1, dt * 4));
    bayPiv.rotation.y = bayAng;

    straps.forEach(shapeStrap);

    // earthing demonstration
    if (F.fault === 'trip' && powerOn) F.fault = '';
    const ft = F.fault, arcing = ft === 'spark' || ft === 'noearth' || ft === 'earth', noEarth = ft === 'noearth';
    faultG.visible = !!ft; dangerTag.visible = noEarth;
    arcs.forEach(m => { const p = (T * 2.2 + m.userData.ph) % 1; m.visible = arcing; m.position.set(-5.5 + Math.cos(m.userData.a) * p * 6, 9.6 + Math.sin(p * Math.PI) * 5, 8 + Math.sin(m.userData.a) * p * 6); m.scale.setScalar(1.2 - p); });
    arcLight.intensity = arcing ? (reduce ? 300 : 260 + Math.sin(T * 9) * 120) : 0;
    [M.steel, M.doorMat].forEach(m => { m.emissive.setHex(0xe0301a); m.emissiveIntensity = noEarth ? (reduce ? 0.4 : 0.38 + Math.sin(T * 4) * 0.16) : 0; });
    earthMats.forEach(m => { if (m.transparent !== noEarth) { m.transparent = noEarth; m.needsUpdate = true; } m.opacity = noEarth ? 0.08 : 1; m.emissiveIntensity = ft === 'earth' ? 0.45 : 0; });
    leak.forEach(m => {
      m.visible = ft === 'earth'; if (!m.visible) return;
      m.userData.t = (m.userData.t + dt * (m.userData.out ? 0.16 : 0.3)) % 1;
      (m.userData.out ? (F.source === 'gen' ? cordGen : cordGrid).userData.curve : earthPath).getPointAt(m.userData.t, m.position);
    });
    rcdLever.rotation.x += ((ft === 'trip' ? 0.6 : -0.6) - rcdLever.rotation.x) * Math.min(1, dt * 16);

    // labels
    labels.forEach(o => {
      const g = o.userData.group, only = o.userData.only;
      o.visible = g === 'explode' ? F.explodeT > 0.6 : g === 'bay' ? F.labels && (F.bayOpen || F.xray) : F.labels;
      if (only && only !== F.source) o.visible = false;
    });

    // power source
    const genMode = F.source === 'gen';
    gen.visible = genMode; outWall.visible = genMode; cordGen.visible = genMode; genPlug.visible = genMode; grid.visible = !genMode;
    const running = (powerOn || ft === 'trip') && genMode; // a tripped RCD does not stop the generator
    genIn.position.set(running ? Math.sin(T * 90) * 0.12 : 0, running ? Math.cos(T * 110) * 0.1 : 0, 0);
    smoke.forEach(m => { const p = (T * 0.5 + m.userData.ph) % 1; m.visible = running; m.position.set(22 + p * 8, 31 + p * 26, -14); m.scale.setScalar(0.6 + p * 2.2); m.material.opacity = (1 - p) * 0.35; });
    const cord = genMode ? cordGen : cordGrid;
    sparks.forEach(m => {
      m.visible = powerOn;
      if (!powerOn) return;
      m.userData.t = (m.userData.t - dt * 0.09 + 1) % 1;
      cord.userData.curve.getPointAt(m.userData.t, m.position);
    });
    psuALed.emissiveIntensity = powerOn ? 2.2 : 0; psuALed.color.setHex(powerOn ? 0x38d17a : 0x22272b);
    upsAc.emissiveIntensity = powerOn ? 2 : 0; upsBat.emissiveIntensity = powerOn ? 0.15 : (Math.sin(T * 4) > 0 ? 2.2 : 0.6);

    // fan
    const fanTarget = powerOn ? (F.heat ? 26 : 12) : 0;
    fanSpeed += (fanTarget - fanSpeed) * Math.min(1, dt * 1.5);
    blades.rotation.z += fanSpeed * dt;

    // camera ring + face cone
    ringMat.emissiveIntensity = coneT ? 1.6 + Math.sin(T * 12) * 0.5 : 0.9;
    if (coneT) { coneT += dt; coneMat.color.setHex(coneCol); coneMat.opacity = 0.12 + Math.sin(T * 10) * 0.05; } else coneMat.opacity = 0;
    cone.visible = !!coneT;
    // tap ripples
    if (rippleT >= 0) {
      rippleT += dt;
      ripples.forEach((m, kk) => { const p = Math.max(0, Math.min(1, (rippleT - kk * 0.15) / 0.9)); m.scale.setScalar(1 + p * 2.4); m.material.opacity = (p > 0 && p < 1) ? (1 - p) * 0.9 : 0; m.material.color.setHex(rippleCol); });
      tapLedMat.color.setHex(rippleCol); tapLedMat.emissive.setHex(rippleCol);
      if (rippleT > 1.4) { rippleT = -1; tapLedMat.color.setHex(0x1fa35b); tapLedMat.emissive.setHex(0x1fa35b); }
    }
    // buzzer rings
    const buzzing = S.alarm || S.lockers.some(l => l.alarm || l.warn);
    buzRings.forEach((m, kk) => { const p = (T * 1.4 + kk / 2) % 1; m.scale.setScalar(1 + p * 2.5); m.material.opacity = buzzing ? (1 - p) * 0.9 : 0; });
    privLed.material.emissiveIntensity = coneT ? 3 : 1.2;

    // wire flow
    if (F.wires) flows.forEach(f => {
      const live = f.rail === 'ac' || f.rail === 'A' ? powerOn : f.rail === 'bat' ? !powerOn : true;
      if (live) f.tex.offset.x -= dt * (f.rail === 'D' ? 0.9 : 1.6);
      f.mat.color.setScalar(live ? 1 : 0.28);
    });

    renderer.render(scene, camera);
    labelR.render(scene, camera);
  }
  requestAnimationFrame(frame);
  screen.draw(S.screen);

  return { fx, PARTS, flags: F };
}
