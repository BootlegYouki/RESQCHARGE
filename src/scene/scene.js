import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import * as TX from './textures.js';
import { S, ledFor } from '../state.js';
import { WIRE_COLORS as WC, PARTS } from '../data.js';

/* Concept dimensions in centimetres. Validate reach, cable clearance and latch fit
   with a full-size mockup before using these dimensions for fabrication. */
const ZF = 22.5, ZB = -22.5;
const COLX = [1.25, 33.75], ROWY = [95, 75, 55];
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
  camera.position.set(58, 108, 225);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x7d8a96, 0.9));
  const sun = new THREE.DirectionalLight(0xfff6ec, 1.9);
  sun.position.set(160, 320, 220);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -280, right: 280, top: 280, bottom: -280, near: 50, far: 950 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xcfe2ff, 0.7); rim.position.set(-260, 160, -200); scene.add(rim);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.target.set(-22, 54, 0);
  controls.minDistance = 16; controls.maxDistance = 850;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.screenSpacePanning = true;
  controls.rotateSpeed = mobile ? 0.7 : 0.9;

  const root = new THREE.Group(); scene.add(root);
  /* Compact portable station (~60 cm W × ~85 cm H × ~27 cm D) sized for two-person carry. */
  const CAB_SCALE = 0.60;
  const cab = new THREE.Group();
  cab.scale.setScalar(CAB_SCALE);
  root.add(cab);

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
    wood: std(0xc9a982, { roughness: 0.75, metalness: 0.02 }),
    pcbG: std(0x1f6e43, { roughness: 0.55 }),
    pcbB: std(0x1d5fbf, { roughness: 0.55 }),
    pcbP: std(0x4c3690, { roughness: 0.55 }),
    pcbR: std(0xa83228, { roughness: 0.55 }),
    pcbK: std(0x1a1d21, { roughness: 0.55 }),
    copper: std(0xc8743a, { metalness: 0.9, roughness: 0.35 }),
    gold: std(0xd9b44a, { metalness: 0.9, roughness: 0.3 }),
    red: std(0xd8342a, { roughness: 0.45 }),
    orange: std(0xff6b1a, { roughness: 0.45 }),
    yellow: std(0xf2b705, { roughness: 0.4, metalness: 0.1 }),
    cable: std(0x15181b, { roughness: 0.8 })
  };

  const pickables = [];
  const byKey = {};
  const reg = (m, key) => { if (!key) return m; m.userData.key = key; pickables.push(m); (byKey[key] ||= []).push(m); return m; };
  const geoBox = (w, h, d, r) => r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)) : new THREE.BoxGeometry(w, h, d);
  function box(w, h, d, mat, x = 0, y = 0, z = 0, key, parent = cab, r = 0) {
    const m = new THREE.Mesh(geoBox(w, h, d, r), mat); m.position.set(x, y, z); parent.add(m); return reg(m, key);
  }
  function cyl(r1, r2, h, mat, x = 0, y = 0, z = 0, key, parent = cab, axis = 'y', seg = 24) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y, z);
    if (axis === 'x') m.rotation.z = Math.PI / 2; if (axis === 'z') m.rotation.x = Math.PI / 2;
    parent.add(m); return reg(m, key);
  }
  function plane(w, h, mat, x, y, z, key, parent = cab) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); parent.add(m); return reg(m, key);
  }
  const V = (a) => new THREE.Vector3(...a);
  function tube(pts, r, mat, key, parent = cab, seg = 40, rad = 8) {
    const curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'centripetal');
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, rad, false), mat); parent.add(m); reg(m, key); m.userData.curve = curve; return m;
  }
  function rod(a, b, r, mat, key, parent = cab, seg = 12) {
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
  function label(text, key, pos, group = 'main', parent = cab) {
    const el = document.createElement('button');
    el.className = 'lbl lbl-' + group; el.type = 'button'; el.textContent = text;
    el.addEventListener('pointerdown', e => e.stopPropagation());
    el.addEventListener('click', e => { e.stopPropagation(); select(key); });
    const o = new CSS2DObject(el); o.position.set(...pos); o.userData.group = group; o.visible = false;
    parent.add(o); labels.push(o); return o;
  }

  // Soft contact shadow keeps the model readable against the viewer background.
  const shadow = TX.canvasTex(256, 256, (ctx, w, h) => {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 5, w / 2, h / 2, 128);
    gradient.addColorStop(0, 'rgba(22,36,43,0.26)');
    gradient.addColorStop(1, 'rgba(22,36,43,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(210, 105),
    new THREE.MeshBasicMaterial({ map: shadow.t, transparent: true, depthWrite: false }));
  floor.position.x = -24;
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  /* ---------- portable cabinet shell with side carry handles ---------- */
  box(97, 7, 41, M.plinth, 0, 4.5, 0, 'shell');
  [-44, 44].forEach(x => [-17, 17].forEach(z => {
    cyl(2.6, 3.0, 1.8, M.rubber, x, 0.9, z, 'shell');
    cyl(0.8, 0.8, 2.2, M.chrome, x, 2.4, z, 'shell');
  }));
  // heavy-duty side carry handles for portability
  [-1, 1].forEach(s => {
    const hx = s * 50.2;
    box(1.1, 8, 24, M.dark, hx, 92, 0, 'handle', cab, 0.3);
    [-8.5, 8.5].forEach(z => cyl(0.95, 0.95, 4.2, M.chrome, hx + s * 2.1, 92, z, 'handle', cab, 'x', 14));
    cyl(1.15, 1.15, 18.5, M.chrome, hx + s * 4.2, 92, 0, 'handle', cab, 'z', 16);
    cyl(1.45, 1.45, 12.5, M.rubber, hx + s * 4.2, 92, 0, 'handle', cab, 'z', 16);
  });
  box(1.2, 132, 45, M.steel, -49.4, 74, 0, 'shell', cab, 0.3);
  box(1.2, 132, 45, M.steel, 49.4, 74, 0, 'shell', cab, 0.3);
  box(100, 132, 1.2, M.steel, 0, 74, ZB + 0.6, 'shell');
  box(100, 1.2, 45, M.steel, 0, 139.4, 0, 'shell');
  box(102, 1.8, 47, M.plinth, 0, 141, 0, 'shell', cab, 0.6);

  /* ---------- top-mounted folding portable solar panel (secondary power) ---------- */
  const solarG = new THREE.Group();
  solarG.position.set(0, 142.2, 0);
  cab.add(solarG);
  // hinged rear mounting brackets & tilted support struts
  [-36, 36].forEach(sx => {
    box(3.2, 2.2, 4.6, M.dark, sx, 1.1, 14, 'solar', solarG, 0.3);
    rod([sx, 1.5, -14], [sx, 19.5, -12], 0.85, M.chrome, 'solar', solarG, 12);
    box(3.2, 1.6, 4.0, M.dark, sx, 0.8, -14, 'solar', solarG, 0.25);
  });
  const solarTilt = new THREE.Group();
  solarTilt.position.set(0, 11.2, 1);
  solarTilt.rotation.x = 0.42;
  solarG.add(solarTilt);
  // anodized aluminum frame + monocrystalline cell surface + corner bumpers
  box(96, 2.2, 46, M.metal, 0, 0, 0, 'solar', solarTilt, 0.4);
  box(91.5, 0.4, 41.5, M.black, 0, 1.05, 0, 'solar', solarTilt);
  const solarSurf = plane(91, 41, texMat(TX.solarPanelTex().t, { roughness: 0.18, metalness: 0.25 }), 0, 1.28, 0, 'solar', solarTilt);
  solarSurf.rotation.x = -Math.PI / 2;
  [[-47.5, -22.5], [47.5, -22.5], [-47.5, 22.5], [47.5, 22.5]].forEach(([cx, cz]) =>
    box(3.4, 2.6, 3.4, M.orange, cx, 0, cz, 'solar', solarTilt, 0.45));
  // rear junction box + short tidy DC pigtail routed straight through a sealed top-roof grommet into the internal spine
  box(10, 2.4, 7, M.black, 22, -1.8, -12, 'solar', solarTilt, 0.35);
  // sealed top-deck rubber grommet / cable gland (no external dangling cables)
  cyl(2.4, 2.7, 1.4, M.rubber, 22, 142.1, -15, 'solar', cab, 'y', 18);
  cyl(1.8, 1.8, 0.5, M.orange, 22, 142.85, -15, 'solar', cab, 'y', 18);
  // short flex slack from tilted panel junction box into top grommet
  tube([[22.8, 155, -13], [24, 149, -15.5], [22.6, 142.5, -15]], 0.48, M.orange, 'solar', cab, 18, 8);
  tube([[21.2, 155, -13], [22.4, 149, -16], [21.4, 142.5, -15]], 0.48, M.cable, 'solar', cab, 18, 8);
  // internal routed solar PV conduit inside the rear spine down to the equipment bay
  tube([[22.6, 141.5, -15], [25, 134, -20.2], [25, 54, -20.2], [18, 28, -16], [10, 17, 4], [1, 13, 12]], 0.38, M.orange, 'solar', cab, 36, 6);
  tube([[21.4, 141.5, -15], [23.8, 134, -20.2], [23.8, 54, -20.2], [17, 27, -16], [9, 16, 4], [-0.5, 13, 12]], 0.38, M.cable, 'solar', cab, 36, 6);
  box(100, 1.2, 44, M.steel, 0, 55, 0, 'shell');
  box(100, 1.2, 44, M.steel, 0, 115, 0, 'shell');
  box(1.2, 60, 43, M.steel, -15, 85, 0, 'shell');
  [-1, 1].forEach(s => { for (let k = 0; k < 8; k++) { const l = box(0.8, 1.1, 22, M.dark, s * 50.15, 18 + k * 3.4, 0, 'shell'); l.rotation.z = s * 0.5; } });
  // header sign
  box(100, 24, 1.2, M.steel, 0, 127.4, ZF - 0.6, 'sign');
  plane(99, 24, xr(texMat(TX.signTex().t, { roughness: 0.6 })), 0, 127.4, ZF + 0.02, 'sign');
  // kiosk front panel
  box(35, 60, 1.2, M.kiosk, -32.5, 85, ZF - 0.6, 'howto');
  // internal locker walls
  box(1.2, 60, 41, M.inner, 17.5, 85, 2, 'shell');
  box(65, 1.2, 41, M.inner, 17.5, 75, 2, 'shell');
  box(65, 1.2, 41, M.inner, 17.5, 95, 2, 'shell');
  box(65, 60, 0.8, M.inner, 17.5, 85, -18.6, 'spine');
  // rear weatherproof AC inlet + rating plate
  box(6.2, 7.2, 2.2, M.dark, 40, 16, ZB - 1.1, 'gland', cab, 0.4);
  cyl(1.7, 1.7, 1.6, M.black, 40, 16, ZB - 2.0, 'gland', cab, 'z');
  cyl(2.3, 2.3, 0.5, M.orange, 40, 16, ZB - 1.3, 'gland', cab, 'z', 6);
  const rate = TX.canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#f4f5f5'; x.fillRect(0, 0, w, h); x.fillStyle = '#15202b'; x.font = '700 28px "Atkinson Hyperlegible", Arial'; x.fillText('230 V ~ 60 Hz', 14, 42); x.fillText('IP65 AC Inlet', 14, 78); x.font = '400 22px Arial'; x.fillText('Earth required', 14, 112); });
  const rp = plane(12, 6, xr(texMat(rate.t)), 25, 22, ZB - 0.02, 'gland'); rp.rotation.y = Math.PI;

  /* ---------- equipment bay door (key-locked) ---------- */
  const bayPiv = new THREE.Group(); bayPiv.position.set(-49.4, 31.6, ZF); cab.add(bayPiv);
  box(98.6, 45.6, 1.2, M.steel, 49.3, 0, -0.6, 'bay', bayPiv);
  plane(98, 45, xr(texMat(TX.ventTex().t, { metalness: 0.2 })), 49.3, 0, 0.02, 'bay', bayPiv);
  cyl(1.6, 1.6, 1.0, M.chrome, 91, 0, 0.5, 'staffkey', bayPiv, 'z');
  box(0.4, 1.6, 0.3, M.black, 91, 0, 1.05, 'staffkey', bayPiv);
  cyl(0.45, 0.45, 44, M.chrome, 0, 0, 0.15, 'bay', bayPiv);
  let bayAng = 0;

  /* ---------- front kiosk: 20×4 I²C LCD + R307 Fingerprint + Blue/Green Buttons + Buzzer ---------- */
  // 1) 20×4 I²C Backlit Character LCD
  const lcd = TX.lcdTex();
  const lcdG = new THREE.Group(); lcdG.position.set(-32.5, 106, ZF + 0.9); lcdG.rotation.x = -0.06; cab.add(lcdG);
  box(26, 12.2, 1.8, M.black, 0, 0, 0, 'lcd', lcdG, 0.5);
  box(24.2, 10.4, 0.5, M.dark, 0, 0, 0.8, 'lcd', lcdG, 0.3);
  const lcdMat = std(0xffffff, { map: lcd.t, emissive: 0xffffff, emissiveMap: lcd.t, emissiveIntensity: 0.9, roughness: 0.22 });
  plane(22.4, 9.0, lcdMat, 0, 0, 1.08, 'lcd', lcdG);
  [[-12, 5.2], [12, 5.2], [-12, -5.2], [12, -5.2]].forEach(([x, y]) => cyl(0.35, 0.35, 0.3, M.chrome, x, y, 0.95, 'lcd', lcdG, 'z', 6));

  // 2) R307 / AS608 Optical Fingerprint Sensor
  const finG = new THREE.Group(); finG.position.set(-32.5, 92.5, ZF + 1.4); finG.rotation.x = -0.28; cab.add(finG);
  box(15.2, 11.4, 2.6, M.plastic, 0, 0, 0, 'finger', finG, 0.8);
  plane(14.2, 10.4, texMat(TX.fingerTex().t, { roughness: 0.35 }), 0, 0, 1.32, 'finger', finG);
  // glowing optical prism window
  const finGlowMat = glow(0x28c8ff, 1.1);
  finGlowMat.transparent = true;
  finGlowMat.opacity = 0.25;
  box(4.6, 5.2, 0.35, finGlowMat, 0, 1.1, 1.35, 'finger', finG, 0.6);
  const finRings = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.0, 40), new THREE.MeshBasicMaterial({ color: 0x38d9ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    m.position.set(0, 1.1, 1.75); finG.add(m); return m;
  });
  let finPulseT = -1, finPulseCol = 0x38d9ff;

  // 3) Large Illuminated Physical Push Buttons (Blue: Just Checking · Green: Done Charging)
  const btnBlueMat = glow(0x1e7be0, 1.3);
  const btnGreenMat = glow(0x1fa35b, 1.3);
  const btnBlueG = new THREE.Group(); btnBlueG.position.set(-39.5, 80.5, ZF + 0.6); cab.add(btnBlueG);
  cyl(3.6, 4.0, 1.4, M.black, 0, 0, 0, 'btnBlue', btnBlueG, 'z', 32);
  const btnBlueCap = cyl(2.9, 3.1, 1.8, btnBlueMat, 0, 0, 0.9, 'btnBlue', btnBlueG, 'z', 32);
  btnBlueCap.userData.z0 = 0.9;

  const btnGreenG = new THREE.Group(); btnGreenG.position.set(-25.5, 80.5, ZF + 0.6); cab.add(btnGreenG);
  cyl(3.6, 4.0, 1.4, M.black, 0, 0, 0, 'btnGreen', btnGreenG, 'z', 32);
  const btnGreenCap = cyl(2.9, 3.1, 1.8, btnGreenMat, 0, 0, 0.9, 'btnGreen', btnGreenG, 'z', 32);
  btnGreenCap.userData.z0 = 0.9;
  let btnPress = { blue: 0, green: 0 };

  // Button legend plate right beneath buttons
  plane(27, 6.8, texMat(TX.btnPlateTex().t, { roughness: 0.45 }), -32.5, 72.5, ZF + 0.04, 'btnBlue');

  // 4) Bilingual instruction panel
  plane(27, 12, texMat(TX.howtoTex().t, { roughness: 0.7 }), -32.5, 62, ZF + 0.04, 'howto');

  // 5) Active Piezo Buzzer
  const buzG = new THREE.Group(); buzG.position.set(-21, 94, ZF + 0.6); cab.add(buzG);
  cyl(2.2, 2.2, 1.2, M.black, 0, 0, 0, 'buzzer', buzG, 'z');
  [0.7, 1.4].forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 6, 24), M.dark); t.position.z = 0.62; buzG.add(t); reg(t, 'buzzer'); });
  const buzRings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.0, 32), new THREE.MeshBasicMaterial({ color: 0xff3b2a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.position.z = 0.9; buzG.add(m); return m; });
  let manualBuzzT = 0;

  /* ---------- Help Desk Table & Volunteer Phone (right next to compact portable station) ---------- */
  const hdG = new THREE.Group(); hdG.position.set(-72, 0, 6); hdG.rotation.y = 0.22; root.add(hdG);
  // table top + 4 metal legs
  box(56, 3, 40, M.wood, 0, 78, 0, 'helpdesk', hdG, 0.6);
  [[-24, -16], [24, -16], [-24, 16], [24, 16]].forEach(([x, z]) => box(2.4, 77, 2.4, M.plinth, x, 38.5, z, 'helpdesk', hdG));
  box(50, 2, 2, M.plinth, 0, 22, -16, 'helpdesk', hdG);
  // angled phone stand + Help Desk smartphone showing live local Wi-Fi dashboard
  const phoneStand = new THREE.Group(); phoneStand.position.set(8, 79.5, -2); phoneStand.rotation.x = -0.35; hdG.add(phoneStand);
  box(15, 2.2, 12, M.dark, 0, 1.1, -2, 'helpdesk', phoneStand, 0.4);
  box(17.5, 31, 1.4, M.black, 0, 16.5, 0, 'helpdesk', phoneStand, 1.0);
  const hdTex = TX.helpdeskTex();
  const hdMat = std(0xffffff, { map: hdTex.t, emissive: 0xffffff, emissiveMap: hdTex.t, emissiveIntensity: 0.72, roughness: 0.2 });
  plane(16, 28.5, hdMat, 0, 16.5, 0.76, 'helpdesk', phoneStand);
  // Wi-Fi offline signal arc particles between ESP32 (rear spine) and Help Desk phone
  const wifiArc = new THREE.CatmullRomCurve3([V([17.5 * CAB_SCALE, 114 * CAB_SCALE, -15 * CAB_SCALE]), V([-16, 94, 0]), V([-45, 98, 8]), V([-64, 96, 6])]);
  const wifiDots = Array.from({ length: 8 }, (_, k) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 8), new THREE.MeshBasicMaterial({ color: 0x38d9ff, transparent: true, opacity: 0 }));
    m.userData.ph = k / 8; root.add(m); return m;
  });
  let wifiPulseT = 0;

  /* ---------- Dual Cooling Fans + Thermal Cutoff ---------- */
  const fanBlades = [];
  [10, 25].forEach(fxPos => {
    const fanG = new THREE.Group(); fanG.position.set(fxPos, 130, ZB - 0.2); cab.add(fanG);
    box(8.6, 8.6, 2.4, M.black, 0, 0, -1.2, 'fan', fanG, 0.5);
    const blades = new THREE.Group(); blades.position.z = -2.3; fanG.add(blades);
    for (let k = 0; k < 7; k++) { const b = box(3.2, 1.1, 0.2, M.plastic, 0, 0, 0, 'fan', blades); b.geometry.translate(1.9, 0, 0); b.rotation.z = k / 7 * Math.PI * 2; b.rotation.x = 0.35; }
    cyl(1.1, 1.1, 0.6, M.dark, 0, 0, -2.4, 'fan', fanG, 'z');
    [1.5, 2.6, 3.7].forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 6, 36), M.chrome); t.position.z = -2.75; fanG.add(t); reg(t, 'fan'); });
    rod([-3.9, 0, -2.75], [3.9, 0, -2.75], 0.12, M.chrome, 'fan', fanG); rod([0, -3.9, -2.75], [0, 3.9, -2.75], 0.12, M.chrome, 'fan', fanG);
    fanBlades.push(blades);
  });
  // thermal cutoff switch mounted in upper rear spine
  cyl(1.4, 1.4, 1.2, M.metal, 17.5, 120, -19.2, 'fan', cab, 'z', 16);
  box(3.8, 1.4, 0.4, M.copper, 17.5, 120, -19.2, 'fan');
  let fanSpeed = 0;

  /* ---------- door bonding straps ---------- */
  const braid = std(0xc08a5a, { metalness: 0.7, roughness: 0.45 });
  const straps = [];
  function strap(piv, onDoor, onFrame) {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), braid); cab.add(m); reg(m, 'bond');
    cyl(0.55, 0.55, 0.3, M.chrome, ...onFrame, 'bond', cab, 'x', 10);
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

  /* ---------- 6 lockers ---------- */
  const phoneTexChg = [64, 38].map(p => TX.phoneTex('charging', p).t);
  const phoneTexOff = TX.phoneTex('off').t;
  const phoneCols = [0x1c1f24, 0xd9d4cc];
  const lockers = [];

  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const i = r * 2 + c, n = i + 1, cx = COLX[c], y0 = ROWY[r];
    const wallL = cx - 16.25 + 0.6, wallR = cx + 16.25 - 0.6;
    const L = { i, cx, y0, wallL, wallR, ang: 0 };

    // front rail with WS2812B RGB status light
    box(31.3, 3.2, 1.2, M.steel, cx, y0 + 17.8, ZF - 0.6, 'shell');
    L.ledMat = glow(LED.free, 1.6);
    box(13, 1.2, 0.6, L.ledMat, cx + 6.5, y0 + 17.8, ZF + 0.2, 'led', cab, 0.25);
    box(13.6, 1.8, 0.4, M.black, cx + 6.5, y0 + 17.8, ZF + 0.05, 'led');

    // door (pivot on left edge)
    const piv = new THREE.Group(); piv.position.set(cx - 15.65, y0 + 8.4, ZF); cab.add(piv); L.piv = piv;
    box(30.9, 15.6, 1.0, M.doorMat, 15.45, 0, -0.5, 'door', piv, 0.35);
    cyl(0.45, 0.45, 15, M.chrome, 0, 0, 0.1, 'door', piv);
    plane(7.6, 7.6, xr(texMat(TX.numberTex(n).t)), 5.6, 1.6, 0.02, 'door', piv);
    plane(14, 3.5, xr(texMat(TX.doorNoteTex().t)), 18.5, 2.4, 0.02, 'door', piv);
    for (let k = 0; k < 3; k++) box(17, 0.6, 0.3, M.dark, 15.5, -6.1 + k * 1.15, 0.05, 'door', piv, 0.12);
    [-3.6, 3.6].forEach(y => cyl(0.38, 0.38, 1.6, M.chrome, 28, y, 0.75, 'door', piv, 'z'));
    cyl(0.5, 0.5, 9, M.chrome, 28, 0, 1.5, 'door', piv);
    // strike bracket + reed magnet on inside of door
    box(0.3, 4.2, 2.8, M.metal, 29.6, 3, -2.3, 'strike', piv);
    box(2.2, 4.2, 0.3, M.metal, 28.6, 3, -1.1, 'strike', piv);
    box(1.0, 0.8, 1.0, M.black, 29.9, 6.2, -1.5, 'reed', piv);

    // Two independent charging connections. Phones lie flat, side by side.
    box(23, 4, 2.5, M.dark, cx, y0 + 9, -16.8, 'charger', cab, 0.5);
    L.chgLed = glow(0x38d17a, 2);
    box(0.65, 0.65, 0.35, L.chgLed, cx, y0 + 9, -15.52, 'charger');
    L.phones = [];
    L.screens = [];
    for (let k = 0; k < 2; k++) {
      const px = cx + (k ? 5.6 : -5.6);
      const phone = new THREE.Group();
      phone.position.set(px, y0 + 1.3, 7.5);
      phone.rotation.x = -Math.PI / 2;
      cab.add(phone);
      box(7.7, 15.8, 1.2, std(phoneCols[k]), 0, 0, 0, 'phone', phone, 0.55);
      const screen = std(0xffffff, {
        map: phoneTexChg[k], emissive: 0xffffff, emissiveMap: phoneTexChg[k],
        emissiveIntensity: 0.65, roughness: 0.2
      });
      plane(7.1, 15, screen, 0, 0, 0.61, 'phone', phone);
      L.phones.push(phone);
      L.screens.push(screen);
      const side = k ? 1 : -1;
      const cableX = px + side * 5.1;
      const cable = k ? M.cable : M.white;
      box(1.8, 0.9, 2, M.metal, px, y0 + 9, -15, 'charger');
      tube([[px, y0 + 9, -14], [cableX, y0 + 3, -6],
        [cableX, y0 + 1.4, 11], [cableX, y0 + 1.4, 17],
        [px, y0 + 1.4, 18], [px, y0 + 1.4, 16]], 0.22, cable, 'cables');
      box(1, 0.6, 1.6, cable, px, y0 + 1.4, 16, 'cables');
    }

    // 12 V Electric Cabinet Solenoid Lock + internal mechanical emergency release lever
    const lk = new THREE.Group(); lk.position.set(wallR, y0 + 11.4, ZF - 4.6); cab.add(lk);
    box(0.3, 6.4, 7.6, M.metal, -0.15, 0, 0, 'lock', lk);
    box(2.6, 4.2, 5.6, M.metal, -1.6, 0, 0, 'lock', lk, 0.25);
    cyl(1.05, 1.05, 3.2, M.copper, -2.95, 0, -0.6, 'lock', lk, 'z');
    // red internal mechanical emergency release lever
    box(1.8, 0.7, 2.6, M.red, -2.5, -2.3, -1.8, 'lock', lk, 0.15);
    const wedge = new THREE.Shape(); wedge.moveTo(0, 0); wedge.lineTo(2.4, 0); wedge.lineTo(2.4, 1.1); wedge.lineTo(1.0, 1.1); wedge.closePath();
    const bg = new THREE.ExtrudeGeometry(wedge, { depth: 1.6, bevelEnabled: false }); bg.translate(0, 0, -0.8); bg.rotateX(Math.PI / 2);
    const bolt = new THREE.Mesh(bg, M.chrome); bolt.position.set(-5.3, 0, 2.3); bolt.userData.x0 = -5.3; lk.add(bolt); reg(bolt, 'lock'); L.bolt = bolt;
    tube([[-1.6, 1.2, -2.8], [-0.6, 1.2, -6], [-0.3, 0.8, -12], [-0.3, 0.8, -ZF + 4.6 - 18.2]], 0.22, M.red, 'lock', lk, 16, 6);
    tube([[-1.6, 0.4, -2.8], [-0.6, 0.4, -6], [-0.3, 0.1, -12], [-0.3, 0.1, -ZF + 4.6 - 18.2]], 0.22, M.cable, 'lock', lk, 16, 6);
    // 1N4007 flyback diode across coil
    cyl(0.32, 0.32, 1.2, M.black, -0.6, 0.8, -6.4, 'mosfet', lk, 'y', 10);
    cyl(0.33, 0.33, 0.25, M.chrome, -0.6, 1.25, -6.4, 'mosfet', lk, 'y', 10);

    // Magnetic door reed switch
    box(0.8, 2.6, 0.8, M.white, wallR - 0.4, y0 + 14.6, ZF - 1.6, 'reed', cab, 0.2);
    rod([wallR - 0.3, y0 + 13.3, ZF - 1.6], [wallR - 0.3, y0 + 11, -18], 0.12, M.cable, 'reed');

    strap(piv, [2.4, -4, -1.1], [wallL + 0.2, y0 + 4.4, ZF - 4]);
    lockers.push(L);
  }
  label('Door status', 'led', [COLX[1] + 6.5, ROWY[0] + 18, ZF + 1]);
  label('Latch and release', 'lock', [COLX[1] + 13, ROWY[1] + 11, ZF - 4]);
  label('Two charging cables', 'cables', [COLX[0], ROWY[2] + 4, ZF]);

  /* ---------- equipment bay contents (y 8..55, key-locked) ---------- */
  box(98, 0.8, 43, M.plinth, 0, 8.4, 0, 'bay');
  // 12 V High-Capacity Power Supply (Rail A)
  const psuA = new THREE.Group(); psuA.position.set(-30, 8.8, -5); cab.add(psuA);
  const psuTop = texMat(TX.psuTex('Rail A', 'Phone Charging Supply').t, { metalness: 0.5, roughness: 0.4 });
  box(21.5, 3.6, 11.5, [M.metal, M.metal, psuTop, M.metal, M.metal, M.metal], 0, 1.8, 0, 'psuA', psuA);
  box(1.8, 2.6, 10.6, M.black, 11.6, 1.5, 0, 'psuA', psuA);
  for (let k = 0; k < 9; k++) cyl(0.35, 0.35, 0.3, M.chrome, 11.6, 2.95, -4.6 + k * 1.15, 'psuA', psuA, 'y', 8);
  const psuALed = glow(0x38d17a, 2.2); box(0.6, 0.6, 0.3, psuALed, 9.6, 3.0, 5.6, 'psuA', psuA);
  // 12 V DC Mini-UPS & Transfer Controller (Rail B)
  const ups = new THREE.Group(); ups.position.set(4, 8.8, -10); cab.add(ups);
  const upsFront = texMat(TX.psuTex('Hybrid Transfer', 'AC Primary / Solar Secondary').t, { metalness: 0.4 });
  box(25, 7, 18, [M.dark, M.dark, M.dark, M.dark, upsFront, M.dark], 0, 3.5, 0, 'psuB', ups);
  const upsAc = glow(0x38d17a, 2), upsBat = glow(0xf2a900, 0.2);
  box(0.8, 0.8, 0.3, upsAc, 10, 5.8, 9.05, 'psuB', ups); box(0.8, 0.8, 0.3, upsBat, 11.4, 5.8, 9.05, 'psuB', ups);
  // 12 V Solar-Charged Backup Battery (10% Reserve Cutoff)
  const bat = new THREE.Group(); bat.position.set(-30, 8.8, 12); cab.add(bat);
  const batFront = texMat(TX.batteryTex().t, { roughness: 0.6 });
  box(15.1, 9.4, 6.5, [M.black, M.black, M.black, M.black, batFront, M.black], 0, 4.7, 0, 'battery', bat);
  box(15.1, 0.8, 6.5, std(0x5d656b), 0, 9.6, 0, 'battery', bat);
  box(0.7, 1.1, 0.8, M.red, -5.4, 10.4, 0, 'battery', bat); box(0.7, 1.1, 0.8, M.black, 5.4, 10.4, 0, 'battery', bat);
  tube([[-30 - 5.4, 20, 12], [-26, 23, 6], [-12, 16, 0], [-8.5, 12, -2]], 0.32, M.red, 'battery', cab, 24, 6);
  tube([[-30 + 5.4, 20, 12], [-20, 22, 7], [-10, 15, 1], [-8.5, 11, -2]], 0.32, M.cable, 'battery', cab, 24, 6);
  cyl(0.6, 0.6, 3, M.black, -22.5, 22.2, 7.6, 'battery', cab, 'x', 10);
  // Solar Charge Controller (MPPT/PWM + 10% LVD Cutoff)
  const solarCtrl = new THREE.Group(); solarCtrl.position.set(-6, 8.8, 12); cab.add(solarCtrl);
  const scFront = texMat(TX.solarCtrlTex().t, { roughness: 0.45 });
  box(15, 8.4, 5.4, [M.dark, M.dark, M.dark, M.dark, scFront, M.dark], 0, 4.2, 0, 'solar', solarCtrl, 0.3);
  const solarLed = glow(0x38d17a, 2.0);
  box(0.75, 0.75, 0.3, solarLed, 5.6, 7.2, 2.75, 'solar', solarCtrl);
  // Solar Charge Controller -> Battery internal wire
  tube([[-13.5, 13, 12], [-18, 14, 12], [-22.5, 16, 12]], 0.32, M.red, 'solar', cab, 16, 6);
  // DIN rail: Circuit Breaker, AC Voltage Protector, terminals, 30 mA RCCB
  box(38, 3.5, 0.6, M.chrome, 29, 42, -21.3, 'breaker');
  box(7.2, 8.4, 6.5, M.white, 17, 42, -17.8, 'breaker', cab, 0.3);
  box(2.2, 1.6, 1.2, std(0x1e7be0), 17, 43.4, -14.2, 'breaker');
  box(3.6, 8.4, 6.5, std(0x8a9298), 23, 42, -17.8, 'breaker', cab, 0.3);
  box(1.6, 1.0, 0.2, glow(0x38d17a, 1.2), 23, 43.2, -14.5, 'breaker');
  for (let k = 0; k < 6; k++) box(0.85, 6, 5, k === 5 ? std(0x2f9e44) : std(0x9aa1a6), 27.5 + k * 1.0, 42, -18.4, 'breaker');
  box(0.85, 1.2, 5, M.yellow, 32.5, 44.4, -18.4, 'breaker');
  box(8, 1.2, 0.6, M.copper, 41, 36, -21.1, 'breaker');
  // 30 mA RCCB
  box(7.2, 8.4, 6.5, M.white, 37.6, 42, -17.8, 'rcd', cab, 0.3);
  plane(6.8, 8, texMat(TX.rcdTex().t), 37.6, 42, -14.52, 'rcd');
  const rcdLever = new THREE.Group(); rcdLever.position.set(37.6, 42.3, -14.5); cab.add(rcdLever);
  box(1.9, 0.9, 2.2, M.plastic, 0, 0, 0.9, 'rcd', rcdLever, 0.2);
  cyl(0.6, 0.6, 0.5, M.yellow, 39.5, 39.2, -14.3, 'rcd', cab, 'z', 16);

  // earth stud + green-yellow earth wires
  const earthBase = TX.earthTex().t, earthMats = [];
  function earthWire(pts, r = 0.42, key = 'earth', parent = cab) {
    const t = earthBase.clone(), mat = std(0xffffff, { map: t, roughness: 0.6, emissive: 0xc6ff3d, emissiveIntensity: 0 });
    const m = tube(pts, r, mat, key, parent, 48, 8); t.repeat.set(Math.max(2, m.userData.curve.getLength() / 4), 1); t.needsUpdate = true;
    if (key === 'earth') earthMats.push(mat);
    return m;
  }
  const STUD = [34, 25, -20.2];
  cyl(1.3, 1.3, 0.5, M.gold, 34, 25, -21, 'earth', cab, 'z', 6);
  cyl(0.5, 0.5, 2.4, M.gold, 34, 25, -20.2, 'earth', cab, 'z', 12);
  plane(4.2, 4.2, texMat(TX.earthTagTex().t), 34, 30, -21.2, 'earth');
  earthWire([[40, 16, -21.4], [39.5, 18, -19.6], [36.5, 23, -19.6], STUD], 0.5);
  earthWire([STUD, [32, 29, -19.4], [32, 35, -18.6], [32.5, 39, -17.6]]);
  earthWire([STUD, [29, 23, -19.8], [22, 18.5, -19.8], [14, 17.4, -18], [12, 16, -16]]);
  earthWire([STUD, [28, 21.5, -20], [10, 19.5, -19.8], [-8, 18, -19], [-14, 15, -13], [-18.4, 12.2, -7.3]]);

  // internal AC wiring: inlet -> RCCB -> breaker
  cyl(1.9, 1.9, 1.4, M.black, 40, 16, -20.6, 'gland', cab, 'z', 16);
  const liveM = std(0x8a4f26, { roughness: 0.6 }), neutM = std(0x2f74c0, { roughness: 0.6 });
  tube([[40.6, 16.3, -20], [43, 20, -18.6], [42.5, 31, -17], [39.3, 38, -16]], 0.38, liveM, 'cord');
  tube([[40.9, 15.6, -20], [44.2, 20, -18.6], [43.6, 30, -16.6], [36.4, 34.5, -15.6], [36, 38, -16]], 0.38, neutM, 'cord');
  tube([[39.3, 46, -16], [38, 49, -15.8], [19, 49, -15.8], [18.6, 46, -16]], 0.38, liveM, 'breaker');
  tube([[36, 46, -16], [35, 48, -15.2], [16, 48, -15.2], [15.4, 46, -16]], 0.38, neutM, 'breaker');

  // live-wire fault demonstration group
  const faultG = new THREE.Group(); faultG.visible = false; cab.add(faultG);
  const FP = [-4, 9.3, 8];
  tube([[15, 38, -14.4], [13, 30, -4], [6, 14, 5], [-1, 9.8, 8], FP], 0.45, std(0x9a5a2c), null, faultG);
  tube([[-7, 9.4, 7.8], [-12, 9.8, 5], [-16, 12, -1], [-18.4, 12, -4]], 0.45, std(0x9a5a2c), null, faultG);
  rod(FP, [-7, 9.4, 7.8], 0.3, M.copper, null, faultG);
  const addMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, depthWrite: false });
  const arcs = Array.from({ length: 12 }, (_, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), addMat(k % 3 ? 0xffb020 : 0xffffff)); m.userData.ph = k / 12; m.userData.a = k * 2.4; faultG.add(m); return m; });
  const arcLight = new THREE.PointLight(0xffa030, 0, 60, 1.2); arcLight.position.set(-5, 14, 9); faultG.add(arcLight);
  const earthPath = new THREE.CatmullRomCurve3([FP, [10, 9.4, 17], [36, 9.4, 17], [46, 10, 4], [46, 14, -16], STUD, [38, 20, -19.2], [40, 16, -21]].map(V), false, 'centripetal');
  const leak = Array.from({ length: 34 }, (_, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), new THREE.MeshBasicMaterial({ color: 0xc6ff3d })); m.userData.t = (k % 17) / 17; m.userData.out = k >= 17; m.visible = false; cab.add(m); return m; });
  const dz = document.createElement('div'); dz.className = 'pstat busy'; dz.innerHTML = '<b>230 V on every handle</b>if there were no earth wire';
  const dangerTag = new CSS2DObject(dz); dangerTag.position.set(1, 66, ZF + 2); dangerTag.visible = false; cab.add(dangerTag);

  // 6-way blade fuse block
  box(11, 6, 2.2, M.black, -2, 44, -20.2, 'fuse', cab, 0.3);
  for (let k = 0; k < 6; k++) { box(1.1, 1.7, 0.45, std(0x9a5a2c, { roughness: 0.4 }), -6.2 + k * 1.7, 45, -18.9, 'fuse'); box(0.35, 0.35, 0.3, M.chrome, -6.2 + k * 1.7, 42, -18.9, 'fuse'); }

  // 12 V → 5 V Buck Voltage Converter
  box(6.4, 0.25, 3.6, M.pcbB, 18, 9.6, 9, 'buck');
  cyl(0.8, 0.8, 0.9, M.black, 16.5, 10.2, 9, 'buck', cab, 'y', 14);
  cyl(0.45, 0.45, 1.1, std(0x2a3d8f), 19.6, 10.3, 9.5, 'buck', cab, 'y', 10);
  box(0.5, 0.5, 0.3, glow(0x38d17a, 2), 20.5, 9.9, 8.2, 'buck');

  /* ---------- rear spine: ducts, ESP32, MCP23017 + Level Shifter, DS3231 RTC, microSD, 12 MOSFETs ---------- */
  const dTex = TX.ductTex().t;
  box(84, 2.5, 2.5, std(0xffffff, { map: dTex }), 0, 51.5, -19.8, 'spine');
  [7, 28].forEach(x => { const t = dTex.clone(); t.repeat.set(1, 8); box(2.4, 68, 2.4, std(0xffffff, { map: t }), x, 90, -20.6, 'spine'); });

  // ESP32 Microcontroller DevKit (center spine)
  box(3.0, 6.4, 0.2, M.pcbK, 17.5, 113, -19.2, 'esp');
  box(1.9, 2.6, 0.35, M.chrome, 17.5, 114.2, -19.48, 'esp'); // RF shield
  box(1.8, 0.9, 0.22, M.gold, 17.5, 115.8, -19.4, 'esp');    // Wi-Fi PCB antenna
  box(0.9, 0.5, 0.3, M.chrome, 17.5, 110.0, -19.4, 'esp');   // USB port

  // MCP23017 I²C GPIO Expander + Logic Level Shifter
  box(4.2, 3.0, 0.2, M.pcbG, 22.8, 113, -19.2, 'mcp');
  box(1.4, 2.2, 0.35, M.black, 22.4, 113, -19.48, 'mcp');   // MCP23017 IC
  box(1.6, 1.8, 0.2, M.pcbB, 22.8, 108.5, -19.2, 'mcp');   // Logic level shifter

  // DS3231 Real-Time Clock Module (with CR2032 silver coin battery!)
  box(3.6, 3.2, 0.2, M.pcbB, 12.2, 113, -19.2, 'rtc');
  cyl(1.1, 1.1, 0.35, M.chrome, 12.2, 113.2, -19.5, 'rtc', cab, 'z', 20); // CR2032 cell

  // SPI microSD Card Module (Optional)
  box(2.8, 3.6, 0.2, M.pcbB, 22.8, 121.5, -19.2, 'sd');
  box(1.6, 1.7, 0.3, M.chrome, 22.8, 121.8, -19.48, 'sd');
  box(1.2, 0.14, 1.3, M.black, 22.8, 120.5, -19.9, 'sd');

  // 12 × Logic-Level MOSFET Switches & Flyback Diodes (2 banks of 6)
  // Upper bank: 6 Solenoid Unlock MOSFETs (blue/green)
  box(11.6, 3.6, 0.2, M.pcbK, 17.5, 87, -19.2, 'mosfet');
  for (let k = 0; k < 6; k++) {
    box(1.5, 1.8, 0.28, M.pcbB, 12.8 + k * 1.85, 87.6, -19.45, 'mosfet');
    box(1.3, 0.7, 0.6, std(0x2f9e44), 12.8 + k * 1.85, 86.0, -19.55, 'mosfet');
  }
  // Lower bank: 6 Charging-Cutoff MOSFETs (red/orange)
  box(11.6, 3.6, 0.2, M.pcbK, 17.5, 79, -19.2, 'mosfet');
  for (let k = 0; k < 6; k++) {
    box(1.5, 1.8, 0.28, M.pcbR, 12.8 + k * 1.85, 79.6, -19.45, 'mosfet');
    box(1.3, 0.7, 0.6, M.orange, 12.8 + k * 1.85, 78.0, -19.55, 'mosfet');
  }

  label('Charging supply', 'psuA', [-30, 16, -5], 'bay');
  label('Solar battery (10% cutoff)', 'battery', [-30, 24, 12], 'bay');
  label('Solar charge controller', 'solar', [-6, 22, 12], 'bay');
  label('Local controller', 'esp', [17.5, 120, -20], 'bay');

  label('Portable solar panel', 'solar', [0, 168, 4]);
  label('Carry handles', 'handle', [55, 92, 0]);
  label('Fingerprint reader', 'finger', [-32.5, 93, ZF + 5]);
  label('Check or collect', 'btnBlue', [-32.5, 73, ZF + 4]);
  label('Help desk', 'helpdesk', [-64, 112, 6], 'main', root);

  /* ---------- wiring overlay (shown in Wiring mode) ---------- */
  const wireGroup = new THREE.Group(); wireGroup.visible = false; cab.add(wireGroup);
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
  // AC in -> RCCB -> breaker -> Rail A & Rail B
  wire([[40, 16, -21.5], [41, 18, -18], [41, 30, -15.5], [38, 38, -15.5]], 'ac', 'ac', 0.5);
  wire([[36, 38, -15.5], [34, 35, -15], [21, 35, -15], [18, 38, -15.5]], 'ac', 'ac', 0.5);
  wire([[17, 38, -16], [12, 14, -16], [-10, 11, -12], [-18, 11, -8], [-18.5, 11, -5]], 'ac', 'ac', 0.42);
  wire([[18, 38, -15], [20, 20, -13], [17, 12.5, -10]], 'ac', 'ac', 0.42);
  // Solar PV -> Solar Charge Controller -> Battery
  wire([[22.6, 155, -13], [22.6, 141.5, -15], [25, 134, -20.2], [25, 54, -20.2], [18, 28, -16], [10, 17, 4], [1, 13, 12]], 'solar', 'solar', 0.36);
  wire([[-13.5, 13, 12], [-18, 14, 12], [-22.5, 16, 12]], 'v12', 'bat', 0.34);
  // battery <-> Mini-UPS
  wire([[-35.4, 20, 12], [-26, 23, 6], [-12, 16, 0], [-8.5, 12, -2]], 'v12', 'bat', 0.4);
  // Rail A: PSU -> fuse block -> charging-cutoff MOSFETs -> two USB ports
  wire([[-18.2, 11, -3], [-12, 22, -15], [-4, 40, -19], [-2, 41, -19]], 'v12', 'A', 0.5);
  wire([[-18.2, 10, -6], [-12, 21, -16], [-4, 39, -20], [-2, 40.5, -20]], 'gnd', 'A', 0.5);
  lockers.forEach((L, i) => {
    const o = i * 0.35, y = L.y0 + 9;
    wire([[-6 + i * 1.7, 47, -19], [-6 + i * 1.7, 52, -20.2], [7.0 + o * 0.4, 54, -20.6], [7.0 + o * 0.4, 79, -20.6], [12.8 + i * 1.85, 79, -19.6]], 'v12', 'A', 0.25);
    wire([[12.8 + i * 1.85, 79.5, -19.6], [7.8 + o * 0.4, y + 4, -20.2], [L.cx, y, -17.5]], 'v12', 'A', 0.24);
  });
  // Rail B: Mini-UPS -> 5 V buck -> ESP32 + kiosk; Mini-UPS -> lock MOSFETs -> solenoids
  wire([[16.5, 13, -10], [17, 11, 0], [18, 10, 7]], 'v12', 'B', 0.32);
  wire([[18, 10, 10], [14, 28, -12], [9, 44, -19.5], [9, 90, -20.4], [15, 112, -19.5]], 'v5', 'B', 0.3);
  wire([[10, 15, -14], [24, 32, -20.3], [27.5, 62, -20.6], [27.5, 86, -20.6], [22, 87, -19.6]], 'v12', 'B', 0.32);
  lockers.forEach((L, i) => {
    const o = i * 0.35, y = L.y0 + 11.4, zl = ZF - 4.6;
    wire([[12.8 + i * 1.85, 87.6, -19.6], [28.2 + o * 0.3, 87, -20.8], [28.2 + o * 0.3, y, -20.8], [L.wallR - 0.4, y, -18.6], [L.wallR - 0.4, y + 0.6, zl - 3]], 'lock', 'B', 0.24);
  });
  // ESP32 -> 20×4 LCD (I²C via level shifter), R307 fingerprint (UART), Blue/Green buttons
  wire([[22.8, 108.5, -19.4], [8, 126, -20.0], [-14, 130, -18.5], [-28, 130, -2], [-32.5, 106, 18]], 'i2c', 'D', 0.28);
  wire([[17.5, 111, -19.5], [6, 112, -20.2], [-14, 113, -18.5], [-28, 113, -2], [-32.5, 92.5, 18]], 'uart', 'D', 0.28);
  wire([[17.5, 110, -19.5], [5, 96, -20.2], [-14, 96, -18.5], [-28, 96, -2], [-32.5, 80.5, 18]], 'uart', 'D', 0.24);
  // cooling fans & thermal cutoff
  wire([[-2, 47, -19], [4, 65, -21.6], [6, 120, -21.6], [17.5, 120, -20.4], [17.5, 130, -21.6]], 'v12', 'A', 0.24);

  /* ---------- cast shadows for large meshes ---------- */
  root.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius > 6 && !o.material.transparent) o.castShadow = true; } });

  /* ---------- local 3D flags ---------- */
  const F = { xray: false, wires: false, labels: false, bayOpen: false, source: 'grid', peek: new Set(), heat: false, fault: '' };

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
  function cancelFly() {
    fly?.res();
    fly = null;
  }
  function flyTo(pos, tgt, dur = 1200) {
    cancelFly();
    const p0 = camera.position.clone(), t0 = controls.target.clone();
    return new Promise(res => { fly = { p0, t0, p1: V(pos), t1: V(tgt), s: performance.now(), dur: reduce ? 1 : dur, res }; });
  }
  const VIEWS = {
    overview: () => [[58, 108, 225], [-22, 54, 0]],
    front: () => [[-10, 62, 200], [-10, 52, 0]],
    back: () => [[-65, 105, -230], [6, 62, 0]],
    kiosk: () => [[-36, 66, 94], [-32.5 * CAB_SCALE, 85 * CAB_SCALE, 22 * CAB_SCALE]],
    kioskWide: () => [[24, 74, 145], [-8, 56, 8]],
    helpdesk: () => [[-62, 118, 138], [-58, 92, 6]],
    lockers: () => [[46, 72, 125], [18 * CAB_SCALE, 85 * CAB_SCALE, 10 * CAB_SCALE]],
    locker: (i = 0) => { const L = lockers[i]; return [[(L.cx + 18) * CAB_SCALE, (L.y0 + 24) * CAB_SCALE, 62], [L.cx * CAB_SCALE, (L.y0 + 7) * CAB_SCALE, 8 * CAB_SCALE]]; },
    lockerClose: (i = 0) => { const L = lockers[i]; return [[(L.cx + 5) * CAB_SCALE, (L.y0 + 20) * CAB_SCALE, 44], [L.cx * CAB_SCALE, (L.y0 + 5) * CAB_SCALE, 7 * CAB_SCALE]]; },
    solar: () => [[42, 138, 118], [0, 92, 0]],
    power: () => [[120, 105, 120], [26, 24, -20]],
    bay: () => [[32, 42, 92], [-2 * CAB_SCALE, 26 * CAB_SCALE, -2 * CAB_SCALE]],
    faultBay: () => mobile ? [[24, 48, 125], [-2 * CAB_SCALE, 22 * CAB_SCALE, 0]] : [[26, 52, 120], [-6 * CAB_SCALE, 28 * CAB_SCALE, 0]],
    din: () => [[32, 34, 46], [32 * CAB_SCALE, 34 * CAB_SCALE, -16 * CAB_SCALE]],
    safety: () => [[-140, 110, 200], [-14, 42, 12]],
    spine: () => [[-30, 82, -135], [17 * CAB_SCALE, 100 * CAB_SCALE, -20 * CAB_SCALE]]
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
    if (dir.z < 0.2 && !['fan', 'gland', 'spine', 'esp', 'mcp', 'rtc', 'mosfet', 'sd'].includes(key)) { dir.z = Math.max(dir.z, 0.6); dir.normalize(); }
    const dist = Math.min(420, Math.max(36, s * 2.4 + 22));
    if (['psuA', 'psuB', 'battery', 'buck', 'breaker', 'fuse', 'rcd', 'earth'].includes(key)) F.bayOpen = true;
    return flyTo(c.clone().add(dir.multiplyScalar(dist)).toArray(), c.toArray());
  }

  /* ---------- tweens ---------- */
  const tweens = new Set();
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function tween(dur, fn) {
    return new Promise(res => tweens.add({ s: performance.now(), dur: reduce ? 1 : dur, fn, res }));
  }

  /* ---------- scripted effects ---------- */
  const fx = {
    async scanFinger(ok = true) {
      finPulseT = 0; finPulseCol = 0x38d9ff;
      await tween(650, () => {});
      finPulseT = 0; finPulseCol = ok ? 0x1fa35b : 0xe0412f;
      await tween(500, () => {});
    },
    async pressBtn(which = 'blue') {
      const k = which === 'green' ? 'green' : 'blue';
      await tween(220, t => { btnPress[k] = t; });
      await tween(260, t => { btnPress[k] = 1 - t; });
      btnPress[k] = 0;
    },
    wifiPulse() { wifiPulseT = 2.4; },
    buzz(secs = 1.6) { manualBuzzT = Math.max(manualBuzzT, secs); },
    peek(i, on) { if (on) F.peek.add(i); else F.peek.delete(i); },
    setXray(on) {
      F.xray = on;
      xrayMats.forEach(m => { m.transparent = on; m.opacity = on ? 0.1 : 1; m.depthWrite = !on; m.needsUpdate = true; });
      hi.forEach(m => { const ms = Array.isArray(m.material) ? m.material : [m.material]; ms.forEach(c => { if (c.userData.xray) { c.transparent = on; c.opacity = on ? 0.35 : 1; c.depthWrite = !on; c.needsUpdate = true; } }); });
    },
    setWires(on) { F.wires = on; wireGroup.visible = on; },
    setLabels(on) { F.labels = on; },
    setBay(on) { F.bayOpen = on; },
    setSource() { F.source = 'grid'; },
    setHeat(on) { F.heat = on; },
    fault(stage) { F.fault = stage; },
    view, focusKey, highlight, select,
    reset() { F.peek.clear(); F.bayOpen = false; F.heat = false; F.fault = ''; manualBuzzT = 0; clearHi(); }
  };

  /* ---------- resize + visibility ---------- */
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); labelR.setSize(w, h);
    camera.aspect = w / h; camera.fov = Math.max(34, THREE.MathUtils.radToDeg(2 * Math.atan(0.337 / camera.aspect))); camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host); resize();
  let onScreen = true;
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }).observe(host);

  /* ---------- frame loop ---------- */
  let last = performance.now(), lastLcdKey = '', lastHdKey = '';
  const tmpC = new THREE.Color();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!onScreen) return;
    const T = now / 1000;
    const powerOn = S.power.on;
    const solarCharging = !powerOn && !S.power.lowBatt;
    const railAActive = (powerOn || solarCharging) && !S.thermalCut;

    if (fly) {
      const p = Math.min(1, (now - fly.s) / fly.dur), e = ease(p);
      camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
      if (p >= 1) { const r = fly.res; fly = null; r(); }
    }
    controls.update();
    for (const tw of tweens) { const p = Math.min(1, (now - tw.s) / tw.dur); tw.fn(ease(p)); if (p >= 1) { tweens.delete(tw); tw.res(); } }

    // redraw 20×4 LCD texture when lines or mode change
    const lcdKey = S.lcd.join('|') + '|' + S.lcdMode + '|' + S.alarm;
    if (lcdKey !== lastLcdKey) {
      lastLcdKey = lcdKey;
      lcd.draw(S.lcd, S.alarm ? 'alarm' : S.lcdMode);
    }

    // redraw Help Desk Volunteer Phone texture when alerts or locker statuses change
    const hdKey = [S.power.on, S.helpdesk.connected, ...S.helpdesk.alerts.map(a => a.text),
      ...S.lockers.map(l => [l.st, l.overdue, l.door, l.alarm, l.minsLeft].join(':'))].join('|');
    if (hdKey !== lastHdKey) {
      lastHdKey = hdKey;
      hdTex.draw(S);
    }

    // update lockers
    lockers.forEach((L, i) => {
      const s = S.lockers[i];
      const open = s.door || S.allOpen || F.peek.has(i);
      L.ang += ((open ? -1.95 : 0) - L.ang) * (reduce ? 1 : Math.min(1, dt * 4.5));
      L.piv.rotation.y = L.ang;

      // WS2812B status LED (Green=Free, Red=Busy/Charging, flashes Red if forced, Amber=Open/Overdue blinks)
      let st = ledFor(s), inten = 1.7;
      if (s.alarm) { st = 'alarm'; inten = reduce || Math.sin(T * 5) > 0 ? 2.5 : 0.2; }
      else if (s.overdue || s.warn) { st = 'open'; inten = reduce || Math.sin(T * 6.5) > 0 ? 2.1 : 0.25; }
      else if (st === 'open') { inten = 1.85; }
      tmpC.setHex(LED[st]); L.ledMat.color.copy(tmpC); L.ledMat.emissive.copy(tmpC); L.ledMat.emissiveIntensity = inten;

      // phones + per-locker charging MOSFET + Rail A
      const chargerLive = railAActive && (s.chargeOn ?? s.st === 'occ') && !s.overdue;
      L.phones.forEach((p, kk) => {
        p.visible = kk < s.phones;
        const want = !chargerLive ? phoneTexOff : phoneTexChg[kk];
        if (L.screens[kk].map !== want) { L.screens[kk].map = want; L.screens[kk].emissiveMap = want; L.screens[kk].needsUpdate = true; }
      });
      L.chgLed.emissiveIntensity = chargerLive ? 2 : 0;
      L.chgLed.color.setHex(chargerLive ? 0x38d17a : 0x22272b);

      // solenoid bolt retraction
      const bx = L.bolt.userData.x0 + (s.unlocking ? 1.9 : 0);
      L.bolt.position.x += (bx - L.bolt.position.x) * Math.min(1, dt * 18);
    });

    bayAng += ((F.bayOpen ? -1.75 : 0) - bayAng) * (reduce ? 1 : Math.min(1, dt * 4));
    bayPiv.rotation.y = bayAng;
    straps.forEach(shapeStrap);

    // push button press animation
    btnBlueCap.position.z = btnBlueCap.userData.z0 - btnPress.blue * 0.75;
    btnBlueMat.emissiveIntensity = 1.25 + btnPress.blue * 1.4;
    btnGreenCap.position.z = btnGreenCap.userData.z0 - btnPress.green * 0.75;
    btnGreenMat.emissiveIntensity = 1.25 + btnPress.green * 1.4;

    // fingerprint sensor optical glow + rings
    if (finPulseT >= 0) {
      finPulseT += dt;
      finGlowMat.color.setHex(finPulseCol); finGlowMat.emissive.setHex(finPulseCol);
      finGlowMat.emissiveIntensity = 2.0 + Math.sin(T * 14) * 0.5;
      finRings.forEach((m, kk) => {
        const p = Math.max(0, Math.min(1, (finPulseT - kk * 0.14) / 0.85));
        m.scale.setScalar(1 + p * 2.2); m.material.opacity = (p > 0 && p < 1) ? (1 - p) * 0.9 : 0; m.material.color.setHex(finPulseCol);
      });
      if (finPulseT > 1.35) { finPulseT = -1; finGlowMat.color.setHex(0x28c8ff); finGlowMat.emissive.setHex(0x28c8ff); finGlowMat.emissiveIntensity = 1.1; }
    } else {
      finGlowMat.emissiveIntensity = 0.95 + Math.sin(T * 2.5) * 0.2;
    }

    // offline Wi-Fi pulse between ESP32 & Help Desk phone
    if (wifiPulseT > 0) {
      wifiPulseT = Math.max(0, wifiPulseT - dt);
      wifiDots.forEach(m => {
        m.visible = true;
        const p = (T * 0.9 + m.userData.ph) % 1;
        wifiArc.getPointAt(p, m.position);
        m.material.opacity = Math.min(1, wifiPulseT) * Math.sin(p * Math.PI);
      });
    } else {
      wifiDots.forEach(m => { m.visible = false; });
    }

    // earthing & live-wire fault demo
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
      earthPath.getPointAt(m.userData.t, m.position);
    });
    rcdLever.rotation.x += ((ft === 'trip' ? 0.6 : -0.6) - rcdLever.rotation.x) * Math.min(1, dt * 16);

    // labels
    labels.forEach(o => {
      const g = o.userData.group, only = o.userData.only;
      o.visible = g === 'bay' ? F.labels && (F.bayOpen || F.xray) : F.labels;
      if (only && only !== F.source) o.visible = false;
    });

    psuALed.emissiveIntensity = powerOn && !S.thermalCut ? 2.2 : 0; psuALed.color.setHex(powerOn && !S.thermalCut ? 0x38d17a : 0x22272b);
    upsAc.emissiveIntensity = powerOn ? 2 : 0; upsBat.emissiveIntensity = powerOn ? 0.15 : (Math.sin(T * 4) > 0 ? 2.2 : 0.6);
    solarLed.color.setHex(S.power.lowBatt ? 0xe0412f : solarCharging ? 0xf2a900 : 0x38d17a);
    solarLed.emissive.copy(solarLed.color);
    solarLed.emissiveIntensity = S.power.lowBatt ? (Math.sin(T * 6) > 0 ? 2.4 : 0.3) : 2.0;

    // dual cooling fans
    const fanTarget = powerOn ? (F.heat || S.thermalCut ? 28 : 12) : 0;
    fanSpeed += (fanTarget - fanSpeed) * Math.min(1, dt * 1.5);
    fanBlades.forEach(b => { b.rotation.z += fanSpeed * dt; });

    // active piezo buzzer rings
    if (manualBuzzT > 0) manualBuzzT = Math.max(0, manualBuzzT - dt);
    const buzzing = manualBuzzT > 0 || S.alarm || S.lockers.some(l => l.alarm || l.warn);
    buzRings.forEach((m, kk) => { const p = (T * 1.6 + kk / 2) % 1; m.scale.setScalar(1 + p * 2.5); m.material.opacity = buzzing ? (1 - p) * 0.9 : 0; });

    // wiring overlay flow
    if (F.wires) flows.forEach(f => {
      const live = f.rail === 'ac' ? powerOn : f.rail === 'solar' ? true : f.rail === 'A' ? railAActive : f.rail === 'bat' ? !powerOn : true;
      if (live) f.tex.offset.x -= dt * (f.rail === 'D' ? 0.9 : 1.6);
      f.mat.color.setScalar(live ? 1 : 0.28);
    });

    renderer.render(scene, camera);
    labelR.render(scene, camera);
  }
  requestAnimationFrame(frame);
  lcd.draw(S.lcd, S.lcdMode);
  hdTex.draw(S);

  return { fx, PARTS, flags: F };
}
