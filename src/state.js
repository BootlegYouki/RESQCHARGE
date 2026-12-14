// Each step is an illustrative snapshot. Phone counts are for the model only.
export const S = {
  lockers: Array.from({length: 6}, (_, i) => ({ i: i + 1, st: 'free', minsLeft: 60, phones: 0 })),
  power: { on: true, lowBatt: false },
  lcd: ['RESQCHARGE', 'Ready / Handa', 'Visit the help desk', 'Magparehistro'],
  lcdMode: 'normal',
  helpdesk: { alerts: [] }
};

export function ledFor(locker) {
  if (locker.door || locker.overdue) return 'open';
  return locker.st === 'occ' ? 'busy' : 'free';
}
