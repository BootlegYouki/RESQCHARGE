/* Interactive Engineering Blueprint: Mechanical CAD, Power/Solar Schematic,
   ESP32 Pinout & Wiring Harness, and End-to-End Operational Flow. */

const BG_DEFS = `
  <defs>
    <pattern id="bpGrid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e3c5c" stroke-width="0.7"/>
    </pattern>
    <pattern id="bpGridLg" width="120" height="120" patternUnits="userSpaceOnUse">
      <rect width="120" height="120" fill="url(#bpGrid)"/>
      <path d="M 120 0 L 0 0 0 120" fill="none" stroke="#28507a" stroke-width="1.2"/>
    </pattern>
    <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#7ec8ff"/>
    </marker>
    <marker id="arrOrg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#ff8a4c"/>
    </marker>
    <marker id="arrGrn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#4ce08a"/>
    </marker>
    <marker id="arrRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#ff6b6b"/>
    </marker>
  </defs>
  <rect width="100%" height="100%" fill="#0d2238"/>
  <rect width="100%" height="100%" fill="url(#bpGridLg)"/>
  <rect x="12" y="12" width="1076" height="596" fill="none" stroke="#4a7eb0" stroke-width="1.5"/>
`;

const CAD_SVG = `
<svg viewBox="0 0 1100 620" role="img" aria-label="Mechanical CAD orthographic blueprint of the portable RESQCHARGE 6-locker solar station">
  ${BG_DEFS}
  <text x="30" y="42" fill="#e6f4ff" font-size="18" font-weight="700" font-family="Barlow Condensed, sans-serif" letter-spacing="1.2">SHEET 01 · PORTABLE CABINET MECHANICAL CAD &amp; DIMENSIONS (MM)</text>
  <text x="820" y="42" fill="#89b4d9" font-size="12" font-family="monospace">SCALE: CONCEPT · VALIDATE ON 1-LOCKER MOCKUP</text>

  <!-- FRONT ELEVATION -->
  <text x="200" y="76" fill="#7ec8ff" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">FRONT ELEVATION (600 × 850 mm)</text>
  <!-- Folding Solar Panel (top) -->
  <polygon points="88,125 312,125 322,102 78,102" fill="#173b66" stroke="#ff8a4c" stroke-width="2"/>
  <line x1="138" y1="102" x2="144" y2="125" stroke="#7ec8ff" stroke-width="0.9"/>
  <line x1="200" y1="102" x2="200" y2="125" stroke="#7ec8ff" stroke-width="0.9"/>
  <line x1="262" y1="102" x2="256" y2="125" stroke="#7ec8ff" stroke-width="0.9"/>
  <text x="200" y="95" fill="#ff8a4c" font-size="11" text-anchor="middle" font-family="monospace">FOLDING SOLAR PANEL (560 × 260 mm)</text>

  <!-- Outer Cabinet Frame -->
  <rect x="80" y="128" width="240" height="360" fill="#122d4a" stroke="#d9efff" stroke-width="2.2"/>
  <!-- Side Carry Handles -->
  <rect x="66" y="248" width="14" height="58" rx="4" fill="#1f466b" stroke="#ff8a4c" stroke-width="2"/>
  <rect x="320" y="248" width="14" height="58" rx="4" fill="#1f466b" stroke="#ff8a4c" stroke-width="2"/>
  <!-- Rubber Feet -->
  <rect x="92" y="488" width="22" height="10" rx="2" fill="#7ec8ff"/>
  <rect x="286" y="488" width="22" height="10" rx="2" fill="#7ec8ff"/>
  <!-- Header Sign -->
  <rect x="86" y="134" width="228" height="46" fill="#2a4460" stroke="#7ec8ff" stroke-width="1.2"/>
  <text x="200" y="156" fill="#ff8a4c" font-size="15" font-weight="700" text-anchor="middle" font-family="Barlow Condensed, sans-serif">RESQCHARGE · SOLAR BACKUP</text>
  <text x="200" y="172" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">6 LOCKERS / 12 PHONES / PORTABLE</text>
  <!-- Left Kiosk Column -->
  <rect x="86" y="186" width="76" height="170" fill="#10253b" stroke="#7ec8ff" stroke-width="1.2"/>
  <rect x="96" y="198" width="56" height="24" fill="#0d4f7a" stroke="#7ec8ff"/>
  <text x="124" y="214" fill="#e6f7ff" font-size="9" text-anchor="middle" font-family="monospace">20×4 LCD</text>
  <rect x="108" y="232" width="32" height="26" rx="3" fill="#163c61" stroke="#4ce08a"/>
  <text x="124" y="248" fill="#4ce08a" font-size="8" text-anchor="middle" font-family="monospace">FP</text>
  <circle cx="109" cy="278" r="10" fill="#1e7be0" stroke="#d9efff"/>
  <circle cx="139" cy="278" r="10" fill="#1fa35b" stroke="#d9efff"/>
  <text x="124" y="302" fill="#9bc9ee" font-size="8" text-anchor="middle" font-family="monospace">BLUE / GREEN</text>
  <rect x="96" y="314" width="56" height="32" fill="#153252" stroke="#4a7eb0"/>
  <text x="124" y="333" fill="#9bc9ee" font-size="8" text-anchor="middle" font-family="monospace">FIL/EN GUIDE</text>

  <!-- 6 Lockers (2 cols x 3 rows) -->
  ${[0,1,2].map(r => [0,1].map(c => {
    const x = 168 + c * 74, y = 186 + r * 57, n = r * 2 + c + 1;
    return `<rect x="${x}" y="${y}" width="70" height="53" fill="#153554" stroke="#d9efff" stroke-width="1.3"/>
      <rect x="${x+34}" y="${y+5}" width="28" height="4" fill="#4ce08a"/>
      <text x="${x+14}" y="${y+24}" fill="#e6f4ff" font-size="14" font-weight="700" font-family="monospace">${n}</text>
      <line x1="${x+62}" y1="${y+16}" x2="${x+62}" y2="${y+38}" stroke="#7ec8ff" stroke-width="2.2"/>`;
  }).join('')).join('')}

  <!-- Lower Equipment Bay (Key-locked) -->
  <rect x="86" y="362" width="228" height="120" fill="#132c46" stroke="#ff8a4c" stroke-width="1.5" stroke-dasharray="6,3"/>
  <text x="200" y="408" fill="#ff8a4c" font-size="12" font-weight="700" text-anchor="middle" font-family="monospace">KEY-LOCKED POWER BAY</text>
  <text x="200" y="426" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">AC PSU · SOLAR MPPT · 12V BAT</text>
  <text x="200" y="444" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">RCCB · BREAKER · FUSES · EARTH</text>
  <circle cx="298" cy="422" r="5" fill="#ff8a4c"/>

  <!-- Dimension lines Front -->
  <line x1="80" y1="522" x2="320" y2="522" stroke="#7ec8ff" stroke-width="1.2" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <text x="200" y="540" fill="#7ec8ff" font-size="12" text-anchor="middle" font-family="monospace">600 mm WIDTH</text>
  <line x1="42" y1="128" x2="42" y2="498" stroke="#7ec8ff" stroke-width="1.2" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <text x="32" y="318" fill="#7ec8ff" font-size="12" text-anchor="middle" font-family="monospace" transform="rotate(-90 32 318)">850 mm HEIGHT</text>

  <!-- SIDE PROFILE -->
  <text x="500" y="76" fill="#7ec8ff" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">SIDE PROFILE (270 mm DEPTH)</text>
  <!-- Tilted Solar Panel + Strut -->
  <line x1="448" y1="128" x2="558" y2="88" stroke="#ff8a4c" stroke-width="6"/>
  <line x1="538" y1="95" x2="544" y2="128" stroke="#d9efff" stroke-width="2.5"/>
  <text x="512" y="84" fill="#ff8a4c" font-size="10" text-anchor="middle" font-family="monospace">~25° TILT (FOLDS FLAT)</text>
  <!-- Side Body -->
  <rect x="444" y="128" width="112" height="360" fill="#122d4a" stroke="#d9efff" stroke-width="2.2"/>
  <!-- Rear Spine Zone -->
  <rect x="530" y="134" width="22" height="224" fill="#193b5e" stroke="#4ce08a" stroke-dasharray="4,3"/>
  <text x="541" y="246" fill="#4ce08a" font-size="9" text-anchor="middle" font-family="monospace" transform="rotate(-90 541 246)">ESP32 &amp; MOSFET SPINE</text>
  <!-- Side Handle -->
  <rect x="478" y="254" width="44" height="44" rx="5" fill="#193b5e" stroke="#ff8a4c" stroke-width="2"/>
  <line x1="486" y1="276" x2="514" y2="276" stroke="#ff8a4c" stroke-width="5" stroke-linecap="round"/>
  <text x="500" y="316" fill="#ff8a4c" font-size="10" text-anchor="middle" font-family="monospace">CARRY HANDLE</text>
  <!-- Rear Inlets & Fans -->
  <rect x="556" y="146" width="12" height="34" fill="#1f466b" stroke="#7ec8ff"/>
  <text x="574" y="167" fill="#7ec8ff" font-size="10" font-family="monospace">DUAL FANS</text>
  <rect x="556" y="400" width="12" height="20" fill="#ff8a4c"/>
  <text x="574" y="414" fill="#ff8a4c" font-size="10" font-family="monospace">SOLAR PV IN</text>
  <rect x="556" y="438" width="12" height="24" fill="#7ec8ff"/>
  <text x="574" y="454" fill="#7ec8ff" font-size="10" font-family="monospace">230V AC INLET</text>
  <!-- Feet -->
  <rect x="454" y="488" width="20" height="10" rx="2" fill="#7ec8ff"/>
  <rect x="526" y="488" width="20" height="10" rx="2" fill="#7ec8ff"/>
  <!-- Depth Dim -->
  <line x1="444" y1="522" x2="556" y2="522" stroke="#7ec8ff" stroke-width="1.2" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <text x="500" y="540" fill="#7ec8ff" font-size="12" text-anchor="middle" font-family="monospace">270 mm DEPTH</text>

  <!-- SINGLE LOCKER TOP-DOWN DETAIL -->
  <text x="865" y="76" fill="#7ec8ff" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">LOCKER INTERIOR PLAN VIEW (1 OF 6)</text>
  <rect x="700" y="106" width="330" height="382" fill="#102842" stroke="#d9efff" stroke-width="2"/>
  <text x="865" y="128" fill="#89b4d9" font-size="11" text-anchor="middle" font-family="monospace">REAR WALL · DUAL USB 5V 3A BUCK</text>
  <!-- USB Buck Module -->
  <rect x="780" y="138" width="170" height="32" rx="4" fill="#19446e" stroke="#4ce08a" stroke-width="1.5"/>
  <text x="865" y="159" fill="#4ce08a" font-size="11" text-anchor="middle" font-family="monospace">DUAL USB-A (15 W MAX)</text>
  <!-- 2 Phones side-by-side -->
  <rect x="735" y="236" width="108" height="200" rx="12" fill="#1a3d61" stroke="#d9efff" stroke-width="2"/>
  <text x="789" y="330" fill="#e6f4ff" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">PHONE 1</text>
  <text x="789" y="348" fill="#89b4d9" font-size="10" text-anchor="middle" font-family="monospace">(IN CASE)</text>
  <rect x="868" y="236" width="108" height="200" rx="12" fill="#1a3d61" stroke="#d9efff" stroke-width="2"/>
  <text x="922" y="330" fill="#e6f4ff" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">PHONE 2</text>
  <text x="922" y="348" fill="#89b4d9" font-size="10" text-anchor="middle" font-family="monospace">(IN CASE)</text>
  <!-- 3-in-1 Cables -->
  <path d="M 820 170 C 790 198, 720 210, 720 340 C 720 455, 760 462, 789 438" fill="none" stroke="#ff8a4c" stroke-width="3"/>
  <path d="M 910 170 C 940 198, 995 210, 995 340 C 995 455, 955 462, 922 438" fill="none" stroke="#ff8a4c" stroke-width="3"/>
  <text x="865" y="472" fill="#ff8a4c" font-size="10" text-anchor="middle" font-family="monospace">2× REPLACEABLE 3-IN-1 CABLES (USB-C / LIGHTNING / MICRO)</text>
  <!-- Solenoid Lock + MC-38 Reed -->
  <rect x="984" y="370" width="42" height="72" fill="#2a4563" stroke="#ff6b6b" stroke-width="1.8"/>
  <text x="1005" y="408" fill="#ff6b6b" font-size="9" text-anchor="middle" font-family="monospace" transform="rotate(-90 1005 408)">DJ3C LOCK</text>
  <rect x="996" y="454" width="28" height="24" fill="#19446e" stroke="#4ce08a" stroke-width="1.5"/>
  <text x="952" y="454" fill="#4ce08a" font-size="9" text-anchor="end" font-family="monospace">MC-38 REED</text>
  <!-- Interior dims -->
  <line x1="700" y1="522" x2="1030" y2="522" stroke="#7ec8ff" stroke-width="1.2" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <text x="865" y="540" fill="#7ec8ff" font-size="12" text-anchor="middle" font-family="monospace">~185 mm CLEAR WIDTH × 108 mm H × 245 mm D</text>

  <!-- Title Block Footer -->
  <line x1="12" y1="572" x2="1088" y2="572" stroke="#4a7eb0" stroke-width="1.2"/>
  <text x="30" y="594" fill="#9bc9ee" font-size="11" font-family="monospace">RESQCHARGE · BARANGAY WEST FAIRVIEW, QUEZON CITY · PORTABLE 6-LOCKER SOLAR CHARGING STATION</text>
</svg>
`;

const POWER_SVG = `
<svg viewBox="0 0 1100 620" role="img" aria-label="Hybrid AC mains and solar-charged battery electrical schematic with 10 percent cutoff">
  ${BG_DEFS}
  <text x="30" y="42" fill="#e6f4ff" font-size="18" font-weight="700" font-family="Barlow Condensed, sans-serif" letter-spacing="1.2">SHEET 02 · HYBRID AC + SOLAR SECONDARY POWER SCHEMATIC &amp; 10% CUTOFF</text>
  <text x="770" y="42" fill="#ff8a4c" font-size="12" font-family="monospace">NEVER DIRECT SOLAR-TO-PHONE · 10% RESERVE</text>

  <!-- PRIMARY AC PATH (TOP) -->
  <rect x="34" y="76" width="150" height="72" rx="6" fill="#153252" stroke="#ff6b6b" stroke-width="2"/>
  <text x="109" y="106" fill="#ff6b6b" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">230 V AC INLET</text>
  <text x="109" y="126" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">IP65 + EARTH STUD</text>

  <rect x="224" y="76" width="165" height="72" rx="6" fill="#153252" stroke="#ff6b6b" stroke-width="2"/>
  <text x="306" y="104" fill="#ff6b6b" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">30 mA RCCB + MCB</text>
  <text x="306" y="124" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">SURGE &amp; EARTH BOND</text>

  <rect x="429" y="76" width="190" height="72" rx="6" fill="#153252" stroke="#7ec8ff" stroke-width="2"/>
  <text x="524" y="104" fill="#e6f4ff" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">12 V 200 W PSU</text>
  <text x="524" y="124" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">PRIMARY RAIL (LRS-200)</text>

  <line x1="184" y1="112" x2="224" y2="112" stroke="#ff6b6b" stroke-width="3" marker-end="url(#arrRed)"/>
  <line x1="389" y1="112" x2="429" y2="112" stroke="#ff6b6b" stroke-width="3" marker-end="url(#arrRed)"/>

  <!-- SECONDARY SOLAR PATH (BOTTOM LEFT) -->
  <rect x="34" y="294" width="150" height="82" rx="6" fill="#173b66" stroke="#ff8a4c" stroke-width="2"/>
  <text x="109" y="326" fill="#ff8a4c" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">SOLAR PANEL</text>
  <text x="109" y="346" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">FOLDING 18V PV</text>
  <text x="109" y="362" fill="#9bc9ee" font-size="9" text-anchor="middle" font-family="monospace">(SECONDARY ONLY)</text>

  <rect x="224" y="294" width="165" height="82" rx="6" fill="#153252" stroke="#ff8a4c" stroke-width="2"/>
  <text x="306" y="324" fill="#ff8a4c" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">SOLAR CONTROLLER</text>
  <text x="306" y="344" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">MPPT / PWM CHARGER</text>
  <text x="306" y="360" fill="#9bc9ee" font-size="9" text-anchor="middle" font-family="monospace">OVERCHARGE PROTECT</text>

  <rect x="429" y="294" width="190" height="82" rx="6" fill="#153252" stroke="#4ce08a" stroke-width="2"/>
  <text x="524" y="324" fill="#4ce08a" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">12 V SOLAR BATTERY</text>
  <text x="524" y="344" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">FUSED + BATTERY SENSE</text>
  <text x="524" y="360" fill="#ff8a4c" font-size="10" text-anchor="middle" font-family="monospace">10% RESERVE THRESHOLD</text>

  <line x1="184" y1="335" x2="224" y2="335" stroke="#ff8a4c" stroke-width="3" marker-end="url(#arrOrg)"/>
  <line x1="389" y1="335" x2="429" y2="335" stroke="#ff8a4c" stroke-width="3" marker-end="url(#arrOrg)"/>

  <!-- HYBRID TRANSFER & MONITOR -->
  <rect x="668" y="168" width="170" height="106" rx="8" fill="#1a3e63" stroke="#7ec8ff" stroke-width="2.2"/>
  <text x="753" y="198" fill="#e6f4ff" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">HYBRID DC TRANSFER</text>
  <text x="753" y="218" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">AC PRIMARY → SOLAR BAT</text>
  <text x="753" y="238" fill="#ff8a4c" font-size="10" text-anchor="middle" font-family="monospace">GPIO27: AC SENSE</text>
  <text x="753" y="256" fill="#4ce08a" font-size="10" text-anchor="middle" font-family="monospace">GPIO34: BAT % SENSE</text>

  <path d="M 619 112 L 753 112 L 753 168" fill="none" stroke="#7ec8ff" stroke-width="3" marker-end="url(#arr)"/>
  <path d="M 619 335 L 753 335 L 753 274" fill="none" stroke="#4ce08a" stroke-width="3" marker-end="url(#arrGrn)"/>

  <!-- RAIL A: SHEDDABLE CHARGING LOAD -->
  <rect x="886" y="76" width="184" height="150" rx="8" fill="#172d44" stroke="#ff8a4c" stroke-width="2"/>
  <text x="978" y="102" fill="#ff8a4c" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">RAIL A · CHARGING</text>
  <text x="978" y="122" fill="#e6f4ff" font-size="10" text-anchor="middle" font-family="monospace">MASTER CUTOFF MOSFET</text>
  <text x="978" y="140" fill="#ff6b6b" font-size="10" text-anchor="middle" font-family="monospace">OFF AT 10% (HYSTERESIS)</text>
  <line x1="900" y1="152" x2="1056" y2="152" stroke="#4a7eb0"/>
  <text x="978" y="172" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">6-WAY BLADE FUSE BLOCK</text>
  <text x="978" y="190" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">6× MOSFET + 6× DUAL USB</text>
  <text x="978" y="208" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">DUAL FANS + THERMAL CUT</text>

  <!-- RAIL B: RESERVED CONTROL & LOCK LOAD -->
  <rect x="886" y="268" width="184" height="156" rx="8" fill="#12364a" stroke="#4ce08a" stroke-width="2.2"/>
  <text x="978" y="294" fill="#4ce08a" font-size="13" font-weight="700" text-anchor="middle" font-family="monospace">RAIL B · 10% RESERVE</text>
  <text x="978" y="314" fill="#e6f4ff" font-size="10" text-anchor="middle" font-family="monospace">STAYS ON FOR PICKUP</text>
  <line x1="900" y1="326" x2="1056" y2="326" stroke="#2d6e5a"/>
  <text x="978" y="346" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">12V→5V 3A BUCK:</text>
  <text x="978" y="364" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">ESP32 · LCD · R307 · BUZZ</text>
  <text x="978" y="388" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">12V LOCK BUS (STAGGERED):</text>
  <text x="978" y="406" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">6× DJ3C + 1N4007 DIODES</text>

  <path d="M 838 196 L 864 196 L 864 148 L 886 148" fill="none" stroke="#ff8a4c" stroke-width="3" marker-end="url(#arrOrg)"/>
  <path d="M 838 244 L 864 244 L 864 342 L 886 342" fill="none" stroke="#4ce08a" stroke-width="3" marker-end="url(#arrGrn)"/>

  <!-- 10% CUTOFF CALLOUT BOX -->
  <rect x="34" y="454" width="1036" height="96" rx="8" fill="#132940" stroke="#ff8a4c" stroke-width="1.5" stroke-dasharray="6,4"/>
  <text x="54" y="482" fill="#ff8a4c" font-size="13" font-weight="700" font-family="monospace">10% LOW-BATTERY LOCKOUT (DO NOT USE FOR CHARGING · PICKUP ONLY):</text>
  <text x="54" y="505" fill="#e6f4ff" font-size="12" font-family="DM Sans Variable, sans-serif">1. At ≤ 10% (GPIO34), GPIO26 opens Rail A Master MOSFET with hysteresis—no charging and no new users until mains returns or solar recharges.</text>
  <text x="54" y="527" fill="#cfe8ff" font-size="12" font-family="DM Sans Variable, sans-serif">2. Staff alerted on BOTH help-desk phone + cabinet LCD (+ chime). Last 10% (Rail B) is strictly for collectors to scan and retrieve existing phones.</text>

  <line x1="12" y1="572" x2="1088" y2="572" stroke="#4a7eb0" stroke-width="1.2"/>
  <text x="30" y="594" fill="#9bc9ee" font-size="11" font-family="monospace">FAIL-SECURE RULE: POWER LOSS OR 10% CUTOFF NEVER UNLOCKS DOORS · STAFF MECHANICAL OVERRIDE AVAILABLE PER LOCKER</text>
</svg>
`;

const WIRING_SVG = `
<svg viewBox="0 0 1100 620" role="img" aria-label="ESP32 and dual MCP23017 pinout and electronics wiring harness diagram">
  ${BG_DEFS}
  <text x="30" y="42" fill="#e6f4ff" font-size="18" font-weight="700" font-family="Barlow Condensed, sans-serif" letter-spacing="1.2">SHEET 03 · ESP32 CONTROLLER PINOUT, I²C EXPANSION &amp; LOCKER WIRING</text>
  <text x="760" y="42" fill="#4ce08a" font-size="12" font-family="monospace">OFFLINE AP · NVS STATE · 12 MOSFET CHANNELS</text>

  <!-- ESP32 CENTER HUB -->
  <rect x="380" y="138" width="240" height="310" rx="8" fill="#153554" stroke="#7ec8ff" stroke-width="2.5"/>
  <rect x="440" y="148" width="120" height="24" rx="3" fill="#0d2238" stroke="#ff8a4c"/>
  <text x="500" y="164" fill="#ff8a4c" font-size="11" font-weight="700" text-anchor="middle" font-family="monospace">Wi-Fi AP (OFFLINE)</text>
  <text x="500" y="196" fill="#e6f4ff" font-size="17" font-weight="700" text-anchor="middle" font-family="monospace">ESP32 DEVKIT</text>
  <text x="500" y="214" fill="#89b4d9" font-size="10" text-anchor="middle" font-family="monospace">30-PIN · NVS SESSION STORE</text>
  <!-- Left pins -->
  <text x="392" y="250" fill="#4ce08a" font-size="11" font-family="monospace">GPIO16 RX2 ◄──</text>
  <text x="392" y="272" fill="#4ce08a" font-size="11" font-family="monospace">GPIO17 TX2 ──►</text>
  <text x="392" y="308" fill="#7ec8ff" font-size="11" font-family="monospace">GPIO32/33  ◄──</text>
  <text x="392" y="344" fill="#ff8a4c" font-size="11" font-family="monospace">GPIO25     ──►</text>
  <text x="392" y="380" fill="#e6f4ff" font-size="11" font-family="monospace">GPIO4      ──►</text>
  <text x="392" y="418" fill="#ff6b6b" font-size="11" font-family="monospace">GPIO26/27/34 ◄►</text>
  <!-- Right pins -->
  <text x="608" y="266" fill="#7ec8ff" font-size="11" text-anchor="end" font-family="monospace">──► GPIO21 SDA</text>
  <text x="608" y="290" fill="#7ec8ff" font-size="11" text-anchor="end" font-family="monospace">──► GPIO22 SCL</text>
  <text x="608" y="330" fill="#9bc9ee" font-size="10" text-anchor="end" font-family="monospace">(4.7kΩ PULL-UPS)</text>

  <!-- LEFT SIDE PERIPHERALS -->
  <rect x="44" y="114" width="248" height="62" rx="6" fill="#173a5e" stroke="#ff8a4c" stroke-width="1.8"/>
  <text x="168" y="140" fill="#ff8a4c" font-size="12" font-weight="700" text-anchor="middle" font-family="monospace">HELP-DESK PHONE (Wi-Fi)</text>
  <text x="168" y="160" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">192.168.4.1 · REGISTRATION &amp; ALERTS</text>
  <path d="M 292 145 L 440 160" fill="none" stroke="#ff8a4c" stroke-width="2" stroke-dasharray="5,4" marker-end="url(#arrOrg)"/>

  <rect x="44" y="220" width="248" height="60" rx="6" fill="#153252" stroke="#4ce08a" stroke-width="1.8"/>
  <text x="168" y="246" fill="#4ce08a" font-size="12" font-weight="700" text-anchor="middle" font-family="monospace">AS608 / R307 FINGERPRINT</text>
  <text x="168" y="264" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">UART2 57600 · LOCAL TEMPLATES</text>
  <line x1="292" y1="256" x2="380" y2="256" stroke="#4ce08a" stroke-width="2.5" marker-start="url(#arrGrn)" marker-end="url(#arrGrn)"/>

  <rect x="44" y="294" width="248" height="46" rx="6" fill="#153252" stroke="#7ec8ff" stroke-width="1.6"/>
  <text x="168" y="322" fill="#e6f4ff" font-size="11" font-weight="700" text-anchor="middle" font-family="monospace">BLUE (CHECK) &amp; GREEN (FINAL) BTNS</text>
  <line x1="292" y1="316" x2="380" y2="306" stroke="#7ec8ff" stroke-width="2" marker-end="url(#arr)"/>

  <rect x="44" y="352" width="248" height="46" rx="6" fill="#153252" stroke="#ff8a4c" stroke-width="1.6"/>
  <text x="168" y="380" fill="#ff8a4c" font-size="11" font-weight="700" text-anchor="middle" font-family="monospace">5V BUZZER + 6× WS2812B LED CHAIN</text>
  <line x1="380" y1="364" x2="292" y2="374" stroke="#ff8a4c" stroke-width="2" marker-end="url(#arrOrg)"/>

  <rect x="44" y="410" width="248" height="62" rx="6" fill="#153252" stroke="#ff6b6b" stroke-width="1.8"/>
  <text x="168" y="436" fill="#ff6b6b" font-size="12" font-weight="700" text-anchor="middle" font-family="monospace">POWER MONITOR &amp; 10% CUTOFF</text>
  <text x="168" y="456" fill="#cfe8ff" font-size="10" text-anchor="middle" font-family="monospace">BAT ADC · AC SENSE · RAIL A GATE</text>
  <line x1="292" y1="436" x2="380" y2="416" stroke="#ff6b6b" stroke-width="2.2" marker-start="url(#arrRed)" marker-end="url(#arrRed)"/>

  <!-- RIGHT SIDE I2C BUS -->
  <line x1="620" y1="274" x2="682" y2="274" stroke="#7ec8ff" stroke-width="3.5"/>
  <line x1="682" y1="112" x2="682" y2="478" stroke="#7ec8ff" stroke-width="3.5"/>
  <text x="668" y="98" fill="#7ec8ff" font-size="11" font-weight="700" font-family="monospace">SHARED I²C BUS (3.3V)</text>

  <!-- I2C Device 1: DS3231 -->
  <rect x="722" y="82" width="336" height="62" rx="6" fill="#153252" stroke="#7ec8ff" stroke-width="1.8"/>
  <text x="890" y="108" fill="#e6f4ff" font-size="12" font-weight="700" text-anchor="middle" font-family="monospace">DS3231 RTC MODULE (0x68)</text>
  <text x="890" y="128" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">CR2032 COIN CELL · OFFLINE TIMESTAMPS</text>
  <line x1="682" y1="112" x2="722" y2="112" stroke="#7ec8ff" stroke-width="2.2" marker-end="url(#arr)"/>

  <!-- I2C Device 2: 20x4 LCD via Level Shifter -->
  <rect x="722" y="160" width="336" height="68" rx="6" fill="#153252" stroke="#7ec8ff" stroke-width="1.8"/>
  <text x="890" y="186" fill="#e6f4ff" font-size="12" font-weight="700" text-anchor="middle" font-family="monospace">LEVEL SHIFTER → 20×4 LCD (0x27)</text>
  <text x="890" y="206" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">3.3V↔5V I²C · FIL/EN PROMPTS + 10% ALERTS</text>
  <line x1="682" y1="194" x2="722" y2="194" stroke="#7ec8ff" stroke-width="2.2" marker-end="url(#arr)"/>

  <!-- I2C Device 3: MCP23017 #1 -->
  <rect x="722" y="246" width="336" height="106" rx="6" fill="#12364a" stroke="#4ce08a" stroke-width="2"/>
  <text x="890" y="272" fill="#4ce08a" font-size="12" font-weight="700" text-anchor="middle" font-family="monospace">MCP23017 #1 (0x20) · SENSORS</text>
  <text x="890" y="294" fill="#e6f4ff" font-size="10" text-anchor="middle" font-family="monospace">GPA0–5: 6× MC-38 DOOR REED SWITCHES</text>
  <text x="890" y="314" fill="#e6f4ff" font-size="10" text-anchor="middle" font-family="monospace">GPB0–5: 6× DJ3C LATCH MICROSWITCHES</text>
  <text x="890" y="334" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">GPA6: THERMAL CUTOFF · GPA7: BAY TAMPER</text>
  <line x1="682" y1="298" x2="722" y2="298" stroke="#4ce08a" stroke-width="2.5" marker-end="url(#arrGrn)"/>

  <!-- I2C Device 4: MCP23017 #2 -->
  <rect x="722" y="370" width="336" height="122" rx="6" fill="#1a314a" stroke="#ff8a4c" stroke-width="2"/>
  <text x="890" y="396" fill="#ff8a4c" font-size="12" font-weight="700" text-anchor="middle" font-family="monospace">MCP23017 #2 (0x21) · 12 MOSFET DRIVERS</text>
  <text x="890" y="418" fill="#e6f4ff" font-size="10" text-anchor="middle" font-family="monospace">GPA0–5 → 6× SOLENOID UNLOCK MOSFETS</text>
  <text x="890" y="436" fill="#ff6b6b" font-size="10" text-anchor="middle" font-family="monospace">(1N4007 FLYBACK DIODE ON EVERY COIL)</text>
  <text x="890" y="458" fill="#e6f4ff" font-size="10" text-anchor="middle" font-family="monospace">GPB0–5 → 6× CHARGING CUTOFF MOSFETS</text>
  <text x="890" y="476" fill="#9bc9ee" font-size="10" text-anchor="middle" font-family="monospace">(PER-LOCKER 60-MIN TIMER POWER GATE)</text>
  <line x1="682" y1="432" x2="722" y2="432" stroke="#ff8a4c" stroke-width="2.5" marker-end="url(#arrOrg)"/>

  <line x1="12" y1="572" x2="1088" y2="572" stroke="#4a7eb0" stroke-width="1.2"/>
  <text x="30" y="594" fill="#9bc9ee" font-size="11" font-family="monospace">SECURITY INTERLOCK: LOCKER REPORTS "LOCKED" ONLY WHEN BOTH MC-38 REED AND DJ3C MICROSWITCH ARE CLOSED</text>
</svg>
`;

const FLOW_SVG = `
<svg viewBox="0 0 1100 620" role="img" aria-label="RESQCHARGE end-to-end operational and solar 10 percent cutoff flow diagram">
  ${BG_DEFS}
  <text x="30" y="42" fill="#e6f4ff" font-size="18" font-weight="700" font-family="Barlow Condensed, sans-serif" letter-spacing="1.2">SHEET 04 · END-TO-END OPERATIONAL &amp; SOLAR 10% CUTOFF SYSTEM FLOW</text>
  <text x="820" y="42" fill="#7ec8ff" font-size="12" font-family="monospace">ROUTINE + EXCEPTION + BROWNOUT</text>

  <!-- LANE 1: ROUTINE FLOW -->
  <text x="36" y="78" fill="#4ce08a" font-size="12" font-weight="700" font-family="monospace">A. ROUTINE HOUSEHOLD SESSION</text>
  ${[
    [36, 94, 152, 74, '1. ARRIVAL', 'Queue in order\n1 locker / family', '#7ec8ff'],
    [214, 94, 162, 74, '2. ENROLL', 'Volunteer starts\nCollector scans FP', '#7ec8ff'],
    [402, 94, 162, 74, '3. DEPOSIT', 'Plug 1–2 phones\nCheck charge icon', '#7ec8ff'],
    [590, 94, 168, 74, '4. VERIFY LOCK', 'Reed + Latch OK\nStart 60m timer', '#4ce08a'],
    [784, 94, 136, 74, '5A. BLUE', 'Check / 1 phone\nTimer continues', '#1e7be0'],
    [942, 94, 130, 74, '5B. GREEN ×2', 'Empty check\nDelete FP + free', '#4ce08a']
  ].map(([x,y,w,h,t,sub,col]) => {
    const [l1, l2] = sub.split('\n');
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#143250" stroke="${col}" stroke-width="2"/>
      <text x="${x+w/2}" y="${y+24}" fill="${col}" font-size="12" font-weight="700" text-anchor="middle" font-family="monospace">${t}</text>
      <text x="${x+w/2}" y="${y+44}" fill="#e6f4ff" font-size="10.5" text-anchor="middle" font-family="DM Sans Variable, sans-serif">${l1}</text>
      <text x="${x+w/2}" y="${y+60}" fill="#9bc9ee" font-size="10.5" text-anchor="middle" font-family="DM Sans Variable, sans-serif">${l2}</text>`;
  }).join('')}
  <line x1="188" y1="131" x2="214" y2="131" stroke="#7ec8ff" stroke-width="2" marker-end="url(#arr)"/>
  <line x1="376" y1="131" x2="402" y2="131" stroke="#7ec8ff" stroke-width="2" marker-end="url(#arr)"/>
  <line x1="564" y1="131" x2="590" y2="131" stroke="#4ce08a" stroke-width="2" marker-end="url(#arrGrn)"/>
  <line x1="758" y1="131" x2="784" y2="131" stroke="#7ec8ff" stroke-width="2" marker-end="url(#arr)"/>
  <line x1="920" y1="131" x2="942" y2="131" stroke="#4ce08a" stroke-width="2" marker-end="url(#arrGrn)"/>

  <!-- LANE 2: HYBRID SOLAR POWER & 10% CUTOFF -->
  <text x="36" y="222" fill="#ff8a4c" font-size="12" font-weight="700" font-family="monospace">B. BROWNOUT, SOLAR SECONDARY POWER &amp; 10% CUTOFF FLOW</text>
  ${[
    [36, 238, 178, 86, 'AC MAINS LOST', 'GPIO27 detects outage\nAuto-switch to Solar Bat', '#ff8a4c'],
    [244, 238, 184, 86, 'SOLAR BATTERY', 'Phones keep charging\nLCD: On Solar Battery', '#ff8a4c'],
    [458, 238, 198, 86, 'BAT ≤ 10% · LOCKOUT', 'Do not use · Cut Rail A\nBlock new users (Hyst.)', '#ff6b6b'],
    [686, 238, 188, 86, 'DUAL STAFF ALERT', 'Help-Desk Phone + LCD\n+ Chime · Call lockers', '#ff8a4c'],
    [904, 238, 168, 86, 'RESERVE PICKUP', 'Collector scans FP\nRetrieve on 10% rail', '#4ce08a']
  ].map(([x,y,w,h,t,sub,col]) => {
    const [l1, l2] = sub.split('\n');
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#172c42" stroke="${col}" stroke-width="2"/>
      <text x="${x+w/2}" y="${y+26}" fill="${col}" font-size="12" font-weight="700" text-anchor="middle" font-family="monospace">${t}</text>
      <text x="${x+w/2}" y="${y+49}" fill="#e6f4ff" font-size="10.5" text-anchor="middle" font-family="DM Sans Variable, sans-serif">${l1}</text>
      <text x="${x+w/2}" y="${y+67}" fill="#9bc9ee" font-size="10.5" text-anchor="middle" font-family="DM Sans Variable, sans-serif">${l2}</text>`;
  }).join('')}
  <line x1="214" y1="281" x2="244" y2="281" stroke="#ff8a4c" stroke-width="2.2" marker-end="url(#arrOrg)"/>
  <line x1="428" y1="281" x2="458" y2="281" stroke="#ff6b6b" stroke-width="2.2" marker-end="url(#arrRed)"/>
  <line x1="656" y1="281" x2="686" y2="281" stroke="#ff8a4c" stroke-width="2.2" marker-end="url(#arrOrg)"/>
  <line x1="874" y1="281" x2="904" y2="281" stroke="#4ce08a" stroke-width="2.2" marker-end="url(#arrGrn)"/>

  <!-- LANE 3: EXCEPTIONS & FAILSAFES -->
  <text x="36" y="380" fill="#7ec8ff" font-size="12" font-weight="700" font-family="monospace">C. EXCEPTIONS, OVERRIDES &amp; OFFLINE RESILIENCE</text>
  ${[
    [36, 396, 240, 140, 'LATCH / DOOR FAULTS', '• Failed latch: 1 retry → quarantine\n• Open 1 min: chime · 2 min: alert\n• Forced open: instant local alarm\n  + help-desk alert + incident log', '#ff6b6b'],
    [300, 396, 240, 140, 'TIMEOUT &amp; OVERDUE', '• 60 min: cut charger, stay locked\n• Call locker # once if queue waits\n• +30 min: transfer ONLY if queue +\n  safe storage + later ID verify', '#ff8a4c'],
    [564, 396, 240, 140, 'FAILED FP &amp; PHONE LOSS', '• Failed FP ×2: staff verifies ID,\n  opens ONLY linked locker + logs\n• Phone disconnected: pause enroll,\n  local pickup &amp; alarms stay active', '#7ec8ff'],
    [828, 396, 244, 140, 'TOTAL OUTAGE &amp; EMERG.', '• 0% power: staff mechanical key\n  opens 1 locker + custody record\n• Emergency all-door: Staff PIN +\n  explicit confirm (staggered 250ms)', '#4ce08a']
  ].map(([x,y,w,h,t,sub,col]) => {
    const lines = sub.split('\n');
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#11273d" stroke="${col}" stroke-width="1.8"/>
      <text x="${x+14}" y="${y+24}" fill="${col}" font-size="12" font-weight="700" font-family="monospace">${t}</text>
      ${lines.map((l, idx) => `<text x="${x+14}" y="${y+48 + idx*21}" fill="#d9efff" font-size="10.5" font-family="DM Sans Variable, sans-serif">${l}</text>`).join('')}`;
  }).join('')}

  <line x1="12" y1="572" x2="1088" y2="572" stroke="#4a7eb0" stroke-width="1.2"/>
  <text x="30" y="594" fill="#9bc9ee" font-size="11" font-family="monospace">NVS PERSISTENCE: ACTIVE ASSIGNMENTS &amp; REMAINING TIMERS SURVIVE RESTART · NO FINGERPRINTS IN INCIDENT LOG</text>
</svg>
`;

const WIRING_GUIDE_SVG = `
<svg viewBox="0 0 1100 620" role="img" aria-label="Step-by-step physical wiring guide for one RESQCHARGE locker and main power harness">
  ${BG_DEFS}
  <text x="30" y="42" fill="#e6f4ff" font-size="18" font-weight="700" font-family="Barlow Condensed, sans-serif" letter-spacing="1.2">SHEET 05 · PHYSICAL WIRING GUIDE (1 LOCKER HARNESS × 6 + SAFETY PARTS)</text>
  <text x="735" y="42" fill="#ff8a4c" font-size="12" font-family="monospace">COMMON GND · 1N4007 ON EVERY LOCK · FUSED</text>

  <!-- WIRE COLOR & GAUGE LEGEND -->
  <rect x="30" y="64" width="1040" height="44" rx="6" fill="#112942" stroke="#4a7eb0"/>
  <text x="48" y="91" fill="#e6f4ff" font-size="11" font-weight="700" font-family="monospace">WIRE LEGEND:</text>
  <line x1="145" y1="86" x2="175" y2="86" stroke="#c8743a" stroke-width="4"/><text x="182" y="91" fill="#cfe8ff" font-size="10.5" font-family="monospace">AC Live (16 AWG)</text>
  <line x1="312" y1="86" x2="342" y2="86" stroke="#4da3ff" stroke-width="4"/><text x="349" y="91" fill="#cfe8ff" font-size="10.5" font-family="monospace">AC Neut (16 AWG)</text>
  <line x1="485" y1="86" x2="515" y2="86" stroke="#a6ff4d" stroke-width="4" stroke-dasharray="6,3"/><text x="522" y="91" fill="#cfe8ff" font-size="10.5" font-family="monospace">Earth (16 AWG)</text>
  <line x1="636" y1="86" x2="666" y2="86" stroke="#ff5252" stroke-width="4"/><text x="673" y="91" fill="#cfe8ff" font-size="10.5" font-family="monospace">+12V (18 AWG)</text>
  <line x1="782" y1="86" x2="812" y2="86" stroke="#ffd54f" stroke-width="4"/><text x="819" y="91" fill="#cfe8ff" font-size="10.5" font-family="monospace">+5V (20 AWG)</text>
  <line x1="922" y1="86" x2="952" y2="86" stroke="#9aa8b6" stroke-width="4"/><text x="959" y="91" fill="#cfe8ff" font-size="10.5" font-family="monospace">GND / Sig (22 AWG)</text>

  <!-- LEFT: PER-LOCKER CHARGING CIRCUIT (REPEAT x6) -->
  <rect x="30" y="126" width="505" height="206" rx="8" fill="#132c46" stroke="#ff8a4c" stroke-width="1.8"/>
  <text x="48" y="152" fill="#ff8a4c" font-size="13" font-weight="700" font-family="monospace">A. LOCKER CHARGING CIRCUIT (WIRE ONCE, REPEAT × 6)</text>

  <rect x="48" y="172" width="110" height="54" rx="5" fill="#193b5e" stroke="#ff5252"/>
  <text x="103" y="196" fill="#ff5252" font-size="11" font-weight="700" text-anchor="middle" font-family="monospace">RAIL A +12V</text>
  <text x="103" y="214" fill="#cfe8ff" font-size="9.5" text-anchor="middle" font-family="monospace">BLADE FUSE (3A)</text>

  <rect x="198" y="172" width="132" height="54" rx="5" fill="#193b5e" stroke="#ff8a4c"/>
  <text x="264" y="196" fill="#ff8a4c" font-size="11" font-weight="700" text-anchor="middle" font-family="monospace">CHARGER MOSFET</text>
  <text x="264" y="214" fill="#cfe8ff" font-size="9.5" text-anchor="middle" font-family="monospace">GATE ← MCP2 GPB[i]</text>

  <rect x="372" y="172" width="144" height="54" rx="5" fill="#193b5e" stroke="#4ce08a"/>
  <text x="444" y="196" fill="#4ce08a" font-size="11" font-weight="700" text-anchor="middle" font-family="monospace">DUAL USB 5V 3A</text>
  <text x="444" y="214" fill="#cfe8ff" font-size="9.5" text-anchor="middle" font-family="monospace">2× 3-IN-1 CABLES</text>

  <line x1="158" y1="199" x2="198" y2="199" stroke="#ff5252" stroke-width="3" marker-end="url(#arrRed)"/>
  <line x1="330" y1="199" x2="372" y2="199" stroke="#ff5252" stroke-width="3" marker-end="url(#arrRed)"/>
  <text x="48" y="256" fill="#e6f4ff" font-size="11" font-family="DM Sans Variable, sans-serif">• Use 18–20 AWG red/black wire from 6-way blade fuse block → MOSFET → Dual-USB buck.</text>
  <text x="48" y="278" fill="#cfe8ff" font-size="11" font-family="DM Sans Variable, sans-serif">• Add 10 kΩ pull-down resistor on MOSFET gate→GND so charger stays OFF during ESP32 boot.</text>
  <text x="48" y="300" fill="#9bc9ee" font-size="11" font-family="DM Sans Variable, sans-serif">• Master Rail A MOSFET (GPIO26) sits upstream so 10% battery cuts ALL 6 chargers at once.</text>

  <!-- RIGHT: PER-LOCKER SOLENOID & SENSORS (REPEAT x6) -->
  <rect x="560" y="126" width="510" height="206" rx="8" fill="#132c46" stroke="#4ce08a" stroke-width="1.8"/>
  <text x="578" y="152" fill="#4ce08a" font-size="13" font-weight="700" font-family="monospace">B. LOCKER LOCK &amp; SENSORS (WIRE ONCE, REPEAT × 6)</text>

  <rect x="578" y="172" width="122" height="54" rx="5" fill="#193b5e" stroke="#ff5252"/>
  <text x="639" y="196" fill="#ff5252" font-size="11" font-weight="700" text-anchor="middle" font-family="monospace">RAIL B +12V</text>
  <text x="639" y="214" fill="#cfe8ff" font-size="9.5" text-anchor="middle" font-family="monospace">10% RESERVE BUS</text>

  <rect x="738" y="172" width="136" height="54" rx="5" fill="#193b5e" stroke="#7ec8ff"/>
  <text x="806" y="196" fill="#7ec8ff" font-size="11" font-weight="700" text-anchor="middle" font-family="monospace">LOCK MOSFET</text>
  <text x="806" y="214" fill="#cfe8ff" font-size="9.5" text-anchor="middle" font-family="monospace">GATE ← MCP2 GPA[i]</text>

  <rect x="912" y="172" width="140" height="54" rx="5" fill="#193b5e" stroke="#ff6b6b"/>
  <text x="982" y="194" fill="#ff6b6b" font-size="11" font-weight="700" text-anchor="middle" font-family="monospace">DJ3C SOLENOID</text>
  <text x="982" y="212" fill="#ffd54f" font-size="9.5" text-anchor="middle" font-family="monospace">+ 1N4007 DIODE</text>

  <line x1="700" y1="199" x2="738" y2="199" stroke="#ff5252" stroke-width="3" marker-end="url(#arrRed)"/>
  <line x1="874" y1="199" x2="912" y2="199" stroke="#ff5252" stroke-width="3" marker-end="url(#arrRed)"/>
  <text x="578" y="256" fill="#ffd54f" font-size="11" font-weight="700" font-family="DM Sans Variable, sans-serif">• CRITICAL: Solder 1N4007 flyback diode across coil (silver stripe to +12V) to stop ESP32 resets!</text>
  <text x="578" y="278" fill="#cfe8ff" font-size="11" font-family="DM Sans Variable, sans-serif">• MC-38 Door Reed: 1 wire → GND, 1 wire → MCP23017 #1 GPA[i] (INPUT_PULLUP).</text>
  <text x="578" y="300" fill="#cfe8ff" font-size="11" font-family="DM Sans Variable, sans-serif">• DJ3C Latch Switch: COM → GND, NO/NC → MCP23017 #1 GPB[i] (proves latch caught).</text>

  <!-- BOTTOM: BATTERY SENSE, ESP32 POWER STABILITY & PANEL WIRING -->
  <rect x="30" y="352" width="1040" height="202" rx="8" fill="#11273d" stroke="#7ec8ff" stroke-width="1.8"/>
  <text x="48" y="378" fill="#7ec8ff" font-size="13" font-weight="700" font-family="monospace">C. SHARED CONTROL PANEL, BATTERY SENSE &amp; ANTI-RESET POWER WIRING</text>

  <rect x="48" y="396" width="318" height="140" rx="6" fill="#153252" stroke="#ffd54f"/>
  <text x="64" y="420" fill="#ffd54f" font-size="12" font-weight="700" font-family="monospace">1. CLEAN 5V ESP32 POWER</text>
  <text x="64" y="444" fill="#e6f4ff" font-size="11" font-family="DM Sans Variable, sans-serif">• Dedicated 12V→5V 3A Buck on Rail B.</text>
  <text x="64" y="466" fill="#cfe8ff" font-size="11" font-family="DM Sans Variable, sans-serif">• Add 470 µF electrolytic + 100 nF ceramic</text>
  <text x="64" y="484" fill="#cfe8ff" font-size="11" font-family="DM Sans Variable, sans-serif">  caps right across ESP32 VIN &amp; GND.</text>
  <text x="64" y="506" fill="#9bc9ee" font-size="11" font-family="DM Sans Variable, sans-serif">• Star-tie all DC GNDs at one bus bar.</text>

  <rect x="390" y="396" width="318" height="140" rx="6" fill="#153252" stroke="#ff8a4c"/>
  <text x="406" y="420" fill="#ff8a4c" font-size="12" font-weight="700" font-family="monospace">2. 10% BATTERY SENSE (GPIO34)</text>
  <text x="406" y="444" fill="#e6f4ff" font-size="11" font-family="DM Sans Variable, sans-serif">• Battery +12V → 100 kΩ → GPIO34 → 33 kΩ → GND</text>
  <text x="406" y="466" fill="#cfe8ff" font-size="11" font-family="DM Sans Variable, sans-serif">  (Scales 14.4V down to ~3.57V; or use INA219).</text>
  <text x="406" y="488" fill="#cfe8ff" font-size="11" font-family="DM Sans Variable, sans-serif">• Add 100 nF cap GPIO34→GND to filter noise.</text>
  <text x="406" y="510" fill="#9bc9ee" font-size="11" font-family="DM Sans Variable, sans-serif">• Calibrate 10% cutoff with multimeter.</text>

  <rect x="732" y="396" width="320" height="140" rx="6" fill="#153252" stroke="#4ce08a"/>
  <text x="748" y="420" fill="#4ce08a" font-size="12" font-weight="700" font-family="monospace">3. FRONT KIOSK &amp; I²C BUS</text>
  <text x="748" y="444" fill="#e6f4ff" font-size="11" font-family="DM Sans Variable, sans-serif">• I²C: 4.7 kΩ pull-ups on SDA/SCL to 3.3V;</text>
  <text x="748" y="462" fill="#cfe8ff" font-size="11" font-family="DM Sans Variable, sans-serif">  route 5V LCD through level shifter.</text>
  <text x="748" y="484" fill="#cfe8ff" font-size="11" font-family="DM Sans Variable, sans-serif">• WS2812B LEDs: 330 Ω resistor on GPIO4 DIN.</text>
  <text x="748" y="506" fill="#9bc9ee" font-size="11" font-family="DM Sans Variable, sans-serif">• Buttons: 1 leg → GPIO32/33, 1 leg → GND.</text>

  <line x1="12" y1="572" x2="1088" y2="572" stroke="#4a7eb0" stroke-width="1.2"/>
  <text x="30" y="594" fill="#9bc9ee" font-size="11" font-family="monospace">RULE: KEEP 230V AC WIRING INSIDE LOCKED LOWER BAY ONLY · LABEL BOTH ENDS OF EVERY WIRE BEFORE BUNDLING</text>
</svg>
`;

const TABS = [
  {
    id: 'cad',
    label: '1. Mechanical CAD',
    svg: CAD_SVG,
    caption: 'Compact two-person carryable 6-locker cabinet (~600 × 850 × 270 mm) with folding top solar panel, side carry handles, and key-locked lower power bay.',
    rows: [
      ['Overall footprint', '~600 mm W × 850 mm H × 270 mm D (compact portable unit with 4 rubber feet and side carry handles)'],
      ['Each locker bay', '~185 mm W × 108 mm H × 245 mm D — fits 2 cased phones flat side by side with 2 replaceable 3-in-1 cables'],
      ['Top solar deck', 'Folding ~560 × 260 mm monocrystalline panel; folds flat for carrying and tilts ~25° when deployed'],
      ['Lower power bay', 'Key-locked ventilated compartment isolating AC mains, RCCB/breaker, PSU, Solar MPPT, and 12 V battery']
    ]
  },
  {
    id: 'power',
    label: '2. Power & Solar Schematic',
    svg: POWER_SVG,
    caption: 'Primary 230 V AC mains with secondary solar-charged 12 V battery. At 10% battery, Rail A phone charging cuts off with hysteresis while Rail B stays live for verified pickup.',
    rows: [
      ['Primary AC path', '230 V IP65 Inlet → Earth Stud → 30 mA RCCB → Circuit Breaker → 12 V 200 W PSU (Rail A)'],
      ['Secondary solar path', 'Folding 18 V PV Panel → Rear PV Inlet → Solar Charge Controller → Fused 12 V Solar Battery'],
      ['10% reserve cutoff', 'ESP32 ADC (GPIO34) monitors battery; at ≤ 10%, GPIO26 opens Rail A Master MOSFET (latched with hysteresis)'],
      ['Reserved Rail B load', '5 V Buck (ESP32, LCD, R307, buzzer, LEDs < 4 W) + staggered 12 V lock actuation (≥ 1 hr pickup target)']
    ]
  },
  {
    id: 'wiring',
    label: '3. Electronics & Pinout',
    svg: WIRING_SVG,
    caption: 'Single ESP32 DevKit controlling 6 doors, 12 sensors, and 12 MOSFET driver channels over a shared 3.3 V I²C bus with dual MCP23017 expanders.',
    rows: [
      ['I²C Bus (GPIO21/22)', 'MCP23017 #1 (0x20 sensors), MCP23017 #2 (0x21 drivers), DS3231 RTC (0x68), Level Shifter → 20×4 LCD (0x27)'],
      ['UART2 (GPIO16/17)', 'AS608 / R307 optical fingerprint reader (local template enrollment, matching, and per-session deletion)'],
      ['Direct GPIOs', 'GPIO4 WS2812B LEDs (330 Ω), GPIO25 Buzzer, GPIO32/33 Blue & Green buttons, GPIO26/27/34 Solar/AC cutoff & sense'],
      ['Lock & safety wiring', 'Every DJ3C solenoid coil requires a 1N4007 flyback diode; locked status requires BOTH MC-38 reed + DJ3C switch']
    ]
  },
  {
    id: 'flow',
    label: '4. System & Power Flow',
    svg: FLOW_SVG,
    caption: 'Step-by-step logic from household arrival to final pickup, brownout solar switchover, 10% dual staff alert, and power-free mechanical fallback.',
    rows: [
      ['Routine pickup', 'Scan finger + Blue (check/partial, timer continues) or Green ×2 (remove all, visual empty check, delete template)'],
      ['Brownout → Solar', 'AC mains loss switches seamlessly to secondary solar-charged battery; charging continues until 10%'],
      ['10% low-battery stop', 'Station locks out (do not use for charging; no new users). Phone + LCD (+ chime) alert staff to call collectors for pickup only'],
      ['Total outage fallback', 'Doors stay fail-secure; staff verify identity, open 1 locker via mechanical key, log custody, reconcile on restart']
    ]
  },
  {
    id: 'guide',
    label: '5. Exact Pin-to-Pin Wiring',
    svg: WIRING_GUIDE_SVG,
    caption: 'Follow this wire-by-wire checklist in exact order (W01 → W24). Also click the Cable icon on the 3D model above to see every wire routed inside the locker in X-Ray.',
    rows: [
      ['W01 · 230V AC Input (16 AWG)', 'IP65 AC Inlet L (Brown) → RCCB L-IN → Breaker IN → LRS-200-12 terminal L; Inlet N (Blue) → RCCB N-IN → Breaker N → LRS-200-12 N; Inlet E (Grn/Yel) → Chassis Earth Stud + LRS-200-12 FG + Bay Door strap.'],
      ['W02 · Solar Panel → Controller', 'Folding Solar Panel (+) Orange → Solar Controller PV+; Panel (−) Black → Solar Controller PV−. Route through top roof rubber grommet inside rear spine.'],
      ['W03 · Controller → 12V Battery', 'Solar Controller BAT+ → Inline 15 A Fuse → 12 V Battery (+); Controller BAT− → 12 V Battery (−). Connect Battery BEFORE connecting Solar Panel!'],
      ['W04 · Auto AC↔Solar Switchover', 'LRS-200-12 V+ → XH-M350 Auto-Transfer Main IN+; 12 V Battery (+) → XH-M350 Backup IN+; tie all (−) to Common GND Bus Bar. Output = Automatic 12 V Rail B (+).'],
      ['W05 · Clean 5V ESP32 Power', '12 V Rail B (+) → 5 V 3 A Buck IN+; Common GND → Buck IN−. Buck OUT+ (5 V) → ESP32 VIN + 470 µF cap (+) + 100 nF cap; Buck OUT− → ESP32 GND + cap (−).'],
      ['W06 · 10% Battery Voltage Sense', '12 V Battery (+) → 100 kΩ resistor → junction node → 33 kΩ resistor → GND. Connect junction node → ESP32 GPIO34 (plus 100 nF cap from GPIO34 to GND).'],
      ['W07 · AC Present Sense', '5 V phone charger plugged into AC side (or optocoupler module) → ESP32 GPIO27 (HIGH = AC Mains ON, LOW = Brownout on Solar Battery).'],
      ['W08 · Master 10% Cutoff MOSFET', 'ESP32 GPIO26 → Master MOSFET TRIG (with 10 kΩ to GND). 12 V Rail B (+) → Master MOSFET VIN+; Master MOSFET OUT+ → 6-Way Blade Fuse Block (this feeds Rail A phone chargers; turns OFF at 10%).'],
      ['W09 · Shared I²C Bus (3.3V)', 'ESP32 GPIO21 (SDA) & GPIO22 (SCL) → add two 4.7 kΩ pull-up resistors to ESP32 3V3. Connect SDA & SCL to DS3231, MCP23017 #1, MCP23017 #2, and Level Shifter LV1/LV2.'],
      ['W10 · MCP23017 #1 (Addr 0x20)', 'VDD → 3V3, VSS → GND, RESET → 3V3, A0 → GND, A1 → GND, A2 → GND. (This chip reads all 6 door reeds + 6 latch switches.)'],
      ['W11 · MCP23017 #2 (Addr 0x21)', 'VDD → 3V3, VSS → GND, RESET → 3V3, A0 → 3V3, A1 → GND, A2 → GND. (This chip drives all 6 lock MOSFETs + 6 charger MOSFETs.)'],
      ['W12 · 20×4 LCD via Level Shifter', 'Level Shifter LV → 3V3, HV → 5V, GND → GND. Shifter HV1/HV2 → LCD SDA/SCL; 5V → LCD VCC; GND → LCD GND.'],
      ['W13 · DS3231 Real-Time Clock', 'DS3231 VCC → 3V3, GND → GND, SDA → GPIO21, SCL → GPIO22. Insert CR2032 coin battery.'],
      ['W14 · AS608 / R307 Fingerprint', 'Reader VCC (Red) → 3V3 (check datasheet; some R307 accept 5V), GND (Black) → GND, Reader TX → ESP32 GPIO16 (RX2), Reader RX → ESP32 GPIO17 (TX2).'],
      ['W15 · Blue & Green Buttons', 'Blue Button Pin 1 → ESP32 GPIO32, Pin 2 → GND. Green Button Pin 1 → ESP32 GPIO33, Pin 2 → GND. (Button LEDs: + → 5V via resistor, − → GND.)'],
      ['W16 · Buzzer & 6× WS2812B LEDs', 'Buzzer VCC → 5V, GND → GND, I/O → ESP32 GPIO25. WS2812B chain: 5V → 5V, GND → GND, ESP32 GPIO4 → 330 Ω resistor → Locker 1 LED DIN (chain DOUT → next DIN).'],
      ['W17 · Locker #1 Charger (×6)', 'Blade Fuse #1 (3 A) → Charger MOSFET #1 VIN+; Common GND → VIN−; MCP23017 #2 GPB0 → MOSFET TRIG (+ 10 kΩ to GND); MOSFET OUT+/OUT− → Locker #1 Dual-USB 5V Buck IN+/IN−. Repeat GPB1–5 for Lockers 2–6.'],
      ['W18 · Locker #1 Solenoid (×6)', '12 V Rail B (+) → Lock MOSFET #1 VIN+; Common GND → VIN−; MCP23017 #2 GPA0 → MOSFET TRIG (+ 10 kΩ to GND); MOSFET OUT+/OUT− → DJ3C Solenoid coil. SOLDER 1N4007 DIODE ACROSS COIL (silver stripe to OUT+!). Repeat GPA1–5 for Lockers 2–6.'],
      ['W19 · Locker #1 Door Reed (×6)', 'MC-38 Magnetic Reed Switch: Wire 1 → GND, Wire 2 → MCP23017 #1 GPA0 (firmware INPUT_PULLUP). Repeat GPA1–5 for Lockers 2–6.'],
      ['W20 · Locker #1 Latch Switch (×6)', 'DJ3C built-in microswitch: COM → GND, NO (closes when bolt catches) → MCP23017 #1 GPB0 (firmware INPUT_PULLUP). Repeat GPB1–5 for Lockers 2–6.']
    ]
  }
];

export function mountBlueprint(host) {
  if (!host) return;
  let active = TABS[0].id;
  host.innerHTML = `
    <div class="bp-tabs" role="tablist" aria-label="Engineering blueprint sheets">
      ${TABS.map(t => `<button type="button" role="tab" data-bp="${t.id}" aria-selected="${t.id === active}">${t.label}</button>`).join('')}
    </div>
    <div class="bp-panel" role="tabpanel">
      <div class="bp-canvas"></div>
      <p class="bp-caption"></p>
      <table class="bp-table"><tbody></tbody></table>
    </div>
  `;
  const tabs = host.querySelectorAll('[data-bp]');
  const canvas = host.querySelector('.bp-canvas');
  const caption = host.querySelector('.bp-caption');
  const tbody = host.querySelector('.bp-table tbody');

  function render(id) {
    active = id;
    const t = TABS.find(x => x.id === id) || TABS[0];
    tabs.forEach(b => b.setAttribute('aria-selected', b.dataset.bp === t.id));
    canvas.innerHTML = t.svg;
    caption.textContent = t.caption;
    tbody.innerHTML = t.rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('');
  }

  host.addEventListener('click', e => {
    const btn = e.target.closest('[data-bp]');
    if (btn) render(btn.dataset.bp);
  });
  render(active);
}
