import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '@fontsource-variable/dm-sans/index.css';
import './style.css';
import { createIcons, Files, MapPin, Play, Fingerprint, Plug, Unlock, RotateCcw, Maximize, Download, Cable, Eye, Tag } from 'lucide';
import { marked } from 'marked';
import { S } from './state.js';
import { PARTS, questions, research } from './data.js';
import { mountBlueprint } from './blueprint.js';

const $ = selector => document.querySelector(selector);
for (const [id, items] of [['questions', questions], ['research', research]]) {
  $('#' + id).innerHTML = items.map(([title, body]) =>
    `<details><summary>${title}</summary><p>${body}</p></details>`).join('');
}

// Read the actual review copies so the document viewer stays current.
const markdown = import.meta.glob('../capstone-documents/**/*.md', { eager: true, query: '?raw', import: 'default' });
const word = import.meta.glob('../capstone-documents/**/*.docx', { eager: true, query: '?url', import: 'default' });
function documentPath(name) {
  const folder = name.endsWith('-tl') ? 'Tagalog/' : '';
  return `../capstone-documents/${folder}${name}`;
}
const titles = {
  'Engineering-Blueprint': 'Full engineering blueprint (CAD, schematics & wiring)',
  'PRD-plain-language-tl': 'Quick guide (Taglish)',
  'PRD-tl': 'Full PRD (Taglish)',
  'barangay-follow-ups-tl': 'Mga tanong para sa barangay (Taglish)',
  'PRD-plain-language': 'Plain-language guide',
  PRD: 'Full product requirements',
  'Capstone-Proposal': 'Capstone proposal',
  'Implementation-Plan': 'Implementation plan',
  'Materials-and-Sourcing': 'Materials and purchasing guide',
  'barangay-follow-ups': 'Questions for the barangay'
};
const reader = $('#reader');
function readDocument(name) {
  const article = reader.querySelector('article');
  article.innerHTML = marked.parse(markdown[documentPath(name) + '.md']);
  reader.setAttribute('aria-label', titles[name]);
  if (!reader.open) reader.showModal();
  reader.scrollTop = 0;
  $('#close').focus();
}
$('#library').innerHTML = Object.entries(titles).map(([name, title]) =>
  `<div class="document"><button data-doc="${name}">${title}</button>
  <a href="${word[documentPath(name) + '.docx']}" download="${name}.docx" aria-label="Download ${title} as Word"><i data-lucide="download"></i>Word</a></div>`).join('');
$('#library').onclick = event => {
  const link = event.target.closest('[data-doc]');
  if (link) readDocument(link.dataset.doc);
};
reader.onclick = event => {
  const href = event.target.closest('a')?.getAttribute('href');
  if (href?.endsWith('.md') && Object.hasOwn(titles, href.slice(0, -3))) {
    event.preventDefault();
    readDocument(href.slice(0, -3));
  }
};
$('#close').onclick = () => reader.close();
createIcons({icons: { Files, MapPin, Play, Fingerprint, Plug, Unlock, RotateCcw, Maximize, Download, Cable, Eye, Tag }});
mountBlueprint($('#blueprint-viewer'));

let fx;
let selectedView = 'overview';
const viewer = $('.viewer');
const hint = $('#hint');
const idle = [...S.lcd];
const locker = S.lockers[0];
const cameraButtons = document.querySelectorAll('[data-view]');
function changeView(view) {
  selectedView = view;
  cameraButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.view === view));
  if (!fx) return;
  fx.reset();
  fx.peek(0, view === 'locker');
  fx.view(view === 'locker' ? 'lockerClose' : view, 0);
  hint.textContent = view === 'locker'
    ? 'Interior preview · Two replaceable cables per locker'
    : view === 'solar'
      ? 'Portable folding solar panel · Secondary charging with 10% reserve cutoff'
      : view === 'spine'
        ? 'Rear electronics spine · ESP32, MCP23017, DS3231 RTC & 12 MOSFETs (click the cable icon to trace 3D wires)'
        : 'Drag to rotate · Click the cable/eye icons on the right to see inside the locker & trace 3D wiring';
}
cameraButtons.forEach(button => button.onclick = () => changeView(button.dataset.view));
$('#reset').onclick = () => changeView('overview');

let wiresOn = false, xrayOn = false, labelsOn = false;
function syncOverlays() {
  fx?.setWires(wiresOn);
  fx?.setXray(xrayOn);
  fx?.setLabels(labelsOn);
  $('#toggleWires').setAttribute('aria-pressed', String(wiresOn));
  $('#toggleXray').setAttribute('aria-pressed', String(xrayOn));
  $('#toggleLabels').setAttribute('aria-pressed', String(labelsOn));
  $('#wireKey').hidden = !wiresOn;
}
$('#toggleWires').onclick = () => {
  wiresOn = !wiresOn;
  if (wiresOn) { xrayOn = true; labelsOn = true; fx?.setBay(true); }
  else { xrayOn = false; }
  syncOverlays();
  hint.textContent = wiresOn
    ? '3D Wiring + X-Ray active · Drag around the cabinet or click Electronics / Power to trace every cable'
    : 'Drag to rotate · Select a part to learn more';
};
$('#toggleXray').onclick = () => { xrayOn = !xrayOn; syncOverlays(); };
$('#toggleLabels').onclick = () => { labelsOn = !labelsOn; syncOverlays(); };
function expand() {
  const large = viewer.classList.toggle('large');
  $('#expand').title = large ? 'Close expanded view' : 'Expand model';
  $('#expand').setAttribute('aria-label', $('#expand').title);
  for (const section of document.querySelectorAll('header, .intro, .block, footer')) section.inert = large;
  document.body.style.overflow = large ? 'hidden' : '';
}
$('#expand').onclick = expand;
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && viewer.classList.contains('large')) expand();
});
async function loadModel() {
  try {
    const {createScene} = await import('./scene/scene.js');
    await document.fonts.ready;
    ({fx} = createScene($('#scene'), {onPick(key) {
      const alias = { cables: 'charger', phone: 'charger', howto: 'lcd', staffkey: 'bay', led: 'door' };
      hint.textContent = PARTS[alias[key] || key] || PARTS.shell;
    }}));
    changeView(selectedView);
  } catch (error) {
    console.warn('3D unavailable', error);
    viewer.innerHTML = '<div class="fallback"><h3>Station layout</h3><p>One shared scanner, display and two buttons beside six lockers. Each locker has two cables.</p><div id="doors"></div></div>';
    renderDoors();
  }
}
function renderDoors() {
  if (!$('#doors')) return;
  $('#doors').innerHTML = S.lockers.map(l => {
    const status = l.door ? 'Open' : l.st === 'free' ? 'Free' : l.overdue ? 'Awaiting pickup' : 'Assigned';
    return `<div>${l.i} · ${status}</div>`;
  }).join('');
}
loadModel();

// Times are illustrative. Each transition runs only when the visitor chooses it.
const steps = {
  register: {
    title: 'Choose one collector', view: 'helpdesk',
    text: 'Your household is next in line. A volunteer starts a new registration on the shared phone. One person scans at the cabinet for this visit.',
    actions: [['Simulate fingerprint scan', 'deposit']]
  },
  deposit: {
    title: 'Plug in both phones', view: 'locker', door: true,
    text: 'Locker 1 opens. Check that each phone shows its charging icon. Close the door and wait for the latch to catch.',
    actions: [['Close and lock', 'charging']]
  },
  charging: {
    title: 'Locker 1 is locked',
    text: 'The door locked at 2:00 pm. Pickup is due at 3:00 pm. Skip ahead or explore what happens if power fails after 20 minutes.',
    actions: [['Scan & press blue', 'check'], ['Scan & press green', 'collect'], ['Brownout', 'outage'], ['Skip to time limit', 'due']]
  },
  check: {
    title: 'Check a message', door: true, view: 'locker', minutes: 40,
    text: 'It’s 2:20 pm. Blue lets you check either phone or take one now. Lock the door again to keep your original pickup time.',
    actions: [['Close and relock', 'resume'], ['Take one and relock', 'partial']]
  },
  partial: {
    title: 'One phone remains', minutes: 40,
    text: 'You took one phone. The other stays behind the locked door until you return. The station tracks your session, not the number of phones inside.',
    actions: [['Scan & press green', 'collect'], ['Skip to time limit', 'due']]
  },
  resume: {
    title: '40 minutes left', minutes: 40,
    text: 'The door is secure again. Checking a message leaves the original one-hour limit in place.',
    actions: [['Scan & press green', 'collect'], ['Skip to time limit', 'due']]
  },
  outage: {
    title: 'Brownout at 2:20 pm · On solar battery', view: 'solar', minutes: 40,
    text: 'AC mains failed, so the station switched to its secondary solar-charged battery. Phones keep charging until the battery drops to 10%.',
    actions: [['Solar battery hits 10%', 'lowbatt'], ['Restore mains power', 'restored'], ['Collect now', 'collect']]
  },
  lowbatt: {
    title: 'Solar battery at 10% · Do not use (Pickup only)', view: 'kiosk', minutes: 40,
    text: 'At 10%, the station locks out of service—phone charging stops and no new users can register until mains returns or the solar battery recharges. Both the help-desk phone and cabinet LCD alert staff to call out active lockers so collectors can scan and retrieve their phones on the last 10% reserve.',
    actions: [['Collector scans & collects', 'collect'], ['Restore mains after 10 min', 'restored']]
  },
  restored: {
    title: 'Power restored', minutes: 40,
    text: 'At 2:30 pm the timer resumes with 40 minutes left. The display now shows 3:10 pm for pickup.',
    actions: [['Skip to time limit', 'due'], ['Scan & press green', 'collect']]
  },
  due: {
    title: 'Time is up', minutes: 0,
    text: 'Power to the phones stops. Locker 1 stays locked. The help desk gets one alert and calls the locker number once if someone is waiting.',
    actions: [['Scan & press green', 'collect'], ['Skip 30 minutes', 'late']]
  },
  late: {
    title: '30 minutes overdue', minutes: 0,
    text: 'Staff may move the phones only with a waiting family, secure storage and a way to verify the collector later. Otherwise, the phones stay locked.',
    actions: [['Collector returns · scan & press green', 'collect'], ['Conditions met · document transfer', 'transfer']]
  },
  collect: {
    title: 'Remove every phone', door: true, view: 'locker',
    text: 'The first green press opens your locker. Look inside for any phone left behind. The station cannot check this for you.',
    actions: [['Remove phones and close', 'confirm']]
  },
  confirm: {
    title: 'Is the locker empty?', view: 'kiosk',
    text: 'Press green a second time only after you have checked the compartment. Until then, the locker stays assigned to you.',
    actions: [['Press green to finish', 'done']]
  },
  done: {
    title: 'Locker 1 is available',
    text: 'The station clears the fingerprint and locker assignment. A separate incident record keeps a collector reference and access history for a limited time.',
    actions: [['Try again', 'register']]
  },
  transfer: {
    title: 'Staff take custody',
    text: 'Staff record the phones removed, locker, time and custody handover. The station clears the fingerprint and frees the locker. Staff must verify the original collector at pickup.',
    actions: [['Try again', 'register']]
  }
};
const demo = $('#demo');
function showStep(key) {
  const step = steps[key];
  const free = !step || ['done', 'register', 'transfer'].includes(key);
  const minutes = step?.minutes ?? (free || key === 'deposit' ? 60 : locker.minsLeft);
  if (key === 'outage') { S.power.on = false; S.power.lowBatt = false; }
  if (key === 'lowbatt') { S.power.on = false; S.power.lowBatt = true; }
  if (free || key === 'restored') { S.power.on = true; S.power.lowBatt = false; }
  if (key === 'deposit') locker.phones = 2;
  if (key === 'partial') locker.phones = 1;
  if (free || key === 'confirm') locker.phones = 0;
  Object.assign(locker, {
    st: free ? 'free' : 'occ', door: Boolean(step?.door), minsLeft: minutes,
    overdue: minutes === 0,
    chargeOn: !free && minutes > 0 && key !== 'confirm' && key !== 'lowbatt'
  });
  S.helpdesk.alerts = key === 'lowbatt'
    ? [{type:'overdue',text:'BAT 10% · DO NOT USE · Call L1'}]
    : locker.overdue ? [{type:'overdue',text:'Locker 1 · Pickup due'}] : [];
  S.lcdMode = key === 'lowbatt' ? 'warn' : 'normal';
  const prompts = {
    register: ['Scan finger', 'I-scan ang daliri'],
    deposit: ['Check charging', 'Isara ang pinto'],
    charging: ['Locked / Naka-lock', 'Pickup 3:00 PM'],
    partial: ['Locked / Naka-lock', 'Pickup 3:00 PM'],
    resume: ['Locked / Naka-lock', 'Pickup 3:00 PM'],
    restored: ['Locked / Naka-lock', 'Pickup 3:10 PM'],
    check: ['Checking / Tingnan', '40 min left'],
    outage: ['On Solar Battery', 'Charging active'],
    lowbatt: ['SOLAR BAT 10% STOP', 'Kunin na ang phone'],
    due: ['Time is up', 'Kunin ang telepono'],
    late: ['Overdue', 'Kunin ang telepono'],
    collect: ['Remove all phones', 'Kunin lahat'],
    confirm: ['Locker empty?', 'Wala nang laman?', 'Green to finish']
  };
  S.lcd = prompts[key] ? ['LOCKER 1', ...prompts[key]] : idle;
  changeView(step?.view || 'overview');
  renderDoors();
  $('#overview').hidden = Boolean(step);
  demo.hidden = !step;
  if (!step) return $('#start').focus();
  if (key === 'deposit') fx?.scanFinger();
  if (key === 'check') fx?.pressBtn('blue');
  if (key === 'collect' || key === 'done') fx?.pressBtn('green');
  if (key === 'lowbatt') { fx?.buzz(1.6); fx?.wifiPulse(); }
  demo.innerHTML = `<p class="overline">Simulated visit · Locker 1</p><h2 tabindex="-1">${step.title}</h2>
    <p class="lead">${step.text}</p><div class="actions">${step.actions.map(([label, next], index) =>
      `<button class="${index ? 'secondary' : 'primary'}" data-next="${next}">${label}</button>`).join('')}</div>
    <button data-next="exit">Exit simulation ×</button>`;
  demo.querySelector('h2').focus({preventScroll:true});
}
$('#start').onclick = () => showStep('register');
demo.onclick = event => {
  if (event.target.dataset.next) showStep(event.target.dataset.next);
};
