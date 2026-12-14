/* All site content lives here so the team can edit text without touching the 3D code. */

export const WIRE_COLORS = {
  ac: '#9a5a2c',
  solar: '#ff6b1a',
  v12: '#e53935',
  gnd: '#3a3f44',
  v5: '#e2b100',
  i2c: '#1e7be0',
  lock: '#1f9d55',
  uart: '#8e44ad'
};

export const PARTS = {
  shell: 'Compact, portable six-locker cabinet (~60 × 85 × 27 cm) with side carry handles for easy relocation.',
  handle: 'Heavy-duty side carry handles so two staff members can lift and relocate the station.',
  solar: 'Folding solar panel and charge controller keep the secondary battery topped up (never direct solar-to-phone).',
  door: 'The timer starts only after the latch confirms the door is secure.',
  lock: 'Staff must be able to release one selected locker without power.',
  finger: 'One collector registers for each visit. The reader clears the template at checkout.',
  lcd: 'Shared display with Filipino and English prompts, pickup time, and 10% low-battery alerts.',
  btnBlue: 'Check a phone or take one early. The timer continues.',
  btnGreen: 'Press to collect all phones. Press again after closing to confirm the locker is empty.',
  buzzer: 'A reminder for an open door, 10% low-battery chime, and a distinct alarm for unexpected access.',
  helpdesk: 'A volunteer starts enrollment on one shared phone over local Wi-Fi.',
  charger: 'Two charging connections per locker, with one replaceable cable per phone.',
  battery: 'Solar-charged secondary battery. Cuts phone charging at 10% reserve so verified pickup stays available.',
  esp: 'The ESP32 keeps locker assignments through a restart.',
  fan: 'Ventilation and thermal protection will be tested under load.',
  bay: 'The protected equipment bay separates power components from residents.'
};

export const questions = [
  ['Can another family member pick up a phone?', 'Only the person who enrolled can collect either phone. If the first person cannot enroll, another household member who is present can register before deposit. If nobody can enroll, staff direct the family to the supervised charging table.'],
  ['What if all six lockers are in use?', 'Households wait nearby in arrival order. Each household may use one locker. Register only when a locker is available. Returning collectors go directly to the controls. A new charging visit requires a new turn and fingerprint registration.'],
  ['Can I take one phone early?', 'Yes. Scan and press blue, take one phone, then close the door and check that it locks. Your original timer keeps running. Use green for final pickup. Check the compartment carefully because the station cannot detect a phone left inside.'],
  ['What happens after an hour?', 'Charging stops and the door stays locked. Staff receive one notification and call the locker number once if someone is waiting. After another 30 minutes, staff may transfer phones only if a family is waiting, secure storage is available and they can verify the original collector later. Staff document custody before clearing the locker.'],
  ['What happens during a brownout?', 'The station uses AC mains as primary power and a solar-charged battery as secondary charging power (instead of direct solar). During a brownout, phones continue charging from the solar battery until it reaches 10% remaining. At 10%, the station must not be used anymore for charging—phone charging, timers and all new registrations lock out, and the last 10% is reserved strictly for the scanner, display and locks to return existing phones. Staff receive an alert on both the help-desk phone and cabinet LCD so they can call out active lockers for verified collector pickup. Charging stays locked out until wall power returns or the solar battery recharges safely. If all power is lost, authorized staff can use an individual mechanical release with a custody record.'],
  ['What if the door fails to lock or opens unexpectedly?', 'Try closing once more. After a second failure, take the phones back. Staff remove that locker from service and give your household the next working one. An unexpected opening alerts staff immediately. A door deliberately left open gets a chime after one minute and a staff alert after two.'],
  ['What if a fingerprint or the desk phone fails?', 'Retry the scan. If it fails again, staff verify the original collector, find their registration and confirm the linked door. A disconnected desk phone pauses registration. Pickup still works locally. Unexpected openings trigger a local alarm and missed alerts appear on reconnection.']
];

export const research = [
  ['What the barangay survey tells us', 'All five respondents saw a risk of loss or theft in public charging areas. Only the barangay secretary provided operational details, reporting a supervised table, ten outlets considered sufficient and no recorded phone theft. The trial will measure access and staff effort. The survey does not establish actual theft rates or peak demand.'],
  ['Cabinet and charging hardware', 'The proposed cabinet sits beside the help desk. Six short compartments hold two phones side by side, with two replaceable USB-C, Lightning and Micro-USB multi-tip cables each. The display, scanner and two buttons are shared. The station times powered access without measuring phone current or battery level. Dimensions, seated reach, ventilation, electrical protection and power capacity need physical tests.'],
  ['Privacy and incident records', 'Fingerprint matching happens on the reader. The ESP32 retains the active assignment across restarts. Final confirmation or a documented handover clears the template and assignment before reuse. A separate time-limited record links a collector reference to access events, times and outcomes. It excludes fingerprint data. The barangay must confirm identifiers, reviewers and retention.'],
  ['Staff and emergency access', 'Normal assisted pickup opens only the verified collector’s assigned locker. An emergency release of all six requires a staff PIN and explicit confirmation. A shared credential cannot identify the individual operator. Record key openings manually during complete power loss.'],
  ['What the team will demonstrate', 'Test one compartment first, including latch feedback and mechanical release. At the defense, demonstrate six independent doors and twelve charging ports. Test pickup after an hour on battery and attempts to access another household’s locker. Compare registration, supervision and pickup time with the existing table. Report exception cases separately.'],
  ['What still needs local confirmation', 'The team needs the barangay’s guidance on the site, household and collector references, identity checks, secure handovers, emergency authority, outage duration and incident records. The follow-up document below lists each question.']
];
