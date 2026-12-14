import * as THREE from 'three';

const HEAD = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const BODY = '"Atkinson Hyperlegible", Arial, sans-serif';
const MONO = '"Consolas", "Courier New", monospace';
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

export function signTex() {
  return canvasTex(2048, 716, (x, w, h) => {
    x.fillStyle = C.orange; x.fillRect(0, 0, w, h);
    x.save(); x.translate(250, h / 2 - 10);
    x.fillStyle = C.ink; x.beginPath(); x.moveTo(0, -190); x.lineTo(150, -130); x.lineTo(150, 20); x.quadraticCurveTo(150, 150, 0, 210); x.quadraticCurveTo(-150, 150, -150, 20); x.lineTo(-150, -130); x.closePath(); x.fill();
    bolt(x, 0, 5, 260, C.orange); x.restore();
    x.fillStyle = C.ink;
    x.font = `900 255px ${HEAD}`;
    x.fillText('RESQCHARGE', 456, 398, 1500);
    x.font = `700 85px ${BODY}`;
    x.fillText('6 LOCKERS  /  PORTABLE  /  SOLAR BACKUP', 469, 545, 1460);
    x.fillStyle = C.ink; x.fillRect(0, h - 22, w, 22);
  });
}

/* 20×4 I²C Backlit Character LCD texture; redrawn whenever S.lcd changes */
export function lcdTex() {
  const W = 800, H = 320;
  const o = canvasTex(W, H, () => {});
  o.draw = (lines = [], mode = 'normal') => {
    const x = o.x;
    const bg = mode === 'alarm' ? '#6b1414'
      : mode === 'overdue' || mode === 'warn' ? '#6c4900'
      : mode === 'enroll' ? '#0d3f75'
      : mode === 'ok' ? '#0e5834'
      : '#0c4d7a';
    const cell = mode === 'alarm' ? 'rgba(255,90,70,0.16)'
      : mode === 'overdue' || mode === 'warn' ? 'rgba(255,210,70,0.16)'
      : 'rgba(130,225,255,0.12)';
    const fg = mode === 'alarm' ? '#ffe4e0'
      : mode === 'overdue' || mode === 'warn' ? '#fff3c4'
      : '#e8f9ff';

    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    // subtle backlight glow
    const g = x.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.6);
    g.addColorStop(0, 'rgba(255,255,255,0.14)'); g.addColorStop(1, 'rgba(0,0,0,0.22)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    // 20×4 LCD character cell matrix
    const padX = 28, padY = 24, cw = (W - padX * 2) / 20, ch = (H - padY * 2) / 4;
    x.fillStyle = cell;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 20; c++) {
        x.fillRect(padX + c * cw + 3, padY + r * ch + 5, cw - 6, ch - 10);
      }
    }
    // crisp monospace characters
    x.fillStyle = fg;
    x.font = `700 44px ${MONO}`;
    x.textBaseline = 'middle';
    x.textAlign = 'center';
    for (let r = 0; r < 4; r++) {
      const str = String(lines[r] || '').slice(0, 20);
      for (let c = 0; c < str.length; c++) {
        x.fillText(str[c], padX + c * cw + cw / 2, padY + r * ch + ch / 2 + 2);
      }
    }
    x.textAlign = 'left';
    x.textBaseline = 'alphabetic';
    o.t.needsUpdate = true;
  };
  return o;
}

/* Help Desk Volunteer Phone (Offline Local Wi-Fi Dashboard) */
export function helpdeskTex() {
  const W = 512, H = 900;
  const o = canvasTex(W, H, () => {});
  o.draw = (state) => {
    const x = o.x;
    x.fillStyle = '#0e1720'; x.fillRect(0, 0, W, H);
    // status bar + header
    x.fillStyle = C.orange; x.fillRect(0, 0, W, 118);
    x.fillStyle = C.ink; x.font = `800 50px ${HEAD}`; x.fillText('RESQCHARGE', 24, 58);
    x.font = `700 24px ${BODY}`; x.fillText('Help desk   /   Local network', 24, 96);

    // Live alerts card
    const alerts = state?.helpdesk?.alerts || [];
    let y = 144;
    x.fillStyle = '#1b2936'; rr(x, 22, y, W - 44, 250, 18); x.fill();
    x.fillStyle = '#9cb0bf'; x.font = `700 24px ${BODY}`; x.fillText('LIVE STATION ALERTS', 40, y + 38);
    if (!alerts.length) {
      x.fillStyle = '#6f8596'; x.font = `400 26px ${BODY}`; x.fillText('No current alerts', 40, y + 100);
      x.fillStyle = '#9cb0bf'; x.font = `400 22px ${BODY}`; x.fillText('Pickup and door alerts', 40, y + 142);
      x.fillText('appear here automatically.', 40, y + 172);
    } else {
      alerts.slice(0, 3).forEach((a, idx) => {
        const ay = y + 54 + idx * 62;
        const col = a.type === 'ready' ? '#1fa35b' : a.type === 'overdue' ? '#d98c00' : a.type === 'alarm' ? '#d93829' : '#2663a6';
        x.fillStyle = col; rr(x, 36, ay, W - 72, 52, 10); x.fill();
        x.fillStyle = '#ffffff'; x.font = `700 23px ${BODY}`; x.fillText(a.text.slice(0, 32), 50, ay + 34);
      });
    }

    // 6-locker mini grid
    y = 414;
    x.fillStyle = '#9cb0bf'; x.font = `700 22px ${BODY}`; x.fillText('6 LOCKERS   /   12 PORTS', 24, y);
    const lockers = state?.lockers || [];
    for (let i = 0; i < 6; i++) {
      const l = lockers[i];
      const col = i % 2, row = Math.floor(i / 2);
      const bx = 22 + col * 238, by = y + 16 + row * 72;
      const dot = !l || l.st === 'free' ? C.free : l.alarm ? C.busy : (l.overdue || l.door || l.warn) ? C.open : C.busy;
      x.fillStyle = '#1b2936'; rr(x, bx, by, 224, 62, 10); x.fill();
      x.fillStyle = dot; x.fillRect(bx, by, 10, 62);
      x.fillStyle = '#eef4f8'; x.font = `800 28px ${HEAD}`; x.fillText(`L${i + 1}`, bx + 20, by + 30);
      x.font = `700 22px ${BODY}`; x.fillStyle = '#b9c9d6';
      const sub = !l || l.st === 'free' ? 'Free' : l.alarm ? 'Alert' : l.door ? 'Open' : l.overdue ? 'Overdue' : 'In use';
      x.fillText(sub.slice(0, 14), bx + 60, by + 30);
      x.font = `400 18px ${BODY}`; x.fillStyle = '#7f93a3';
      x.fillText(!l || l.st === 'free' ? 'Ready' : l.overdue ? 'Power cut' : `${l.minsLeft}m left`, bx + 20, by + 53);
    }

    // Action buttons: Register collector and emergency access
    y = 666;
    x.fillStyle = C.orange; rr(x, 22, y, W - 44, 88, 16); x.fill();
    x.fillStyle = C.ink; x.font = `800 42px ${HEAD}`; x.textAlign = 'center';
    x.fillText('REGISTER COLLECTOR', W / 2, y + 58, 420);

    y = 774;
    x.fillStyle = '#3c1f24'; rr(x, 22, y, W - 44, 86, 16); x.fill();
    x.strokeStyle = '#e0412f'; x.lineWidth = 4; rr(x, 22, y, W - 44, 86, 16); x.stroke();
    x.fillStyle = '#ffd9d4'; x.font = `800 38px ${HEAD}`;
    x.fillText('EMERGENCY ACCESS', W / 2, y + 56, 420);
    x.textAlign = 'left';
    o.t.needsUpdate = true;
  };
  return o;
}

/* Optical Fingerprint Sensor faceplate */
export function fingerTex() {
  return canvasTex(512, 384, (x, w, h) => {
    x.fillStyle = '#1b242c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#3a4c5c'; x.lineWidth = 8; rr(x, 16, 16, w - 32, h - 32, 24); x.stroke();
    // glowing optical scanner glass area
    x.fillStyle = '#092a38'; rr(x, 166, 36, 180, 200, 32); x.fill();
    x.strokeStyle = '#38d9ff'; x.lineWidth = 5; rr(x, 166, 36, 180, 200, 32); x.stroke();
    // fingerprint arcs
    x.strokeStyle = 'rgba(110, 232, 255, 0.85)'; x.lineWidth = 6; x.lineCap = 'round';
    for (let k = 1; k <= 5; k++) {
      x.beginPath();
      x.ellipse(256, 146, k * 13, k * 17, 0, Math.PI * 1.05, Math.PI * 1.95);
      x.stroke();
      x.beginPath();
      x.ellipse(256, 146, k * 13, k * 17, 0, Math.PI * 0.12, Math.PI * 0.88);
      x.stroke();
    }
    x.fillStyle = '#eef4f8'; x.font = `800 50px ${HEAD}`; x.textAlign = 'center';
    x.fillText('ILAGAY ANG DALIRI', w / 2, 298, 440);
    x.fillStyle = '#9db3c4'; x.font = `400 28px ${BODY}`;
    x.fillText('Scan your finger', w / 2, 342);
    x.textAlign = 'left';
  });
}

/* Physical button legend plate */
export function btnPlateTex() {
  return canvasTex(512, 180, (x, w, h) => {
    x.fillStyle = '#1c252d'; x.fillRect(0, 0, w, h);
    // Blue side
    x.fillStyle = '#195aa6'; rr(x, 14, 14, 234, 152, 16); x.fill();
    x.fillStyle = '#ffffff'; x.font = `800 44px ${HEAD}`; x.textAlign = 'center';
    x.fillText('BLUE', 131, 66);
    x.font = `700 28px ${BODY}`; x.fillText('Just Checking', 131, 108);
    x.font = `400 22px ${BODY}`; x.fillStyle = '#cbe4ff'; x.fillText('Tingnan', 131, 144);
    // Green side
    x.fillStyle = '#167a44'; rr(x, 264, 14, 234, 152, 16); x.fill();
    x.fillStyle = '#ffffff'; x.font = `800 44px ${HEAD}`;
    x.fillText('GREEN', 381, 66);
    x.font = `700 28px ${BODY}`; x.fillText('Collect all', 381, 108);
    x.font = `400 22px ${BODY}`; x.fillStyle = '#c8f7dc'; x.fillText('Kunin lahat', 381, 144);
    x.textAlign = 'left';
  });
}

export function howtoTex() {
  return canvasTex(720, 320, (x, w, h) => {
    x.fillStyle = '#e7edef';
    x.fillRect(0, 0, w, h);
    x.fillStyle = C.ink;
    x.font = `700 42px ${BODY}`;
    x.fillText('1   Register / Magparehistro', 32, 78, 650);
    x.fillText('2   Scan / Ilagay ang daliri', 32, 166, 650);
    x.fillText('3   Check lock / Tiyaking nakakandado', 32, 254, 650);
  });
}

export function numberTex(n) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#f3f5f4'; rr(x, 0, 0, w, h, 26); x.fill();
    x.fillStyle = C.ink; x.font = `800 200px ${HEAD}`; x.textAlign = 'center'; x.fillText(String(n), w / 2, 196);
    x.font = `700 22px ${BODY}`; x.fillStyle = '#56616b'; x.fillText('Locker', w / 2, 236);
    x.textAlign = 'left';
  });
}

export function doorNoteTex() {
  return canvasTex(512, 128, (x, w, h) => {
    x.fillStyle = '#e6e9ea'; x.fillRect(0, 0, w, h);
    x.fillStyle = C.ink; x.font = `700 38px ${BODY}`; x.fillText('Up to 2 phones', 20, 56);
    x.font = `400 30px ${BODY}`; x.fillStyle = '#56616b'; x.fillText('Hanggang 2 telepono', 20, 102);
  });
}

export function phoneTex(mode = 'charging', pct = 64) {
  return canvasTex(256, 512, (x, w, h) => {
    x.fillStyle = '#06090c'; x.fillRect(0, 0, w, h);
    if (mode === 'off') {
      x.strokeStyle = '#46515b'; x.lineWidth = 8; rr(x, 78, 150, 100, 180, 14); x.stroke(); x.fillStyle = '#46515b'; x.fillRect(108, 134, 40, 14);
      x.fillStyle = '#9aa6b0'; x.font = `700 28px ${BODY}`; x.textAlign = 'center'; x.fillText('Paused', w / 2, 400);
      x.textAlign = 'left'; return;
    }
    const isFull = mode === 'full';
    const p = isFull ? 100 : pct;
    x.strokeStyle = '#e9f5ee'; x.lineWidth = 8; rr(x, 78, 150, 100, 180, 14); x.stroke(); x.fillStyle = '#e9f5ee'; x.fillRect(108, 134, 40, 14);
    const fh = 164 * p / 100; x.fillStyle = C.free; x.fillRect(86, 322 - fh, 84, fh);
    if (isFull) {
      x.strokeStyle = '#ffffff'; x.lineWidth = 12; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); x.moveTo(100, 240); x.lineTo(122, 264); x.lineTo(158, 214); x.stroke();
    } else {
      bolt(x, 128, 240, 110, '#ffffff');
    }
    x.fillStyle = '#e9f5ee'; x.font = `800 54px ${HEAD}`; x.textAlign = 'center'; x.fillText(isFull ? '100% FULL' : p + '%', w / 2, 410);
    x.textAlign = 'left';
  });
}

export function batteryTex() {
  return canvasTex(512, 320, (x, w, h) => {
    x.fillStyle = '#17191b'; x.fillRect(0, 0, w, h);
    x.fillStyle = C.orange; x.fillRect(0, 206, w, 26);
    x.fillStyle = '#f3f5f4'; x.font = `800 76px ${HEAD}`; x.fillText('SOLAR BATTERY', 26, 114);
    x.font = `700 28px ${BODY}`; x.fillText('Secondary charging · 10% reserve cutoff', 26, 172);
    x.fillStyle = '#a9b0b6'; x.font = `400 23px ${BODY}`; x.fillText('Stops phone charging at 10% for pickup', 26, 278);
  });
}

export function solarPanelTex() {
  return canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = '#0c1b33'; x.fillRect(0, 0, w, h);
    const cols = 8, rows = 4, pad = 16, gap = 8;
    const cw = (w - pad * 2 - gap * (cols - 1)) / cols;
    const ch = (h - pad * 2 - gap * (rows - 1)) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const X = pad + c * (cw + gap), Y = pad + r * (ch + gap);
        const g = x.createLinearGradient(X, Y, X + cw, Y + ch);
        g.addColorStop(0, '#122b52');
        g.addColorStop(0.5, '#17386b');
        g.addColorStop(1, '#0e2242');
        x.fillStyle = g;
        rr(x, X, Y, cw, ch, 6);
        x.fill();
        // fine horizontal grid fingers
        x.strokeStyle = 'rgba(180,210,245,0.16)';
        x.lineWidth = 1;
        for (let f = 1; f < 6; f++) {
          x.beginPath(); x.moveTo(X + 3, Y + (ch * f) / 6); x.lineTo(X + cw - 3, Y + (ch * f) / 6); x.stroke();
        }
        // two vertical silver busbars
        x.strokeStyle = 'rgba(220,235,250,0.45)';
        x.lineWidth = 2;
        [0.3, 0.7].forEach(frac => {
          x.beginPath(); x.moveTo(X + cw * frac, Y + 2); x.lineTo(X + cw * frac, Y + ch - 2); x.stroke();
        });
      }
    }
    // subtle diagonal glass sheen
    const sheen = x.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
    sheen.addColorStop(0.35, 'rgba(255,255,255,0.02)');
    sheen.addColorStop(0.65, 'rgba(255,255,255,0.08)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = sheen; x.fillRect(0, 0, w, h);
  });
}

export function solarCtrlTex() {
  return canvasTex(512, 320, (x, w, h) => {
    x.fillStyle = '#1e2730'; x.fillRect(0, 0, w, h);
    x.fillStyle = C.orange; x.fillRect(0, 0, w, 58);
    x.fillStyle = C.ink; x.font = `800 36px ${HEAD}`; x.fillText('SOLAR CHARGE CONTROLLER', 22, 42);
    // mini status LCD
    x.fillStyle = '#0d4a70'; rr(x, 28, 82, 456, 134, 12); x.fill();
    x.fillStyle = '#dff6ff'; x.font = `700 34px ${MONO}`;
    x.fillText('PV 18.2V -> BAT', 48, 136);
    x.fillText('CUTOFF: 10% LVD', 48, 186);
    x.fillStyle = '#9db0bf'; x.font = `700 22px ${BODY}`;
    x.fillText('PV IN        BATTERY        LOAD', 42, 274);
  });
}

export function psuTex(label, sub) {
  return canvasTex(512, 280, (x, w, h) => {
    x.fillStyle = '#c3c8cc'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#8f969c';
    for (let r = 0; r < 12; r++) for (let k = 0; k < 18; k++) { x.beginPath(); x.arc(240 + k * 14 + (r % 2) * 7, 18 + r * 21, 4.2, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; x.fillRect(16, 20, 206, 150);
    x.fillStyle = C.ink; x.font = `800 40px ${HEAD}`; x.fillText(label, 28, 74);
    x.font = `400 21px ${BODY}`; x.fillText(sub, 28, 110); x.fillText('230 V input', 28, 142);
  });
}

export function ventTex() {
  return canvasTex(1024, 480, (x, w, h) => {
    x.fillStyle = '#344454';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#1b2733';
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 2; col++) {
        rr(x, 68 + col * 245, 95 + row * 39, 222, 14, 7);
        x.fill();
      }
    }
    x.fillStyle = '#f1f5fa';
    x.font = `800 40px ${HEAD}`;
    x.fillText('STAFF ONLY', 635, 204, 245);
    x.font = `400 24px ${BODY}`;
    x.fillText('Para sa staff lamang', 635, 247, 240);
    x.fillStyle = '#ffb65c';
    x.fillRect(635, 275, 225, 6);
  });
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

export function ductTex() {
  return canvasTex(64, 512, (x, w, h) => {
    x.fillStyle = '#9aa1a6'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#5f676d'; for (let y = 6; y < h; y += 22) x.fillRect(8, y, w - 16, 8);
  }, { repeat: [1, 1] });
}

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
    x.fillStyle = C.ink; x.font = `800 44px ${HEAD}`; x.fillText('RCCB', 16, 52);
    x.font = `700 28px ${BODY}`; x.fillText('30 mA', 124, 50);
    x.fillStyle = '#c9ced1'; rr(x, 82, 82, 92, 112, 10); x.fill();
    x.fillStyle = C.ink; x.font = `700 20px ${BODY}`; x.fillText('ON', 186, 104); x.fillText('OFF', 186, 188);
    x.fillStyle = '#1e7be0'; x.font = `700 20px ${BODY}`; x.fillText('Press T', 16, 244); x.fillText('monthly', 16, 268);
  });
}
