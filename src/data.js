/* All site content lives here so the group can edit text without touching the 3D code. */

export const WIRE_COLORS = {
  ac: '#9a5a2c', v12: '#e53935', gnd: '#3a3f44', v5: '#e2b100', spi: '#1e7be0', lock: '#1f9d55', usb: '#8e44ad'
};
export const WIRE_NAMES = {
  ac: 'AC 230 V', v12: '12 V power', gnd: 'Ground', v5: '5 V / 3.3 V logic', spi: 'RFID data (SPI / UART)', lock: 'Lock + sensors', usb: 'USB data'
};

/* Clickable parts on the 3D model.
   n name · d what it does · s spec · w wiring · p price · why why it is designed this way */
export const PARTS = {
  shell: { n: 'Cabinet body', d: 'Powder-coated steel, 1.0–1.2 mm (gauge 18–20). Bolted to the floor so it cannot be tipped or carried away. Plywood is fine for a prototype.', s: '≈100 × 180 × 45 cm, 6 lockers 32 × 30 × 38 cm inside', w: 'Bonded to the earth stud, which goes to the cord’s earth pin', p: '₱15,000–₱25,000 fabricated' },
  anchor: { n: 'Floor anchors + levelling feet', d: 'Four L-brackets with expansion bolts hold the cabinet to the concrete floor. In a crowded hall a 60 kg cabinet full of phones must not tip or walk away.', s: 'M8 expansion bolts, 4 × L-bracket, rubber levelling feet', w: '—', p: '≈₱400' },
  sign: { n: 'Header sign', d: 'Tells people what the machine is from across the hall: “Libreng charging”. The status of every locker can be read from the door lights below it.', s: 'Printed sticker on steel', w: '—', p: '≈₱300' },
  fan: { n: 'Exhaust fan', d: 'Pulls warm air from the locker column out of the top rear. Four phones fast-charging in a closed box can pass 40 °C without it.', s: '80 mm 12 V fan, 0.15 A, with finger guard', w: '20 AWG from rail A', p: '≈₱150' },
  screen: { n: 'Android tablet (kiosk app)', d: 'Shows check-in, consent, the face guide and locker numbers. Runs face recognition on the tablet itself and answers one question from the ESP32-S3: is this the same face? Locked in a steel enclosure, in kiosk mode so the app cannot be closed.', s: '10" Android 12+, 4 GB RAM, front camera 5 MP or better, USB-C', w: 'One USB-C cable through a hub: data to the ESP32-S3 plus charging', p: '≈₱7,000–₱12,000' },
  camera: { n: 'Tablet camera + ring light', d: 'The tablet’s front camera captures the face at check-in and at every retrieval. The ring light above it keeps recognition working at night under one fluorescent bulb.', s: 'Tablet front camera; 5 V LED ring light', w: '5 V from the converter', p: '≈₱250 ring light' },
  tap: { n: 'Kiosk tap reader (PN532)', d: 'The one place people tap their card. It is wired straight to the ESP32-S3, so the brain knows which locker a card belongs to even when the tablet is off.', s: 'PN532 13.56 MHz module in UART mode, behind a plastic tap plate', w: '4 wires (5 V, GND, TX, RX), up to 1.5 m', p: '≈₱350' },
  howto: { n: 'Instruction panel', d: 'Four pictures in Filipino and English: 1 name and face, 2 take card, 3 plug and close, 4 tap to open. People read this while in line.', s: 'Printed sticker', w: '—', p: '≈₱200' },
  buzzer: { n: 'Alarm buzzer', d: 'Sounds for a forced door, a door left open, or a wrong card. Loud enough for the desk staff to hear across the hall.', s: '12 V piezo siren, 95 dB', w: '22 AWG via MOSFET', p: '≈₱120' },
  staffkey: { n: 'Staff key + override', d: 'A keyed switch for staff. With the staff card and PIN it unlocks admin mode; the key alone opens the equipment bay. Every use is logged.', s: 'Cam lock + keyed switch', w: '24 AWG to ESP32', p: '≈₱250' },
  door: { n: 'Locker door', d: 'Hinged on the left with a big number, vent slots and a pull handle. A magnet on the inside tells the door sensor when it is shut.', s: 'Steel, 31 × 27 cm, piano hinge, hidden pins', w: '—', p: 'Part of cabinet' },
  led: { n: 'Status light', d: 'Green: free, card in pocket. Red: in use, card is with the owner. Amber: door open or something needs attention. One WS2812 strip runs past all six doors on one data pin.', s: 'WS2812B 5 V strip', w: '22 AWG, 5 V + data via 330 Ω', p: '≈₱250' },
  reader: { n: 'Pocket reader (RC522)', d: 'Sits right behind the card pocket and asks one question twice a second: is this locker’s own card here? Card here = no owner. Card gone = someone owns this locker.', s: 'MFRC522 13.56 MHz, SPI, 3.3 V, on a 10 mm spacer', w: '7 wires SPI, 24 AWG, ≤40 cm', p: '₱119 (Makerlab)' },
  spacer: { n: 'Ferrite sheet + spacer', d: 'Steel kills the reader’s 13.56 MHz field. A ferrite sheet on a 10 mm plastic spacer between wall and reader keeps reads reliable.', s: 'Ferrite sheet 60 × 60 mm + nylon standoffs', w: '—', p: '≈₱120' },
  card: { n: 'RFID card (the key)', d: 'Each card ID belongs to one locker. In the pocket, the locker has no owner. In your hand, the locker is yours. Put it back and the locker is free again.', s: 'MIFARE Classic 1K (S50) card or wristband, locker number printed', w: '—', p: '≈₱15–₱25' },
  pocket: { n: 'Card pocket', d: 'Clear acrylic sleeve sized so the card always sits flat right over the reader antenna. Clear, so staff can see at a glance whether the card is home.', s: 'Acrylic 3 mm, 9 × 6 cm slot', w: '—', p: '≈₱80' },
  lock: { n: '12 V solenoid lock', d: 'Fail-secure: stays locked with no power. The slanted bolt lets the door latch just by pushing it shut. The ESP32 pulses it for under a second to open.', s: '12 V, ≈0.6–1 A pulse, slanted bolt', w: '20 AWG + 1N4007 flyback diode', p: '₱280 (Makerlab)' },
  strike: { n: 'Strike bracket', d: 'Steel L-bracket on the inside of the door. The lock bolt hooks behind it, so the door cannot be pulled open without the bolt moving.', s: '2 mm steel, riveted to door', w: '—', p: 'Part of cabinet' },
  reed: { n: 'Door sensor', d: 'Magnetic reed switch: tells the system the door is really shut before marking a locker free or locked, and catches forced openings.', s: 'NO reed switch + magnet', w: '24 AWG, pull-up + 100 nF filter', p: '≈₱25' },
  charger: { n: '4-port charge board', d: 'Converts 12 V to USB inside each locker. Each port negotiates its own voltage, so four phones charge at once.', s: '6–32 V in, 4 × USB-A QC3.0 up to 24 W each', w: '16 AWG pair from fuse block', p: '≈₱300–₱450' },
  cables: { n: 'Tethered cables', d: 'Four short cables tied down inside: USB-C, Lightning, micro-USB and a second USB-C. Covers a family of four and cannot walk away.', s: '30 cm, cable-tied to the wall', w: '—', p: '≈₱60 each' },
  phone: { n: 'Phones charging', d: 'Up to four phones per locker stand in a rubber-lined rack. The rack keeps them apart so they do not heat each other.', s: 'Slotted rack, rubber lined', w: '—', p: '≈₱150 rack' },
  psuA: { n: 'Charging supply (rail A)', d: 'Feeds only the phone chargers. If it fails or the generator dips, phones stop charging but the lockers still work.', s: 'Mean Well LRS-350-12: 12 V 29 A, 230 V input', w: '10 AWG to fuse block', p: '₱1,996 (RS PH)' },
  psuB: { n: 'Battery-backed supply (rail B)', d: 'Access-control UPS supply: runs the ESP32-S3, readers, locks, lights and the tablet charger, and keeps the backup battery charged.', s: '12 V 5 A, battery link, metal box', w: '18 AWG to bucks and lock bus', p: '≈₱1,200–₱2,000' },
  battery: { n: 'Backup battery', d: 'Keeps the control side alive for hours during outages so people can still get their phones out.', s: '12 V 7 Ah sealed lead-acid', w: '16 AWG with 10 A inline fuse', p: 'from ₱515 (Lazada)' },
  sd: { n: 'microSD logger', d: 'The ESP32-S3’s memory: lockers, cards (active, lost, spare), staff and the event log. It survives power cuts.', s: 'SPI microSD module + 8 GB card', w: 'Shares the SPI bus with its own chip-select', p: '≈₱250' },
  buck: { n: '5 V and USB-C power', d: 'A 3 A buck converter turns 12 V into 5 V for the ESP32-S3, readers, lights and ring light. A 12 V USB-C power module keeps the tablet charged.', s: '5 V 3 A buck + 12 V to USB-C PD 30 W module', w: '18 AWG in, short leads out', p: '≈₱600 both' },
  esp: { n: 'ESP32-S3 (main brain)', d: 'Runs the rules: which locker is free, which card belongs where, blocked cards, alarms. Scans the six pocket readers and the kiosk reader, pulses locks, reads door sensors, drives the lights. It asks the tablet only for the face check, and keeps every locker locked if the tablet stops. Mounted in the rear spine so wires stay short.', s: 'ESP32-S3 DevKitC-1 (N16R8) + MCP23017 I/O expander', w: 'USB to tablet; SPI to pocket readers; UART to kiosk reader; I²C to MCP23017', p: '≈₱500–₱700' },
  mosfet: { n: 'Lock driver board', d: 'Six logic-level MOSFET switches (D4184 modules) let the 3.3 V ESP32 switch the 12 V locks safely.', s: '6 × D4184 module', w: '20 AWG out to each lock', p: '≈₱40 each' },
  fuse: { n: 'Fuse block', d: 'One 7.5 A blade fuse per locker charger, so a shorted cable in one locker never takes down the rest.', s: '6-way blade fuse box, 12 V', w: '10 AWG in, 16 AWG out', p: '≈₱350' },
  breaker: { n: 'Breaker + surge protector', d: 'Trips on overload or a hard short, absorbs generator spikes, and lets staff switch the whole unit off. It does not notice small leaks: that is the RCD’s job.', s: '2-pole 10 A MCB + 275 V MOV surge module on DIN rail', w: '2.0 mm² (14 AWG) 3-core cord', p: '≈₱600' },
  bay: { n: 'Equipment bay', d: 'Locked service compartment under the lockers with both supplies, battery, converters and fuses. Vented at the front; staff key only.', s: '100 × 47 cm, cam lock', w: '—', p: 'Part of cabinet' },
  spine: { n: 'Rear cable spine', d: 'A 4 cm service gap behind the lockers. Power rides in the left duct, data in the right, each in its own channel so they do not interfere.', s: '2 slotted PVC ducts 25 × 25 mm', w: '—', p: '≈₱300' },
  gland: { n: 'Cord entry + strain relief', d: 'The AC cord enters through a rubber cable gland at the lower back. The clamp stops a pulled cord from ripping out the terminals.', s: 'PG16 cable gland', w: '3-core 2.0 mm² cord; earth core goes straight to the earth stud', p: '≈₱60' },
  rcd: { n: 'RCD (residual current device)', d: 'Counts the current going out on live and coming back on neutral. If even 30 mA is missing, it must be leaking to earth, maybe through a person, so it cuts the power in a fraction of a second. Press its T button once a month to test it.', s: '2-pole RCCB, 30 mA, Type A, 25 A, on the DIN rail before the breaker', w: 'Live + neutral pass through it; earth does not', p: '≈₱800–₱1,500' },
  earth: { n: 'Earth stud + earth wires', d: 'One brass stud bolted to the steel. The cord’s earth core lands here, and green-yellow wires run from it to both power supplies and the DIN earth terminal. Normally no current flows in them at all. They only work when something goes wrong: a live wire touching metal sends its current down this path, so the RCD trips instead of the cabinet going live.', s: 'M6 brass stud, star washer, 2.5 mm² green-yellow wire, ring terminals', w: 'Earth pin → stud → shell, doors, PSU A, UPS, DIN earth', p: '≈₱250' },
  bond: { n: 'Door bonding strap', d: 'Paint and hinges do not conduct reliably, so each steel door gets its own short braided strap to the frame. Without it a door could stay live even when the cabinet body is earthed.', s: 'Tinned copper braid, 10 cm, 6 mm², ring terminal at each end', w: 'Door → frame (7 straps: six doors and the bay door)', p: '≈₱30 each' },
  tester: { n: 'Outlet tester', d: 'Plug it into a wall outlet before using it. The lights show whether live, neutral and earth are really connected. Many outlets have an earth hole that goes nowhere. Never use a 3-to-2-pin adapter: it throws the earth away.', s: 'Plug-in socket tester with 3 lights (+ RCD test button on some models)', w: '—', p: '≈₱300' },
  genEarth: { n: 'Generator earth rod', d: 'Some portable generators need their frame connected to a metal rod driven into the soil; follow the generator’s manual. The rod alone is not enough: on a generator with a “floating” neutral the RCD may never trip, so have an electrician check the neutral-earth bond first.', s: 'Copper-clad rod, 1.5 m, with clamp and 4 mm² green-yellow wire', w: 'Generator earth terminal → rod', p: '≈₱500–₱800' },
  cord: { n: 'Power cord', d: 'Heavy-duty 3-core cord with an earth pin. Plug straight into the generator or a wall outlet. No daisy-chained power strips.', s: '3-core 2.0 mm², ≤15 m, 10 A plug', w: 'Live, neutral, earth', p: '≈₱80 per metre' },
  generator: { n: 'Generator (power source)', d: 'Any 230 V generator of 1 kVA or more. It stays outdoors, at least 6 m from doors and windows, because its exhaust is carbon monoxide.', s: '≥1 kVA inverter or open-frame, 230 V 60 Hz', w: 'Cord to its 230 V outlet', p: 'Barangay / LGU equipment' },
  outlet: { n: 'Wall outlet (power source)', d: 'When grid power is up, plug into a grounded wall outlet on its own circuit. Check it with the outlet tester first: the earth hole must really be connected. The cabinet draws about 1.6 A.', s: '230 V grounded outlet, 15 A circuit', w: 'Cord with earth pin', p: '—' },
  extinguisher: { n: 'Fire extinguisher', d: 'Lithium phone batteries can fail. Keep a CO₂ or ABC extinguisher within 3 m of the charging area and train staff to use it.', s: '4.5 kg ABC dry chemical or CO₂', w: '—', p: '≈₱1,500–₱2,500' },
  queue: { n: 'Queue lane', d: 'Floor tape puts the line on the kiosk side, so the person checking in never blocks someone collecting their phone.', s: 'Yellow floor tape', w: '—', p: '≈₱150' }
};

export const WIRES = [
  ['Generator / outlet → cord entry', '3-core 2.0 mm² (14 AWG) flexible', 15, '1.6 A', '0.9 %', 'Heavy-duty cord, earth pin, no extension strips'],
  ['Cord entry → RCD → breaker + surge', '3-core 2.0 mm²', 0.4, '1.6 A', '—', 'Strain relief at the gland; earth core straight to the earth stud'],
  ['Earth stud → PSU A, UPS, DIN earth terminal', '2.5 mm² green-yellow', 1.2, '0 A (fault only)', '—', 'Ring terminals, star washer on bare metal'],
  ['Each door → frame', 'Tinned copper braid 6 mm²', 0.1, '0 A (fault only)', '—', 'Under 0.5 Ω from plug earth pin to every door'],
  ['Charging PSU → fuse block', '10 AWG (5.3 mm²) red/black', 0.4, '25 A', '0.6 %', 'Ring terminals, heat-shrink'],
  ['Fuse block → each locker charger', '16 AWG red/black pair', 1.5, '7 A', '2.3 %', '7.5 A fuse per locker; buck accepts 6–32 V'],
  ['Battery → UPS supply', '16 AWG + 10 A inline fuse', 0.4, '5 A', '0.5 %', 'Fuse within 10 cm of battery +'],
  ['UPS supply → 5 V buck → ESP32-S3, readers, lights', '18 AWG', 0.6, '1.5 A', '0.4 %', 'Short and thick; 1000 µF capacitor at the ESP32-S3'],
  ['UPS supply → USB-C power module → tablet', '18 AWG in, USB-C cable out', 1.8, '1.5 A', '—', 'Through a USB-C hub that passes power'],
  ['Lock bus → MOSFET → lock', '20 AWG pair', 1.2, '1 A pulse', '0.7 %', '1N4007 flyback across each coil'],
  ['ESP32 → RC522 (×6)', '24 AWG ribbon, ground between signals', 0.4, '≈30 mA', '—', 'SPI at 1 MHz; 100 nF + 10 µF at each reader'],
  ['ESP32 → reed switches (×6)', '24 AWG pair', 0.6, '<1 mA', '—', 'Pull-up + 100 nF filter, via MCP23017'],
  ['ESP32 → LED strip', '22 AWG (5 V, GND, data)', 1.0, '0.4 A', '—', '330 Ω in the data line'],
  ['ESP32-S3 ↔ tablet', 'Shielded USB-C cable', 1.2, '—', '—', 'Ferrite clamp; no Wi-Fi inside a steel box'],
  ['ESP32-S3 → kiosk reader (PN532)', '4-core shielded, UART', 1.0, '≈100 mA', '—', 'UART copes with this length; SPI would not']
];

/* name, use, qty, each, checked? ('s' = checked store page, 'e' = estimate), url, group */
export const BOM = [
  ['ESP32-S3 DevKitC-1 (N16R8)', 'Main brain: rules, readers, locks', 1, 550, 'e', '', 'Brains'],
  ['microSD module + 8 GB card', 'Locker records and event log', 1, 250, 'e', '', 'Brains'],
  ['MCP23017 I/O expander', 'Extra pins for locks and sensors', 1, 120, 'e', '', 'Brains'],
  ['10" Android tablet, 4 GB RAM', 'Screen, camera, face check', 1, 9000, 'e', '', 'Kiosk'],
  ['Lockable steel tablet enclosure', 'Stops theft and closing the app', 1, 1500, 'e', '', 'Kiosk'],
  ['USB-C hub with power pass-through', 'Data to ESP32-S3 + charging', 1, 700, 'e', '', 'Kiosk'],
  ['5 V LED ring light', 'Night-time face capture', 1, 250, 'e', '', 'Kiosk'],
  ['PN532 NFC module', 'Kiosk tap reader', 1, 350, 'e', '', 'Kiosk'],
  ['RC522 RFID module 13.56 MHz', 'Pocket card detection', 6, 119, 's', 'https://makerlab-electronics.com/products/rc522-mfrc-52213-56mhz-13-56-mhz-rfid-key-card-reader-module-set-for-arduino', 'Per locker'],
  ['12 V solenoid lock', 'Locker lock', 6, 280, 's', 'https://www.makerlab-electronics.com/product/12v-solenoid-lock', 'Per locker'],
  ['D4184 MOSFET module', 'Lock driver', 6, 40, 'e', '', 'Per locker'],
  ['Reed switch + magnet', 'Door sensor', 6, 25, 'e', '', 'Per locker'],
  ['4-port QC3.0 12 V charger board', 'USB charging per locker', 6, 380, 'e', '', 'Per locker'],
  ['Short cables (C, Lightning, micro, C)', 'Tethered in lockers', 24, 60, 'e', '', 'Per locker'],
  ['Ferrite sheet + spacers', 'Lets the reader work on steel', 6, 120, 'e', '', 'Per locker'],
  ['WS2812B LED strip 1 m', 'Status lights', 1, 250, 'e', '', 'Per locker'],
  ['MIFARE S50 cards + lanyards', 'Keys + spares', 20, 25, 'e', '', 'Per locker'],
  ['Mean Well LRS-350-12', 'Charging supply 12 V 29 A', 1, 1996, 's', 'https://ph.rs-online.com/web/p/switching-power-supplies/1065867', 'Power'],
  ['12 V 5 A access-control UPS supply', 'Battery-backed control rail', 1, 1600, 'e', '', 'Power'],
  ['12 V 7 Ah sealed lead-acid battery', 'Backup', 1, 515, 's', 'https://www.lazada.com.ph/trending/Batteries-Top-AddToCart/110252102', 'Power'],
  ['5 V 3 A buck + 12 V USB-C PD module', 'Logic power and tablet charging', 1, 600, 'e', '', 'Power'],
  ['Breaker, surge module, fuse block, fan', 'Protection and cooling', 1, 1100, 'e', '', 'Power'],
  ['3-core 2.0 mm² cord, 15 m + plug', 'Generator / outlet hookup', 1, 1300, 'e', '', 'Power'],
  ['Wire, ducts, ferrites, diodes, terminals', 'Wiring kit', 1, 1500, 'e', '', 'Power'],
  ['RCCB 2-pole 30 mA', 'Trips on leaks to earth', 1, 1200, 'e', '', 'Safety'],
  ['Earth stud, green-yellow wire, terminals', 'Earth bonding', 1, 250, 'e', '', 'Safety'],
  ['Braided door bonding straps', 'Earth every steel door', 7, 30, 'e', '', 'Safety'],
  ['Plug-in outlet tester', 'Check the outlet before plugging in', 1, 300, 'e', '', 'Safety'],
  ['Earth rod + clamp + wire', 'For generators that need one', 1, 650, 'e', '', 'Safety'],
  ['Buzzer, staff key switch, gland', 'Alarm and service access', 1, 430, 'e', '', 'Safety'],
  ['Fire extinguisher 4.5 kg ABC', 'Within 3 m of the cabinet', 1, 1800, 'e', '', 'Safety'],
  ['Floor anchors + levelling feet', 'Stop tipping and theft', 1, 400, 'e', '', 'Safety'],
  ['Steel cabinet, fabricated and painted', 'Body with 6 doors and bay', 1, 20000, 'e', '', 'Cabinet']
];

export const IMP = [
  ['ESP32 does face recognition', 'Tablet checks faces; ESP32-S3 is the brain and keeps the records', 'ESP32 chips are too slow for reliable face matching. A tablet already has the camera, screen and its own battery. The ESP32-S3 starts instantly, survives power cuts, and keeps every locker locked even if the tablet crashes.'],
  ['Card alone opens the locker', 'Card tap + quick face match', 'A stolen or found card cannot open anyone’s phones; adds only 1–2 s.'],
  ['Separate ports for Type-C, Lightning, Android', '4 USB ports + 4 tethered cables per locker', 'Phones change; ports stay. Cables are cheap to replace and cover every phone.'],
  ['One supply with a battery for everything', 'Two rails: battery only for control', 'Keeps the battery small and cheap, and lockers still open during outages.'],
  ['Lock state guessed from card only', 'Card sensor + door sensor together', 'Prevents a “free” status while the door hangs open.'],
  ['Reader glued to the steel wall', 'Reader on a ferrite sheet and 10 mm spacer, pocket in front', 'Steel absorbs the 13.56 MHz field; on bare steel the RC522 barely reads.'],
  ['Fixed 6 lockers', 'Kiosk + add-on towers of 6', 'One kiosk can drive 12–18 lockers with one more ESP32 per tower.'],
  ['Any locker assigned', 'Lower lockers reserved for seniors, PWD, pregnant', 'Easier reach for those who need it.'],
  ['No time limit', '2-hour sessions when there is a line', 'Fair sharing when power and slots are scarce.'],
  ['Earth pin on the cord, breaker only', 'Earth stud bonded to body, doors and supplies, plus a 30 mA RCD', 'A breaker only trips on big currents. The RCD trips on a 30 mA leak, which is the kind of current that passes through a person.'],
  ['No plan for a sudden evacuation', 'Staff “release all” mode', 'If the center itself must be evacuated, every door opens at once so nobody leaves their phone behind.']
];

/* label, watts, on battery rail? */
export const LOADS = [
  ['Phone charging (24 ports)', 240, 0],
  ['Tablet (screen on, kept charged)', 8, 1],
  ['Ring light', 2, 1],
  ['ESP32-S3 + 7 readers', 2.5, 1],
  ['Status lights', 2, 1],
  ['Exhaust fan', 2, 0],
  ['One lock pulse (≈1 s)', 12, 1]
];

/* What the pocket reader + door sensor mean together */
export const POCKET_TRUTH = [
  { card: 'In pocket', door: 'Shut', status: 'Free: nobody owns it', led: 'free', note: 'Ready for the next family.' },
  { card: 'In pocket', door: 'Open', status: 'Just assigned or just returned', led: 'open', note: 'Waiting for the card to leave, or for the door to close.' },
  { card: 'With owner', door: 'Open', status: 'Owner is loading or checking', led: 'open', note: 'Buzzer after 60 s if left open.' },
  { card: 'With owner', door: 'Shut', status: 'In use: locked and charging', led: 'busy', note: 'Only that card + that face can open it.' },
  { card: 'Wrong card', door: 'Any', status: 'Wrong locker warning', led: 'open', note: 'Card from another locker; screen asks to swap it.' }
];

/* Guided tour. view = camera preset in scene, act = scene action name */
export const TOUR = [
  { t: 'Meet BantayCharge', b: 'Six lockers on the right, one kiosk on the left, the electronics locked in the bay underneath. It plugs into a generator or a wall outlet and works offline.', view: 'overview', act: 'reset' },
  { t: 'The kiosk is the only place people use', b: 'A tablet for check-in and the face check, a ring light for dark halls, and one tap reader for every card. Nothing else needs explaining.', view: 'kiosk', act: 'labelsKiosk' },
  { t: 'Door lights tell the status from far away', b: 'Green means free. Red means someone owns it and it is charging. Amber means the door is open or needs attention.', view: 'lockers', act: 'ledDemo' },
  { t: 'The card pocket decides who owns a locker', b: 'Inside every locker is a clear pocket with a reader right behind it. While the card sits in the pocket, the locker has no owner.', view: 'pocket', act: 'pocketIn' },
  { t: 'Layers behind the pocket', b: 'Steel wall, then a ferrite sheet on a spacer, then the RC522 reader, then the acrylic pocket, then the card. Without the spacer the steel would block the reader.', view: 'pocketClose', act: 'pocketExplode' },
  { t: 'Take the card and the locker is yours', b: 'At check-in the door pops open. The family takes the card out of the pocket. The reader sees it leave, so the locker becomes theirs and the light turns red.', view: 'pocket', act: 'cardOut' },
  { t: 'Getting phones back: tap, then face', b: 'Tap the card at the kiosk: the ESP32-S3 knows the locker and asks the tablet to check the face. Only on a match does the bolt pull back for under a second.', view: 'kioskWide', act: 'tapOpen' },
  { t: 'Return the card and you are done', b: 'Take the phones, drop the card back in the pocket, close the door. Right card + door shut = locker free, face record deleted.', view: 'pocket', act: 'cardIn' },
  { t: 'Power comes from a generator or an outlet', b: 'One heavy-duty grounded cord enters at the back. The generator stays outdoors, at least 6 m from doors and windows.', view: 'power', act: 'powerFlow' },
  { t: 'Two power rails inside the bay', b: 'Rail A (orange) charges phones and may drop out. Rail B (blue) runs the locks, readers, ESP32-S3 and tablet, backed by a 12 V battery.', view: 'bay', act: 'bayWires' },
  { t: 'Who decides: the ESP32-S3, not the tablet', b: 'The ESP32-S3 in the rear spine is the brain: it knows every locker, card and door. The tablet only answers “same face or not”. If the tablet freezes, every locker stays locked and the alarms still work.', view: 'spine', act: 'brains' },
  { t: 'When the power dies, the lockers still open', b: 'Charging stops, but the battery keeps the locks, readers and kiosk alive for about three hours. Nobody’s phone gets trapped.', view: 'bay', act: 'outage' },
  { t: 'Earthing: the wire that only works in a fault', b: 'Green-yellow wires bond the steel to the cord’s earth pin. If a live wire ever touches the metal, the current goes down the earth wire instead of through a person, and the 30 mA RCD cuts the power in a fraction of a second.', view: 'faultBay', act: 'earth' },
  { t: 'Safety around the cabinet', b: 'Anchored to the floor, earthed, fused, ventilated, an extinguisher within 3 m, and a queue lane that keeps the line away from the lockers.', view: 'safety', act: 'safety' }
];

/* "What if…" scenarios. play = scene/sim scenario id */
export const SCENARIOS = [
  { id: 'lost', q: 'A family loses their card', steps: ['Owner goes to the barangay desk.', 'Staff confirm the face on the kiosk plus the name (or ID / evacuee list).', 'Staff open the locker in admin mode with the staff card and PIN.', 'The lost card ID is blocked forever, so finding it later opens nothing.', 'A new card goes into the pocket. ₱50 fee, waived for seniors, PWD and minors.'], play: 'lost' },
  { id: 'stolen', q: 'Someone finds or steals a card', steps: ['They tap the card at the kiosk.', 'The camera compares their face with the one enrolled for that locker.', 'No match: the door stays locked, the attempt is logged with a photo-free timestamp.', 'After 3 failed tries the card is frozen until the owner visits the desk.'], play: 'stolen' },
  { id: 'outage', q: 'The generator stops or the grid goes down', steps: ['Rail A dies, so phone charging stops.', 'Rail B switches to the 12 V battery instantly.', 'Kiosk, readers and locks keep working for about three hours.', 'If even the battery runs out, staff use the mechanical key override on each lock.'], play: 'outage' },
  { id: 'fault', q: 'A live wire touches the metal cabinet', steps: ['Inside the bay, a worn live wire touches the steel.', 'Imagine there is no earth wire: nothing trips, and the whole cabinet sits at 230 V until someone touches a handle and becomes the path to the floor.', 'With the earth wire, the fault current takes the green-yellow wire back to the earth pin instead of a person.', 'The RCD sees current missing from neutral and trips in a fraction of a second. Charging stops; the battery keeps the locks working.', 'Staff fix the damaged wire, then push the RCD back up. Press its T button once a month.'], play: 'fault' },
  { id: 'tablet', q: 'The tablet freezes, breaks or is taken', steps: ['The tablet goes dark. The ESP32-S3 keeps running: pockets, door sensors and alarms still work.', 'A card tap alone opens nothing, because no face check can happen. Every locker stays locked.', 'Staff turn the key and tap the staff card, then the owner’s card, at the kiosk reader.', 'After checking the owner’s ID or the evacuee list, the ESP32-S3 opens that one locker and logs which staff did it.', 'A spare tablet is plugged in. Face patterns are encrypted on the old tablet, so a stolen one gives nothing away. Families look at the camera again on their next visit.'], play: 'tablet' },
  { id: 'wrong', q: 'A card is returned to the wrong locker', steps: ['The pocket reader reads the card ID.', 'It belongs to locker 2 but sits in locker 5: the light blinks amber.', 'The screen says which locker the card belongs to.', 'Neither locker is freed until each card is home.'], play: 'wrong' },
  { id: 'open', q: 'A door is left open', steps: ['The door sensor stays open after the owner walks away.', 'After 60 s: buzzer chirps and the light blinks amber.', 'After 3 minutes: a staff alert appears on the kiosk.'], play: 'open' },
  { id: 'forced', q: 'Someone pries a door open', steps: ['The door sensor reports “open” but the lock was never pulsed.', 'That can only mean force: the siren sounds and all lights flash red.', 'The event is logged and the kiosk shows which locker.'], play: 'forced' },
  { id: 'evacuate', q: 'The center itself must be evacuated now', steps: ['Staff insert the key and tap the staff card.', '“Release all” pulses every lock; all doors open at once.', 'Screen and lights tell everyone to take only their own phones.', 'Sessions are closed and face records wiped.'], play: 'evacuate' },
  { id: 'heat', q: 'Phones get too hot inside', steps: ['Four fast-charging phones in a closed box can pass 40 °C.', 'Door vents let cool air in; the top rear fan pulls warm air out.', 'Suggested upgrade: one temperature sensor per column. Above 45 °C the charger in that locker is cut.'], play: 'heat' },
  { id: 'full', q: 'All six lockers are taken', steps: ['The screen shows “All lockers in use” with the time left on each.', 'With a line, sessions are 2 hours; the screen shows the queue.', 'One kiosk can run 2–3 locker towers with one more ESP32 each.'], play: 'full' },
  { id: 'end', q: 'The evacuation ends', steps: ['Staff run “close center” in admin mode.', 'All sessions end and every face record is deleted from the device.', 'Cards go back in their pockets for the next emergency.'], play: 'end' }
];

export const SAFETY = [
  { g: 'Theft and tampering', part: 'lock', items: ['Card and face must both match to open a locker.', 'Fail-secure locks stay shut without power.', 'Door sensor + lock state catch forced doors; siren and log.', 'Hidden hinge pins; steel cabinet bolted to the floor.', 'Tablet in a locked steel enclosure, in kiosk mode so the app cannot be closed.', 'Staff override needs key + staff card + PIN; every use logged.'] },
  { g: 'Electric shock and short circuits', part: 'rcd', items: ['Earth stud bonds the cabinet body, both supplies and the DIN earth terminal to the cord’s earth pin.', 'Braided strap on every steel door, because paint and hinges do not conduct reliably.', '30 mA RCD trips in a fraction of a second if current leaks to earth, including through a person.', '10 A 2-pole breaker and MOV surge protector at the entry.', 'One 7.5 A fuse per locker; a shorted cable only kills that locker.', 'All 230 V stays inside the locked bay; lockers only see 12 V and USB.', 'Flyback diode on every lock coil.'] },
  { g: 'Heat and fire', part: 'fan', items: ['Door vents plus a top exhaust fan.', 'Phone rack keeps phones apart.', 'Fire extinguisher within 3 m, staff trained.', 'Sign: do not charge swollen or damaged phones.', 'Upgrade: temperature sensor per column that cuts charging above 45 °C.'] },
  { g: 'Generator and cord', part: 'generator', items: ['Generator outdoors, 6 m or more from doors and windows (carbon monoxide).', 'Refuel only with the engine off and cool.', 'One heavy-duty 3-core grounded cord, taped down or run along the wall.', 'Test every wall outlet with a plug-in tester first; never use a 3-to-2-pin adapter.', 'Have an electrician check the generator’s neutral-earth bond (a “floating” neutral can stop the RCD from tripping) and fit an earth rod if the manual asks for one.', 'No daisy-chained power strips.'] },
  { g: 'Power loss', part: 'battery', items: ['Battery rail keeps locks, readers and kiosk running about three hours.', 'Mechanical key override on every lock if even the battery dies.'] },
  { g: 'Crowds and evacuation', part: 'queue', items: ['Placed against a wall, never in an exit path.', 'Queue lane on the kiosk side keeps the line away from the lockers.', 'Lower lockers go to seniors, PWD and pregnant evacuees.', '“Release all” mode opens every door if the center must be evacuated.'] },
  { g: 'Privacy (RA 10173)', part: 'camera', items: ['Consent screen before the face is captured.', 'Stores a face pattern (numbers), never a photo, encrypted on the tablet.', 'The ESP32-S3 never sees faces; nothing leaves the cabinet and no internet is needed.', 'Deleted at checkout; everything wiped when the evacuation ends.'] }
];

export const CHECKIN = [
  ['8 s', 'Name', 'Type or pick a name on the screen. One name per family is enough.'],
  ['4 s', 'Face', 'Look at the camera. It saves a face pattern with the name, on the tablet only.'],
  ['2 s', 'Assign', 'A free locker opens. Lower ones go to seniors, PWD and pregnant users. Its light blinks amber.'],
  ['5 s', 'Card', 'Take the card from the pocket. The reader sees it leave: the locker is yours.'],
  ['20 s', 'Plug', 'Plug in the phones and push the door shut. The slanted bolt latches by itself.']
];
export const RETRIEVE = [
  ['1 s', 'Tap', 'Tap your card at the kiosk. The ESP32-S3 reads it and knows which locker.'],
  ['1–2 s', 'Face', 'Glance at the tablet. It checks your face against the one saved for that locker.'],
  ['1 s', 'Open', 'On a match, the ESP32-S3 pulses the lock and the door swings open.'],
  ['A', 'Keep', 'Just checking messages: keep the card, close the door. Still yours, still charging.'],
  ['B', 'Finish', 'Done: take the phones, drop the card in the pocket, close the door. Locker freed, face deleted.']
];

export const PROTOCOL = [
  ['ESP32-S3 → tablet', 'TAP 3', 'The card tapped at the kiosk belongs to locker 3: please check the face'],
  ['Tablet → ESP32-S3', 'MATCH 3 7F2A', 'Same face as locker 3. The code changes every time, so a fake device cannot replay it'],
  ['Tablet → ESP32-S3', 'NOMATCH 3', 'Different face: keep locker 3 locked and log it'],
  ['Tablet → ESP32-S3', 'CHECKIN', 'A face is enrolled: assign a free locker'],
  ['ESP32-S3 → tablet', 'ASSIGNED 3', 'Locker 3 is open: save the face under 3'],
  ['ESP32-S3 → tablet', 'CARD 3 OUT', 'Pocket 3 is empty: locker 3 is owned'],
  ['ESP32-S3 → tablet', 'DOOR 3 SHUT', 'Reed switch of locker 3 closed'],
  ['ESP32-S3 → tablet', 'FORCED 3', 'Door opened without a lock pulse: alarm'],
  ['Tablet → ESP32-S3', 'RELEASE ALL', 'Evacuation; the ESP32-S3 also needs the staff key turned']
];

/* table, where it lives, columns */
export const DBTABLES = [
  ['lockers', 'ESP32-S3', 'id, status, row (for priority)'],
  ['cards', 'ESP32-S3', 'card_uid, locker_id, state (active, lost, spare)'],
  ['events', 'ESP32-S3', 'time, locker_id, type (open, forced, wrong card, face fail…), staff'],
  ['staff', 'ESP32-S3', 'name, card_uid, pin_hash'],
  ['faces', 'Tablet', 'locker_id, family_name, face_pattern, consent_time']
];

export const ROADMAP = [
  { t: 'Bench test one locker', done: 'Card in and out is detected every time; lock pulses 0.8 s; door sensor reports open and shut.', tasks: ['Wire one ESP32 + one RC522 + one reed switch on a breadboard', 'Drive one 12 V solenoid through a D4184 MOSFET with a flyback diode', 'Print CARD IN / OUT and DOOR OPEN / SHUT over serial', 'Test the reader through 3 mm acrylic, with and without a steel plate behind'] },
  { t: 'Six readers on one bus', done: 'Fewer than 1 misread per hour with final cable lengths.', tasks: ['Six RC522s on SPI at 1 MHz, each with its own chip-select', 'Cut cables to their real lengths (≤40 cm)', 'Leave it scanning for an hour and count errors', 'Add a 74HC125 buffer on MISO if reads clash'] },
  { t: 'Tablet app + ESP32-S3 rules', done: 'A full check-in and retrieval works on the bench, end to end.', tasks: ['Android kiosk app: name, consent, face guide, locker number', 'On-device face detection (Google ML Kit) + face-matching model; tune the match threshold', 'ESP32-S3 rules: lockers, cards, blocked cards, alarms; records on microSD', 'USB serial link between tablet and ESP32-S3 with the command set below', 'Unplug the tablet mid-visit: lockers must stay locked and alarms must still work'] },
  { t: 'Plywood prototype', done: 'Ten real people check in and retrieve without help.', tasks: ['Build the cabinet at full size in plywood', 'Check camera, screen and tap heights with tall, short and seated users', 'Time each step against the targets', 'Fix the instruction panel wording'] },
  { t: 'Power and heat test', done: '24 phones for 4 hours, every locker below 45 °C; lockers still open with the plug pulled.', tasks: ['Fit both supplies, fuse block, breaker, surge module and battery', 'Charge 24 phones for 4 hours, log the temperature in each locker', 'Pull the plug mid-test: confirm the kiosk and locks keep working', 'Measure the real battery runtime', 'Press the RCD’s T button: it must trip', 'Measure under 0.5 Ω from the plug’s earth pin to every door and both supplies'] },
  { t: 'Steel cabinet and field trial', done: 'One week at a real evacuation drill with staff trained.', tasks: ['Order the steel cabinet with the final dimensions', 'Anchor, earth and label it; place the extinguisher', 'Train barangay staff on admin mode, lost cards and release-all', 'Collect feedback and failure logs', 'Check the hall outlet with the tester; set up the generator earth rod if needed'] }
];
