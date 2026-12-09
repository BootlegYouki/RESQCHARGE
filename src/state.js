/* Shared state for the simulator, Help Desk dashboard, scenarios, and 3D model.
   Per-locker sensing comes from the magnetic reed switch (door), INA219 current sensor (amps/phones),
   charging MOSFET (chargeOn), and the 2-hour ESP32 + DS3231 timer (minsLeft/overdue). */
const listeners = new Set();

export const IDLE_LCD = [
  'BANTAYCHARGE READY',
  'Touch finger to use',
  '1 Locker per Tent #',
  'Zero cards or codes'
];

function makeLocker(i) {
  return {
    i,
    st: 'free',
    tent: '',
    door: false,
    phones: 0,
    amps: 0,
    chargeOn: true,
    full: false,
    overdue: false,
    minsLeft: 120,
    alarm: false,
    warn: false,
    unlocking: false,
    hot: false
  };
}

export const S = {
  lockers: [1, 2, 3, 4, 5, 6].map(makeLocker),
  enrolled: [], // { tent: 'Tent 12', priority: false, backup: false }
  power: { source: 'gen', on: true },
  thermalCut: false,
  allOpen: false,
  alarm: false,
  lcd: [...IDLE_LCD],
  lcdMode: 'normal', // 'normal' | 'enroll' | 'ok' | 'warn' | 'alarm' | 'overdue'
  helpdesk: {
    status: 'Offline Wi-Fi AP Active (192.168.4.1)',
    alerts: [] // { type: 'ready' | 'overdue' | 'alarm' | 'info', text: string }
  },
  watch: 0
};

export function emit() { listeners.forEach(f => f(S)); }
export function onChange(f) { listeners.add(f); return () => listeners.delete(f); }

export function setLcd(lines, mode = 'normal') {
  S.lcd = Array.isArray(lines) ? lines.slice(0, 4) : String(lines).split('\n').slice(0, 4);
  while (S.lcd.length < 4) S.lcd.push('');
  S.lcdMode = mode;
  emit();
}

export function addAlert(type, text) {
  S.helpdesk.alerts = [{ type, text }, ...S.helpdesk.alerts.filter(a => a.text !== text)].slice(0, 5);
  emit();
}

export function clearAlertForLocker(n) {
  const needle = `Locker ${n}`;
  S.helpdesk.alerts = S.helpdesk.alerts.filter(a => !a.text.includes(needle));
}

export function resetAll() {
  S.lockers.forEach(l => Object.assign(l, makeLocker(l.i)));
  S.enrolled = [];
  S.power.on = true;
  S.thermalCut = false;
  S.allOpen = false;
  S.alarm = false;
  S.lcd = [...IDLE_LCD];
  S.lcdMode = 'normal';
  S.helpdesk.status = 'Offline Wi-Fi AP Active (192.168.4.1)';
  S.helpdesk.alerts = [];
  emit();
}

/* Derived status used by the state diagram, tiles, and 3D WS2812B LEDs */
export function lockerStatus(l) {
  if (l.alarm) return 'alarm';
  if (l.overdue) return 'overdue';
  if (l.warn) return 'warn';
  if (l.door) return l.st === 'occ' ? 'open' : 'open';
  if (l.st === 'occ') return l.full ? 'ready' : 'charging';
  return 'free';
}

/* Matches the PDF Locker Status Light Guide:
   Green = Free, Red = Busy / Charging (flashes if forced), Amber = Open / Overdue */
export function ledFor(l) {
  const s = lockerStatus(l);
  if (s === 'free') return 'free';
  if (s === 'alarm') return 'alarm';
  if (s === 'charging' || s === 'ready') return 'busy';
  return 'open'; // open, overdue, warn -> Amber
}

export const wait = ms => new Promise(r => setTimeout(r, ms));
