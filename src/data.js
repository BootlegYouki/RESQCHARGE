/* All site content lives here so the team can edit text without touching the 3D code. */

export const WIRE_COLORS = {
  ac: '#9a5a2c',
  v12: '#e53935',
  gnd: '#3a3f44',
  v5: '#e2b100',
  i2c: '#1e7be0',
  lock: '#1f9d55',
  uart: '#8e44ad'
};

export const WIRE_NAMES = {
  ac: 'AC 230 V',
  v12: '12 V power (Rail A / B)',
  gnd: 'Ground',
  v5: '5 V / 3.3 V logic',
  i2c: 'I²C bus (LCD, MCP23017, DS3231, TCA9548A → INA219)',
  lock: '12 MOSFETs (locks + charge cutoff) & reed switches',
  uart: 'UART (fingerprint) & buttons'
};

/* PART 1 — 4 top pillars and 5-step process */
export const PILLARS = [
  { t: '1 Locker / Family', s: '4 phone ports shared per Tent #', accent: 'orange' },
  { t: 'Zero Cards or Codes', s: 'Nothing to carry or memorize', accent: 'blue' },
  { t: '100% Offline', s: 'Works with zero internet', accent: 'green' },
  { t: 'Backup Battery', s: 'Locks stay working in blackouts', accent: 'ink' }
];

export const PROCESS_STEPS = [
  {
    num: 'STEP 1',
    time: '~10 sec',
    color: 'orange',
    title: 'One-Time Sign-Up at the Help Desk (Done Once per Evacuation)',
    body: 'The Family Head steps beside the Help Desk (located right next to the charging station) and shows their existing evacuation ID card confirming their Tent # (for example, Tent 12). The volunteer taps one button on their phone (“Register Tent 12”). The screen lights up with “TENT 12 — Place Finger.” The Family Head scans their fingerprint—and may optionally add 1 backup family member. After this one-time signup, they never need a card, password, or volunteer again.'
  },
  {
    num: 'STEP 2',
    time: '~5 sec',
    color: 'blue',
    title: 'Charging Phones (100% Self-Service)',
    body: 'Whenever their family needs to charge, the Family Head walks up alone and touches the fingerprint scanner. An available locker automatically pops open—seniors, PWDs, and pregnant women are given the lower, easy-to-reach lockers. They plug in up to 4 family phones inside that 1 locker and close the door. The station senses power flowing, locks the door, switches the light to Red (Busy), and starts a 2-hour timer. Each Tent # is strictly limited to 1 active locker so every family gets a fair turn.'
  },
  {
    num: 'STEP 3',
    time: '~3 sec',
    color: 'green',
    title: 'Checking Messages or Picking Up Phones',
    body: 'The Family Head returns and touches their fingerprint (no need to remember their locker number), then presses one of two large physical buttons designed to work even with wet or damp hands: BLUE · Just Checking (opens briefly and stays locked when shut) or GREEN · Done Charging (unplug phones and close door → light turns Green / Free). Forgotten-Phone Safety Check: If someone presses Done and shuts the door while a phone is still plugged in, the locker beeps and immediately pops back open.'
  },
  {
    num: 'STEP 4',
    time: 'Auto',
    color: 'amber',
    title: 'Early Full-Charge & Overdue Alerts (Zero Wasted Time)',
    body: 'Finished Early: If all phones reach 100% full before 2 hours, the station detects the drop in power draw and alerts the Help Desk phone (“READY: Locker 3 — Tent 12”). Past 2 Hours (Overdue): Charging stops automatically while keeping the door safely locked, the light blinks Amber, and the Help Desk phone displays “OVERDUE: Locker 3 — Tent 12” so a volunteer can walk straight to Tent 12 and notify the Family Head.'
  },
  {
    num: 'STEP 5',
    time: '1 Tap',
    color: 'ink',
    title: 'End of Evacuation (Privacy Reset)',
    body: 'When families return home after the disaster, a volunteer taps “Close Center” on the Help Desk phone. All stored fingerprint templates and Tent # links are permanently erased so the station is clean and ready for the next emergency. No photos or raw fingerprint images are ever captured or uploaded to the internet.'
  }
];

export const LIGHT_GUIDE = [
  { led: 'free', title: 'Green — Free', desc: 'Locker is empty and ready for the next registered family to use.' },
  { led: 'busy', title: 'Red — Busy / Charging', desc: 'Door is locked and phones inside are safely charging (flashes if forced open).' },
  { led: 'open', title: 'Amber — Open / Overdue', desc: 'Door is currently open for check-in/pickup, or blinks when past the 2-hour limit.' }
];

/* Clickable parts on the 3D model.
   n name · d role in the system · s spec · w wiring · p PH price */
export const PARTS = {
  shell: {
    n: '6-Locker Cabinet',
    d: 'Houses the 6 individual family lockers, front kiosk panel, and key-locked bottom equipment bay. Marine plywood works for a prototype; powder-coated steel is built for long-term field deployment and anchored to the floor.',
    s: '≈100 × 180 × 45 cm, 6 lockers 32 × 30 × 38 cm inside',
    w: 'Frame and all doors bonded to earth stud → AC inlet earth pin',
    p: '₱8,000–₱20,000 (plywood / steel)'
  },
  anchor: {
    n: 'Floor anchors + levelling feet',
    d: 'Four L-brackets with expansion bolts anchor the cabinet to concrete so a crowded hall cannot tip or move it.',
    s: 'M8 expansion bolts, 4 × L-bracket, rubber levelling feet',
    w: '—',
    p: '≈₱400'
  },
  sign: {
    n: 'Header sign',
    d: 'Identifies the station from across the evacuation center: 1 locker per family, zero cards or codes, 100% free & offline.',
    s: 'Printed weather-resistant decal on cabinet header',
    w: '—',
    p: '≈₱300'
  },
  lcd: {
    n: '20×4 I²C Backlit Character LCD',
    d: 'Displays clear 4-line Tagalog/English instructions, Tent # enrollment prompts (“TENT 12 — Place Finger”), assigned locker numbers, and alerts. High-contrast and low power on backup battery.',
    s: '20×4 character LCD with PCF8574 I²C backpack, 5 V',
    w: '4 wires via Logic Level Shifter (5 V, GND, SDA, SCL)',
    p: '≈₱280'
  },
  finger: {
    n: 'R307 / AS608 Optical Fingerprint Sensor',
    d: 'Identifies enrolled Family Heads (and optional backup member) in under a second. Stores mathematical templates strictly locally on-chip—never captures photos or uploads to the internet.',
    s: 'R307 / AS608 optical biometric module, 3.3–5 V UART, 1000-template flash',
    w: '4 wires UART (VCC, GND, TX, RX) to ESP32',
    p: '≈₱650'
  },
  btnBlue: {
    n: 'BLUE Push Button — Just Checking',
    d: 'Large rugged illuminated physical button designed to work reliably even with wet or damp hands. Opens the family’s locker briefly to check messages; keeps the session active and locked when shut.',
    s: '60 mm illuminated arcade / industrial push button, 5 V LED, NO switch',
    w: '22 AWG to ESP32 / MCP23017 input (pull-up) + LED drive',
    p: '≈₱140'
  },
  btnGreen: {
    n: 'GREEN Push Button — Done Charging',
    d: 'Large rugged illuminated physical button for wet or damp hands. Ends the session after phones are unplugged and the door shuts—triggers the Forgotten-Phone Safety Check via INA219 if a phone is still drawing current.',
    s: '60 mm illuminated arcade / industrial push button, 5 V LED, NO switch',
    w: '22 AWG to ESP32 / MCP23017 input (pull-up) + LED drive',
    p: '≈₱140'
  },
  helpdesk: {
    n: 'Help Desk Phone (Local Wi-Fi Dashboard)',
    d: 'Any volunteer’s smartphone connected to the ESP32’s 100% offline local Wi-Fi hotspot. Used for 1-tap Tent # sign-up (“Register Tent 12”), live “READY” and “OVERDUE” alerts, and 1-tap “Close Center” privacy reset.',
    s: 'Local HTTP / WebSocket dashboard hosted on ESP32 (zero internet)',
    w: 'Local offline Wi-Fi AP (no cellular or internet needed)',
    p: 'Existing volunteer phone (₱0)'
  },
  howto: {
    n: 'Front instruction panel',
    d: 'Simple bilingual guide right on the kiosk front: 1) Sign up once at Help Desk, 2) Touch finger to charge, 3) Touch finger + Blue (Checking) or Green (Done).',
    s: 'Printed laminated panel',
    w: '—',
    p: '≈₱200'
  },
  buzzer: {
    n: 'Active Piezo Buzzer & Driver',
    d: 'Sounds friendly confirmation beeps on fingerprint match, rapid beeps for forgotten-phone alerts, open-door chimes, and loud forced-entry alarms.',
    s: '5 V / 12 V active piezo buzzer + NPN transistor / MOSFET driver',
    w: '22 AWG from ESP32 GPIO driver',
    p: '≈₱90'
  },
  staffkey: {
    n: 'Key-locked bay access',
    d: 'Physical cam lock securing the bottom 230 V equipment bay so evacuees can never access high-voltage components.',
    s: 'Metal cam lock + key',
    w: '—',
    p: '≈₱180'
  },
  door: {
    n: 'Locker door',
    d: 'Hinged steel or plywood door with big locker number, vent slots, pull handle, strike bracket, and magnet for the door reed switch. Every metal door is electrically grounded via a braided strap.',
    s: '31 × 27 cm, piano hinge, vents, big number',
    w: 'Bonded to cabinet frame via 6 mm² copper braid',
    p: 'Part of cabinet'
  },
  led: {
    n: 'WS2812B Addressable RGB Status LED',
    d: 'Shows Green (Free), Red (Busy / Charging; flashes if forced open), or Amber (Open for check-in/pickup, or blinks when past the 2-hour overdue limit) on every locker door.',
    s: '6 × WS2812B addressable 5 V RGB LEDs',
    w: '22 AWG (5 V, GND, Data via 330 Ω resistor) from ESP32',
    p: '≈₱220 (strip / 6 LEDs)'
  },
  ina219: {
    n: 'INA219 Current Sensor',
    d: 'Measures real-time charging current per locker (via 0.1 Ω shunt). Detects plugged-in phones to start the 2-hour timer, catches forgotten phones when Done is pressed, and spots 100% full-charge current drop early.',
    s: 'INA219 I²C high-side DC current/power sensor (up to 3.2 A / 26 V)',
    w: 'High-side inline on 12 V locker feed; I²C pair to TCA9548A channel',
    p: '≈₱130 each (×6)'
  },
  mux: {
    n: 'TCA9548A 8-Channel I²C Multiplexer',
    d: 'Allows the ESP32 to read all 6 INA219 current sensors cleanly over two I²C wires with zero address conflicts.',
    s: 'TCA9548A 8-channel I²C switch breakout, 3.3 V',
    w: 'SDA/SCL to ESP32; channels 0–5 to the 6 INA219 sensors',
    p: '≈₱120'
  },
  lock: {
    n: '12 V Electric Cabinet Solenoid Lock',
    d: 'Fail-secure lock that keeps each locker door securely shut even without power, and includes an internal mechanical emergency release lever.',
    s: '12 V DC cabinet solenoid lock (~0.6–1 A pulse) + internal release lever',
    w: '20 AWG pair via lock MOSFET + 1N4007 flyback diode',
    p: '₱280 each (×6)'
  },
  strike: {
    n: 'Strike bracket',
    d: 'Steel L-bracket on the inside of the door that engages the slanted solenoid bolt automatically when pushed shut.',
    s: '2 mm steel bracket',
    w: '—',
    p: 'Part of cabinet'
  },
  reed: {
    n: 'Magnetic Door Reed Switch',
    d: 'Detects whether each locker door is open or firmly shut. Confirms doors are closed before locking/freeing, triggers forgotten-phone check, and sounds forced-entry alarms if pried open.',
    s: 'MC-38 wired magnetic reed switch + door magnet',
    w: '24 AWG pair to MCP23017 / ESP32 with pull-up + 100 nF filter',
    p: '≈₱35 each (×6)'
  },
  charger: {
    n: '4-Port 12 V → 5 V Fast-Charging USB Module',
    d: 'Provides 4 dedicated fast-charging USB ports inside every locker (24 ports total across the station). Powered through the locker’s INA219 sensor and charging-cutoff MOSFET.',
    s: '12 V in → 4 × 5 V / QC3.0 USB buck module',
    w: '16 AWG pair from fuse block → charging MOSFET → INA219',
    p: '≈₱380 each (×6)'
  },
  cables: {
    n: 'Heavy-Duty Tethered Multi-Tip Charging Cables',
    d: 'Supports USB-C, Lightning, and Micro-USB phones (4 per locker, 24 total); tethered inside so they never walk away and designed for easy swap when worn out.',
    s: '24 × short braided multi-tip / USB-C / Lightning / Micro-USB cables',
    w: 'Plugged into locker 4-port USB module, strain-relieved',
    p: '≈₱65 each (×24)'
  },
  phone: {
    n: 'Family phones (up to 4 per Tent #)',
    d: 'Each Tent # shares 1 locker with 4 ports in a ventilated rack. INA219 monitors total draw so the station knows when phones are plugged in, forgotten, or 100% full.',
    s: 'Slotted non-conductive phone rack inside each locker',
    w: '—',
    p: '≈₱150 rack'
  },
  esp: {
    n: 'ESP32 Microcontroller DevKit',
    d: 'Main offline brain that controls lockers, 2-hour timers, fingerprint auth, current sensors, and hosts the local Help Desk Wi-Fi dashboard with zero internet required.',
    s: 'ESP32 DevKit (30/38-pin, Wi-Fi AP, dual-core, NVS flash)',
    w: '5 V from buck; I²C to MCP23017, DS3231, TCA9548A, LCD; UART to R307; SPI to microSD',
    p: '≈₱320'
  },
  mcp: {
    n: 'MCP23017 I²C GPIO Expander + Logic Level Shifter',
    d: 'Safely expands control outputs for all 12 locker MOSFET switches (6 unlock + 6 charge cutoff) and matches 3.3 V / 5 V logic levels for the 20×4 LCD display.',
    s: 'MCP23017 16-bit I²C expander + 4-ch bidirectional 3.3 V ↔ 5 V shifter',
    w: 'I²C SDA/SCL to ESP32; 12 GPIO outputs to MOSFET gates',
    p: '≈₱160 (set)'
  },
  rtc: {
    n: 'DS3231 Real-Time Clock Module',
    d: 'Battery-backed precision clock (CR2032) that keeps accurate offline date and time for 2-hour timers and session logs even during long power blackouts.',
    s: 'DS3231 AT24C32 I²C RTC with CR2032 coin battery',
    w: 'I²C SDA/SCL + 3.3 V / GND',
    p: '≈₱120'
  },
  sd: {
    n: 'SPI microSD Card Module & Memory Card (Optional)',
    d: 'Saves simple anonymous offline usage logs (number of sessions, Tent # counts, and durations) for post-disaster LGU/barangay reporting.',
    s: 'SPI microSD reader module + 8–16 GB microSD card',
    w: 'SPI bus (MOSI, MISO, SCK, CS) to ESP32',
    p: '≈₱220'
  },
  mosfet: {
    n: '12 × Logic-Level MOSFET Switches & Flyback Diodes',
    d: 'Two banks of 6 switches: 6 switches fire 12 V solenoid unlocks (with 1N4007 flyback diodes); 6 switches automatically cut 12 V charging power at the 2-hour overdue limit or thermal trip.',
    s: '12 × logic-level MOSFET modules (e.g. D4184 / IRLZ44N) + 6 × 1N4007 diodes',
    w: 'Gates from MCP23017; 12 V Rail B for locks, 12 V Rail A for chargers',
    p: '≈₱45 each (×12)'
  },
  fan: {
    n: '45 °C Thermal Cutoff & Cooling Fans',
    d: 'Pulls warm air out of the locker cabinet and automatically pauses charging power if internal temperature exceeds 45 °C.',
    s: 'KSD301 45 °C NC thermal cutoff switch + dual 80 mm 12 V cooling fans',
    w: '20 AWG from Rail A; thermal cutoff wired in series with charging enable',
    p: '≈₱450 (with fuse block set)'
  },
  psuA: {
    n: '12 V High-Capacity Power Supply (Rail A)',
    d: 'Dedicated power supply feeding all 24 phone-charging ports when wall or generator power is active. Safely drops out during blackouts without affecting locks or controls.',
    s: '12 V 30 A (360 W) switching PSU (e.g. Mean Well LRS-350-12)',
    w: '230 V AC in from breaker; 10 AWG 12 V out to 6-way fuse block',
    p: '₱1,996'
  },
  psuB: {
    n: '12 V DC Mini-UPS Controller (Rail B)',
    d: 'Switches seamlessly (zero-ms) to the internal backup battery during blackouts so the ESP32, fingerprint scanner, LCD, and solenoid locks never shut off.',
    s: '12 V 5 A DC Mini-UPS / access-control backup controller',
    w: '230 V AC in + 16 AWG battery link + 18 AWG to buck & lock bus',
    p: '≈₱1,400'
  },
  battery: {
    n: '12 V Rechargeable Backup Battery (SLA or LiFePO4)',
    d: 'Keeps the ESP32, fingerprint scanner, 20×4 LCD, sensors, and solenoid locks running for hours during blackouts—so no family’s phone can ever get trapped inside.',
    s: '12 V 7 Ah SLA or 12.8 V LiFePO4 battery + 10 A inline fuse',
    w: '16 AWG pair with 10 A fuse within 10 cm of + terminal',
    p: '≈₱650–₱1,500'
  },
  buck: {
    n: '12 V → 5 V Buck Voltage Converter',
    d: 'Steps 12 V Rail B backup power down cleanly to regulated 5 V for the ESP32, 20×4 LCD, R307 fingerprint sensor, WS2812B LEDs, and buzzer.',
    s: 'LM2596 / XL4015 12 V → 5 V 3–5 A DC-DC buck converter',
    w: '18 AWG in from Rail B; short 5 V leads + 1000 µF filter cap',
    p: '≈₱180'
  },
  fuse: {
    n: '6-Way Blade Fuse Block',
    d: 'Provides dedicated per-locker overcurrent protection (one 7.5 A blade fuse per locker) so a shorted cable in one locker never affects the other five.',
    s: '6-way 12 V automotive blade fuse block with 6 × 7.5 A fuses',
    w: '10 AWG in from Rail A PSU; 16 AWG out to each locker MOSFET/INA219',
    p: '≈₱350'
  },
  breaker: {
    n: 'Circuit Breaker & Voltage Protector',
    d: 'Guards internal electronics against overloads, hard shorts, and unstable generator voltage surges/brownouts.',
    s: '2-pole 10 A MCB + DIN-rail AC voltage protector / MOV surge guard',
    w: '2.0 mm² (14 AWG) 3-core AC wiring inside locked bay',
    p: '≈₱950'
  },
  rcd: {
    n: '30 mA RCCB (Residual Current Breaker)',
    d: 'Protects evacuees and volunteers from electrical shock by cutting 230 V AC in milliseconds if even 30 mA leaks to earth. Press its T button monthly to test.',
    s: '2-pole 30 mA Type A RCCB on DIN rail before the breaker',
    w: 'Live + Neutral through RCCB; Earth wire bypasses straight to earth stud',
    p: '≈₱1,200'
  },
  bay: {
    n: 'Key-Locked Bottom Equipment Bay',
    d: 'All 230 V power parts sit inside this key-locked bottom bay completely inaccessible to evacuees, separating high-voltage wiring from user areas.',
    s: '100 × 47 cm bottom bay with vents and key lock',
    w: 'Bay door grounded via braided copper earth strap',
    p: 'Part of cabinet'
  },
  spine: {
    n: 'Rear cable spine',
    d: 'Dedicated rear service channel separating 12 V power ducts from low-voltage I²C, UART, and reed-switch signal wiring.',
    s: '2 slotted PVC wiring ducts 25 × 25 mm',
    w: 'Left duct = 12 V charging power; right duct = I²C/UART/control signals',
    p: '≈₱300'
  },
  gland: {
    n: 'Weatherproof AC Inlet',
    d: 'Weatherproof IEC / industrial AC power inlet with strain relief at the lower rear, separating incoming 230 V mains cleanly from user areas.',
    s: 'IP65 weatherproof AC inlet + PG16 strain-relief gland',
    w: '3-core 2.0 mm² cord; earth core goes directly to cabinet earth stud',
    p: '≈₱280'
  },
  earth: {
    n: 'Earth Stud & Earth Wiring',
    d: 'Brass stud bolted to bare metal bonding the AC inlet earth pin, cabinet frame, both power supplies, and DIN earth terminal so any live fault trips the 30 mA RCCB immediately.',
    s: 'M6 brass stud, star washer, 2.5 mm² green-yellow wire, ring terminals',
    w: 'AC inlet earth pin → stud → frame, doors, Rail A PSU, Rail B UPS',
    p: '≈₱250'
  },
  bond: {
    n: 'Earth Bonding Straps',
    d: 'Braided copper straps bonding every steel locker door and the equipment bay door to the earthed cabinet frame so paint or hinges never leave a door ungrounded.',
    s: '7 × 6 mm² tinned copper braided straps (10 cm)',
    w: 'Door → frame (6 locker doors + bay door)',
    p: '≈₱35 each (×7)'
  },
  tester: {
    n: 'Outlet tester',
    d: 'Plug into any evacuation-center wall outlet before connecting the station to confirm Live, Neutral, and Earth are properly wired.',
    s: '3-LED plug-in socket tester',
    w: '—',
    p: '≈₱300'
  },
  genEarth: {
    n: 'Generator earth rod',
    d: 'Earth rod for portable generators whose manual requires frame grounding, plus electrician check of neutral-earth bonding so the 30 mA RCCB trips reliably.',
    s: '1.5 m copper-clad rod + clamp + 4 mm² green-yellow wire',
    w: 'Generator earth terminal → earth rod',
    p: '≈₱650'
  },
  cord: {
    n: 'Heavy-duty grounded AC cord',
    d: '3-core 2.0 mm² power cord with earth pin running from the weatherproof AC inlet to the outdoor generator or grounded wall outlet.',
    s: '3-core 2.0 mm² (14 AWG), ≤15 m, grounded plug',
    w: 'Live, Neutral, Earth',
    p: '≈₱1,200'
  },
  generator: {
    n: 'Generator (power source)',
    d: 'Any 230 V generator (≥1 kVA) kept outdoors at least 6 m from doors and windows. The voltage protector guards the station from unstable generator surges.',
    s: '≥1 kVA 230 V 60 Hz generator',
    w: 'Weatherproof AC cord to station inlet',
    p: 'Barangay / LGU unit'
  },
  outlet: {
    n: 'Wall outlet (power source)',
    d: 'Grounded 230 V wall outlet when grid power is active. Tested first with the plug-in outlet tester.',
    s: '230 V grounded 15 A outlet',
    w: '3-core grounded cord',
    p: '—'
  },
  extinguisher: {
    n: 'Fire extinguisher',
    d: 'ABC or CO₂ fire extinguisher staged within 3 m of the charging station in case of a damaged lithium phone battery.',
    s: '4.5 kg ABC dry chemical or CO₂',
    w: '—',
    p: '≈₱1,800'
  },
  queue: {
    n: 'Queue lane & Help Desk zone',
    d: 'Floor tape keeps evacuees lining up beside the Help Desk and kiosk without blocking access to the 6 locker doors.',
    s: 'High-visibility yellow floor tape',
    w: '—',
    p: '≈₱150'
  }
};

/* PART 2 — Exact 24 Hardware Components organized into the 6 subsystems from Page 2.
   [component, role, qtyLabel, qtyNum, unitPeso, priceType ('s'|'e'), subsystem, partKey] */
export const BOM = [
  // Brain, I/O & Clock
  ['ESP32 Microcontroller DevKit', 'Main offline brain that controls lockers, timers, sensors, and hosts the local Help Desk Wi-Fi dashboard.', '1', 1, 320, 'e', 'Brain, I/O & Clock', 'esp'],
  ['MCP23017 I²C GPIO Expander + Logic Level Shifter', 'Safely expands control outputs for all 12 locker switches and matches voltage levels for the display.', '1 set', 1, 160, 'e', 'Brain, I/O & Clock', 'mcp'],
  ['DS3231 Real-Time Clock Module', 'Battery-backed clock that keeps accurate offline date and time even during power blackouts.', '1', 1, 120, 'e', 'Brain, I/O & Clock', 'rtc'],
  ['SPI microSD Card Module & Memory Card (Optional)', 'Saves simple offline usage logs (number of sessions and durations) for post-disaster reporting.', '1', 1, 220, 'e', 'Brain, I/O & Clock', 'sd'],

  // Front Kiosk & Security
  ['20×4 I²C Backlit Character LCD', 'Displays clear 4-line Tagalog/English instructions, Tent # prompts, and locker numbers.', '1', 1, 280, 'e', 'Front Kiosk & Security', 'lcd'],
  ['Large Illuminated Push Buttons (Blue & Green)', 'Rugged physical buttons (Just Checking / Done Charging) that work reliably with wet hands.', '2', 2, 140, 'e', 'Front Kiosk & Security', 'btnBlue'],
  ['R307 / AS608 Optical Fingerprint Sensor', 'Identifies enrolled Family Heads in under a second and stores math templates locally on-chip.', '1', 1, 650, 'e', 'Front Kiosk & Security', 'finger'],
  ['Active Piezo Buzzer & Driver', 'Sounds friendly confirmation beeps, forgotten-phone alerts, open-door chimes, and forced-entry alarms.', '1', 1, 90, 'e', 'Front Kiosk & Security', 'buzzer'],

  // Per-Locker Sensing & Control
  ['INA219 Current Sensor', 'Measures charging current per locker to detect plugged-in phones, forgotten phones, and 100% full charge.', '6', 6, 130, 'e', 'Per-Locker Sensing & Control', 'ina219'],
  ['TCA9548A 8-Channel I²C Multiplexer', 'Allows the ESP32 to read all 6 current sensors cleanly over two wires with zero address conflicts.', '1', 1, 120, 'e', 'Per-Locker Sensing & Control', 'mux'],
  ['Magnetic Door Reed Switch', 'Detects whether each locker door is open or firmly shut and triggers alarms if pried open.', '6', 6, 35, 'e', 'Per-Locker Sensing & Control', 'reed'],
  ['12 V Electric Cabinet Solenoid Lock', 'Keeps each locker door securely locked and includes an internal mechanical emergency release lever.', '6', 6, 280, 's', 'Per-Locker Sensing & Control', 'lock'],
  ['Logic-Level MOSFET Switches & Flyback Diodes', '6 switches fire solenoid unlocks; 6 switches automatically cut charging power at the 2-hour limit.', '12', 12, 45, 'e', 'Per-Locker Sensing & Control', 'mosfet'],
  ['WS2812B Addressable RGB Status LEDs', 'Shows Green (Free), Red (Charging), or Amber (Open / Overdue) on every locker door.', '6', 1, 220, 'e', 'Per-Locker Sensing & Control', 'led'],

  // Phone Charging Hardware
  ['4-Port 12 V → 5 V Fast-Charging USB Modules', 'Provides 4 dedicated charging ports inside every locker (24 ports total across the station).', '6', 6, 380, 'e', 'Phone Charging Hardware', 'charger'],
  ['Heavy-Duty Tethered Multi-Tip Charging Cables', 'Supports USB-C, Lightning, and Micro-USB phones; designed for easy swap if worn out.', '24', 24, 65, 'e', 'Phone Charging Hardware', 'cables'],

  // Power, Cooling & Electrical Safety
  ['12 V High-Capacity Power Supply (Rail A)', 'Dedicated supply powering all 24 phone-charging ports when wall or generator power is active.', '1', 1, 1996, 's', 'Power, Cooling & Electrical Safety', 'psuA'],
  ['12 V DC Mini-UPS Controller (Rail B)', 'Switches seamlessly to battery backup during blackouts so controls and locks never shut off.', '1', 1, 1400, 'e', 'Power, Cooling & Electrical Safety', 'psuB'],
  ['12 V Rechargeable Backup Battery (SLA or LiFePO4)', 'Keeps the ESP32, fingerprint scanner, screen, and solenoid locks running for hours without power.', '1', 1, 650, 's', 'Power, Cooling & Electrical Safety', 'battery'],
  ['12 V → 5 V Buck Voltage Converter', 'Steps 12 V backup power down cleanly to 5 V for the microcontroller, display, and sensors.', '1', 1, 180, 'e', 'Power, Cooling & Electrical Safety', 'buck'],
  ['30 mA RCCB, Circuit Breaker & Voltage Protector', 'Protects users from electrical shock and guards internal electronics against unstable generator surges.', '1 set', 1, 2150, 'e', 'Power, Cooling & Electrical Safety', 'rcd'],
  ['6-Way Blade Fuse Block, 45 °C Thermal Cutoff & Cooling Fans', 'Prevents per-locker overcurrent and automatically pauses charging if the cabinet gets too hot.', '1 set', 1, 800, 'e', 'Power, Cooling & Electrical Safety', 'fuse'],
  ['Weatherproof AC Inlet, Earth Bonding Straps & Wiring', 'Safely bonds cabinet frame and doors to ground and separates high-voltage wiring from user areas.', '1 lot', 1, 2400, 'e', 'Power, Cooling & Electrical Safety', 'earth'],

  // Enclosure
  ['6-Locker Cabinet (Marine Plywood Prototype or Powder-Coated Steel)', 'Houses the 6 individual family lockers, front kiosk panel, and key-locked bottom equipment bay.', '1', 1, 15000, 'e', 'Enclosure', 'shell']
];

export const WIRES = [
  ['Generator / outlet → weatherproof AC inlet', '3-core 2.0 mm² (14 AWG) flexible', 15, '1.6 A', '0.9 %', 'Heavy-duty cord with earth pin; no daisy-chained strips'],
  ['AC inlet → 30 mA RCCB → breaker + voltage protector', '3-core 2.0 mm²', 0.5, '1.6 A', '—', 'All 230 V stays strictly inside key-locked bottom bay'],
  ['Earth stud → Rail A PSU, Mini-UPS, DIN earth', '2.5 mm² green-yellow', 1.2, '0 A (fault only)', '—', 'Ring terminals + star washer on bare metal'],
  ['Each door → cabinet frame (×7)', 'Tinned copper braid 6 mm²', 0.1, '0 A (fault only)', '—', 'Under 0.5 Ω from AC inlet earth pin to every door'],
  ['Rail A PSU → 6-way blade fuse block', '10 AWG (5.3 mm²) red/black', 0.4, '25 A', '0.6 %', 'Through 45 °C thermal cutoff relay / switch'],
  ['Fuse block → Charge MOSFET → INA219 → 4-port USB (×6)', '16 AWG red/black pair', 1.5, '6.5 A', '2.1 %', '7.5 A fuse per locker; INA219 sits high-side on 12 V feed'],
  ['Backup battery → 12 V DC Mini-UPS (Rail B)', '16 AWG + 10 A inline fuse', 0.4, '5 A', '0.5 %', 'Inline fuse within 10 cm of battery + terminal'],
  ['Mini-UPS → 12 V→5 V Buck → ESP32, LCD, R307, LEDs', '18 AWG', 0.7, '1.2 A', '0.3 %', '1000 µF capacitor near ESP32 5 V rail'],
  ['Rail B lock bus → Lock MOSFET → Solenoid (×6)', '20 AWG pair', 1.2, '1 A pulse', '0.7 %', '1N4007 flyback diode across every solenoid coil'],
  ['ESP32 ↔ MCP23017, DS3231, TCA9548A, 20×4 LCD', '24 AWG twisted I²C (SDA/SCL)', 0.6, '<20 mA', '—', 'Logic level shifter for 5 V LCD; 4.7 kΩ pull-ups'],
  ['TCA9548A → INA219 sensors (×6)', '24 AWG shielded pair', 0.8, '<10 mA', '—', 'Dedicated mux channel per locker — zero address conflicts'],
  ['ESP32 ↔ R307 / AS608 Fingerprint Sensor', '4-core 24 AWG UART', 0.9, '120 mA', '—', '57600 baud UART; templates stay strictly inside sensor'],
  ['MCP23017 / ESP32 → Reed switches (×6) & 2 Buttons', '24 AWG pair', 0.8, '<5 mA', '—', 'Hardware RC debounce + pull-ups; reliable with wet hands'],
  ['ESP32 → WS2812B LEDs (×6)', '22 AWG (5 V, GND, Data)', 1.0, '0.36 A', '—', '330 Ω resistor on data line']
];

/* Power load breakdown: [label, watts, onBatteryRailB] */
export const LOADS = [
  ['Phone charging (24 ports, Rail A)', 240, 0],
  ['Cooling fans (Rail A)', 3, 0],
  ['ESP32 + Wi-Fi AP + MCP23017 + DS3231 + microSD', 1.8, 1],
  ['20×4 Backlit Character LCD', 0.6, 1],
  ['R307 / AS608 Fingerprint Sensor', 0.6, 1],
  ['WS2812B Status LEDs (6) + 2 Button LEDs', 1.4, 1],
  ['TCA9548A + 6 × INA219 Current Sensors', 0.2, 1],
  ['One Solenoid Lock pulse (≈0.8 s)', 12, 1]
];

/* Sensor Logic Truth Table: Reed Switch + INA219 Current Sensor + 2-Hr Timer */
export const SENSOR_TRUTH = [
  {
    door: 'Shut',
    amps: '0.0 A',
    timer: 'Idle',
    status: 'Free (Green)',
    led: 'free',
    note: 'Empty and ready for the next registered Tent #.'
  },
  {
    door: 'Open',
    amps: '0.0–2.4 A',
    timer: 'Active / Waiting',
    status: 'Open for Check-In or Pickup (Amber)',
    led: 'open',
    note: 'Family Head is plugging in phones, checking messages, or unplugging.'
  },
  {
    door: 'Shut',
    amps: '> 0.3 A',
    timer: '0–120 min',
    status: 'Busy / Charging (Red)',
    led: 'busy',
    note: 'INA219 confirms power flowing → locked, 2-hour timer running.'
  },
  {
    door: 'Shut',
    amps: 'Drops < 0.2 A',
    timer: '< 120 min',
    status: 'Finished Early — Ready Alert (Red)',
    led: 'busy',
    note: 'All phones reached 100% full → Help Desk phone shows “READY: Locker X — Tent Y”.'
  },
  {
    door: 'Shut',
    amps: 'Cut (MOSFET OFF)',
    timer: '> 120 min',
    status: 'Overdue — Charging Stopped (Amber Blink)',
    led: 'open',
    note: 'MOSFET cuts 12 V charge power, door stays locked → Help Desk shows “OVERDUE”.'
  },
  {
    door: 'Shut after Done',
    amps: '> 0.2 A',
    timer: 'Checkout',
    status: 'Forgotten-Phone Safety Check (Beep + Pop Open)',
    led: 'open',
    note: 'Phone still plugged in after pressing Green (Done) → beeps and pops door right back open!'
  },
  {
    door: 'Forced Open',
    amps: 'Any',
    timer: 'No unlock pulse',
    status: 'Forced-Entry Alarm (Red Flash + Siren)',
    led: 'alarm',
    note: 'Reed switch opens without a solenoid pulse → piezo alarm + Help Desk alert.'
  }
];

/* Guided tour synced to the 3D model */
export const TOUR = [
  {
    t: 'Meet BantayCharge (Zero Cards, 100% Offline)',
    b: 'Six family lockers (24 charging ports), one rugged front kiosk, a volunteer Help Desk phone right beside it, and all 230 V power locked safely in the bottom bay. No cards, no passwords, and zero internet.',
    view: 'overview',
    act: 'reset'
  },
  {
    t: 'Step 1: One-Time Sign-Up at the Help Desk (~10 sec)',
    b: 'The Family Head shows their evacuation ID (e.g., Tent 12). The volunteer taps “Register Tent 12” on the offline Help Desk phone. The 20×4 LCD lights up “TENT 12 — Place Finger” and the R307 sensor enrolls their print (plus 1 optional backup member).',
    view: 'helpdesk',
    act: 'step1Enroll'
  },
  {
    t: 'Rugged Kiosk Built for Wet Hands & Blackouts',
    b: 'A high-contrast 20×4 Tagalog/English LCD, an R307 optical fingerprint scanner, and two large illuminated physical buttons—BLUE (Just Checking) and GREEN (Done Charging)—work reliably even with wet or damp hands.',
    view: 'kiosk',
    act: 'labelsKiosk'
  },
  {
    t: 'Locker Status Light Guide',
    b: 'WS2812B RGB lights show status at a glance: Green = Free, Red = Busy / Charging (flashes if forced), Amber = Open for check-in/pickup or blinking when past the 2-hour overdue limit.',
    view: 'lockers',
    act: 'ledDemo'
  },
  {
    t: 'Step 2: Self-Service Charging (~5 sec)',
    b: 'The Family Head walks up alone and touches the fingerprint scanner. An available locker pops open—lower lockers automatically go to seniors, PWDs, and pregnant women. Up to 4 family phones plug in; 1 active locker per Tent #.',
    view: 'locker',
    act: 'step2Charge'
  },
  {
    t: 'Inside Each Locker: INA219 Current Sensor & 4-Port USB',
    b: 'Each locker has a 4-port 12 V → 5 V fast-charging module, 4 tethered multi-tip cables (USB-C, Lightning, Micro-USB), a solenoid lock with internal emergency release, a reed switch, and an INA219 current sensor that sees power flowing.',
    view: 'lockerClose',
    act: 'insideLocker'
  },
  {
    t: 'Step 3: Wet-Hand Buttons & Forgotten-Phone Safety Check',
    b: 'Touch fingerprint, then press BLUE (Just Checking) or GREEN (Done Charging). If someone presses Done and shuts the door while a phone is still plugged in, the INA219 detects the draw, the buzzer beeps, and the locker immediately pops back open!',
    view: 'kioskWide',
    act: 'step3Forgotten'
  },
  {
    t: 'Step 4: Early Full-Charge & 2-Hour Overdue Alerts',
    b: 'If phones hit 100% early, the current drop alerts the Help Desk phone (“READY: Locker 3 — Tent 12”). Past 2 hours, the locker’s charging MOSFET cuts power while keeping the door locked, Amber blinks, and the Help Desk gets “OVERDUE: Locker 3 — Tent 12”.',
    view: 'helpdesk',
    act: 'step4Overdue'
  },
  {
    t: 'Step 5: One-Tap End of Evacuation (Privacy Reset)',
    b: 'When families go home, a volunteer taps “Close Center” on the Help Desk phone. All fingerprint templates on the R307 chip and Tent # links are permanently erased. Zero photos, zero internet.',
    view: 'helpdesk',
    act: 'step5Close'
  },
  {
    t: 'Rear Spine: ESP32, Expander, RTC, Mux & 12 MOSFETs',
    b: 'Behind the lockers sit the ESP32 brain, MCP23017 GPIO expander + level shifter, DS3231 battery-backed RTC, optional microSD logger, TCA9548A I²C mux for all 6 INA219 sensors, and 12 MOSFET switches (6 locks + 6 charging cutoffs).',
    view: 'spine',
    act: 'brains'
  },
  {
    t: 'Two Power Rails & Dedicated Backup Battery',
    b: 'Rail A (orange) powers all 24 phone ports and cooling fans. Rail B (blue) uses a 12 V DC Mini-UPS + backup battery (SLA or LiFePO4) and 5 V buck converter to keep the ESP32, LCD, fingerprint scanner, and locks running during blackouts.',
    view: 'bay',
    act: 'bayWires'
  },
  {
    t: 'What Happens When the Power Goes Out?',
    b: 'Phone charging pauses safely until grid or generator returns, while the internal backup battery keeps the scanner, display, and locks running for hours—so no family’s phone can ever get trapped inside.',
    view: 'bay',
    act: 'outage'
  },
  {
    t: 'Earthing & 30 mA RCCB Fault Protection',
    b: 'All 230 V parts stay inside the key-locked bottom bay. Green-yellow earth wires and braided door straps bond all metal to ground—if a live wire touches metal, the 30 mA RCCB trips in milliseconds.',
    view: 'faultBay',
    act: 'earth'
  },
  {
    t: 'Thermal & Site Safety Around the Cabinet',
    b: '6-way blade fuse block, 45 °C thermal cutoff + cooling fans, weatherproof AC inlet, generator kept 6 m+ outdoors, floor anchors, queue lane, and an ABC/CO₂ fire extinguisher within 3 m.',
    view: 'safety',
    act: 'safety'
  }
];

/* "What if…" scenarios played live on the 3D model */
export const SCENARIOS = [
  {
    id: 'forgotten',
    q: 'Someone presses Done but forgets a phone plugged in',
    steps: [
      'Family Head touches their fingerprint and presses GREEN · Done Charging.',
      'They unplug 2 phones but accidentally leave 1 phone still plugged in and shut the door.',
      'The locker’s INA219 current sensor detects charging current still flowing (> 0.2 A).',
      'The piezo buzzer beeps rapidly, the LCD flashes “PHONE STILL PLUGGED IN!”, and the solenoid immediately pops the door back open.',
      'Once the last phone is unplugged and the door shuts (0.0 A), the light turns Green (Free).'
    ],
    play: 'forgotten'
  },
  {
    id: 'earlyFull',
    q: 'All phones reach 100% full before the 2-hour limit',
    steps: [
      'Tent 12 has been charging in Locker 3 for 65 minutes.',
      'As all phones top up to 100%, Locker 3’s INA219 current sensor sees total draw drop cleanly below the trickle threshold.',
      'The ESP32 sends an offline Wi-Fi alert to the volunteer Help Desk phone: “READY: Locker 3 — Tent 12”.',
      'A volunteer notifies Tent 12 so the family picks up early and frees the locker with zero wasted time.'
    ],
    play: 'earlyFull'
  },
  {
    id: 'overdue',
    q: 'A family stays past the 2-hour charging limit',
    steps: [
      'The DS3231 RTC + ESP32 timer hits 2:00 hours on Locker 3 (Tent 12).',
      'Locker 3’s charging MOSFET automatically switches OFF, stopping 12 V power to its 4 USB ports while keeping the door safely locked.',
      'Locker 3’s WS2812B LED starts blinking Amber (Overdue).',
      'The Help Desk phone displays “OVERDUE: Locker 3 — Tent 12” so a volunteer can walk straight to Tent 12 and call the Family Head.'
    ],
    play: 'overdue'
  },
  {
    id: 'outage',
    q: 'The power goes out or the generator stops',
    steps: [
      'Rail A (12 V high-capacity supply) drops out, so phone charging pauses safely.',
      'Rail B (12 V DC Mini-UPS) switches seamlessly to the internal SLA / LiFePO4 backup battery.',
      'The ESP32, R307 fingerprint scanner, 20×4 LCD, DS3231 clock, and solenoid locks keep running for hours.',
      'Any Family Head can still walk up, scan their fingerprint, and retrieve their phones—no phone can ever get trapped inside (and every lock also has an internal mechanical release lever).'
    ],
    play: 'outage'
  },
  {
    id: 'fault',
    q: 'A live 230 V wire touches the metal cabinet',
    steps: [
      'Inside the key-locked bottom bay, a worn 230 V live wire touches the steel frame.',
      'Without earth bonding, nothing trips and the cabinet sits at 230 V until someone touches a door handle.',
      'With the earth stud and braided door straps, fault current flows safely through the green-yellow earth wire back to the plug.',
      'The 30 mA RCCB detects the imbalance and trips in milliseconds; Rail B battery keeps the locks and scanner working.',
      'Staff repair the damaged wire inside the locked bay and reset the RCCB.'
    ],
    play: 'fault'
  },
  {
    id: 'secondLocker',
    q: 'A family tries to claim a second locker at the same time',
    steps: [
      'Tent 12 already has phones charging in Locker 3.',
      'The Family Head (or their enrolled backup member) touches the fingerprint scanner again.',
      'Because each Tent # is strictly limited to 1 active locker, the ESP32 does not open a second locker.',
      'Instead, the 20×4 LCD displays “TENT 12: LOCKER 3 — Press BLUE (Check) or GREEN (Done)” so every family gets a fair turn.'
    ],
    play: 'secondLocker'
  },
  {
    id: 'wetHands',
    q: 'An evacuee arrives in the rain with wet or damp hands',
    steps: [
      'Capacitive touchscreens fail when fingers are wet or muddy during a storm.',
      'BantayCharge uses no touchscreen: the Family Head wipes a finger on their shirt and touches the R307 optical sensor.',
      'They press the large rugged illuminated BLUE (Just Checking) or GREEN (Done Charging) physical push button.',
      'The mechanical switch triggers reliably every time and unlocks their locker in ~3 seconds.'
    ],
    play: 'wetHands'
  },
  {
    id: 'forced',
    q: 'Someone tries to pry a locker door open',
    steps: [
      'Locker 3 is locked and charging Tent 12’s phones.',
      'Someone pries the door open: the magnetic reed switch reports OPEN without any solenoid unlock pulse from the ESP32.',
      'The active piezo buzzer sounds the forced-entry alarm, the WS2812B LEDs flash Red, and the Help Desk phone receives an immediate tamper alert.',
      'The event is timestamped by the DS3231 RTC and logged to the optional microSD card.'
    ],
    play: 'forced'
  },
  {
    id: 'open',
    q: 'A locker door is accidentally left ajar',
    steps: [
      'After checking messages, a user walks away without firmly shutting the door.',
      'The magnetic reed switch stays OPEN and the LED stays Amber.',
      'After 60 seconds, the piezo buzzer sounds an open-door chime and the 20×4 LCD prompts them to close Locker 1.',
      'If still open after 3 minutes, the Help Desk phone alerts a volunteer to check the locker.'
    ],
    play: 'open'
  },
  {
    id: 'heat',
    q: 'The cabinet gets too hot (> 45 °C)',
    steps: [
      'Multiple fast-charging phones generate heat inside the cabinet on a humid afternoon.',
      'The dual 12 V cooling fans pull warm air out through the rear vents.',
      'If internal temperature reaches 45 °C, the thermal cutoff automatically pauses Rail A charging power while keeping doors locked and Rail B controls active.',
      'Once cooled below the safe threshold, charging resumes automatically.'
    ],
    play: 'heat'
  },
  {
    id: 'full',
    q: 'All six lockers are currently in use',
    steps: [
      'All 6 lockers glow Red (Busy / Charging), supporting up to 24 family phones at once.',
      'A registered Family Head touches the scanner; the 20×4 LCD shows “ALL 6 LOCKERS FULL” and the soonest locker reaching its 2-hour limit.',
      'Early full-charge (“READY”) alerts to the Help Desk help turn over lockers before 2 hours are even up.'
    ],
    play: 'full'
  },
  {
    id: 'end',
    q: 'The evacuation ends and families return home',
    steps: [
      'A volunteer connects to the local Help Desk Wi-Fi dashboard and taps “Close Center” (1 tap).',
      'The ESP32 sends an erase command to the R307 / AS608 fingerprint sensor, permanently deleting every stored mathematical template.',
      'All Tent # links and active session records are wiped cleanly (only optional anonymous session counts remain on microSD if enabled).',
      'All 6 lockers show Green (Free) and the station is clean and ready for the next emergency.'
    ],
    play: 'end'
  }
];

export const SAFETY = [
  {
    g: 'Privacy Built Into Hardware',
    part: 'finger',
    items: [
      'Fingerprint templates stay strictly inside the offline R307 / AS608 chip—no photos or raw fingerprint images are ever captured.',
      '100% offline with zero internet connection or cloud uploads.',
      '1-tap “Close Center” button on the Help Desk phone permanently erases all stored fingerprint templates and Tent # links after the evacuation.',
      'Aligned with the Philippine Data Privacy Act of 2012 (RA 10173).'
    ]
  },
  {
    g: 'Electrical Shock & Surge Protection',
    part: 'rcd',
    items: [
      'All 230 V AC power parts sit inside the key-locked bottom equipment bay, completely inaccessible to evacuees.',
      '30 mA RCCB cuts 230 V power in milliseconds if current leaks to earth.',
      'Circuit breaker & AC voltage protector guard internal electronics against unstable generator surges.',
      'Weatherproof AC inlet, earth stud, and braided copper earth bonding straps ground the frame and every door.',
      '6-way blade fuse block provides individual per-locker overcurrent protection; flyback diodes suppress solenoid spikes.'
    ]
  },
  {
    g: 'Theft & Tamper Security',
    part: 'lock',
    items: [
      '12 V fail-secure electric cabinet solenoid locks stay shut without power.',
      'Magnetic reed switch + solenoid state catch forced doors immediately, sounding the piezo siren and flashing Red LEDs.',
      'Strictly 1 active locker per Tent # prevents hoarding; optional 1 backup family member can be enrolled at signup.',
      'Cabinet anchored to concrete floor with expansion bolts.'
    ]
  },
  {
    g: 'Thermal & Battery Safety',
    part: 'fan',
    items: [
      '45 °C thermal cutoff automatically pauses phone charging if the cabinet gets too hot.',
      'Cooling fans + ventilated doors exhaust heat from up to 24 fast-charging phones.',
      'Charging MOSFETs automatically stop power at the 2-hour limit so phones never over-cook overnight.',
      'ABC / CO₂ fire extinguisher staged within 3 m of the station.'
    ]
  },
  {
    g: 'Blackout & Generator Resilience',
    part: 'battery',
    items: [
      '12 V DC Mini-UPS (Rail B) switches seamlessly to the internal SLA / LiFePO4 backup battery during blackouts.',
      'Fingerprint scanner, 20×4 LCD, DS3231 clock, and solenoid locks stay working for hours—no phone can ever get trapped.',
      'Every solenoid lock includes an internal mechanical emergency release lever.',
      'Generator placed outdoors at least 6 m from doors and windows; wall outlets verified with a plug-in tester.'
    ]
  },
  {
    g: 'Accessibility & Wet-Hand Usability',
    part: 'btnBlue',
    items: [
      'Zero cards to lose and zero PIN codes to memorize during a stressful disaster.',
      'Large illuminated BLUE (Just Checking) & GREEN (Done Charging) physical push buttons work reliably with wet or damp hands.',
      'Lower, easy-to-reach lockers are automatically assigned to seniors, PWDs, and pregnant women.',
      'Clear 4-line Tagalog/English 20×4 LCD prompts + color-coded WS2812B door lights.'
    ]
  }
];

/* Help Desk Local Offline Wi-Fi API (Volunteer Phone ↔ ESP32 AP) */
export const PROTOCOL = [
  ['Phone → ESP32', 'POST /enroll {tent, pri, backup}', 'Starts Step 1: LCD shows “TENT 12 — Place Finger” and arms R307 enrollment'],
  ['ESP32 → Phone', 'ENROLLED tent=12 slot=4', 'Fingerprint math template saved inside R307 chip and linked to Tent 12'],
  ['ESP32 → Phone', 'READY: Locker 3 — Tent 12', 'INA219 detected charging current drop (100% full before 2-hour limit)'],
  ['ESP32 → Phone', 'OVERDUE: Locker 3 — Tent 12', '2-hour limit hit: charging MOSFET cut OFF, door locked, Amber blinking'],
  ['ESP32 → Phone', 'ALARM: Locker 3 FORCED', 'Magnetic reed switch opened without a solenoid unlock pulse'],
  ['Phone → ESP32', 'POST /unlock {locker: 3}', 'Volunteer manual override if needed (logged with DS3231 timestamp)'],
  ['Phone → ESP32', 'POST /close-center', 'Step 5 Privacy Reset: wipes R307 template flash + clears all Tent # links']
];

/* Offline Storage & Records */
export const DBTABLES = [
  ['fingerprint_templates', 'R307 / AS608 On-Chip Flash', 'slot_id (1–1000), mathematical template only (never raw images or photos)'],
  ['tents', 'ESP32 NVS (Offline)', 'tent_no, primary_slot, backup_slot, priority_flag, active_locker_id'],
  ['lockers', 'ESP32 RAM / NVS', 'locker_id (1–6), state, tent_no, start_epoch (DS3231), ina219_amps, mosfet_on'],
  ['usage_logs (optional)', 'SPI microSD Card', 'date, time (DS3231), session_count, duration_mins (anonymous post-disaster summary)']
];

/* Why this design beats common alternatives */
export const IMP = [
  ['RFID cards or printed codes', 'On-chip R307 / AS608 optical fingerprint', 'Evacuees already carry enough stress—zero cards to lose, steal, or sanitize, and zero PINs to forget.'],
  ['Touchscreen tablet kiosk', '20×4 I²C LCD + 2 large wet-hand physical buttons', 'Touchscreens misbehave with wet hands, swell when plugged in 24/7, and drain backup batteries 4× faster.'],
  ['Guessing when phones are plugged in or full', '6 × INA219 current sensors via TCA9548A mux', 'Detects real power flow to start the 2-hour timer, catches forgotten phones on Done, and alerts Help Desk early at 100% full.'],
  ['Manual unplugging at time limit', '6 dedicated charging-cutoff MOSFETs', 'Automatically cuts charging power at 2 hours while keeping phones safely locked until Tent # picks up.'],
  ['Cloud dashboard requiring Wi-Fi/data', 'Local ESP32 offline Wi-Fi Help Desk dashboard', 'Disaster zones lose cell towers and internet; volunteers connect straight to the station’s local AP.'],
  ['One power rail / battery for everything', 'Dual rails: Rail A (charging) + Rail B (Mini-UPS + battery)', 'Keeps backup battery compact while running ESP32, LCD, scanner, and locks for 10+ hours in blackouts.'],
  ['No privacy wipe after disaster', '1-tap “Close Center” full template erase', 'Permanently wipes every fingerprint template from the sensor chip and clears Tent # links in one tap.']
];

export const ROADMAP = [
  {
    t: 'Bench test single locker & INA219 sensing',
    done: 'ESP32 reads reed switch + INA219 amps, fires solenoid MOSFET (0.8 s) and toggles charge-cutoff MOSFET.',
    tasks: [
      'Wire ESP32 + MCP23017 + Logic Level Shifter + 20×4 I²C LCD + DS3231 RTC',
      'Connect one INA219 via TCA9548A channel 0 inline with a 4-port 12 V→5 V USB charger',
      'Measure real current thresholds: idle (0 A), 1–4 phones charging, and 100% full trickle drop',
      'Drive one 12 V solenoid lock (with 1N4007 flyback diode) and one charge-cutoff MOSFET'
    ]
  },
  {
    t: 'Fingerprint sensor + wet-hand button kiosk',
    done: 'Enroll a Tent # in ~10 s; self-service check-in (~5 s) and Blue/Green pickup (~3 s) work reliably.',
    tasks: [
      'Wire R307 / AS608 over UART and test <1 s matching + 1-tap full template erase',
      'Wire BLUE (Just Checking) and GREEN (Done Charging) illuminated push buttons + piezo buzzer',
      'Test Forgotten-Phone Safety Check: press Done with phone plugged in → beeps & pops open',
      'Verify 1-active-locker-per-Tent-# enforcement and priority lower-locker assignment'
    ]
  },
  {
    t: 'Offline Help Desk Wi-Fi dashboard',
    done: 'Volunteer phone connects offline to ESP32 AP for Register Tent #, READY/OVERDUE alerts, and Close Center.',
    tasks: [
      'Host lightweight mobile web UI on ESP32 SoftAP (192.168.4.1, zero internet)',
      'Implement “Register Tent #” prompt flow (“TENT 12 — Place Finger” + optional backup member)',
      'Push live “READY: Locker X — Tent Y” and “OVERDUE: Locker X — Tent Y” banners',
      'Verify “Close Center” permanently wipes R307 flash + NVS and optionally writes microSD summary'
    ]
  },
  {
    t: 'Scale to all 6 lockers & cabinet prototype',
    done: 'All 6 INA219s, 6 locks, 6 charge MOSFETs, 6 reed switches, and 6 WS2812B LEDs run cleanly in marine plywood prototype.',
    tasks: [
      'Build 6-locker cabinet (marine plywood prototype) with front kiosk and key-locked bottom bay',
      'Connect all 6 INA219 sensors through TCA9548A channels 0–5 with zero I²C conflicts',
      'Install 24 tethered multi-tip cables (USB-C, Lightning, Micro-USB) and phone racks',
      'Test lower-locker ergonomics with seniors, seated users, and wet hands'
    ]
  },
  {
    t: 'Dual-rail power, blackout & thermal test',
    done: '24 phones charge for 4 hours below 45 °C; pulling AC plug pauses charging while locks & scanner run for hours.',
    tasks: [
      'Install Rail A PSU, Rail B 12 V DC Mini-UPS, SLA/LiFePO4 battery, 5 V buck, and 6-way fuse block',
      'Wire 30 mA RCCB, circuit breaker, AC voltage protector, weatherproof inlet, and earth bonding straps',
      'Test 45 °C thermal cutoff + cooling fans under 24-phone full load',
      'Pull AC plug mid-test: verify zero-drop Mini-UPS handover, scanner + lock operation, and <0.5 Ω door earth continuity'
    ]
  },
  {
    t: 'Field trial & barangay volunteer training',
    done: 'Complete evacuation drill run with barangay volunteers and 1-tap post-drill privacy reset.',
    tasks: [
      'Finalize powder-coated steel enclosure (or sealed marine plywood) and anchor to floor',
      'Place fire extinguisher within 3 m and tape queue lane beside Help Desk',
      'Train volunteers on 10-sec Tent # signup, READY/OVERDUE follow-up, and Close Center reset',
      'Test hall wall outlet with tester or verify generator neutral-earth bond and 6 m outdoor setback'
    ]
  }
];
