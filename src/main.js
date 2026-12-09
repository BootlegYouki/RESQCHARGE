import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import './style.css';
import {
  PARTS, WIRES, BOM, IMP, LOADS, PILLARS, PROCESS_STEPS, LIGHT_GUIDE,
  SENSOR_TRUTH, TOUR, SCENARIOS, SAFETY, PROTOCOL, DBTABLES, ROADMAP,
  WIRE_COLORS, WIRE_NAMES
} from './data.js';
import {
  S, IDLE_LCD, emit, onChange, setLcd, addAlert, clearAlertForLocker,
  resetAll, lockerStatus, wait
} from './state.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const peso = n => '₱' + Math.round(n).toLocaleString('en-PH');
const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

function idleLcd() {
  const freeN = S.lockers.filter(l => l.st === 'free').length;
  return [
    'BANTAYCHARGE READY',
    'Touch finger to use',
    `Free: ${freeN}/6 lockers`,
    S.power.on ? '2hr max | 100% Free' : 'BATTERY MODE ACTIVE'
  ];
}

/* ---------- scene proxy: calls are no-ops until the 3D view has loaded ---------- */
let scene = null;
const fx = new Proxy({}, { get: (_, k) => (...a) => (scene && scene.fx[k] ? scene.fx[k](...a) : Promise.resolve()) });

/* ---------- top bar ---------- */
const menuBtn = $('#menuBtn'), nav = $('#nav');
menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); });
nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); } });
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('.nav a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => secObs.observe(s));

/* ================================================================
   Static content (PART 1, Sensor Logic, PART 2, Power, Safety, Build)
   ================================================================ */
function labelCells(table) {
  const heads = $$('thead th', table).map(th => th.textContent);
  $$('tbody tr, tfoot tr', table).forEach(tr => [...tr.cells].forEach((td, i) => { if (!td.dataset.l) td.dataset.l = heads[i] || ''; }));
}

/* PART 1: 4 pillars, 5 steps, light guide */
$('#pillars').innerHTML = PILLARS.map(p => `<div class="pillar ${p.accent}"><b>${esc(p.t)}</b><span>${esc(p.s)}</span></div>`).join('');
$('#procSteps').innerHTML = PROCESS_STEPS.map(st => `
  <li class="proc-step">
    <div class="step-badge ${st.color}"><b>${esc(st.num)}</b><span>${esc(st.time)}</span></div>
    <div><h3>${esc(st.title)}</h3><p>${esc(st.body)}</p></div>
  </li>`).join('');
$('#lightGuide').innerHTML = LIGHT_GUIDE.map(g => `
  <div class="lg-card">
    <div class="lg-head"><i class="dot ${g.led}" aria-hidden="true"></i><span>${esc(g.title)}</span></div>
    <p>${esc(g.desc)}</p>
  </div>`).join('');

/* sensor logic truth table */
$('#truth').innerHTML = `<div class="trow head" role="row"><span role="columnheader"></span><span role="columnheader">Reed Door</span><span role="columnheader">INA219</span><span role="columnheader">Timer</span><span class="st" role="columnheader">State & Action</span></div>` +
  SENSOR_TRUTH.map(r => `<div class="trow" role="row"><span role="cell"><i class="dot ${r.led}" title="${r.led}"></i></span><span role="cell">${esc(r.door)}</span><span role="cell">${esc(r.amps)}</span><span role="cell">${esc(r.timer)}</span><span class="st" role="cell"><b>${esc(r.status)}</b><span>${esc(r.note)}</span></span></div>`).join('');

/* live locker state diagram */
const NODES = {
  free: { x: 20, y: 18, t: 'Free', s: ['0.0 A · door shut,', 'Green light'], col: 'var(--free)' },
  open: { x: 370, y: 18, t: 'Open', s: ['Check-in / pickup,', 'Amber light'], col: 'var(--open)' },
  charging: { x: 370, y: 185, t: 'Busy / Charging', s: ['> 0.3 A · locked,', '2-hr timer · Red'], col: 'var(--busy)' },
  ready: { x: 20, y: 185, t: 'Ready (100% Full)', s: ['INA219 drop < 0.2 A,', 'Help Desk READY'], col: 'var(--busy)' },
  overdue: { x: 195, y: 332, t: 'Overdue (> 2 Hr)', s: ['Charge MOSFET OFF,', 'Amber blink · alert'], col: 'var(--open)' }
};
function drawState() {
  const W = 250, H = 104;
  const node = (k, n) => `<g class="node" data-k="${k}" transform="translate(${n.x},${n.y})"><rect class="ping" width="${W}" height="${H}" rx="12"/><rect width="${W}" height="${H}" rx="12"/><circle cx="24" cy="30" r="8" fill="${n.col}"/><text class="t" x="40" y="38">${n.t}</text><text class="s" x="20" y="68">${n.s[0]}</text><text class="s" x="20" y="88">${n.s[1]}</text></g>`;
  const lab = (x, y, t) => { const w = t.length * 7.2 + 14; return `<rect class="elab-bg" x="${x - w / 2}" y="${y - 14}" width="${w}" height="20" rx="5"/><text class="elab" x="${x}" y="${y}" text-anchor="middle">${t}</text>`; };
  let s = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--ink2)"/></marker></defs>`;
  s += `<path class="edge" d="M272,56 L366,56" marker-end="url(#ah)"/>` + lab(319, 46, 'touch finger');
  s += `<path class="edge" d="M366,88 L272,88" marker-end="url(#ah)"/>` + lab(319, 108, 'Done + 0.0 A');
  s += `<path class="edge" d="M495,124 L495,181" marker-end="url(#ah)"/>` + lab(528, 156, 'plug & shut');
  s += `<path class="edge" d="M368,236 L274,236" marker-end="url(#ah)"/>` + lab(321, 224, '100% full');
  s += `<path class="edge" d="M470,291 L410,330" marker-end="url(#ah)"/>` + lab(488, 322, '2 hrs hit');
  s += `<path class="edge" d="M145,183 L145,126" marker-end="url(#ah)"/>` + lab(145, 158, 'pickup');
  s += `<path class="edge" d="M265,330 L390,126" stroke-dasharray="5 5" marker-end="url(#ah)"/>` + lab(295, 286, 'finger + Green');
  s += Object.entries(NODES).map(([k, n]) => node(k, n)).join('');
  $('#stateSvg').innerHTML = s;
}
drawState();
$('#watchBtns').innerHTML = [1, 2, 3, 4, 5, 6].map(n => `<button type="button" data-w="${n - 1}" aria-pressed="${n === 1}" aria-label="Watch locker ${n}">${n}</button>`).join('');
$('#watchBtns').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.watch = +b.dataset.w; emit(); });

/* what-if list */
$('#qa').innerHTML = SCENARIOS.map(sc => `<details data-id="${sc.id}"><summary>${esc(sc.q)}</summary><div class="ans"><ol>${sc.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><button class="btn small" type="button" data-play="${sc.id}">Play it on the model</button></div></details>`).join('');
$('#qa').addEventListener('click', e => { const b = e.target.closest('[data-play]'); if (b) playScenario(b.dataset.play); });

/* power numbers + bars */
const totW = LOADS.reduce((a, l) => a + l[1], 0);
const logicW = LOADS.filter(l => l[2] && !l[0].startsWith('One Solenoid')).reduce((a, l) => a + l[1], 0);
$('#kTot').textContent = '≈' + Math.round(totW / 10) * 10 + ' W';
$('#kLog').textContent = '≈' + logicW.toFixed(1) + ' W';
const RUN = '≈' + ((12 * 7 * 0.65) / (logicW / 0.85)).toFixed(0) + ' h';
$('#kRun').textContent = RUN;
$('#heroRun').textContent = RUN + ' on battery';
const maxW = Math.max(...LOADS.map(l => l[1]));
$('#bars').innerHTML = LOADS.map(l => `<div class="brow" role="row" title="${esc(l[0])}: ${l[1]} W, ${l[2] ? 'Rail B (Mini-UPS battery)' : 'Rail A (charging)'}"><span role="cell">${esc(l[0])}</span><span class="track" role="cell" aria-hidden="true"><span class="fill ${l[2] ? 'b' : ''}" style="display:block;width:${Math.max(1.5, l[1] / maxW * 100)}%"></span></span><span class="v" role="cell">${l[1]} W</span></div>`).join('');

/* power chain diagram */
function drawPower() {
  const n = (cls, x, y, w, h, t, s) => `<g class="pn ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/><text class="t" x="${x + 14}" y="${y + 28}">${t}</text><text class="s" x="${x + 14}" y="${y + 50}">${s}</text></g>`;
  const p = (cls, d) => `<path class="pl ${cls}" d="${d}"/><path class="pl ${cls} flow" d="${d}" style="stroke:#fff;stroke-width:2;opacity:.55"/>`;
  const src = S.power.source === 'gen' ? 'Generator (6 m+ outdoors)' : 'Grounded wall outlet';
  let s = '';
  s += p('ac', 'M300,84 L300,122') + p('ac', 'M235,188 L150,234') + p('ac', 'M365,188 L450,234');
  s += `<path class="pl bat" d="M510,192 L510,234"/>`;
  s += p('a', 'M150,304 L150,358') + p('a', 'M150,428 L150,486');
  s += p('b', 'M450,304 L450,358') + p('b', 'M450,428 L450,486');
  s += n('ac', 155, 16, 290, 68, src, 'Weatherproof AC inlet · 230 V');
  s += n('ac', 155, 122, 290, 66, '30 mA RCCB + Breaker + Surge', 'Voltage protector in locked bay');
  s += n('bat', 455, 122, 130, 66, '12 V Battery', 'SLA / LiFePO4');
  s += n('a', 18, 234, 264, 70, 'Rail A: 12 V High-Cap PSU', 'Phones & cooling fans');
  s += n('b', 318, 234, 264, 70, 'Rail B: 12 V DC Mini-UPS', 'Zero-drop battery failover');
  s += n('a', 18, 358, 264, 70, '6 Fuses + 45 °C Cutoff', '+ 6 Charge MOSFETs + 6 INA219');
  s += n('b', 318, 358, 264, 70, '12 V → 5 V Buck Converter', 'ESP32, LCD, R307, DS3231, LEDs');
  s += n('a', 18, 486, 264, 70, '24 Fast-Charging USB Ports', 'Pause safely in blackouts');
  s += n('b', 318, 486, 264, 70, '6 Solenoid Locks + Scanner', 'Stay working for hours');
  const svg = $('#powerSvg'); svg.innerHTML = s; svg.classList.toggle('cut', !S.power.on);
  $('#powerCap').textContent = S.power.on
    ? 'Power flows from the source through the 30 mA RCCB, breaker, and voltage protector into both rails.'
    : 'Power cut: Rail A pauses phone charging safely. Rail B Mini-UPS runs from the backup battery so the scanner, 20×4 LCD, and locks stay working.';
  const b = $('#pCut'); b.textContent = S.power.on ? 'Cut the power' : 'Restore power'; b.setAttribute('aria-pressed', !S.power.on);
}
$('#pCut').addEventListener('click', () => {
  S.power.on = !S.power.on;
  setLcd(S.power.on ? idleLcd() : ['POWER OUTAGE!', 'Charging paused', 'Battery: Locks OK', 'Touch finger to get'], S.power.on ? 'normal' : 'warn');
});

/* safety */
$('#safetyList').innerHTML = SAFETY.map(g => `<div class="sgroup"><h3>${esc(g.g)}</h3><ul>${g.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul><button class="linkbtn" type="button" data-part="${g.part}">Show on model</button></div>`).join('');
$('#safetyList').addEventListener('click', e => { const b = e.target.closest('[data-part]'); if (b) showOnModel(b.dataset.part); });

/* earthing explained */
function drawEarth() {
  const panel = kind => {
    const bad = kind === 'bad', good = kind === 'good', ok = kind === 'ok';
    const flow = (d, c) => `<path class="ew ${c} run" d="${d}"/>`;
    let s = `<line class="floor" x1="0" y1="226" x2="340" y2="226"/>`;
    s += `<rect class="cab ${bad ? 'live' : ''}" x="150" y="26" width="110" height="194" rx="5"/>`;
    s += `<path class="ew l ${good ? 'dead' : ''}" d="M66,52 H226 V118"/><path class="ew n ${good ? 'dead' : ''}" d="M66,74 H190 V118"/>`;
    if (ok) s += flow('M66,52 H226 V118', 'white') + flow('M190,118 V74 H66', 'white');
    s += `<rect class="bx" x="172" y="118" width="70" height="42" rx="5"/><text x="207" y="144" text-anchor="middle">Supply</text>`;
    s += `<rect class="bx" x="8" y="34" width="58" height="58" rx="5"/><text x="37" y="68" text-anchor="middle">230 V</text>`;
    if (!bad) s += `<path class="ew e0" d="M150,200 H37 V92"/><path class="ew e1" d="M150,200 H37 V92"/><text class="m" x="94" y="191" text-anchor="middle">earth wire</text>`;
    else s += `<text class="m" x="84" y="191" text-anchor="middle">no earth wire</text>`;
    s += `<rect class="bx ${good ? 'trip' : ''}" x="84" y="40" width="50" height="46" rx="5"/><text class="${bad ? 'xs' : ''}" x="109" y="${good ? 60 : 68}" text-anchor="middle">${bad ? 'Breaker' : 'RCCB'}</text>`;
    if (good) s += `<text class="m b" x="109" y="78" text-anchor="middle">OFF</text>`;
    s += `<g class="man ${bad ? 'hurt' : ''}"><circle cx="300" cy="104" r="11"/><path d="M300,117 V172 M300,172 L288,224 M300,172 L312,224 M300,130 L262,142 M300,130 L314,158"/></g>`;
    if (!ok) s += `<path class="zap" d="M226,96 l8,-7 l5,12 l7,-12 l5,11 l8,-5"/><circle class="hot" cx="260" cy="95" r="6"/>`;
    if (bad) s += flow('M260,95 V142 L300,130 V172 L312,224', 'shock');
    if (good) s += flow('M260,95 V200 H37 V92', 'shock');
    return `<svg viewBox="0 18 340 212" aria-hidden="true">${s}</svg>`;
  };
  const P = [
    ['ok', 'Normal day', 'Current goes out on live and comes back on neutral. The earth wire carries nothing.'],
    ['bad', 'Fault, no earth wire', 'A worn live wire touches the steel. Nothing trips. The current waits for a person to touch a door handle and flows through them to the floor.'],
    ['good', 'Fault, with earth + 30 mA RCCB', 'The current takes the earth bonding wire. The 30 mA RCCB detects missing neutral return current and trips in milliseconds.']
  ];
  $('#earthFigs').innerHTML = P.map(([k, t, d]) => `<figure><h4>${t}</h4>${panel(k)}<figcaption>${d}</figcaption></figure>`).join('');
}
drawEarth();
$('#earthPlay').addEventListener('click', () => playScenario('fault'));

/* Wiring + PART 2 Hardware Overview / BOM + Protocol + Storage + Comparison tables */
$('#wireT tbody').innerHTML = WIRES.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td class="n">${r[2]} m</td><td class="n">${esc(r[3])}</td><td class="n">${esc(r[4])}</td><td>${esc(r[5])}</td></tr>`).join('');
labelCells($('#wireT'));

let total = 0; const groups = {};
BOM.forEach(r => {
  const sub = r[3] * r[4];
  total += sub;
  (groups[r[6]] ||= { items: [], sum: 0 });
  groups[r[6]].items.push(r);
  groups[r[6]].sum += sub;
});
$('#bomT tbody').innerHTML = Object.entries(groups).map(([g, o]) =>
  `<tr class="grp"><td colspan="4">${esc(g)}</td><td class="n">${o.sum.toLocaleString('en-PH')}</td></tr>` +
  o.items.map(r => {
    const sub = r[3] * r[4];
    return `<tr><td><button type="button" class="comp-link" data-part="${esc(r[7])}">${esc(r[0])}</button></td><td class="n">${esc(r[2])}</td><td>${esc(r[1])}</td><td class="n">${r[4].toLocaleString('en-PH')}</td><td class="n">${sub.toLocaleString('en-PH')}</td></tr>`;
  }).join('')
).join('');
labelCells($('#bomT'));
$('#bomT').addEventListener('click', e => { const b = e.target.closest('[data-part]'); if (b) showOnModel(b.dataset.part); });
$('#tot').textContent = peso(total);
$('#totTop').textContent = peso(Math.round(total / 1000) * 1000);

const gs = Object.entries(groups).sort((a, b) => b[1].sum - a[1].sum), gmax = gs[0][1].sum;
$('#money').innerHTML = gs.map(([g, o]) => `<div class="brow" role="row" title="${esc(g)}: ${peso(o.sum)} (${Math.round(o.sum / total * 100)} %)"><span role="cell">${esc(g)}</span><span class="track" role="cell" aria-hidden="true"><span class="fill" style="display:block;width:${o.sum / gmax * 100}%"></span></span><span class="v" role="cell">${Math.round(o.sum / total * 100)} %</span></div>`).join('');

$('#protoT tbody').innerHTML = PROTOCOL.map(r => `<tr><td>${esc(r[0])}</td><td><code>${esc(r[1])}</code></td><td>${esc(r[2])}</td></tr>`).join('');
labelCells($('#protoT'));
$('#dbT tbody').innerHTML = DBTABLES.map(r => `<tr><td><code>${esc(r[0])}</code></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('');
labelCells($('#dbT'));
$('#impT').innerHTML = IMP.map(r => `<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td></tr>`).join('');
labelCells($('#impT').closest('table'));

/* roadmap with saved ticks */
const RKEY = 'bantaycharge-road-v3';
let ticks = {}; try { ticks = JSON.parse(localStorage.getItem(RKEY) || '{}'); } catch { ticks = {}; }
function drawRoad() {
  $('#road').innerHTML = ROADMAP.map((ph, p) => {
    const done = ph.tasks.filter((_, t) => ticks[p + '.' + t]).length;
    return `<li><h3>${esc(ph.t)}</h3><p class="done"><b>Done when:</b> ${esc(ph.done)}</p><p class="prog">${done} of ${ph.tasks.length} tasks done</p><ul>${ph.tasks.map((t, k) => `<li><label><input type="checkbox" data-k="${p}.${k}" ${ticks[p + '.' + k] ? 'checked' : ''}><span>${esc(t)}</span></label></li>`).join('')}</ul></li>`;
  }).join('');
}
drawRoad();
$('#road').addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; ticks[k] = e.target.checked; try { localStorage.setItem(RKEY, JSON.stringify(ticks)); } catch { } drawRoad(); $(`#road [data-k="${k}"]`)?.focus(); });

/* ergonomics side view */
const ergo = $('#ergoSvg');
function drawErgo() {
  const Wd = ergo.clientWidth, H = ergo.clientHeight; if (!Wd || !H) return;
  const pad = 30, sc = (H - pad * 2) / 190, Y = v => H - pad - v * sc, cx = Wd * 0.56, cw = 45 * sc, fs = Wd < 420 ? 11.5 : 13.5;
  let s = `<line x1="0" y1="${Y(0)}" x2="${Wd}" y2="${Y(0)}" style="stroke:var(--ink2)"/>`;
  s += `<rect x="${cx}" y="${Y(180)}" width="${cw}" height="${180 * sc}" style="fill:var(--sheet);stroke:var(--ink2)"/>`;
  [[55, 145, 'color-mix(in srgb, var(--signal) 22%, transparent)'], [8, 55, 'color-mix(in srgb, var(--ink) 16%, transparent)'], [145, 180, 'var(--signal)']].forEach(z => { s += `<rect x="${cx}" y="${Y(z[1])}" width="${cw}" height="${(z[1] - z[0]) * sc}" style="fill:${z[2]}"/>`; });
  [[130, '20×4 LCD 130 cm'], [113, 'Fingerprint 113 cm'], [96, 'Blue/Green 96 cm'], [70, 'Lower lockers 55–85 cm']].forEach((m) => {
    const y = Y(m[0]);
    s += `<line x1="${cx - 6}" y1="${y}" x2="${cx + cw + 8}" y2="${y}" style="stroke:var(--ink)" stroke-dasharray="3 3"/><circle cx="${cx - 6}" cy="${y}" r="4" style="fill:var(--signal)"/><text x="${cx + cw + 12}" y="${y + 4}" font-size="${fs}" style="fill:var(--ink);font-family:var(--body)">${m[1]}</text>`;
  });
  const person = (x, h, lab) => { const hy = Y(h), hr = h * 0.065 * sc; return `<g style="fill:var(--ink2)"><circle cx="${x}" cy="${hy + hr}" r="${hr}"/><rect x="${x - hr * 0.9}" y="${hy + hr * 2.1}" width="${hr * 1.8}" height="${h * 0.42 * sc}" rx="${hr * 0.6}"/><rect x="${x - hr * 0.75}" y="${Y(h * 0.47)}" width="${hr * 1.5}" height="${h * 0.47 * sc}" rx="3"/></g><text x="${x}" y="${Y(0) + 18}" text-anchor="middle" font-size="${fs}" style="fill:var(--ink2);font-family:var(--body)">${lab}</text>`; };
  s += person(Wd * 0.1, 163, '163 cm') + person(Wd * 0.24, 151, '151 cm') + person(Wd * 0.38, 120, 'Seated');
  s += `<rect x="0" y="${Y(120)}" width="${cx - 10}" height="${80 * sc}" style="fill:color-mix(in srgb, var(--railB) 10%, transparent)"/><text x="4" y="${Y(120) + 16}" font-size="${fs}" style="fill:var(--railB);font-family:var(--body);font-weight:700">Wheelchair reach ≈ 40–120 cm</text>`;
  ergo.setAttribute('viewBox', `0 0 ${Wd} ${H}`); ergo.innerHTML = s;
}
new ResizeObserver(drawErgo).observe(ergo);

/* ================================================================
   Explorer: tabs, toolbar, HUD, part inspector
   ================================================================ */
const tabs = { tour: $('#tab-tour'), part: $('#tab-part'), sim: $('#tab-sim') };
function showTab(name) {
  Object.entries(tabs).forEach(([k, b]) => { b.setAttribute('aria-selected', k === name); $('#' + b.getAttribute('aria-controls')).hidden = k !== name; });
}
Object.entries(tabs).forEach(([k, b]) => b.addEventListener('click', () => showTab(k)));
$('.tabs').addEventListener('keydown', e => {
  const keys = Object.keys(tabs), cur = keys.findIndex(k => tabs[k].getAttribute('aria-selected') === 'true');
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = keys[(cur + (e.key === 'ArrowRight' ? 1 : keys.length - 1)) % keys.length]; showTab(n); tabs[n].focus(); }
});

const ui = { xray: false, wires: false, labels: false };
function setToggle(name, on) {
  ui[name] = on;
  const id = { xray: '#tXray', wires: '#tWires', labels: '#tLabels' }[name];
  $(id).setAttribute('aria-pressed', on);
  if (name === 'xray') fx.setXray(on);
  if (name === 'wires') { fx.setWires(on); $('#wireLegend').hidden = !on; }
  if (name === 'labels') fx.setLabels(on);
}
$('#tXray').addEventListener('click', () => setToggle('xray', !ui.xray));
$('#tWires').addEventListener('click', () => { setToggle('wires', !ui.wires); if (ui.wires && !ui.xray) setToggle('xray', true); });
$('#tLabels').addEventListener('click', () => setToggle('labels', !ui.labels));
$('#tDoors').addEventListener('click', () => { S.allOpen = !S.allOpen; emit(); });
$('#tPower').addEventListener('click', () => {
  S.power.on = !S.power.on;
  setLcd(S.power.on ? idleLcd() : ['POWER OUTAGE!', 'Charging paused', 'Battery: Locks OK', 'Touch finger to get'], S.power.on ? 'normal' : 'warn');
});
$$('[data-src]').forEach(b => b.addEventListener('click', () => { S.power.source = b.dataset.src; fx.setSource(b.dataset.src); emit(); }));
$('#tReset').addEventListener('click', () => fullReset(true));
$$('[data-view]').forEach(b => b.addEventListener('click', () => {
  const v = b.dataset.view;
  if (v === 'lockerClose') { fx.peek(0, true); fx.view('lockerClose', 0); return; }
  if (v === 'spine' && !ui.xray) setToggle('xray', true);
  fx.view(v);
}));
$('#wireLegend').innerHTML = Object.keys(WIRE_COLORS).map(k => `<span><i style="background:${WIRE_COLORS[k]}"></i>${WIRE_NAMES[k]}</span>`).join('') + '<span><i class="pe"></i>Earth bonding (fault path only)</span><span>Moving stripes = active current</span>';

function fullReset(view) {
  stopScenario();
  resetAll(); fx.reset();
  ['xray', 'wires', 'labels'].forEach(k => setToggle(k, false));
  phase = 'idle'; cur = null; renderSim();
  if (view) fx.view('overview');
}

const hud = $('#hud');
function drawHud() {
  const src = S.power.source === 'gen' ? 'Generator' : 'Wall outlet';
  let h = S.power.on
    ? `<span class="chip"><i style="color:var(--free)"></i>${src}: power on</span>`
    : `<span class="chip cut"><i style="color:var(--open)"></i>Blackout: Rail B battery ${RUN} <button type="button" id="hudRestore">Restore</button></span>`;
  if (S.thermalCut) h += `<span class="chip cut"><i style="color:var(--open)"></i>45 °C Thermal Cutoff</span>`;
  if (S.alarm) h += `<span class="chip cut"><i style="background:var(--busy);color:var(--busy)"></i>Forced-Entry Alarm</span>`;
  hud.innerHTML = h;
  $('#hudRestore')?.addEventListener('click', () => { S.power.on = true; setLcd(idleLcd(), 'normal'); });
  $('#tPower').setAttribute('aria-pressed', !S.power.on);
  $('#tPower').textContent = S.power.on ? 'Cut power' : 'Restore power';
  $('#tDoors').setAttribute('aria-pressed', S.allOpen);
  $$('[data-src]').forEach(b => b.setAttribute('aria-checked', b.dataset.src === S.power.source));
}

/* part inspector */
const PART_ACTIONS = {
  ina219: ['Play: Forgotten-Phone Safety Check', () => playScenario('forgotten')],
  mux: ['Play: Early 100% Full-Charge Alert', () => playScenario('earlyFull')],
  mosfet: ['Play: 2-Hour Overdue Auto-Cutoff', () => playScenario('overdue')],
  rtc: ['Play: 2-Hour Overdue Auto-Cutoff', () => playScenario('overdue')],
  btnBlue: ['Play: Wet-Hand Physical Buttons', () => playScenario('wetHands')],
  btnGreen: ['Play: Forgotten-Phone Safety Check', () => playScenario('forgotten')],
  finger: ['Play: End-of-Evacuation Privacy Reset', () => playScenario('end')],
  lcd: ['Play: 1-Locker-per-Tent Limit', () => playScenario('secondLocker')],
  helpdesk: ['Play: Early 100% Full-Charge Alert', () => playScenario('earlyFull')],
  generator: ['Show wiring & power flow', () => { setToggle('wires', true); setToggle('xray', true); fx.view('power'); }],
  cord: ['Show wiring & power flow', () => { setToggle('wires', true); setToggle('xray', true); fx.view('power'); }],
  outlet: ['Show wiring & power flow', () => { setToggle('wires', true); setToggle('xray', true); fx.view('power'); }],
  rcd: ['Play: Live-Wire Fault + 30 mA RCCB', () => playScenario('fault')],
  earth: ['Play: Live-Wire Fault + 30 mA RCCB', () => playScenario('fault')],
  bond: ['Play: Live-Wire Fault + 30 mA RCCB', () => playScenario('fault')],
  breaker: ['Play: Live-Wire Fault + 30 mA RCCB', () => playScenario('fault')],
  battery: ['Play: Power Outage Backup', () => playScenario('outage')],
  psuB: ['Play: Power Outage Backup', () => playScenario('outage')],
  psuA: ['Play: Power Outage Backup', () => playScenario('outage')],
  buck: ['Play: Power Outage Backup', () => playScenario('outage')],
  lock: ['Play: Forced-Entry Alarm', () => playScenario('forced')],
  reed: ['Play: Door Left Open', () => playScenario('open')],
  strike: ['Play: Forced-Entry Alarm', () => playScenario('forced')],
  fan: ['Play: >45 °C Thermal Cutoff', () => playScenario('heat')],
  buzzer: ['Play: Forgotten-Phone Safety Check', () => playScenario('forgotten')],
  esp: ['Inspect Rear Spine Electronics', () => { setToggle('xray', true); setToggle('labels', true); fx.view('spine'); }],
  mcp: ['Inspect Rear Spine Electronics', () => { setToggle('xray', true); setToggle('labels', true); fx.view('spine'); }],
  sd: ['Play: End-of-Evacuation Privacy Reset', () => playScenario('end')]
};

function showPart(key) {
  const p = PARTS[key]; if (!p) return;
  const act = PART_ACTIONS[key];
  $('#partInfo').innerHTML = `<h3>${esc(p.n)}</h3><p>${esc(p.d)}</p><dl class="pdl"><dt>Spec</dt><dd>${esc(p.s)}</dd><dt>Wiring</dt><dd>${esc(p.w)}</dd><dt>Est. PH</dt><dd>${esc(p.p)}</dd></dl><div class="related"><button class="btn small" type="button" id="pZoom">Zoom to it</button>${act ? `<button class="btn small primary" type="button" id="pAct">${esc(act[0])}</button>` : ''}</div>`;
  $('#pZoom').addEventListener('click', () => fx.focusKey(key));
  act && $('#pAct').addEventListener('click', act[1]);
  showTab('part');
}

function showOnModel(key) {
  $('#explore').scrollIntoView({ behavior: smooth, block: 'start' });
  if (['psuA', 'psuB', 'battery', 'breaker', 'fuse', 'buck', 'rcd', 'earth'].includes(key)) fx.setBay(true);
  if (['esp', 'mcp', 'rtc', 'mux', 'mosfet', 'sd'].includes(key)) { setToggle('xray', true); fx.view('spine'); }
  else if (['generator', 'cord', 'outlet'].includes(key)) fx.view('power');
  else if (key === 'fan') fx.view('back');
  else if (key === 'queue') fx.view('safety');
  else if (key === 'helpdesk') fx.view('helpdesk');
  else if (['ina219', 'charger', 'cables', 'lock', 'reed'].includes(key)) { fx.peek(0, true); fx.view('lockerClose', 0); }
  else setTimeout(() => fx.focusKey(key), 60);
  fx.highlight(key); showPart(key);
}

/* hover tooltip */
const tip = $('#tip'), viewerEl = $('#viewer');
function onHover(key, e) {
  if (!key || !e) { tip.hidden = true; return; }
  const r = viewerEl.getBoundingClientRect();
  tip.textContent = PARTS[key]?.n || key; tip.hidden = false;
  tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px';
}

/* ================================================================
   Guided Tour (14 steps covering PART 1 & PART 2)
   ================================================================ */
let tourI = 0, tourTok = 0;
function drawTour() {
  const st = TOUR[tourI];
  $('#pane-tour').innerHTML = `<div class="tour-top"><span>Step ${tourI + 1} of ${TOUR.length}</span><span>${Math.round((tourI + 1) / TOUR.length * 100)} %</span></div>
  <div class="tour-bar">${TOUR.map((_, i) => `<button type="button" aria-label="Go to step ${i + 1}: ${esc(TOUR[i].t)}" class="${i < tourI ? 'done' : i === tourI ? 'on' : ''}" data-go="${i}"></button>`).join('')}</div>
  <div class="tour-step"><h3>${esc(st.t)}</h3><p>${esc(st.b)}</p></div>
  <div class="tour-nav"><button class="btn small" type="button" id="tPrev" ${tourI === 0 ? 'disabled' : ''}>Back</button><button class="btn small primary" type="button" id="tNext">${tourI === TOUR.length - 1 ? 'Finish' : tourI === 0 ? 'Start' : 'Next'}</button><button class="btn small" type="button" id="tReplay">Replay step</button></div>`;
  $('#tPrev').onclick = () => goTour(tourI - 1);
  $('#tNext').onclick = () => tourI === TOUR.length - 1 ? (fullReset(true), goTour(0, false)) : goTour(tourI + 1);
  $('#tReplay').onclick = () => goTour(tourI);
  $$('[data-go]', $('#pane-tour')).forEach(b => b.onclick = () => goTour(+b.dataset.go));
}

function base() {
  S.alarm = false; S.allOpen = false; S.power.on = true; S.thermalCut = false;
  S.lockers.forEach(l => { l.alarm = false; l.warn = false; l.unlocking = false; l.hot = false; });
}
const L = i => S.lockers[i];
function occupy(i, tent, phones = 3) {
  Object.assign(L(i), { st: 'occ', tent, door: false, phones, amps: +(phones * 0.65).toFixed(1), chargeOn: true, full: false, overdue: false, minsLeft: 118, warn: false, alarm: false });
}
function freeL(i) {
  Object.assign(L(i), { st: 'free', tent: '', door: false, phones: 0, amps: 0, chargeOn: true, full: false, overdue: false, minsLeft: 120, warn: false, alarm: false });
  clearAlertForLocker(i + 1);
}
async function pulseOpen(i) { L(i).unlocking = true; emit(); await wait(280); L(i).door = true; emit(); await wait(450); L(i).unlocking = false; emit(); }

const ACTS = {
  async reset() { fullReset(false); },
  async step1Enroll(tok) {
    base(); setToggle('labels', false);
    fx.wifiPulse();
    setLcd(['TENT 12 - SIGN UP', 'Place Finger Now', 'Optional: +1 Backup', 'No cards or codes!'], 'enroll');
    addAlert('info', 'ENROLLING: Tent 12...');
    await wait(1100); if (tok !== tourTok) return;
    await fx.scanFinger(true); if (tok !== tourTok) return;
    addAlert('ready', 'REGISTERED: Tent 12 (OK)');
    setLcd(['TENT 12 REGISTERED!', 'Stored on sensor', 'Touch finger anytime', 'to charge 4 phones'], 'ok');
  },
  async labelsKiosk() { base(); setToggle('labels', true); setToggle('xray', false); setToggle('wires', false); emit(); },
  async ledDemo() {
    base(); setToggle('labels', false);
    freeL(0); occupy(1, 'Tent 4', 3); occupy(2, 'Tent 12', 4);
    Object.assign(L(2), { overdue: true, chargeOn: false, amps: 0, minsLeft: 0 });
    freeL(3); occupy(4, 'Tent 8', 2); L(4).door = true; freeL(5);
    addAlert('overdue', 'OVERDUE: Locker 3 — Tent 12');
    setLcd(idleLcd(), 'normal');
  },
  async step2Charge(tok) {
    base(); S.watch = 2;
    setLcd(['TENT 12 RECOGNIZED', 'Opening Locker 3...', 'Plug up to 4 phones', 'and close the door'], 'ok');
    await fx.scanFinger(true); if (tok !== tourTok) return;
    await pulseOpen(2); if (tok !== tourTok) return;
    Object.assign(L(2), { st: 'occ', tent: 'Tent 12', phones: 4, amps: 2.6, minsLeft: 120 }); emit();
    await wait(1400); if (tok !== tourTok) return;
    L(2).door = false; emit();
    setLcd(['LOCKER 3 LOCKED', 'Tent 12: 2.6A flow', '2:00 timer started', 'Light: RED (Busy)'], 'normal');
  },
  async insideLocker() {
    base(); occupy(0, 'Tent 12', 3); S.watch = 0; emit();
    fx.peek(0, true); setToggle('labels', true);
  },
  async step3Forgotten(tok) {
    base(); occupy(2, 'Tent 12', 3); S.watch = 2; emit();
    await fx.scanFinger(true); if (tok !== tourTok) return;
    setLcd(['TENT 12 - LOCKER 3', 'Press BLUE: Check', 'Press GREEN: Done', 'Works w/ wet hands'], 'normal');
    await wait(900); if (tok !== tourTok) return;
    await fx.pressBtn('green'); if (tok !== tourTok) return;
    await pulseOpen(2); if (tok !== tourTok) return;
    L(2).phones = 1; L(2).amps = 0.7; emit();
    await wait(900); if (tok !== tourTok) return;
    L(2).door = false; emit();
    await wait(550); if (tok !== tourTok) return;
    L(2).warn = true; fx.buzz(2.2);
    setLcd(['FORGOTTEN PHONE!', '0.7A still drawing!', 'Unplug phone inside', 'Locker 3 popping!'], 'warn');
    await pulseOpen(2); if (tok !== tourTok) return;
    await wait(1400); if (tok !== tourTok) return;
    L(2).phones = 0; L(2).amps = 0; L(2).warn = false; L(2).door = false; freeL(2); emit();
    setLcd(['LOCKER 3 NOW FREE', '0.0A confirmed', 'Thank you, Tent 12!', 'Light: GREEN (Free)'], 'ok');
  },
  async step4Overdue(tok) {
    base(); occupy(2, 'Tent 12', 3); S.watch = 2; emit();
    await wait(700); if (tok !== tourTok) return;
    L(2).full = true; L(2).amps = 0.1; fx.wifiPulse();
    addAlert('ready', 'READY: Locker 3 — Tent 12');
    setLcd(['LOCKER 3: 100% FULL', 'Early drop detected', 'Help Desk alerted:', 'READY L3 - Tent 12'], 'ok');
    await wait(2400); if (tok !== tourTok) return;
    L(2).overdue = true; L(2).chargeOn = false; L(2).amps = 0; L(2).minsLeft = 0; fx.wifiPulse();
    addAlert('overdue', 'OVERDUE: Locker 3 — Tent 12');
    setLcd(['LOCKER 3 OVERDUE!', '2hr limit reached', 'Charging cut OFF', 'Door stays locked'], 'overdue');
  },
  async step5Close(tok) {
    base(); occupy(0, 'Tent 5', 2); occupy(2, 'Tent 12', 3); emit();
    await wait(800); if (tok !== tourTok) return;
    fx.wifiPulse();
    S.lockers.forEach((_, k) => freeL(k)); S.enrolled = []; S.helpdesk.alerts = [];
    addAlert('info', 'CENTER CLOSED: All templates erased');
    setLcd(['CLOSE CENTER DONE', 'All fingerprints', '& Tent links ERASED', 'Ready for next evac'], 'ok');
  },
  async brains() { base(); setToggle('labels', true); setToggle('xray', true); setToggle('wires', true); emit(); fx.highlight('esp'); },
  async bayWires() { base(); setToggle('labels', true); setToggle('xray', true); setToggle('wires', true); emit(); },
  async outage(tok) {
    base(); setToggle('xray', true); setToggle('wires', true); emit();
    await wait(1300); if (tok !== tourTok) return;
    S.power.on = false;
    setLcd(['POWER OUTAGE!', 'Charging paused', 'Battery: Locks OK', 'No phone trapped!'], 'warn');
  },
  async earth(tok) {
    base(); setToggle('wires', false); setToggle('xray', false); setToggle('labels', false); emit();
    await wait(1400); if (tok !== tourTok) return;
    fx.fault('spark'); await wait(1800); if (tok !== tourTok) return;
    fx.fault('earth'); await wait(3000); if (tok !== tourTok) return;
    S.power.on = false; fx.fault('trip');
    setLcd(['30mA RCCB TRIPPED', '230V cut in ms!', 'Battery: Locks OK', 'Safe for evacuees'], 'warn');
    fx.view('din');
  },
  async safety() { base(); setToggle('wires', false); setToggle('xray', false); setToggle('labels', true); emit(); }
};

async function goTour(i, run = true) {
  stopScenario();
  tourI = Math.max(0, Math.min(TOUR.length - 1, i)); drawTour();
  if (!run) return;
  const tok = ++tourTok, st = TOUR[tourI];
  fx.reset(); base();
  if (st.act !== 'ledDemo') { S.lockers.forEach((_, k) => freeL(k)); S.helpdesk.alerts = []; }
  const arg = st.view === 'locker' ? 2 : st.view === 'lockerClose' ? 0 : undefined;
  fx.view(st.view, arg);
  if (st.view === 'bay') fx.setBay(true);
  if (st.view === 'lockerClose') fx.peek(0, true);
  await ACTS[st.act]?.(tok);
  if (st.view === 'lockerClose') fx.peek(0, true);
  if (st.view === 'bay') fx.setBay(true);
}
drawTour();

/* ================================================================
   Interactive Simulator (Steps 1 to 5 + Help Desk Phone + INA219)
   ================================================================ */
let phase = 'idle', cur = null, activeTent = '', busy = false;
const logEl = $('#log');
const log = t => {
  const now = new Date();
  const ts = now.toTimeString().slice(0, 8);
  const li = document.createElement('li');
  li.textContent = `[${ts}] ${t}`;
  logEl.prepend(li);
};
const occ = () => S.lockers.filter(l => l.st === 'occ');
const findTentLocker = tent => S.lockers.find(l => l.st === 'occ' && l.tent === tent);

function renderLcd() {
  const el = $('#lcdBox');
  el.className = 'lcdbox ' + (S.alarm ? 'alarm' : S.lcdMode);
  el.innerHTML = S.lcd.map(r => `<span class="lrow">${esc(String(r || '').padEnd(20, ' ').slice(0, 20))}</span>`).join('');
}

function renderHelpDesk() {
  const alerts = S.helpdesk.alerts;
  const enr = S.enrolled.length;
  $('#hdBox').innerHTML = `
    <div class="hd-head"><span>Help Desk Phone (Offline Wi-Fi)</span><small>${enr} Tent${enr === 1 ? '' : 's'} enrolled</small></div>
    <div class="hd-alerts">${alerts.length
      ? alerts.slice(0, 3).map(a => `<div class="hd-alert ${a.type}">${esc(a.text)}</div>`).join('')
      : '<div class="hd-empty">No alerts. Early 100% READY & 2-hr OVERDUE alerts show here.</div>'}</div>`;
}

function renderTiles() {
  $('#ltiles').innerHTML = S.lockers.map(l => {
    const st = lockerStatus(l);
    const liveAmps = (S.power.on && !S.thermalCut && l.chargeOn) ? l.amps : 0;
    const label = st === 'free' ? 'Free (Green)'
      : st === 'alarm' ? 'FORCED ALARM!'
      : st === 'overdue' ? `${esc(l.tent)} · OVERDUE`
      : st === 'ready' ? `${esc(l.tent)} · 100% READY`
      : st === 'open' ? `${esc(l.tent || 'Locker')} · Open`
      : `${esc(l.tent)} · ${l.minsLeft}m left`;
    return `<button type="button" class="ltile ${st}" data-li="${l.i - 1}" aria-label="Locker ${l.i}: ${label}. Inspect inside"><b>Locker ${l.i} ${l.i >= 5 ? '(Low)' : ''}</b>${label}<br>INA219: ${liveAmps.toFixed(1)} A · ${l.phones} ph</button>`;
  }).join('');
}
$('#ltiles').addEventListener('click', e => {
  const b = e.target.closest('[data-li]'); if (!b) return;
  const i = +b.dataset.li; S.watch = i; emit();
  fx.peek(i, true); fx.view('lockerClose', i);
});

function renderSim() {
  const keep = {
    tent: $('#aTent')?.value,
    pri: $('#aPri')?.checked,
    bkp: $('#aBkp')?.checked,
    sel: $('#aSel')?.value,
    ph: $('#aPhones')?.value
  };
  renderLcd();
  renderHelpDesk();
  renderTiles();
  const dis = busy ? 'disabled' : '';
  let h = '';
  if (phase === 'idle') {
    const full = occ().length === 6;
    h += `<button class="btn primary" type="button" id="aReg" ${dis}>Step 1: Register Tent # (Help Desk)</button>`;
    if (S.enrolled.length) {
      const selTent = keep.sel && S.enrolled.some(e => e.tent === keep.sel) ? keep.sel : S.enrolled[0].tent;
      const activeL = findTentLocker(selTent);
      h += `<div class="row"><select id="aSel" aria-label="Select enrolled Tent #">${S.enrolled.map(e => {
        const al = findTentLocker(e.tent);
        return `<option value="${esc(e.tent)}" ${e.tent === selTent ? 'selected' : ''}>${esc(e.tent)}${e.priority ? ' (Priority)' : ''}${al ? ` — Locker ${al.i}` : ' — Ready to charge'}</option>`;
      }).join('')}</select></div>`;
      if (!activeL) {
        h += `<button class="btn" type="button" id="aTouchIn" ${full || busy ? 'disabled' : ''}>Step 2: Touch Finger → Charge Phones</button>`;
      } else {
        h += `<button class="btn" type="button" id="aTouchRet" ${dis}>Step 3: Touch Finger → Check / Pick Up</button>`;
        h += `<div class="row">
          <button class="btn small" type="button" id="aSimFull" ${dis || activeL.overdue ? 'disabled' : ''}>Sim 100% Full</button>
          <button class="btn small" type="button" id="aSimOver" ${dis || activeL.overdue ? 'disabled' : ''}>Sim 2-Hr Overdue</button>
        </div>`;
      }
      h += `<button class="btn small danger-btn" type="button" id="aCloseCenter" ${dis}>Step 5: Close Center (Erase All Prints)</button>`;
    }
  } else if (phase === 'enroll') {
    h = `<input type="text" id="aTent" value="Tent ${12 + S.enrolled.length}" placeholder="e.g. Tent 12" aria-label="Tent number" maxlength="16" autocomplete="off">
      <label><input type="checkbox" id="aPri"> Senior, PWD, or pregnant (assigns lower locker 5–6)</label>
      <label><input type="checkbox" id="aBkp" checked> Also enroll 1 backup family member</label>
      <button class="btn primary" type="button" id="aDoEnroll" ${dis}>Tap “Register” on Help Desk & Scan Finger</button>
      <button class="btn" type="button" id="aCancel" ${dis}>Cancel</button>`;
  } else if (phase === 'load') {
    h = `<div class="row"><select id="aPhones" aria-label="Number of family phones">
        <option value="1">1 phone plugged in (0.7 A)</option>
        <option value="2">2 phones plugged in (1.3 A)</option>
        <option value="3" selected>3 phones plugged in (2.0 A)</option>
        <option value="4">4 phones plugged in (2.6 A)</option>
      </select></div>
      <button class="btn primary" type="button" id="aLoadClose" ${dis}>Plug in phones & close Locker ${cur + 1}</button>`;
  } else if (phase === 'choice') {
    h = `<div class="row">
        <button class="btn blue-btn" type="button" id="aBtnBlue" ${dis}>BLUE · Just Checking</button>
        <button class="btn green-btn" type="button" id="aBtnGreen" ${dis}>GREEN · Done Charging</button>
      </div>`;
  } else if (phase === 'checking') {
    h = `<button class="btn primary" type="button" id="aCheckClose" ${dis}>Shut door (keep locked & charging)</button>`;
  } else if (phase === 'done') {
    h = `<button class="btn green-btn" type="button" id="aDoneClean" ${dis}>Unplug all phones & close (0.0 A → Free)</button>
      <button class="btn" type="button" id="aDoneForgot" ${dis}>Leave 1 phone plugged in & close (Test Safety!)</button>`;
  }
  $('#acts').innerHTML = h;
  if (keep.tent != null && $('#aTent')) { $('#aTent').value = keep.tent; $('#aPri').checked = keep.pri; $('#aBkp').checked = keep.bkp; }
  if (keep.ph != null && $('#aPhones')) $('#aPhones').value = keep.ph;
  bindSim();
}

async function act(fn) {
  if (busy) return;
  cap.hidden = true; busy = true; renderSim();
  try { await fn(); } finally { busy = false; renderSim(); }
}

function bindSim() {
  const g = id => document.getElementById(id);
  g('aSel') && (g('aSel').onchange = () => renderSim());
  g('aReg') && (g('aReg').onclick = () => {
    phase = 'enroll';
    setLcd(['HELP DESK SIGN-UP', 'Verify Evac ID Card', 'Enter Tent # on app', 'Zero cards or codes'], 'enroll');
    renderSim(); g('aTent')?.focus();
  });
  g('aCancel') && (g('aCancel').onclick = () => { phase = 'idle'; setLcd(idleLcd(), 'normal'); });

  g('aDoEnroll') && (g('aDoEnroll').onclick = () => {
    const raw = (g('aTent').value || '').trim();
    const tent = raw ? (/^tent\b/i.test(raw) ? raw : 'Tent ' + raw) : 'Tent ' + (12 + S.enrolled.length);
    const priority = g('aPri').checked, backup = g('aBkp').checked;
    if (S.enrolled.some(e => e.tent.toLowerCase() === tent.toLowerCase())) {
      setLcd([`${tent.toUpperCase()} EXISTS`, 'Already enrolled!', 'Touch finger to use', '1 locker per Tent #'], 'warn');
      return;
    }
    act(async () => {
      fx.view('helpdesk'); fx.wifiPulse();
      setLcd([`${tent.toUpperCase()} - SIGN UP`, 'Place Finger Now', backup ? '+1 backup member' : 'Primary Family Head', 'Template on R307'], 'enroll');
      await wait(700);
      fx.view('kiosk');
      await fx.scanFinger(true);
      S.enrolled.push({ tent, priority, backup });
      addAlert('info', `REGISTERED: ${tent}${backup ? ' (+1 backup)' : ''}`);
      log(`Step 1: ${tent} enrolled on R307 chip${priority ? ' (Priority: lower lockers)' : ''}${backup ? ' + backup member' : ''}`);
      setLcd([`${tent.toUpperCase()} ENROLLED!`, 'Stored on R307 chip', 'Walk up anytime &', 'touch finger to use'], 'ok');
      phase = 'idle';
      await wait(1100);
      if (phase === 'idle') setLcd(idleLcd(), 'normal');
    });
  });

  g('aTouchIn') && (g('aTouchIn').onclick = () => {
    const tent = g('aSel').value;
    const rec = S.enrolled.find(e => e.tent === tent);
    act(async () => {
      fx.view('kioskWide');
      setLcd(['SCANNING FINGER...', 'Checking R307 chip', '100% Offline match', ''], 'normal');
      await fx.scanFinger(true);
      const free = S.lockers.filter(l => l.st === 'free');
      const pick = rec?.priority ? [...free].sort((a, b) => b.i - a.i)[0] : free[0];
      cur = pick.i - 1; activeTent = tent; S.watch = cur;
      Object.assign(L(cur), { st: 'occ', tent, phones: 0, amps: 0, chargeOn: true, full: false, overdue: false, minsLeft: 120 });
      setLcd([`${tent.toUpperCase()} -> LOCKER ${cur + 1}`, rec?.priority ? 'Lower locker (Pri)' : 'Locker unlocked!', 'Plug up to 4 phones', 'and close the door'], 'ok');
      log(`Step 2: ${tent} matched (<1 s) → Locker ${cur + 1} popped open${rec?.priority ? ' (lower row priority)' : ''}`);
      fx.view('locker', cur);
      await pulseOpen(cur);
      phase = 'load';
    });
  });

  g('aLoadClose') && (g('aLoadClose').onclick = () => {
    const count = +(g('aPhones')?.value || 3);
    const amps = +(count * 0.65).toFixed(1);
    act(async () => {
      L(cur).phones = count; L(cur).amps = amps; emit();
      fx.view('lockerClose', cur); await wait(500);
      L(cur).door = false; emit();
      log(`Locker ${cur + 1} (${L(cur).tent}): INA219 senses ${amps} A (${count} phone${count > 1 ? 's' : ''}) → locked, Red LED, 2-hr timer started`);
      setLcd([`LOCKER ${cur + 1} CHARGING`, `${L(cur).tent} | ${amps} A flow`, '2:00 timer started', 'Light: RED (Busy)'], 'normal');
      phase = 'idle'; cur = null;
      await wait(1400);
      if (phase === 'idle') setLcd(idleLcd(), 'normal');
    });
  });

  g('aTouchRet') && (g('aTouchRet').onclick = () => {
    const tent = g('aSel').value;
    const l = findTentLocker(tent); if (!l) return;
    act(async () => {
      cur = l.i - 1; S.watch = cur;
      fx.view('kiosk');
      await fx.scanFinger(true);
      setLcd([`${tent.toUpperCase()} -> LOCKER ${l.i}`, 'Press BLUE: Check', 'Press GREEN: Done', 'Wet-hand buttons OK'], 'ok');
      log(`Step 3: ${tent} matched → prompted for BLUE (Just Checking) or GREEN (Done Charging)`);
      phase = 'choice';
    });
  });

  g('aBtnBlue') && (g('aBtnBlue').onclick = () => act(async () => {
    await fx.pressBtn('blue');
    setLcd([`BLUE: JUST CHECKING`, `Locker ${cur + 1} open`, 'Check messages then', 'close to stay locked'], 'normal');
    log(`Locker ${cur + 1}: BLUE (Just Checking) pressed → opens briefly, session stays active`);
    fx.view('locker', cur);
    await pulseOpen(cur);
    phase = 'checking';
  }));

  g('aCheckClose') && (g('aCheckClose').onclick = () => act(async () => {
    L(cur).door = false; emit();
    log(`Locker ${cur + 1}: door shut → remains locked & charging for ${L(cur).tent}`);
    setLcd([`LOCKER ${cur + 1} LOCKED`, `${L(cur).tent} still active`, `${L(cur).minsLeft} mins remaining`, ''], 'normal');
    phase = 'idle'; cur = null;
    await wait(1200);
    if (phase === 'idle') setLcd(idleLcd(), 'normal');
  }));

  g('aBtnGreen') && (g('aBtnGreen').onclick = () => act(async () => {
    await fx.pressBtn('green');
    setLcd([`GREEN: DONE CHARGING`, `Unplug all phones in`, `Locker ${cur + 1} & shut`, 'INA219 will verify'], 'ok');
    log(`Locker ${cur + 1}: GREEN (Done Charging) pressed → door unlocked for pickup`);
    fx.view('lockerClose', cur);
    await pulseOpen(cur);
    phase = 'done';
  }));

  g('aDoneClean') && (g('aDoneClean').onclick = () => act(async () => {
    const tent = L(cur).tent;
    L(cur).phones = 0; L(cur).amps = 0; emit();
    await wait(450);
    L(cur).door = false; freeL(cur); emit();
    log(`Locker ${cur + 1}: 0.0 A confirmed + reed shut → Green (Free), ${tent} session ended`);
    setLcd([`LOCKER ${cur + 1} IS FREE!`, '0.0 A verified clean', `Thank you, ${tent}!`, 'Light: GREEN (Free)'], 'ok');
    phase = 'idle'; cur = null;
    await wait(1400);
    if (phase === 'idle') setLcd(idleLcd(), 'normal');
  }));

  g('aDoneForgot') && (g('aDoneForgot').onclick = () => act(async () => {
    L(cur).phones = 1; L(cur).amps = 0.7; L(cur).chargeOn = true; L(cur).overdue = false; emit();
    L(cur).door = false; emit();
    await wait(550);
    L(cur).warn = true; fx.buzz(2.2);
    log(`Locker ${cur + 1}: FORGOTTEN PHONE! INA219 saw 0.7 A after Done → buzzer beeped & door popped back open`);
    setLcd(['FORGOTTEN PHONE!', '0.7A still drawing!', `Unplug in Locker ${cur + 1}`, 'Popping back open!'], 'warn');
    await pulseOpen(cur);
    L(cur).warn = false; emit();
    // stay in 'done' phase so user can now cleanly unplug & close!
  }));

  g('aSimFull') && (g('aSimFull').onclick = () => {
    const l = findTentLocker(g('aSel').value); if (!l) return;
    act(async () => {
      S.watch = l.i - 1;
      l.full = true; l.amps = 0.1; l.minsLeft = 48;
      fx.view('helpdesk'); fx.wifiPulse();
      addAlert('ready', `READY: Locker ${l.i} — ${l.tent}`);
      log(`Step 4 (Early Full): Locker ${l.i} (${l.tent}) INA219 dropped to 0.1 A → Help Desk alerted READY`);
      setLcd([`LOCKER ${l.i} 100% FULL`, `${l.tent} finished early`, 'Help Desk notified:', `READY L${l.i} - ${l.tent}`], 'ok');
    });
  });

  g('aSimOver') && (g('aSimOver').onclick = () => {
    const l = findTentLocker(g('aSel').value); if (!l) return;
    act(async () => {
      S.watch = l.i - 1;
      l.overdue = true; l.chargeOn = false; l.amps = 0; l.minsLeft = 0;
      fx.view('helpdesk'); fx.wifiPulse();
      addAlert('overdue', `OVERDUE: Locker ${l.i} — ${l.tent}`);
      log(`Step 4 (Overdue): Locker ${l.i} (${l.tent}) hit 2-hr limit → Charge MOSFET OFF, door locked, Amber blinking, Help Desk alerted`);
      setLcd([`LOCKER ${l.i} OVERDUE!`, '2hr limit reached', 'Charging cut OFF', 'Amber blink + alert'], 'overdue');
    });
  });

  g('aCloseCenter') && (g('aCloseCenter').onclick = () => act(async () => {
    fx.view('helpdesk'); fx.wifiPulse();
    await wait(600);
    S.lockers.forEach((_, k) => freeL(k));
    S.enrolled = []; S.helpdesk.alerts = [];
    addAlert('info', 'CENTER CLOSED: All templates erased');
    log('Step 5 (Close Center): R307 fingerprint flash & Tent # links permanently erased');
    setLcd(['CLOSE CENTER DONE', 'All fingerprints &', 'Tent # links ERASED', 'Station is clean'], 'ok');
    phase = 'idle'; cur = null;
    await wait(1600);
    if (phase === 'idle') setLcd(idleLcd(), 'normal');
  }));
}

/* ================================================================
   Playable "What if…" Scenarios (12 scenarios)
   ================================================================ */
let scenTok = 0;
const cap = $('#caption');
function stopScenario() { scenTok++; cap.hidden = true; fx.fault(''); }
function drawCaption(sc, step) {
  const end = step >= sc.steps.length;
  cap.hidden = false; cap.classList.toggle('end', end);
  cap.innerHTML = `<h4>${esc(sc.q)}${end ? '' : `<small>${step + 1} of ${sc.steps.length}</small>`}</h4><ol>${sc.steps.map((s, i) => `<li class="${i < step ? 'done' : i === step ? 'on' : ''}">${esc(s)}</li>`).join('')}</ol><div class="cap-actions"><button type="button" id="capStop">${end ? 'Close' : 'Stop'}</button><button type="button" id="capAgain">Play again</button></div>`;
  $('#capStop').onclick = () => stopScenario();
  $('#capAgain').onclick = () => playScenario(sc.id);
}
function ensureOcc(pref, tent, phones = 3) {
  let i = S.lockers.findIndex(l => l.st === 'occ' && !l.door);
  if (i < 0) { i = pref; occupy(i, tent, phones); emit(); }
  return i;
}

const PLAY = {
  async forgotten(c) {
    const i = ensureOcc(2, 'Tent 12', 3); S.watch = i;
    c.step(0); fx.view('kioskWide'); await fx.scanFinger(true); if (!c.alive()) return;
    await fx.pressBtn('green'); if (!c.alive()) return;
    await pulseOpen(i); fx.view('lockerClose', i); await c.wait(800);
    c.step(1); L(i).phones = 1; L(i).amps = 0.7; emit(); await c.wait(700); L(i).door = false; emit(); await c.wait(700);
    c.step(2); setLcd(['CHECKING INA219...', '0.7 A STILL ACTIVE!', 'Phone left inside!', ''], 'warn'); await c.wait(1100);
    c.step(3); L(i).warn = true; fx.buzz(2.4); setLcd(['FORGOTTEN PHONE!', 'BEEP! Popping open', `Unplug in Locker ${i + 1}`, ''], 'warn');
    log(`Locker ${i + 1}: INA219 detected 0.7 A after Done → buzzer beeped & door popped open`);
    await pulseOpen(i); await c.wait(2200);
    c.step(4); L(i).phones = 0; L(i).amps = 0; L(i).warn = false; L(i).door = false; freeL(i); emit();
    setLcd([`LOCKER ${i + 1} FREE!`, '0.0 A verified', 'Light: GREEN (Free)', ''], 'ok');
    log(`Locker ${i + 1}: last phone removed → 0.0 A → Green (Free)`);
  },
  async earlyFull(c) {
    const i = ensureOcc(2, 'Tent 12', 4); S.watch = i;
    c.step(0); fx.peek(i, true); fx.view('lockerClose', i); setLcd([`LOCKER ${i + 1}: CHARGING`, 'Tent 12 | 2.6 A', '65 min elapsed', ''], 'normal'); await c.wait(1600);
    c.step(1); L(i).full = true; L(i).amps = 0.1; emit(); setLcd([`LOCKER ${i + 1}: 100% FULL`, 'INA219 dropped 0.1A', 'Sending Help Desk', 'READY alert...'], 'ok'); await c.wait(1800);
    c.step(2); fx.peek(i, false); fx.view('helpdesk'); fx.wifiPulse();
    addAlert('ready', `READY: Locker ${i + 1} — Tent 12`);
    log(`Help Desk phone: READY: Locker ${i + 1} — Tent 12`);
    await c.wait(2200);
    c.step(3); await c.wait(1400);
  },
  async overdue(c) {
    const i = ensureOcc(2, 'Tent 12', 3); S.watch = i;
    c.step(0); fx.view('lockers'); setLcd([`LOCKER ${i + 1}: 2:00 HIT`, 'Tent 12 time up!', 'Cutting charge...', ''], 'overdue'); await c.wait(1300);
    c.step(1); L(i).overdue = true; L(i).chargeOn = false; L(i).amps = 0; L(i).minsLeft = 0; emit();
    log(`Locker ${i + 1}: Charging MOSFET switched OFF; solenoid stays safely locked`); await c.wait(1700);
    c.step(2); setLcd([`LOCKER ${i + 1} OVERDUE`, 'Charge power OFF', 'Door safely locked', 'Light: AMBER BLINK'], 'overdue'); await c.wait(1700);
    c.step(3); fx.view('helpdesk'); fx.wifiPulse();
    addAlert('overdue', `OVERDUE: Locker ${i + 1} — Tent 12`);
    log(`Help Desk phone: OVERDUE: Locker ${i + 1} — Tent 12`);
    await c.wait(2200);
  },
  async outage(c) {
    const i = ensureOcc(0, 'Tent 12', 3); S.watch = i;
    c.step(0); setToggle('xray', true); setToggle('wires', true); fx.view('bay'); await c.wait(1200);
    S.power.on = false; setLcd(['POWER OUTAGE!', 'Charging paused', 'Battery: Locks OK', ''], 'warn');
    log('Power outage: Rail A paused; Rail B Mini-UPS running on internal backup battery'); await c.wait(1700);
    c.step(1); await c.wait(1600);
    c.step(2); fx.setBay(false); fx.view('kioskWide'); await c.wait(800);
    await fx.scanFinger(true); if (!c.alive()) return;
    await fx.pressBtn('green'); if (!c.alive()) return;
    c.step(3); setLcd(['BATTERY MODE OK!', `Locker ${i + 1} unlocked`, 'No phone ever', 'trapped inside!'], 'ok');
    await pulseOpen(i); await c.wait(1800);
    L(i).door = false; emit();
  },
  async fault(c) {
    occupy(0, 'Tent 12', 3); emit();
    fx.view('faultBay'); await c.wait(1400);
    c.step(0); fx.fault('spark'); await c.wait(2600);
    c.step(1); fx.fault('noearth'); await c.wait(4200);
    c.step(2); fx.fault('earth'); await c.wait(4200);
    c.step(3); S.power.on = false; fx.fault('trip');
    setLcd(['30mA RCCB TRIPPED', '230V cut in ms!', 'Battery: Locks OK', ''], 'warn');
    log('30 mA RCCB tripped on earth leakage: 230 V cut immediately');
    fx.view('din'); await c.wait(4200);
    c.step(4); await c.wait(2200);
    S.power.on = true; fx.fault(''); setLcd(idleLcd(), 'normal'); log('Fault cleared and RCCB reset');
  },
  async secondLocker(c) {
    const i = ensureOcc(2, 'Tent 12', 3); S.watch = i;
    c.step(0); fx.view('kioskWide'); await c.wait(1000);
    c.step(1); await fx.scanFinger(true); if (!c.alive()) return;
    c.step(2); setLcd(['1 LOCKER / TENT #', 'Tent 12 already in', `Locker ${i + 1} (Active)`, ''], 'warn');
    log(`Tent 12 already active in Locker ${i + 1} → 2nd locker blocked (fair sharing)`); await c.wait(2200);
    c.step(3); setLcd([`TENT 12 -> LOCKER ${i + 1}`, 'Press BLUE: Check', 'Press GREEN: Done', ''], 'normal'); await c.wait(2000);
  },
  async wetHands(c) {
    const i = ensureOcc(2, 'Tent 12', 2); S.watch = i;
    c.step(0); fx.view('kiosk'); await c.wait(1200);
    c.step(1); await fx.scanFinger(true); if (!c.alive()) return;
    setLcd([`TENT 12 -> LOCKER ${i + 1}`, 'Press BLUE: Check', 'Press GREEN: Done', 'Wet hands OK!'], 'ok'); await c.wait(1100);
    c.step(2); await fx.pressBtn('blue'); if (!c.alive()) return;
    c.step(3); fx.view('locker', i); await pulseOpen(i);
    log(`Locker ${i + 1}: rugged BLUE wet-hand button triggered reliably (~3 s)`); await c.wait(1800);
    L(i).door = false; emit();
  },
  async forced(c) {
    const i = ensureOcc(2, 'Tent 12', 3); S.watch = i;
    c.step(0); fx.view('lockers'); await c.wait(900);
    c.step(1); L(i).door = true; emit(); await c.wait(700);
    c.step(2); L(i).alarm = true; S.alarm = true; fx.wifiPulse();
    addAlert('alarm', `ALARM: Locker ${i + 1} FORCED!`);
    setLcd(['FORCED ENTRY ALARM!', `Locker ${i + 1} pried open`, 'Help Desk notified', 'DS3231 logged!'], 'alarm');
    log(`Locker ${i + 1}: FORCED OPEN (reed open with no solenoid pulse) → piezo siren + Red flash`);
    await c.wait(3200);
    c.step(3); await c.wait(1500);
    S.alarm = false; L(i).alarm = false; L(i).door = false; clearAlertForLocker(i + 1); emit(); setLcd(idleLcd(), 'normal');
  },
  async open(c) {
    const i = ensureOcc(0, 'Tent 5', 2); S.watch = i;
    fx.view('lockers'); await pulseOpen(i);
    c.step(0); setLcd([`LOCKER ${i + 1} OPEN`, 'Close door firmly', 'when finished', ''], 'normal'); await c.wait(1600);
    c.step(1); L(i).warn = true; emit(); await c.wait(1400);
    c.step(2); fx.buzz(1.8); setLcd([`CLOSE LOCKER ${i + 1}!`, 'Door ajar > 60 sec', 'Open-door chime', ''], 'warn'); await c.wait(2200);
    c.step(3); fx.wifiPulse(); addAlert('overdue', `DOOR OPEN: Locker ${i + 1} — Tent 5`);
    log(`Locker ${i + 1}: door left open → buzzer chime + Help Desk notice`); await c.wait(2000);
    L(i).warn = false; L(i).door = false; clearAlertForLocker(i + 1); emit(); setLcd(idleLcd(), 'normal');
  },
  async heat(c) {
    occupy(0, 'Tent 4', 4); occupy(3, 'Tent 9', 4); occupy(4, 'Tent 12', 4); emit();
    c.step(0); setToggle('xray', true); fx.view('back'); fx.setHeat(true);
    setLcd(['CABINET WARM: 43 C', 'Cooling fans HIGH', 'Monitoring temp...', ''], 'warn'); await c.wait(2000);
    c.step(1); await c.wait(1800);
    c.step(2); S.thermalCut = true; emit();
    setLcd(['45 C THERMAL CUT!', 'Charging paused', 'Locks stay active', 'Fans cooling down'], 'overdue');
    log('45 °C thermal cutoff tripped: Rail A charging paused until cabinet cools'); await c.wait(2600);
    c.step(3); S.thermalCut = false; fx.setHeat(false); emit(); setLcd(idleLcd(), 'normal');
    log('Cabinet cooled below threshold: charging resumed automatically');
  },
  async full(c) {
    ['Tent 2', 'Tent 5', 'Tent 8', 'Tent 12', 'Tent 15', 'Tent 19'].forEach((t, k) => occupy(k, t, 4)); emit();
    c.step(0); fx.view('lockers'); setLcd(['ALL 6 LOCKERS FULL', '24 phones charging', 'Next free: ~32 min', ''], 'normal'); await c.wait(2200);
    c.step(1); fx.view('kiosk'); await fx.scanFinger(true); if (!c.alive()) return; await c.wait(1600);
    c.step(2); L(2).full = true; L(2).amps = 0.1; fx.wifiPulse(); addAlert('ready', 'READY: Locker 3 — Tent 8');
    setLcd(['LOCKER 3 100% FULL!', 'Help Desk notified', 'Early turnover keeps', 'the line moving'], 'ok'); await c.wait(2000);
  },
  async end(c) {
    occupy(0, 'Tent 5', 2); occupy(2, 'Tent 12', 3); S.enrolled = [{ tent: 'Tent 5' }, { tent: 'Tent 12' }]; emit();
    c.step(0); fx.view('helpdesk'); setLcd(['END OF EVACUATION', 'Help Desk tapped:', 'CLOSE CENTER', ''], 'enroll'); await c.wait(1400);
    c.step(1); fx.wifiPulse(); setLcd(['ERASING R307 CHIP...', 'Wiping all math', 'templates locally', 'Zero internet used'], 'warn'); await c.wait(1800);
    c.step(2); S.lockers.forEach((_, k) => freeL(k)); S.enrolled = []; S.helpdesk.alerts = [];
    addAlert('info', 'CENTER CLOSED: All templates erased');
    log('Close Center (1 tap): all R307 fingerprint templates & Tent # links permanently erased'); await c.wait(1800);
    c.step(3); fx.view('overview'); setLcd(['PRIVACY RESET DONE', 'All 6 lockers FREE', 'Ready for next', 'emergency'], 'ok');
  }
};

async function playScenario(id) {
  const sc = SCENARIOS.find(s => s.id === id); if (!sc) return;
  stopScenario(); tourTok++;
  const tok = scenTok;
  phase = 'idle'; cur = null; busy = true;
  fx.reset(); resetAll(); base(); setToggle('labels', false); setToggle('wires', false); setToggle('xray', false);
  logEl.innerHTML = '';
  $('#explore').scrollIntoView({ behavior: smooth, block: 'start' });
  showTab('sim');
  const c = {
    alive: () => tok === scenTok,
    step: n => { if (tok === scenTok) drawCaption(sc, n); },
    wait: async ms => { await wait(ms); if (tok !== scenTok) throw new Error('stopped'); }
  };
  drawCaption(sc, 0);
  try { await PLAY[sc.play](c); if (tok === scenTok) drawCaption(sc, sc.steps.length); }
  catch (e) { if (e.message !== 'stopped') console.error(e); }
  finally { busy = false; renderSim(); }
}

/* ---------- hero + section CTA buttons ---------- */
$('#heroTour').addEventListener('click', () => { $('#explore').scrollIntoView({ behavior: smooth }); showTab('tour'); goTour(0); });
$('#heroTry').addEventListener('click', () => { $('#explore').scrollIntoView({ behavior: smooth }); showTab('sim'); });
$('#sensorShow').addEventListener('click', () => { $('#explore').scrollIntoView({ behavior: smooth }); showTab('tour'); goTour(5); });

/* ---------- react to state ---------- */
function onState() {
  renderSim(); drawHud(); drawPower();
  const st = lockerStatus(L(S.watch));
  $$('#stateSvg .node').forEach(n => n.classList.toggle('on', n.dataset.k === st));
  $$('#watchBtns button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === S.watch));
}
onChange(onState);
onState();

/* ================================================================
   Boot the 3D view
   ================================================================ */
async function boot3D() {
  const fb = $('#fallback');
  const c = document.createElement('canvas');
  if (!(c.getContext('webgl2') || c.getContext('webgl'))) { fb.textContent = 'This browser cannot show 3D (WebGL is off). Everything below still works.'; return; }
  try {
    await Promise.race([Promise.all([
      document.fonts.load('800 40px "Barlow Condensed"'), document.fonts.load('700 20px "Atkinson Hyperlegible"'), document.fonts.load('400 20px "Atkinson Hyperlegible"')
    ]), wait(2500)]);
    const { createScene } = await import('./scene/scene.js');
    scene = createScene($('#viewer'), { onPick: k => showPart(k), onHover });
    fb.remove();
    fx.view('overview');
    setTimeout(() => { const h = $('#hint'); if (h) h.style.opacity = '0'; }, 9000);
  } catch (e) {
    console.error(e);
    fb.textContent = '3D view could not start on this device. Everything below still works.';
  }
}
boot3D();
