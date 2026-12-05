import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import './style.css';
import { PARTS, WIRES, BOM, IMP, LOADS, POCKET_TRUTH, TOUR, SCENARIOS, SAFETY, CHECKIN, RETRIEVE, PROTOCOL, DBTABLES, ROADMAP, WIRE_COLORS, WIRE_NAMES } from './data.js';
import { S, emit, onChange, setScreen, resetAll, lockerStatus, wait } from './state.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const peso = n => '₱' + Math.round(n).toLocaleString('en-PH');
const WELCOME = 'Welcome. Tap “Check in” to charge your phones, or tap your card to open your locker.';
const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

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
   Static content
   ================================================================ */
function labelCells(table) {
  const heads = $$('thead th', table).map(th => th.textContent);
  $$('tbody tr, tfoot tr', table).forEach(tr => [...tr.cells].forEach((td, i) => { if (!td.dataset.l) td.dataset.l = heads[i] || ''; }));
}

/* pocket truth table */
$('#truth').innerHTML = `<div class="trow head" role="row"><span role="columnheader"></span><span role="columnheader">Card</span><span role="columnheader">Door</span><span class="st" role="columnheader">Meaning</span></div>` +
  POCKET_TRUTH.map(r => `<div class="trow" role="row"><span role="cell"><i class="dot ${r.led}" title="${r.led === 'free' ? 'Green light' : r.led === 'busy' ? 'Red light' : 'Amber light'}"></i></span><span role="cell">${esc(r.card)}</span><span role="cell">${esc(r.door)}</span><span class="st" role="cell"><b>${esc(r.status)}</b><span>${esc(r.note)}</span></span></div>`).join('');

/* state diagram */
const NODES = {
  free: { x: 20, y: 20, t: 'Free', s: ['Card in pocket,', 'door shut, green light'] },
  assigned: { x: 380, y: 20, t: 'Assigned', s: ['Door pops open, card', 'still in pocket, amber'] },
  loading: { x: 20, y: 290, t: 'Open with owner', s: ['Card taken, door open,', 'amber light'] },
  inuse: { x: 380, y: 290, t: 'In use', s: ['Card with owner,', 'locked, red light'] }
};
function drawState() {
  const W = 240, H = 120;
  const node = (k, n) => `<g class="node" data-k="${k}" transform="translate(${n.x},${n.y})"><rect class="ping" width="${W}" height="${H}" rx="12"/><rect width="${W}" height="${H}" rx="12"/><circle cx="26" cy="32" r="9" fill="${k === 'free' ? 'var(--free)' : k === 'inuse' ? 'var(--busy)' : 'var(--open)'}"/><text class="t" x="44" y="41">${n.t}</text><text class="s" x="22" y="74">${n.s[0]}</text><text class="s" x="22" y="96">${n.s[1]}</text></g>`;
  const lab = (x, y, t) => { const w = t.length * 7.6 + 14; return `<rect class="elab-bg" x="${x - w / 2}" y="${y - 15}" width="${w}" height="22" rx="5"/><text class="elab" x="${x}" y="${y}" text-anchor="middle">${t}</text>`; };
  let s = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--ink2)"/></marker></defs>`;
  s += `<path class="edge" d="M262,70 L376,70" marker-end="url(#ah)"/>` + lab(320, 60, 'check in');
  s += `<path class="edge" d="M430,142 L200,288" marker-end="url(#ah)"/>` + lab(318, 212, 'take the card');
  s += `<path class="edge" d="M262,330 L376,330" marker-end="url(#ah)"/>` + lab(320, 320, 'close door');
  s += `<path class="edge" d="M378,380 C330,412 300,412 262,380" marker-end="url(#ah)"/>` + lab(320, 420, 'tap + face');
  s += `<path class="edge" d="M80,288 L80,144" marker-end="url(#ah)"/>` + lab(80, 222, 'return card');
  s += Object.entries(NODES).map(([k, n]) => node(k, n)).join('');
  $('#stateSvg').innerHTML = s;
}
drawState();
$('#watchBtns').innerHTML = [1, 2, 3, 4, 5, 6].map(n => `<button type="button" data-w="${n - 1}" aria-pressed="${n === 1}" aria-label="Watch locker ${n}">${n}</button>`).join('');
$('#watchBtns').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.watch = +b.dataset.w; emit(); });

/* what-if list */
$('#qa').innerHTML = SCENARIOS.map(sc => `<details data-id="${sc.id}"><summary>${esc(sc.q)}</summary><div class="ans"><ol>${sc.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><button class="btn small" type="button" data-play="${sc.id}">Play it on the model</button></div></details>`).join('');
$('#qa').addEventListener('click', e => { const b = e.target.closest('[data-play]'); if (b) playScenario(b.dataset.play); });

/* visit timelines */
const stepsHTML = arr => arr.map(r => `<li class="${/^[AB]$/.test(r[0]) ? 'branch' : ''}"><span class="t">${esc(r[0])}<small>${esc(r[1])}</small></span><span>${esc(r[2])}</span></li>`).join('');
$('#checkin').innerHTML = stepsHTML(CHECKIN);
$('#retrieve').innerHTML = stepsHTML(RETRIEVE);

/* power numbers + bars */
const totW = LOADS.reduce((a, l) => a + l[1], 0);
const logicW = LOADS.filter(l => l[2] && !l[0].startsWith('One lock')).reduce((a, l) => a + l[1], 0);
$('#kTot').textContent = '≈' + Math.round(totW / 10) * 10 + ' W';
$('#kLog').textContent = '≈' + Math.round(logicW) + ' W';
const RUN = '≈' + ((12 * 7 * 0.6) / (logicW / 0.85)).toFixed(1) + ' h';
$('#kRun').textContent = RUN; $('#heroRun').textContent = RUN + ' on battery';
const maxW = Math.max(...LOADS.map(l => l[1]));
$('#bars').innerHTML = LOADS.map(l => `<div class="brow" role="row" title="${esc(l[0])}: ${l[1]} W, ${l[2] ? 'rail B (battery-backed)' : 'rail A (charging)'}"><span role="cell">${esc(l[0])}</span><span class="track" role="cell" aria-hidden="true"><span class="fill ${l[2] ? 'b' : ''}" style="display:block;width:${Math.max(1, l[1] / maxW * 100)}%"></span></span><span class="v" role="cell">${l[1]} W</span></div>`).join('');

/* power chain diagram */
function drawPower() {
  const n = (cls, x, y, w, h, t, s) => `<g class="pn ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/><text class="t" x="${x + 16}" y="${y + 30}">${t}</text><text class="s" x="${x + 16}" y="${y + 52}">${s}</text></g>`;
  const p = (cls, d) => `<path class="pl ${cls}" d="${d}"/><path class="pl ${cls} flow" d="${d}" style="stroke:#fff;stroke-width:2;opacity:.55"/>`;
  const src = S.power.source === 'gen' ? 'Generator, outdoors' : 'Grounded wall outlet';
  let s = '';
  s += p('ac', 'M300,88 L300,128') + p('ac', 'M240,192 L150,240') + p('ac', 'M360,192 L450,240');
  s += `<path class="pl bat" d="M510,196 L510,240"/>`;
  s += p('a', 'M150,312 L150,370') + p('a', 'M150,442 L150,480');
  s += p('b', 'M450,312 L450,370') + p('b', 'M450,442 L450,480');
  s += n('ac', 170, 18, 260, 70, src, '230 V, one heavy-duty cord');
  s += n('ac', 170, 128, 260, 64, 'RCD + breaker + surge', '30 mA leak trip, 10 A, MOV');
  s += n('bat', 450, 128, 130, 64, 'Battery', '12 V 7 Ah');
  s += n('a', 20, 240, 260, 72, 'Rail A: charging', '12 V 29 A supply');
  s += n('b', 320, 240, 260, 72, 'Rail B: control', '12 V 5 A UPS supply');
  s += n('a', 20, 370, 260, 72, '6 fuses, 7.5 A each', 'one per locker');
  s += n('b', 320, 370, 260, 72, '5 V + USB-C power', 'tablet, ring light, readers');
  s += n('a', 20, 480, 260, 72, '24 charging ports', 'stop in an outage');
  s += n('b', 320, 480, 260, 72, 'ESP32-S3 + 6 locks', 'readers, lights: keep working');
  const svg = $('#powerSvg'); svg.innerHTML = s; svg.classList.toggle('cut', !S.power.on);
  $('#powerCap').textContent = S.power.on ? 'Power flows from the source through the breaker into both rails.' : 'Power cut: rail A is dead, so charging stops. The battery feeds rail B, so locks, readers and the kiosk keep working.';
  const b = $('#pCut'); b.textContent = S.power.on ? 'Cut the power' : 'Restore power'; b.setAttribute('aria-pressed', !S.power.on);
}
$('#pCut').addEventListener('click', () => { S.power.on = !S.power.on; setScreen(S.power.on ? WELCOME : 'Power cut. Running on battery: lockers still open.'); });

/* safety */
$('#safetyList').innerHTML = SAFETY.map(g => `<div class="sgroup"><h3>${esc(g.g)}</h3><ul>${g.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul><button class="linkbtn" type="button" data-part="${g.part}">Show on model</button></div>`).join('');
$('#safetyList').addEventListener('click', e => { const b = e.target.closest('[data-part]'); if (b) showOnModel(b.dataset.part); });

/* earthing explained: the same cabinet in three situations */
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
    s += `<rect class="bx ${good ? 'trip' : ''}" x="84" y="40" width="50" height="46" rx="5"/><text class="${bad ? 'xs' : ''}" x="109" y="${good ? 60 : 68}" text-anchor="middle">${bad ? 'Breaker' : 'RCD'}</text>`;
    if (good) s += `<text class="m b" x="109" y="78" text-anchor="middle">OFF</text>`;
    // person touching the cabinet
    s += `<g class="man ${bad ? 'hurt' : ''}"><circle cx="300" cy="104" r="11"/><path d="M300,117 V172 M300,172 L288,224 M300,172 L312,224 M300,130 L262,142 M300,130 L314,158"/></g>`;
    if (!ok) s += `<path class="zap" d="M226,96 l8,-7 l5,12 l7,-12 l5,11 l8,-5"/><circle class="hot" cx="260" cy="95" r="6"/>`;
    if (bad) s += flow('M260,95 V142 L300,130 V172 L312,224', 'shock');
    if (good) s += flow('M260,95 V200 H37 V92', 'shock');
    return `<svg viewBox="0 18 340 212" aria-hidden="true">${s}</svg>`;
  };
  const P = [
    ['ok', 'Normal day', 'Current goes out on live and comes back on neutral. The earth wire carries nothing.'],
    ['bad', 'Fault, no earth wire', 'A worn live wire touches the steel. Nothing trips. The current waits for a person to touch the cabinet and goes through them to the floor.'],
    ['good', 'Fault, with earth + RCD', 'The current takes the easy path: the earth wire. The RCD notices it did not come back on neutral and switches the power off.']
  ];
  $('#earthFigs').innerHTML = P.map(([k, t, d]) => `<figure><h4>${t}</h4>${panel(k)}<figcaption>${d}</figcaption></figure>`).join('');
}
drawEarth();
$('#earthPlay').addEventListener('click', () => playScenario('fault'));

/* tables */
$('#wireT tbody').innerHTML = WIRES.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td class="n">${r[2]} m</td><td class="n">${esc(r[3])}</td><td class="n">${esc(r[4])}</td><td>${esc(r[5])}</td></tr>`).join('');
labelCells($('#wireT'));
let total = 0; const groups = {};
BOM.forEach(r => { const t = r[2] * r[3]; total += t; (groups[r[6]] ||= { items: [], sum: 0 }); groups[r[6]].items.push(r); groups[r[6]].sum += t; });
$('#bomT tbody').innerHTML = Object.entries(groups).map(([g, o]) => `<tr class="grp"><td colspan="4">${esc(g)}</td><td class="n">${o.sum.toLocaleString('en-PH')}</td><td></td></tr>` + o.items.map(r => {
  const tag = r[4] === 's' ? `<a class="tag" href="${esc(r[5])}" target="_blank" rel="noopener">checked</a>` : '<span class="tag">estimate</span>';
  return `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td class="n">${r[2]}</td><td class="n">${r[3].toLocaleString('en-PH')}</td><td class="n">${(r[2] * r[3]).toLocaleString('en-PH')}</td><td>${tag}</td></tr>`;
}).join('')).join('');
labelCells($('#bomT'));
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
const RKEY = 'bantaycharge-road-v1';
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
  const pad = 30, sc = (H - pad * 2) / 190, Y = v => H - pad - v * sc, cx = Wd * 0.58, cw = 45 * sc, fs = Wd < 420 ? 11.5 : 13.5;
  let s = `<line x1="0" y1="${Y(0)}" x2="${Wd}" y2="${Y(0)}" style="stroke:var(--ink2)"/>`;
  s += `<rect x="${cx}" y="${Y(180)}" width="${cw}" height="${180 * sc}" style="fill:var(--sheet);stroke:var(--ink2)"/>`;
  [[55, 145, 'color-mix(in srgb, var(--signal) 22%, transparent)'], [8, 55, 'color-mix(in srgb, var(--ink) 16%, transparent)'], [145, 180, 'var(--signal)']].forEach(z => { s += `<rect x="${cx}" y="${Y(z[1])}" width="${cw}" height="${(z[1] - z[0]) * sc}" style="fill:${z[2]}"/>`; });
  [[142, 'Ring light 142 cm'], [124, 'Tablet 124 cm'], [98, 'Tap reader 98 cm'], [70, 'Low handle 70 cm']].forEach((m, i) => {
    const y = Y(m[0]);
    s += `<line x1="${cx - 6}" y1="${y}" x2="${cx + cw + 8}" y2="${y}" style="stroke:var(--ink)" stroke-dasharray="3 3"/><circle cx="${cx - 6}" cy="${y}" r="4" style="fill:var(--signal)"/><text x="${cx + cw + 12}" y="${y + 4}" font-size="${fs}" style="fill:var(--ink);font-family:var(--body)">${m[1]}</text>`;
  });
  const person = (x, h, lab) => { const hy = Y(h), hr = h * 0.065 * sc; return `<g style="fill:var(--ink2)"><circle cx="${x}" cy="${hy + hr}" r="${hr}"/><rect x="${x - hr * 0.9}" y="${hy + hr * 2.1}" width="${hr * 1.8}" height="${h * 0.42 * sc}" rx="${hr * 0.6}"/><rect x="${x - hr * 0.75}" y="${Y(h * 0.47)}" width="${hr * 1.5}" height="${h * 0.47 * sc}" rx="3"/></g><text x="${x}" y="${Y(0) + 18}" text-anchor="middle" font-size="${fs}" style="fill:var(--ink2);font-family:var(--body)">${lab}</text>`; };
  s += person(Wd * 0.1, 163, '163 cm') + person(Wd * 0.25, 151, '151 cm') + person(Wd * 0.4, 120, 'Seated');
  s += `<rect x="0" y="${Y(120)}" width="${cx - 10}" height="${80 * sc}" style="fill:color-mix(in srgb, var(--railB) 10%, transparent)"/><text x="4" y="${Y(120) + 16}" font-size="${fs}" style="fill:var(--railB);font-family:var(--body);font-weight:700">Wheelchair reach ≈ 40–120 cm</text>`;
  ergo.setAttribute('viewBox', `0 0 ${Wd} ${H}`); ergo.innerHTML = s;
}
new ResizeObserver(drawErgo).observe(ergo);

/* ================================================================
   Explorer: tabs, toolbar, HUD, part info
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

const ui = { xray: false, wires: false, labels: false, explode: false };
function setToggle(name, on) {
  ui[name] = on;
  const id = { xray: '#tXray', wires: '#tWires', labels: '#tLabels', explode: '#tExplode' }[name];
  $(id).setAttribute('aria-pressed', on);
  if (name === 'xray') fx.setXray(on);
  if (name === 'wires') { fx.setWires(on); $('#wireLegend').hidden = !on; }
  if (name === 'labels') fx.setLabels(on);
  if (name === 'explode') { fx.explode(on); if (on) { fx.peek(0, true); fx.view('pocketClose', 0); } }
}
$('#tXray').addEventListener('click', () => setToggle('xray', !ui.xray));
$('#tWires').addEventListener('click', () => { setToggle('wires', !ui.wires); if (ui.wires && !ui.xray) setToggle('xray', true); });
$('#tLabels').addEventListener('click', () => setToggle('labels', !ui.labels));
$('#tExplode').addEventListener('click', () => setToggle('explode', !ui.explode));
$('#tDoors').addEventListener('click', () => { S.allOpen = !S.allOpen; emit(); });
$('#tPower').addEventListener('click', () => { S.power.on = !S.power.on; setScreen(S.power.on ? WELCOME : 'Power cut. Running on battery: lockers still open.'); });
$$('[data-src]').forEach(b => b.addEventListener('click', () => { S.power.source = b.dataset.src; fx.setSource(b.dataset.src); emit(); }));
$('#tReset').addEventListener('click', () => fullReset(true));
$$('[data-view]').forEach(b => b.addEventListener('click', () => {
  const v = b.dataset.view;
  if (v === 'pocket') { fx.peek(0, true); fx.view('pocket', 0); return; }
  if (v === 'spine' && !ui.xray) setToggle('xray', true);
  fx.view(v);
}));
$('#wireLegend').innerHTML = Object.keys(WIRE_COLORS).map(k => `<span><i style="background:${WIRE_COLORS[k]}"></i>${WIRE_NAMES[k]}</span>`).join('') + '<span><i class="pe"></i>Earth (only carries current in a fault)</span><span>Moving stripes = current flowing</span>';

function fullReset(view) {
  stopScenario();
  resetAll(); fx.reset();
  ['xray', 'wires', 'labels', 'explode'].forEach(k => setToggle(k, false));
  phase = 'idle'; cur = null; renderSim();
  if (view) fx.view('overview');
}

const hud = $('#hud');
function drawHud() {
  const src = S.power.source === 'gen' ? 'Generator' : 'Wall outlet';
  let h = S.power.on ? `<span class="chip"><i style="color:var(--free)"></i>${src}: power on</span>` : `<span class="chip cut"><i style="color:var(--open)"></i>Power cut: on battery ${RUN} <button type="button" id="hudRestore">Restore</button></span>`;
  if (S.alarm) h += `<span class="chip cut"><i style="background:var(--busy);color:var(--busy)"></i>Alarm</span>`;
  hud.innerHTML = h;
  $('#hudRestore')?.addEventListener('click', () => { S.power.on = true; setScreen(WELCOME); });
  $('#tPower').setAttribute('aria-pressed', !S.power.on);
  $('#tPower').textContent = S.power.on ? 'Cut power' : 'Restore power';
  $('#tDoors').setAttribute('aria-pressed', S.allOpen);
  $$('[data-src]').forEach(b => b.setAttribute('aria-checked', b.dataset.src === S.power.source));
}

/* part info */
const PART_ACTIONS = {
  card: ['See the pocket layers', () => { setToggle('explode', true); }],
  pocket: ['See the pocket layers', () => { setToggle('explode', true); }],
  reader: ['See the pocket layers', () => { setToggle('explode', true); }],
  spacer: ['See the pocket layers', () => { setToggle('explode', true); }],
  generator: ['Show power flow', () => { setToggle('wires', true); setToggle('xray', true); fx.view('power'); }],
  cord: ['Show power flow', () => { setToggle('wires', true); setToggle('xray', true); fx.view('power'); }],
  outlet: ['Show power flow', () => { setToggle('wires', true); setToggle('xray', true); fx.view('power'); }],
  rcd: ['Play: live wire touches the cabinet', () => playScenario('fault')],
  earth: ['Play: live wire touches the cabinet', () => playScenario('fault')],
  bond: ['Play: live wire touches the cabinet', () => playScenario('fault')],
  breaker: ['Play: live wire touches the cabinet', () => playScenario('fault')],
  battery: ['Play: power cut', () => playScenario('outage')],
  psuB: ['Play: power cut', () => playScenario('outage')],
  psuA: ['Play: power cut', () => playScenario('outage')],
  lock: ['Play: forced door', () => playScenario('forced')],
  reed: ['Play: door left open', () => playScenario('open')],
  strike: ['Play: forced door', () => playScenario('forced')],
  camera: ['Play: stolen card', () => playScenario('stolen')],
  tap: ['Play: stolen card', () => playScenario('stolen')],
  fan: ['Play: phones get hot', () => playScenario('heat')],
  staffkey: ['Play: lost card', () => playScenario('lost')],
  buzzer: ['Play: forced door', () => playScenario('forced')],
  screen: ['Play: tablet freezes or is taken', () => playScenario('tablet')],
  esp: ['Play: tablet freezes or is taken', () => playScenario('tablet')],
  sd: ['Play: lost card', () => playScenario('lost')]
};
function showPart(key) {
  const p = PARTS[key]; if (!p) return;
  const act = PART_ACTIONS[key];
  $('#partInfo').innerHTML = `<h3>${esc(p.n)}</h3><p>${esc(p.d)}</p><dl class="pdl"><dt>Spec</dt><dd>${esc(p.s)}</dd><dt>Wiring</dt><dd>${esc(p.w)}</dd><dt>PH price</dt><dd>${esc(p.p)}</dd></dl><div class="related"><button class="btn small" type="button" id="pZoom">Zoom to it</button>${act ? `<button class="btn small primary" type="button" id="pAct">${esc(act[0])}</button>` : ''}</div>`;
  $('#pZoom').addEventListener('click', () => fx.focusKey(key));
  act && $('#pAct').addEventListener('click', act[1]);
  showTab('part');
}
function showOnModel(key) {
  $('#explore').scrollIntoView({ behavior: smooth, block: 'start' });
  if (['psuA', 'psuB', 'battery', 'breaker', 'fuse', 'buck', 'rcd', 'earth'].includes(key)) fx.setBay(true);
  if (['generator', 'cord', 'outlet'].includes(key)) { fx.view('power'); }
  else if (key === 'fan') fx.view('back');
  else if (key === 'queue') fx.view('safety');
  else if (key === 'lock') { fx.peek(0, true); fx.view('locker', 0); }
  else setTimeout(() => fx.focusKey(key), 50);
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
   Guided tour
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
  S.alarm = false; S.allOpen = false; S.power.on = true;
  S.lockers.forEach(l => { l.alarm = false; l.warn = false; l.unlocking = false; });
  if (scene) scene.flags.fieldAll = false;
}
const L = i => S.lockers[i];
function occupy(i, name) { Object.assign(L(i), { st: 'occ', name, card: 'owner', door: false, warn: false, alarm: false }); }
function freeL(i) { Object.assign(L(i), { st: 'free', name: '', card: 'pocket', door: false, warn: false, alarm: false }); }
async function pulseOpen(i) { L(i).unlocking = true; emit(); await wait(300); L(i).door = true; emit(); await wait(500); L(i).unlocking = false; emit(); }

const ACTS = {
  async reset() { fullReset(false); },
  async labelsKiosk() { base(); setToggle('labels', true); setToggle('xray', false); setToggle('wires', false); emit(); },
  async ledDemo() {
    base(); setToggle('labels', false);
    freeL(0); occupy(1, 'Reyes'); Object.assign(L(2), { st: 'occ', name: 'Garcia', door: true, card: 'pocket' }); freeL(3); occupy(4, 'Lim'); freeL(5);
    setScreen(WELCOME);
  },
  async pocketIn(tok) { base(); freeL(0); emit(); fx.peek(0, true); if (scene) scene.flags.fieldAll = true; setToggle('explode', false); S.watch = 0; emit(); },
  async pocketExplode() { base(); freeL(0); emit(); fx.peek(0, true); if (scene) scene.flags.fieldAll = true; ui.explode = true; $('#tExplode').setAttribute('aria-pressed', true); fx.explode(true); },
  async cardOut(tok) {
    base(); setToggle('explode', false); S.watch = 0;
    Object.assign(L(0), { st: 'occ', name: 'Dela Cruz', door: true, card: 'pocket' }); setScreen('Locker 1 is open. Take the card from the pocket. Keep it: it is your key.');
    await wait(900); if (tok !== tourTok) return;
    await fx.cardOut(0); if (tok !== tourTok) return;
    L(0).card = 'owner'; setScreen('Locker 1 is yours. Plug in your phones and push the door shut.');
    await wait(1500); if (tok !== tourTok) return;
    L(0).door = false; emit();
  },
  async tapOpen(tok) {
    base(); occupy(0, 'Dela Cruz'); S.watch = 0; setScreen(WELCOME);
    await wait(700); if (tok !== tourTok) return;
    await fx.tap(0); if (tok !== tourTok) return;
    setScreen('Card for locker 1 read. Look at the camera.');
    await fx.face(true); if (tok !== tourTok) return;
    setScreen('Welcome back, Dela Cruz. Locker 1 is open.');
    await pulseOpen(0);
  },
  async cardIn(tok) {
    base(); Object.assign(L(0), { st: 'occ', name: 'Dela Cruz', door: true, card: 'owner' }); S.watch = 0;
    setScreen('Done? Drop the card back in the pocket and close the door.'); emit();
    await wait(900); if (tok !== tourTok) return;
    await fx.cardIn(0); if (tok !== tourTok) return;
    L(0).card = 'pocket'; emit(); await wait(900); if (tok !== tourTok) return;
    freeL(0); setScreen('Locker 1 is free. Your face record has been deleted.');
  },
  async powerFlow() { base(); setToggle('labels', true); setToggle('wires', false); setToggle('xray', false); emit(); },
  async bayWires() { base(); setToggle('labels', true); setToggle('xray', true); setToggle('wires', true); emit(); },
  async outage(tok) {
    base(); setToggle('xray', true); setToggle('wires', true); emit();
    await wait(1400); if (tok !== tourTok) return;
    S.power.on = false; setScreen('Power cut. Running on battery: lockers still open.');
  },
  async earth(tok) {
    base(); setToggle('wires', false); setToggle('xray', false); setToggle('labels', false); emit();
    await wait(1500); if (tok !== tourTok) return;
    fx.fault('spark'); await wait(1800); if (tok !== tourTok) return;
    fx.fault('earth'); await wait(3200); if (tok !== tourTok) return;
    S.power.on = false; fx.fault('trip'); setScreen('RCD tripped: charging stopped, lockers still open on battery.');
    fx.view('din');
  },
  async brains() { base(); setToggle('labels', true); setToggle('xray', true); setToggle('wires', true); emit(); fx.highlight('esp'); },
  async safety() { base(); setToggle('wires', false); setToggle('xray', false); setToggle('labels', true); emit(); }
};
async function goTour(i, run = true) {
  stopScenario();
  tourI = Math.max(0, Math.min(TOUR.length - 1, i)); drawTour();
  if (!run) return;
  const tok = ++tourTok, st = TOUR[tourI];
  fx.reset(); base();
  if (st.act !== 'ledDemo') S.lockers.forEach((_, k) => freeL(k));
  const arg = ['pocket', 'pocketClose'].includes(st.view) ? 0 : undefined;
  fx.view(st.view, arg);
  if (st.view === 'bay') fx.setBay(true);
  if (st.view === 'pocket' || st.view === 'pocketClose') fx.peek(0, true);
  await ACTS[st.act]?.(tok);
  if (st.view === 'pocket' || st.view === 'pocketClose') fx.peek(0, true);
  if (st.view === 'bay') fx.setBay(true);
}
drawTour();

/* ================================================================
   Simulator
   ================================================================ */
let phase = 'idle', cur = null, busy = false;
const logEl = $('#log');
const log = t => { const li = document.createElement('li'); li.textContent = t; logEl.prepend(li); };
const occ = () => S.lockers.filter(l => l.st === 'occ');
const holders = () => S.lockers.filter(l => l.st === 'occ' && l.card !== 'pocket');

function renderTiles() {
  $('#ltiles').innerHTML = S.lockers.map(l => {
    const st = lockerStatus(l);
    const label = { free: 'free', assigned: 'door open, card in pocket', loading: 'door open', inuse: esc(l.name) + ', charging', warn: 'needs attention', alarm: 'ALARM' }[st];
    return `<button type="button" class="ltile ${st}" data-li="${l.i - 1}" aria-label="Locker ${l.i}: ${label}. Show it on the model"><b>Locker ${l.i}</b>${label}<br>card ${l.card === 'pocket' ? 'in pocket' : l.card === 'wrong' ? 'wrong card in pocket' : 'with owner'}</button>`;
  }).join('');
}
$('#ltiles').addEventListener('click', e => { const b = e.target.closest('[data-li]'); if (!b) return; const i = +b.dataset.li; S.watch = i; emit(); fx.peek(i, true); fx.view('pocket', i); });

function renderSim() {
  const keep = { name: $('#aName')?.value, pri: $('#aPri')?.checked, ok: $('#aOk')?.checked, sel: $('#aSel')?.value };
  $('#kscreen').innerHTML = esc(S.screen).replace(/^([^.:]+[.:])/, '<b>$1</b>');
  renderTiles();
  const dis = busy ? 'disabled' : '';
  let h = '';
  if (phase === 'idle') {
    const full = occ().length === 6, hs = holders();
    h = `<button class="btn primary" type="button" id="aIn" ${full || busy ? 'disabled' : ''}>Check in a family</button>`;
    if (hs.length) h += `<div class="row"><select id="aSel" aria-label="Whose card to tap">${hs.map(l => `<option value="${l.i - 1}">Card of locker ${l.i} (${esc(l.name)})</option>`).join('')}</select></div><div class="row"><button class="btn" type="button" id="aTap" ${dis}>Tap card + look at camera</button></div><div class="row"><button class="btn" type="button" id="aLost" ${dis}>Report lost card</button><button class="btn" type="button" id="aStr" ${dis}>Stranger uses it</button></div>`;
  } else if (phase === 'name') {
    h = `<input type="text" id="aName" placeholder="Family name, e.g. Dela Cruz" aria-label="Family name" maxlength="24" autocomplete="off">
      <label><input type="checkbox" id="aPri"> Senior, PWD or pregnant (gets a lower locker)</label>
      <label><input type="checkbox" id="aOk"> I agree: my face is saved on this machine only and deleted at checkout</label>
      <button class="btn primary" type="button" id="aFace" ${dis}>Capture face and assign a locker</button><button class="btn" type="button" id="aCancel" ${dis}>Cancel</button>`;
  } else if (phase === 'take') h = `<button class="btn primary" type="button" id="aTake" ${dis}>Take the card from the pocket</button>`;
  else if (phase === 'load') h = `<button class="btn primary" type="button" id="aClose" ${dis}>Plug in phones and push the door shut</button>`;
  else if (phase === 'ret') h = `<button class="btn" type="button" id="aKeep" ${dis}>Keep charging: close the door, keep the card</button><button class="btn primary" type="button" id="aFin" ${dis}>Done: take phones, return card, close</button>`;
  else if (phase === 'lost') h = `<button class="btn primary" type="button" id="aLostOk" ${dis}>Give a new card (₱50 or waived) and close</button>`;
  $('#acts').innerHTML = h;
  if (keep.name != null && $('#aName')) { $('#aName').value = keep.name; $('#aPri').checked = keep.pri; $('#aOk').checked = keep.ok; }
  if (keep.sel != null && $('#aSel') && [...$('#aSel').options].some(o => o.value === keep.sel)) $('#aSel').value = keep.sel;
  bindSim();
}
async function act(fn) { if (busy) return; cap.hidden = true; busy = true; renderSim(); try { await fn(); } finally { busy = false; renderSim(); } }
function bindSim() {
  const g = id => document.getElementById(id);
  g('aIn') && (g('aIn').onclick = () => { phase = 'name'; setScreen('Step 1 of 3. Type your name, agree to the face check, then look at the camera.'); renderSim(); g('aName').focus(); });
  g('aCancel') && (g('aCancel').onclick = () => { phase = 'idle'; setScreen(WELCOME); });
  g('aFace') && (g('aFace').onclick = () => {
    if (!g('aOk').checked) { setScreen('Please tick the consent box first. Without consent, staff can check you in by hand.'); g('aOk').focus(); return; }
    const nm = (g('aName').value || '').trim() || 'Family ' + (occ().length + 1), pri = g('aPri').checked;
    act(async () => {
      fx.view('kioskWide'); setScreen('Look at the camera. Hold still for a moment.');
      await fx.face(true);
      const free = S.lockers.filter(l => l.st === 'free');
      const pick = pri ? [...free].sort((a, b) => b.i - a.i)[0] : free[0];
      cur = pick.i - 1; S.watch = cur;
      Object.assign(L(cur), { st: 'occ', name: nm });
      log(`${nm}: face enrolled, locker ${cur + 1} assigned${pri ? ' (priority, lower row)' : ''}`);
      setScreen(`Locker ${cur + 1} is open. Take the card from the pocket on the left wall. Keep it: it is your key.`);
      fx.view('pocket', cur); await pulseOpen(cur);
      phase = 'take';
    });
  });
  g('aTake') && (g('aTake').onclick = () => act(async () => {
    await fx.cardOut(cur); L(cur).card = 'owner';
    log(`Locker ${cur + 1}: pocket reader sees the card leave → locker owned`);
    setScreen(`Locker ${cur + 1} is yours. Plug in your phones and push the door shut. It locks by itself.`);
    phase = 'load';
  }));
  g('aClose') && (g('aClose').onclick = () => act(async () => {
    fx.view('locker', cur); await wait(400); L(cur).door = false; emit();
    log(`Locker ${cur + 1}: door sensor shut → locked and charging`);
    await wait(600); setScreen(WELCOME); phase = 'idle'; cur = null;
  }));
  g('aTap') && (g('aTap').onclick = () => { const i = +g('aSel').value; act(async () => {
    cur = i; S.watch = i; fx.view('kioskWide');
    await fx.tap(i); setScreen(`Card for locker ${i + 1} read. Look at the camera.`);
    await fx.face(true);
    log(`Locker ${i + 1}: card + face match → unlocked`);
    setScreen(`Welcome back, ${L(i).name}. Locker ${i + 1} is open. Checking only? Keep your card. Done? Put it back in the pocket.`);
    await pulseOpen(i); fx.view('pocket', i); phase = 'ret';
  }); });
  g('aKeep') && (g('aKeep').onclick = () => act(async () => {
    L(cur).door = false; emit(); log(`Locker ${cur + 1}: closed, card still with owner → stays theirs`);
    setScreen(WELCOME); phase = 'idle'; cur = null;
  }));
  g('aFin') && (g('aFin').onclick = () => act(async () => {
    await fx.cardIn(cur); L(cur).card = 'pocket'; emit(); await wait(500);
    const nm = L(cur).name; freeL(cur); emit();
    log(`Locker ${cur + 1}: right card back + door shut → free, ${nm}'s face record deleted`);
    setScreen(`Thank you. Locker ${cur + 1} is free again.`); phase = 'idle'; cur = null;
    await wait(1200); if (phase === 'idle') setScreen(WELCOME);
  }));
  g('aLost') && (g('aLost').onclick = () => { const i = +g('aSel').value; act(async () => {
    cur = i; S.watch = i; fx.view('kioskWide');
    setScreen(`Staff mode. Owner of locker ${i + 1}, please look at the camera.`);
    await fx.face(true); fx.ripple(0xff6b1a);
    log(`Locker ${i + 1}: lost card reported; staff key + card + PIN → admin open`);
    setScreen(`Face matched to ${L(i).name}. Old card for locker ${i + 1} blocked. New card written.`);
    await pulseOpen(i); fx.view('locker', i); phase = 'lost';
  }); });
  g('aLostOk') && (g('aLostOk').onclick = () => act(async () => {
    L(cur).door = false; emit(); log(`Locker ${cur + 1}: new card issued, old card ID blocked forever`);
    setScreen(WELCOME); phase = 'idle'; cur = null;
  }));
  g('aStr') && (g('aStr').onclick = () => { const i = +g('aSel').value; act(async () => {
    S.watch = i; fx.view('kioskWide');
    await fx.tap(i); setScreen(`Card for locker ${i + 1} read. Look at the camera.`);
    await fx.face(false);
    L(i).warn = true; fx.ripple(0xe0412f); setScreen(`Face does not match locker ${i + 1}. The door stays locked.`);
    log(`Locker ${i + 1}: card tapped by a stranger → face mismatch, stays locked, attempt logged`);
    await wait(2200); L(i).warn = false; setScreen(WELCOME);
  }); });
}

/* ================================================================
   Scenarios ("What if…")
   ================================================================ */
let scenTok = 0;
const cap = $('#caption');
function stopScenario() { scenTok++; cap.hidden = true; fx.fault(''); fx.tablet(true); }
function drawCaption(sc, step) {
  const end = step >= sc.steps.length;
  cap.hidden = false; cap.classList.toggle('end', end);
  cap.innerHTML = `<h4>${esc(sc.q)}${end ? '' : `<small>${step + 1} of ${sc.steps.length}</small>`}</h4><ol>${sc.steps.map((s, i) => `<li class="${i < step ? 'done' : i === step ? 'on' : ''}">${esc(s)}</li>`).join('')}</ol><div class="cap-actions"><button type="button" id="capStop">${step >= sc.steps.length ? 'Close' : 'Stop'}</button><button type="button" id="capAgain">Play again</button></div>`;
  $('#capStop').onclick = () => { stopScenario(); };
  $('#capAgain').onclick = () => playScenario(sc.id);
}
function ensureOcc(pref, name) { let i = S.lockers.findIndex(l => l.st === 'occ' && l.card === 'owner' && !l.door); if (i < 0) { i = pref; occupy(i, name); emit(); } return i; }

const PLAY = {
  async lost(c) {
    const i = ensureOcc(2, 'Santos'); S.watch = i;
    c.step(0); fx.view('kioskWide'); setScreen(`Staff mode. Owner of locker ${i + 1}, please look at the camera.`); await c.wait(900);
    c.step(1); await fx.face(true); if (!c.alive()) return;
    c.step(2); fx.ripple(0xff6b1a); fx.view('locker', i); await pulseOpen(i); await c.wait(900);
    c.step(3); setScreen(`Old card for locker ${i + 1} blocked forever. New card written.`); log(`Locker ${i + 1}: lost card blocked, new card issued`); await c.wait(2200);
    c.step(4); setScreen('New card handed over. ₱50 fee, waived for seniors, PWD and minors.'); await c.wait(1800);
    L(i).door = false; emit(); setScreen(WELCOME);
  },
  async stolen(c) {
    const i = ensureOcc(2, 'Santos'); S.watch = i;
    c.step(0); fx.view('kioskWide'); await c.wait(600); await fx.tap(i); if (!c.alive()) return;
    setScreen(`Card for locker ${i + 1} read. Look at the camera.`);
    c.step(1); await fx.face(false); if (!c.alive()) return;
    c.step(2); L(i).warn = true; fx.ripple(0xe0412f); setScreen(`Face does not match locker ${i + 1}. The door stays locked.`); log(`Locker ${i + 1}: stranger with card → face mismatch, attempt logged`);
    await c.wait(2400);
    c.step(3); setScreen('Three failed tries freeze this card until the owner visits the desk.'); await c.wait(2200);
    L(i).warn = false; emit(); setScreen(WELCOME);
  },
  async outage(c) {
    const i = ensureOcc(0, 'Dela Cruz');
    c.step(0); setToggle('xray', true); setToggle('wires', true); fx.view('bay'); await c.wait(1300);
    S.power.on = false; setScreen('Power cut. Running on battery: lockers still open.'); log('Power cut: rail A off, battery feeds rail B');
    await c.wait(1800);
    c.step(1); await c.wait(1800);
    c.step(2); fx.setBay(false); fx.view('kioskWide'); await c.wait(900); await fx.tap(i); if (!c.alive()) return; await fx.face(true); if (!c.alive()) return;
    setScreen(`On battery, and locker ${i + 1} still opens.`); await pulseOpen(i); await c.wait(1800); L(i).door = false; emit();
    c.step(3); setScreen('Power cut. Running on battery: lockers still open. Staff keys are the last resort.');
  },
  async fault(c) {
    occupy(0, 'Dela Cruz'); emit();
    fx.view('faultBay'); await c.wait(1500);
    c.step(0); fx.fault('spark'); await c.wait(2800);
    c.step(1); fx.fault('noearth'); await c.wait(4600);
    c.step(2); fx.fault('earth'); await c.wait(4600);
    c.step(3); S.power.on = false; fx.fault('trip'); setScreen('RCD tripped: charging stopped, lockers still open on battery.'); log('RCD tripped: current leaking to earth, 230 V switched off'); fx.view('din'); await c.wait(4600);
    c.step(4); await c.wait(2600);
    S.power.on = true; fx.fault(''); setScreen(WELCOME); log('Wire fixed, RCD switched back on');
  },
  async tablet(c) {
    const i = ensureOcc(2, 'Santos'); S.watch = i;
    fx.view('kioskWide'); await c.wait(1200);
    c.step(0); fx.tablet(false); log('Tablet offline: the ESP32-S3 keeps every locker locked'); await c.wait(2800);
    c.step(1); await fx.tap(i); if (!c.alive()) return; fx.ripple(0xe0412f); log(`Locker ${i + 1}: card tapped, no face check possible → stays locked`); await c.wait(2200);
    c.step(2); fx.ripple(0xff6b1a); await c.wait(900); await fx.tap(i); if (!c.alive()) return; await c.wait(900);
    c.step(3); fx.view('locker', i); await pulseOpen(i); log(`Locker ${i + 1}: opened by staff key + staff card, owner ID checked`); await c.wait(2600);
    L(i).door = false; emit();
    c.step(4); fx.view('kioskWide'); await c.wait(900); fx.tablet(true); setScreen(WELCOME); log('Spare tablet connected'); await c.wait(1800);
  },
  async wrong(c) {
    const i = 4; S.watch = i;
    Object.assign(L(i), { st: 'occ', name: 'Reyes', card: 'owner', door: true, warn: false }); emit();
    fx.peek(i, true); fx.view('pocket', i); await c.wait(1200);
    c.step(0); L(i).card = 'wrong'; fx.field(i, 3); emit(); await c.wait(1400);
    c.step(1); setScreen(`Wrong card. This card belongs to locker 2. Please use the card for locker ${i + 1}.`); log(`Locker ${i + 1}: wrong card in pocket (belongs to locker 2)`); await c.wait(2200);
    c.step(2); await c.wait(1800);
    c.step(3); L(i).card = 'owner'; emit(); await fx.cardIn(i); if (!c.alive()) return; L(i).card = 'pocket'; emit(); await c.wait(700);
    freeL(i); emit(); setScreen(`Right card home. Locker ${i + 1} is free.`); log(`Locker ${i + 1}: correct card returned → free`);
  },
  async open(c) {
    const i = ensureOcc(0, 'Dela Cruz'); S.watch = i;
    fx.view('lockers'); await pulseOpen(i);
    c.step(0); setScreen(`Locker ${i + 1} is open.`); await c.wait(1800);
    c.step(1); L(i).warn = true; emit(); setScreen(`Locker ${i + 1}: the door is still open. Please close it.`); await c.wait(2600);
    c.step(2); setScreen(`Staff alert: locker ${i + 1} has been open for 3 minutes.`); log(`Locker ${i + 1}: door left open → staff alert`); await c.wait(2400);
    L(i).warn = false; L(i).door = false; emit(); setScreen(WELCOME);
  },
  async forced(c) {
    const i = ensureOcc(2, 'Santos'); S.watch = i;
    fx.view('lockers'); await c.wait(900);
    c.step(0); L(i).door = true; emit(); await c.wait(900);
    c.step(1); L(i).alarm = true; S.alarm = true; setScreen(`ALARM: locker ${i + 1} opened without a card. Staff notified.`); log(`Locker ${i + 1}: FORCED open (no lock pulse) → siren`); await c.wait(3400);
    c.step(2); await c.wait(1600);
    S.alarm = false; L(i).alarm = false; L(i).door = false; emit(); setScreen(WELCOME);
  },
  async evacuate(c) {
    occ().length < 2 && (occupy(0, 'Dela Cruz'), occupy(3, 'Lim'), emit());
    c.step(0); fx.view('kioskWide'); fx.ripple(0xff6b1a); setScreen('Staff: release all lockers.'); await c.wait(1400);
    c.step(1); fx.view('lockers'); S.lockers.forEach(l => { l.unlocking = true; }); S.allOpen = true; emit(); await c.wait(700);
    S.lockers.forEach(l => { l.unlocking = false; }); emit();
    c.step(2); setScreen('Evacuation. Take only your own phones and go to the exit.'); log('Release all: every lock pulsed'); await c.wait(3200);
    c.step(3); S.lockers.forEach((_, k) => freeL(k)); S.allOpen = false; emit(); setScreen('All sessions closed. Face records wiped.'); log('Evacuation: sessions closed, face records wiped');
  },
  async heat(c) {
    occupy(0, 'Dela Cruz'); occupy(3, 'Lim'); occupy(4, 'Reyes'); emit();
    c.step(0); setToggle('xray', true); fx.view('back'); fx.setHeat(true); setScreen('Locker 4 at 43 °C. Exhaust fan on high.'); await c.wait(2400);
    c.step(1); await c.wait(2400);
    c.step(2); setScreen('Above 45 °C the charger in that locker would be cut until it cools.'); await c.wait(2400);
    fx.setHeat(false); setScreen(WELCOME);
  },
  async full(c) {
    ['Dela Cruz', 'Reyes', 'Garcia', 'Lim', 'Santos', 'Bautista'].forEach((n, k) => occupy(k, n)); emit();
    c.step(0); fx.view('lockers'); setScreen('All lockers in use. Next one frees in about 38 minutes.'); await c.wait(2400);
    c.step(1); setScreen('4 families in line. Sessions are 2 hours while there is a line.'); await c.wait(2400);
    c.step(2); await c.wait(1800);
  },
  async end(c) {
    c.step(0); fx.view('overview'); setScreen('Staff: closing the center.'); await c.wait(1500);
    c.step(1); S.lockers.forEach((_, k) => freeL(k)); emit(); setScreen('All sessions ended. Every face record deleted.'); log('Center closed: all records wiped'); await c.wait(2200);
    c.step(2); setScreen('Cards are home. Ready for the next emergency.');
  }
};
async function playScenario(id) {
  const sc = SCENARIOS.find(s => s.id === id); if (!sc) return;
  stopScenario(); tourTok++;
  const tok = scenTok;
  phase = 'idle'; cur = null; busy = true;
  fx.reset(); resetAll(); base(); setToggle('labels', false); setToggle('explode', false); setToggle('wires', false); setToggle('xray', false);
  logEl.innerHTML = '';
  $('#explore').scrollIntoView({ behavior: smooth, block: 'start' });
  showTab('sim');
  let step = 0;
  const c = {
    alive: () => tok === scenTok,
    step: n => { step = n; if (tok === scenTok) drawCaption(sc, n); },
    wait: async ms => { await wait(ms); if (tok !== scenTok) throw new Error('stopped'); }
  };
  drawCaption(sc, 0);
  try { await PLAY[sc.play](c); if (tok === scenTok) drawCaption(sc, sc.steps.length); }
  catch (e) { if (e.message !== 'stopped') console.error(e); }
  finally { busy = false; renderSim(); }
}

/* ---------- hero buttons + card section ---------- */
$('#heroTour').addEventListener('click', () => { $('#explore').scrollIntoView({ behavior: smooth }); showTab('tour'); goTour(0); });
$('#heroTry').addEventListener('click', () => { $('#explore').scrollIntoView({ behavior: smooth }); showTab('sim'); });
$('#cardShow').addEventListener('click', () => { $('#explore').scrollIntoView({ behavior: smooth }); showTab('tour'); goTour(3); });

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
   Boot the 3D view (loaded separately so the page is usable first)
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
