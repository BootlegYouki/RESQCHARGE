/* One shared state for the simulator, the scenarios and the 3D model.
   card: 'pocket' | 'owner' | 'wrong'   st: 'free' | 'occ'   door: true when open */
const listeners = new Set();

export const S = {
  lockers: [1, 2, 3, 4, 5, 6].map(i => ({ i, st: 'free', name: '', door: false, card: 'pocket', alarm: false, warn: false, unlocking: false, hot: false })),
  power: { source: 'gen', on: true },
  allOpen: false,
  alarm: false,
  screen: 'Welcome. Tap “Check in” to charge your phones, or tap your card to open your locker.',
  watch: 0
};

export function emit() { listeners.forEach(f => f(S)); }
export function onChange(f) { listeners.add(f); return () => listeners.delete(f); }
export function setScreen(text) { S.screen = text; emit(); }

export function resetAll() {
  S.lockers.forEach(l => Object.assign(l, { st: 'free', name: '', door: false, card: 'pocket', alarm: false, warn: false, unlocking: false, hot: false }));
  S.power.on = true; S.allOpen = false; S.alarm = false;
  S.screen = 'Welcome. Tap “Check in” to charge your phones, or tap your card to open your locker.';
  emit();
}

/* Derived status used by the state diagram and the 3D light */
export function lockerStatus(l) {
  if (l.alarm) return 'alarm';
  if (l.card === 'wrong' || l.warn) return 'warn';
  if (l.door) return l.card === 'pocket' ? 'assigned' : 'loading';
  return l.card === 'pocket' ? 'free' : 'inuse';
}
export function ledFor(l) {
  const s = lockerStatus(l);
  return s === 'free' ? 'free' : s === 'inuse' ? 'busy' : s === 'alarm' ? 'alarm' : 'open';
}

export const wait = ms => new Promise(r => setTimeout(r, ms));
