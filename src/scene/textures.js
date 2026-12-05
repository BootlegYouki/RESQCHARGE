import * as THREE from 'three';

const HEAD = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const BODY = '"Atkinson Hyperlegible", Arial, sans-serif';
export const C = { orange: '#ff6b1a', ink: '#15202b', free: '#1fa35b', busy: '#e0412f', open: '#f2a900', blue: '#1e7be0' };

export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = opts.aniso ?? 8;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opts.repeat); }
  return { t, c, x };
}

function rr(x, X, Y, W, H, R) { x.beginPath(); x.roundRect(X, Y, W, H, R); }

function bolt(x, cx, cy, s, col) {
  x.fillStyle = col; x.beginPath();
  x.moveTo(cx + 0.1 * s, cy - 0.5 * s); x.lineTo(cx - 0.28 * s, cy + 0.06 * s); x.lineTo(cx - 0.02 * s, cy + 0.06 * s);
  x.lineTo(cx - 0.12 * s, cy + 0.5 * s); x.lineTo(cx + 0.28 * s, cy - 0.08 * s); x.lineTo(cx + 0.02 * s, cy - 0.08 * s); x.closePath(); x.fill();
}

function waves(x, cx, cy, r0, n, col, lw) {
  x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round';
  for (let k = 1; k <= n; k++) { x.beginPath(); x.arc(cx, cy, r0 * k, -0.75, 0.75); x.stroke(); }
}

export function signTex() {
  return canvasTex(2048, 716, (x, w, h) => {
    x.fillStyle = C.orange; x.fillRect(0, 0, w, h);
    // shield mark
    x.save(); x.translate(250, h / 2 - 10);
    x.fillStyle = C.ink; x.beginPath(); x.moveTo(0, -190); x.lineTo(150, -130); x.lineTo(150, 20); x.quadraticCurveTo(150, 150, 0, 210); x.quadraticCurveTo(-150, 150, -150, 20); x.lineTo(-150, -130); x.closePath(); x.fill();
    bolt(x, 0, 5, 260, C.orange); x.restore();
    x.fillStyle = C.ink; x.font = `800 300px ${HEAD}`; x.textBaseline = 'alphabetic';
    x.fillText('BantayCharge', 470, 360);
    x.font = `700 92px ${BODY}`; x.fillText('Libreng charging para sa lahat', 478, 500);
    x.globalAlpha = 0.75; x.font = `400 70px ${BODY}`; x.fillText('Free phone charging for every family', 478, 600); x.globalAlpha = 1;
    x.fillStyle = C.ink; x.fillRect(0, h - 22, w, 22);
  });
}

/* Kiosk screen; redrawn whenever the text changes */
export function screenTex() {
  const W = 640, H = 1024;
  const o = canvasTex(W, H, () => {});
  o.draw = (text, mode = 'normal') => {
    const x = o.x;
    x.fillStyle = '#0c141c'; x.fillRect(0, 0, W, H);
    if (mode === 'off') { o.t.needsUpdate = true; return; }
    x.fillStyle = C.orange; x.fillRect(0, 0, W, 96);
    x.fillStyle = C.ink; x.font = `800 58px ${HEAD}`; x.fillText('BantayCharge', 30, 68);
    let col = '#eaf2f6';
    if (mode === 'alarm') { x.fillStyle = '#5a1010'; x.fillRect(0, 96, W, H - 96); col = '#ffe3dd'; }
    const face = mode === 'scan' || mode === 'ok' || mode === 'deny';
    if (face) {
      const ring = mode === 'ok' ? C.free : mode === 'deny' ? C.busy : '#7cc4ff';
      x.fillStyle = '#2a3a48'; x.beginPath(); x.ellipse(W / 2, 640, 92, 116, 0, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.ellipse(W / 2, 860, 170, 96, 0, Math.PI, 0); x.fill();
      x.strokeStyle = ring; x.lineWidth = 14; x.beginPath(); x.ellipse(W / 2, 660, 170, 220, 0, 0, Math.PI * 2); x.stroke();
    }
    x.fillStyle = col; x.font = `700 46px ${BODY}`;
    const words = String(text).split(' '); let line = '', y = 180, n = 0;
    for (const wd of words) { const t = line + wd + ' '; if (x.measureText(t).width > W - 64 && line) { if (!face || n < 4) x.fillText(line, 32, y); line = wd + ' '; y += 60; n++; } else line = t; }
    if (!face || n < 4) x.fillText(line, 32, y);
    if (!face && mode !== 'alarm') { x.fillStyle = C.orange; x.beginPath(); x.roundRect(32, H - 170, W - 64, 116, 18); x.fill(); x.fillStyle = C.ink; x.font = `800 54px ${HEAD}`; x.textAlign = 'center'; x.fillText('Check in', W / 2, H - 94); x.textAlign = 'left'; }
    o.t.needsUpdate = true;
  };
  return o;
}

export function tapTex() {
  return canvasTex(512, 384, (x, w, h) => {
    x.fillStyle = '#1d242b'; x.fillRect(0, 0, w, h);
    x.strokeStyle = C.orange; x.lineWidth = 10; rr(x, 22, 22, w - 44, h - 44, 30); x.stroke();
    x.fillStyle = '#f6f7f8'; rr(x, 120, 92, 170, 112, 14); x.fill();
    x.fillStyle = C.orange; x.fillRect(120, 118, 170, 22);
    x.fillStyle = '#d9b44a'; rr(x, 140, 152, 36, 28, 5); x.fill();
    waves(x, 300, 148, 34, 3, '#f6f7f8', 9);
    x.fillStyle = '#f6f7f8'; x.font = `800 62px ${HEAD}`; x.textAlign = 'center'; x.fillText('I-TAP ANG CARD', w / 2, 290);
    x.font = `400 32px ${BODY}`; x.fillStyle = '#b8c2cb'; x.fillText('Tap card here', w / 2, 334);
  });
}

export function howtoTex() {
  return canvasTex(512, 704, (x, w, h) => {
    x.fillStyle = '#f3f5f4'; x.fillRect(0, 0, w, h);
    x.fillStyle = C.ink; x.font = `800 50px ${HEAD}`; x.fillText('Paano gamitin', 30, 62);
    x.font = `400 26px ${BODY}`; x.fillStyle = '#56616b'; x.fillText('How to use', 32, 96);
    const steps = [['Pangalan at mukha', 'Name and face'], ['Kunin ang card', 'Take the card'], ['Isaksak at isara', 'Plug in and close'], ['I-tap para buksan', 'Tap to open']];
    steps.forEach((s, i) => {
      const y = 130 + i * 140;
      x.fillStyle = C.orange; x.beginPath(); x.arc(70, y + 56, 44, 0, 7); x.fill();
      x.fillStyle = C.ink; x.font = `800 56px ${HEAD}`; x.textAlign = 'center'; x.fillText(String(i + 1), 70, y + 76); x.textAlign = 'left';
      x.font = `700 34px ${BODY}`; x.fillText(s[0], 134, y + 50);
      x.font = `400 26px ${BODY}`; x.fillStyle = '#56616b'; x.fillText(s[1], 134, y + 86);
      x.fillStyle = '#d6dbde'; x.fillRect(30, y + 124, w - 60, 2);
    });
  });
}

export function numberTex(n) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#f3f5f4'; rr(x, 0, 0, w, h, 26); x.fill();
    x.fillStyle = C.ink; x.font = `800 200px ${HEAD}`; x.textAlign = 'center'; x.fillText(String(n), w / 2, 196);
    x.font = `700 22px ${BODY}`; x.fillStyle = '#56616b'; x.fillText('Locker', w / 2, 236);
  });
}

export function doorNoteTex() {
  return canvasTex(512, 128, (x, w, h) => {
    x.fillStyle = '#e6e9ea'; x.fillRect(0, 0, w, h);
    x.fillStyle = C.ink; x.font = `700 40px ${BODY}`; x.fillText('Tap card at the kiosk', 22, 58);
    x.font = `400 32px ${BODY}`; x.fillStyle = '#56616b'; x.fillText('I-tap ang card sa kiosk', 22, 104);
  });
}

export function cardTex(n, back = false) {
  return canvasTex(512, 324, (x, w, h) => {
    if (back) {
      x.fillStyle = '#f6f7f8'; rr(x, 0, 0, w, h, 26); x.fill();
      x.strokeStyle = '#d4d8db'; x.lineWidth = 3;
      for (let k = 0; k < 4; k++) { rr(x, 40 + k * 12, 40 + k * 12, w - 80 - k * 24, h - 80 - k * 24, 18); x.stroke(); }
      x.fillStyle = C.ink; x.font = `700 30px ${BODY}`; x.fillText(`Ibalik sa pocket ng locker ${n}`, 46, h - 36);
      return;
    }
    x.fillStyle = C.orange; rr(x, 0, 0, w, h, 26); x.fill();
    x.fillStyle = C.ink; x.font = `800 54px ${HEAD}`; x.fillText('BantayCharge', 30, 70);
    x.fillStyle = '#d9b44a'; rr(x, 36, 120, 84, 64, 10); x.fill();
    x.strokeStyle = '#a88a2c'; x.lineWidth = 3; x.strokeRect(52, 132, 52, 40);
    x.fillStyle = C.ink; x.font = `800 230px ${HEAD}`; x.textAlign = 'right'; x.fillText(String(n), w - 36, 250);
    x.textAlign = 'left'; x.font = `700 28px ${BODY}`; x.fillText(`Return to pocket ${n}`, 36, h - 32);
  });
}

export function rc522Tex() {
  return canvasTex(512, 340, (x, w, h) => {
    x.fillStyle = '#1d5fbf'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#8fc0ff'; x.lineWidth = 7;
    for (let k = 0; k < 4; k++) { rr(x, 24 + k * 18, 24 + k * 18, 300 - k * 36, h - 48 - k * 36, 16); x.stroke(); }
    x.fillStyle = '#111'; x.fillRect(370, 120, 80, 80);
    for (let k = 0; k < 8; k++) { x.beginPath(); x.arc(474, 30 + k * 40, 11, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; x.font = `700 30px ${BODY}`; x.fillText('RFID-RC522', 340, 300);
    x.fillStyle = '#e8e8e8'; x.fillRect(372, 60, 30, 14); x.fillRect(372, 240, 30, 14);
  });
}

export function phoneTex(charging, pct = 64) {
  return canvasTex(256, 512, (x, w, h) => {
    x.fillStyle = '#06090c'; x.fillRect(0, 0, w, h);
    if (!charging) {
      x.strokeStyle = '#46515b'; x.lineWidth = 8; rr(x, 78, 150, 100, 180, 14); x.stroke(); x.fillStyle = '#46515b'; x.fillRect(108, 134, 40, 14);
      x.fillStyle = '#7d8a96'; x.font = `700 30px ${BODY}`; x.textAlign = 'center'; x.fillText('Not charging', w / 2, 400);
      return;
    }
    x.strokeStyle = '#e9f5ee'; x.lineWidth = 8; rr(x, 78, 150, 100, 180, 14); x.stroke(); x.fillStyle = '#e9f5ee'; x.fillRect(108, 134, 40, 14);
    const fh = 164 * pct / 100; x.fillStyle = C.free; x.fillRect(86, 322 - fh, 84, fh);
    bolt(x, 128, 240, 110, '#ffffff');
    x.fillStyle = '#e9f5ee'; x.font = `800 54px ${HEAD}`; x.textAlign = 'center'; x.fillText(pct + '%', w / 2, 410);
  });
}

export function batteryTex() {
  return canvasTex(512, 320, (x, w, h) => {
    x.fillStyle = '#17191b'; x.fillRect(0, 0, w, h);
    x.fillStyle = C.busy; x.fillRect(0, 210, w, 26);
    x.fillStyle = '#f3f5f4'; x.font = `800 110px ${HEAD}`; x.fillText('12V 7Ah', 30, 140);
    x.font = `700 30px ${BODY}`; x.fillText('Sealed lead-acid backup', 32, 190);
    x.fillStyle = '#a9b0b6'; x.font = `400 24px ${BODY}`; x.fillText('Rail B: locks, readers, kiosk', 32, 285);
  });
}

export function psuTex(label, sub) {
  return canvasTex(512, 280, (x, w, h) => {
    x.fillStyle = '#c3c8cc'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#8f969c';
    for (let r = 0; r < 12; r++) for (let k = 0; k < 18; k++) { x.beginPath(); x.arc(240 + k * 14 + (r % 2) * 7, 18 + r * 21, 4.2, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; x.fillRect(16, 20, 200, 150);
    x.fillStyle = C.ink; x.font = `800 42px ${HEAD}`; x.fillText(label, 28, 74);
    x.font = `400 22px ${BODY}`; x.fillText(sub, 28, 110); x.fillText('230 V input', 28, 142);
  });
}

export function ventTex(text) {
  return canvasTex(1024, 480, (x, w, h) => {
    x.fillStyle = '#4a545c'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#262c31';
    for (let r = 0; r < 9; r++) rr(x, 80, 60 + r * 36, 560, 14, 7), x.fill();
    x.fillStyle = '#ffd23f'; x.fillRect(700, 70, 260, 6);
    x.fillStyle = '#eef1f2'; x.font = `800 50px ${HEAD}`; x.fillText(text[0], 690, 150);
    x.font = `400 24px ${BODY}`; x.fillText(text[1], 690, 192);
    x.fillStyle = '#ffd23f'; x.font = `700 28px ${BODY}`; x.fillText('230 V inside', 700, 400);
    bolt(x, 900, 395, 50, '#ffd23f');
  });
}

export function genPanelTex() {
  return canvasTex(512, 300, (x, w, h) => {
    x.fillStyle = '#2b3136'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#eef1f2'; x.font = `800 40px ${HEAD}`; x.fillText('230 V  60 Hz', 24, 50);
    [[110, 170], [260, 170]].forEach(([cx, cy]) => {
      x.fillStyle = '#d7dadc'; x.beginPath(); x.arc(cx, cy, 52, 0, 7); x.fill();
      x.fillStyle = '#1b1f22'; x.fillRect(cx - 22, cy - 20, 9, 30); x.fillRect(cx + 13, cy - 20, 9, 30); x.beginPath(); x.arc(cx, cy + 24, 8, 0, 7); x.fill();
    });
    x.fillStyle = C.busy; rr(x, 380, 120, 90, 90, 10); x.fill();
    x.fillStyle = '#fff'; x.font = `700 26px ${BODY}`; x.fillText('ON/OFF', 382, 250);
  });
}

export function floorTex() {
  const S = 2048, CM = S / 700; // texture covers 700 × 700 cm, centred on the cabinet
  return canvasTex(S, S, (x) => {
    const P = (cx, cz) => [(cx + 350) * CM, (cz + 350) * CM];
    x.fillStyle = '#c9cfd0'; x.fillRect(0, 0, S, S);
    // concrete tiles
    x.strokeStyle = 'rgba(70,80,86,0.18)'; x.lineWidth = 3;
    for (let v = -350; v <= 350; v += 60) { const [a] = P(v, 0); x.beginPath(); x.moveTo(a, 0); x.lineTo(a, S); x.stroke(); const [, b] = P(0, v); x.beginPath(); x.moveTo(0, b); x.lineTo(S, b); x.stroke(); }
    // speckle
    for (let k = 0; k < 9000; k++) { x.fillStyle = `rgba(60,70,76,${Math.random() * 0.07})`; x.fillRect(Math.random() * S, Math.random() * S, 3, 3); }
    // queue lane in front of the kiosk
    const [qx, qz] = P(-54, 30), [qx2, qz2] = P(-12, 200);
    x.strokeStyle = '#f2c230'; x.lineWidth = 5 * CM; x.strokeRect(qx, qz, qx2 - qx, qz2 - qz);
    x.fillStyle = '#f2c230';
    for (let z = 70; z < 190; z += 40) { const [ax, az] = P(-33, z); x.beginPath(); x.moveTo(ax, az - 9 * CM); x.lineTo(ax - 9 * CM, az + 5 * CM); x.lineTo(ax + 9 * CM, az + 5 * CM); x.closePath(); x.fill(); }
    x.save(); const [tx, tz] = P(-33, 52); x.translate(tx, tz); x.fillStyle = '#2d3338';
    x.font = `800 ${9 * CM}px ${HEAD}`; x.textAlign = 'center'; x.fillText('PILA DITO', 0, 0); x.restore();
    // keep-clear zone in front of the lockers
    const [kx, kz] = P(-10, 26), [kx2, kz2] = P(52, 70);
    x.save(); x.beginPath(); x.rect(kx, kz, kx2 - kx, kz2 - kz); x.clip();
    x.strokeStyle = 'rgba(242,194,48,0.85)'; x.lineWidth = 2.2 * CM;
    for (let d = -400; d < 600; d += 8 * CM) { x.beginPath(); x.moveTo(kx + d, kz); x.lineTo(kx + d + 300, kz2 + 100); x.stroke(); }
    x.restore();
    x.strokeStyle = '#f2c230'; x.lineWidth = 1.4 * CM; x.strokeRect(kx, kz, kx2 - kx, kz2 - kz);
  }, { aniso: 8 });
}

export function stripeTex(color) {
  const o = canvasTex(64, 8, (x, w, h) => {
    x.fillStyle = color; x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(20, 0, 24, h);
  }, { repeat: [1, 1] });
  return o.t;
}

export function boardTex(bg, label, fg = '#e9eef0') {
  return canvasTex(256, 160, (x, w, h) => {
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,0.22)'; x.lineWidth = 2;
    for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(10 + k * 30, 10); x.lineTo(10 + k * 30, 40); x.lineTo(40 + k * 28, 70); x.stroke(); }
    x.fillStyle = fg; x.font = `700 24px ${BODY}`; x.fillText(label, 12, h - 16);
  });
}

export function ductTex() {
  return canvasTex(64, 512, (x, w, h) => {
    x.fillStyle = '#9aa1a6'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#5f676d'; for (let y = 6; y < h; y += 22) x.fillRect(8, y, w - 16, 8);
  }, { repeat: [1, 1] });
}

export function extLabelTex() {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, w, h);
    x.fillStyle = C.busy; x.fillRect(0, 0, w, 54);
    x.fillStyle = '#fff'; x.font = `800 40px ${HEAD}`; x.fillText('FIRE', 16, 42);
    x.fillStyle = C.ink; x.font = `800 58px ${HEAD}`; x.fillText('ABC', 16, 130);
    x.font = `700 26px ${BODY}`; x.fillText('4.5 kg', 16, 172); x.fillText('Pull, aim, squeeze', 16, 220);
  });
}

export function wallTex(text) {
  return canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = '#e6e2da'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(120,110,100,0.18)'; x.lineWidth = 3;
    for (let r = 0; r < 12; r++) { const y = r * 44; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); for (let k = 0; k < 9; k++) { const xx = k * 130 + (r % 2) * 65; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 44); x.stroke(); } }
    if (text) { x.fillStyle = 'rgba(21,32,43,0.7)'; x.font = `800 40px ${HEAD}`; x.fillText(text, 40, 64); }
  });
}

/* green-yellow earth conductor: diagonal bands so it reads as "earth" from any angle */
export function earthTex() {
  return canvasTex(64, 64, (x, w, h) => {
    x.fillStyle = '#2f9e44'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f2d50f';
    for (let k = -2; k < 4; k++) { x.beginPath(); x.moveTo(k * 32, 0); x.lineTo(k * 32 + 16, 0); x.lineTo(k * 32 + 16 + 64, h); x.lineTo(k * 32 + 64, h); x.closePath(); x.fill(); }
  }, { repeat: [1, 1] });
}

function earthSymbol(x, cx, cy, s, col) {
  x.strokeStyle = col; x.lineWidth = s * 0.09; x.lineCap = 'round';
  x.beginPath(); x.moveTo(cx, cy - s * 0.5); x.lineTo(cx, cy); x.stroke();
  [[0.42, 0], [0.28, 0.18], [0.14, 0.36]].forEach(([hw, dy]) => { x.beginPath(); x.moveTo(cx - s * hw, cy + s * dy); x.lineTo(cx + s * hw, cy + s * dy); x.stroke(); });
}

export function earthTagTex() {
  return canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#2f9e44'; rr(x, 0, 0, w, h, 14); x.fill();
    x.fillStyle = '#f2d50f'; rr(x, 8, 8, w - 16, h - 16, 10); x.fill();
    earthSymbol(x, w / 2, h / 2 - 4, 84, '#15202b');
  });
}

export function rcdTex() {
  return canvasTex(256, 300, (x, w, h) => {
    x.fillStyle = '#f2f4f5'; x.fillRect(0, 0, w, h);
    x.fillStyle = C.ink; x.font = `800 46px ${HEAD}`; x.fillText('RCD', 16, 52);
    x.font = `700 28px ${BODY}`; x.fillText('30 mA', 120, 50);
    x.fillStyle = '#c9ced1'; rr(x, 82, 82, 92, 112, 10); x.fill();
    x.fillStyle = C.ink; x.font = `700 20px ${BODY}`; x.fillText('ON', 186, 104); x.fillText('OFF', 186, 188);
    x.fillStyle = '#1e7be0'; x.font = `700 20px ${BODY}`; x.fillText('Press T', 16, 244); x.fillText('monthly', 16, 268);
  });
}

export function testerTex(ok = true) {
  return canvasTex(160, 160, (x, w, h) => {
    x.fillStyle = '#f2b705'; x.fillRect(0, 0, w, h);
    x.fillStyle = C.ink; x.font = `800 26px ${HEAD}`; x.fillText('OUTLET TEST', 12, 30);
    const lit = ok ? ['#f2a900', '#f2a900', '#2a2f33'] : ['#2a2f33', '#f2a900', '#e0412f'];
    lit.forEach((c, k) => { x.fillStyle = '#15202b'; x.beginPath(); x.arc(36 + k * 44, 80, 17, 0, 7); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(36 + k * 44, 80, 12, 0, 7); x.fill(); });
    x.fillStyle = C.ink; x.font = `700 20px ${BODY}`; x.fillText(ok ? 'Correct' : 'Open earth', 12, 140);
  });
}
