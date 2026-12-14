# RESQCHARGE: An Automated Offline Phone-Charging Locker System for Evacuation Center in Barangay West Fairview, Quezon City

**Full Engineering Blueprint · Mechanical CAD, Hybrid Solar Power Schematic, Electronics Pinout & System Flow**

| Parameter | Target Specification (Validate on 1-Locker Mockup First) |
| --- | --- |
| **Form Factor** | Compact, portable two-person carryable 6-locker station with folding top solar panel |
| **Overall Dimensions** | ~600 mm (W) × 850 mm (H) × 270 mm (D) (excluding folded/tilted solar panel) |
| **Portability** | Heavy-duty side carry handles (left & right), 4 rubber feet, no permanent floor bolting |
| **Capacity** | 6 independent lockers (3 rows × 2 columns), 2 phones side-by-side per locker (12 ports total) |
| **Primary Power** | 230 V AC, 60 Hz → IP65 AC Inlet → 30 mA RCCB → Breaker → 12 V 200 W PSU (Rail A) |
| **Secondary Power** | Folding Solar Panel (18 V PV) → Rear PV Inlet → Solar Charge Controller → 12 V Battery |
| **Low-Battery Cutoff** | 10% reserve cutoff (with hysteresis) cuts phone charging; keeps ESP32, LCD, scanner & locks alive |
| **Controller & I/O** | ESP32 DevKit (30-pin) + 2× MCP23017 I²C Expanders (0x20, 0x21) + DS3231 RTC (0x68) |

---

## 1. Mechanical CAD & Panel Cut Sheet (Portable Cabinet)

### 1.1 Physical Layout
The station is organized into three vertical zones inside a compact, carryable enclosure (sealed 12–15 mm marine plywood or 1.2 mm powder-coated sheet steel):
1. **Top Solar Deck (Folding):** Anodized-frame monocrystalline solar panel (~560 × 260 mm) hinged at the front edge with collapsible rear aluminum struts. Folds flat against the roof during transport and tilts open (~25°) when deployed.
2. **Upper Locker & Control Zone (~360 mm tall):**
   - **Left Kiosk Column (~210 mm wide):** Houses the shared 20×4 backlit I²C LCD, optical fingerprint reader (AS608/R307), illuminated Blue (Check) and Green (Final Pickup) buttons, piezo buzzer, and bilingual instruction plate.
   - **Right 6-Locker Grid (~390 mm wide, 2 columns × 3 rows):** Each locker interior is ~185 mm (W) × 108 mm (H) × 245 mm (D)—sized for two cased smartphones lying flat side by side with two short replaceable 3-in-1 cables (USB-C, Lightning, Micro-USB).
3. **Lower Protected Equipment Bay (~280 mm tall, key-locked):** Houses the AC inlet/RCCB/breaker DIN rail, 12 V 200 W charging PSU, Solar Charge Controller, 12 V Solar Backup Battery, hybrid transfer unit, 12 V→5 V buck converter, and 6-way blade fuse block—physically isolated from residents and routine cable changes.
4. **Rear Service Spine (~45 mm deep channel):** Houses the ESP32, dual MCP23017 boards, DS3231 RTC, logic-level shifter, two 6-channel MOSFET banks (solenoids + charging cutoffs), dual 12 V exhaust fans, thermal cutoff switch, and staff-only mechanical override access rods.

### 1.2 Reference Panel Cut List (Concept Dimensions in mm)

| Part | Quantity | Target Size (mm) | Notes |
| --- | ---: | --- | --- |
| Left & Right Outer Side Walls | 2 | 840 × 270 | Cutouts for side carry-handle plates and lower bay louvers |
| Top & Bottom Deck Panels | 2 | 600 × 270 | Bottom mounts 4 rubber feet; top mounts folding solar hinges |
| Rear Enclosure Panel | 1 | 840 × 600 | Cutouts for IP65 AC inlet, Solar PV inlet, dual fans, service access |
| Horizontal Zone Dividers | 2 | 576 × 260 | Separates header, locker zone, and protected lower equipment bay |
| Kiosk-to-Locker Vertical Wall | 1 | 360 × 255 | Separates front kiosk wiring from Locker 1/3/5 compartments |
| Locker Center Vertical Divider | 1 | 360 × 245 | Separates left and right locker columns |
| Locker Horizontal Shelves | 2 | 380 × 245 | Forms 3 rows × 2 columns of compartments |
| Locker Doors (with vents) | 6 | 184 × 94 | Left-hinged; mounts strike bracket, reed magnet, handle, door number |
| Key-Locked Equipment Bay Door | 1 | 588 × 274 | Ventilated front panel with key lock and copper earth bonding strap |
| Heavy-Duty Side Carry Handles | 2 | 145 × 48 plate | Centered near station center of gravity (~550 mm height) for 2-person carry |

*Validate exact phone clearance, seated reach, and latch engagement on a single-locker mockup before cutting all six doors.*

---

## 2. Hybrid Power & Solar Electrical Schematic

### 2.1 Power Architecture & Rails
1. **AC Mains Input & Protection (230 V AC, 60 Hz):**
   - Rear IP65 AC Inlet → Earth Stud (bonded to chassis and metal bay door) → **30 mA RCCB** → **Circuit Breaker + Surge/Voltage Protector** → **Rail A 12 V 200 W PSU (MEAN WELL LRS-200-12)** and **AC Present Sense optocoupler/adapter (to ESP32 GPIO27)**.
2. **Secondary Solar Charging Path (Never Direct Solar-to-Phone):**
   - Top Folding Solar Panel (18 V nominal PV) → Rear Waterproof PV Connector → **Solar Charge Controller (MPPT/PWM)** → **12 V Rechargeable Solar Battery** (fused at battery positive terminal).
   - Automatic DC transfer switches the 12 V bus to the solar-charged battery seamlessly when AC mains drops.
3. **10% Low-Battery Reserve Cutoff with Hysteresis:**
   - **Battery Voltage / SoC Monitor** (precision resistor divider or INA219 on I²C → ESP32 GPIO34 ADC) continuously tracks battery voltage.
   - At **10% remaining** (or chemistry-safe low-voltage disconnect), ESP32 drives **GPIO26 LOW** to open the **Master Charging Rail MOSFET**, cutting power to all 6 dual-USB converters immediately while latching off until AC mains returns or solar battery recharges past the resume threshold (~25–30%).
   - **Rail B (Controls & Locks)** remains powered from the reserved 10%:
     - `12 V → 5 V 3 A Buck Converter` powers ESP32, 20×4 LCD, AS608/R307 reader, WS2812B LEDs, and active buzzer.
     - `12 V Lock Bus` powers the 6 solenoid lock MOSFET channels (actuated one at a time or staggered 250 ms during emergency release to cap peak current).

### 2.2 Power & Current Budget

| Subsystem / Load | Voltage | Max Current | Power | Powered During 10% Reserve? |
| --- | ---: | ---: | ---: | --- |
| 6× Dual-USB Locker Converters (12 phones) | 12 V → 5 V | ~8.5 A @ 12 V | ~90–102 W | **No (Cut off at 10%)** |
| Dual Cooling Fans (thermal-switched) | 12 V | 0.4 A | 4.8 W | **No (Cut off at 10%)** |
| ESP32 + 2× MCP23017 + DS3231 + LCD + Buzzer | 5 V | ~0.45 A | ~2.3 W | **Yes (Reserved)** |
| AS608 / R307 Optical Fingerprint Reader | 3.3–5 V | ~0.12 A | ~0.6 W | **Yes (Reserved)** |
| 6× WS2812B Status LEDs | 5 V | ~0.18 A | ~0.9 W | **Yes (Reserved)** |
| 12 V Solenoid Lock (DJ3C, pulsed ~300 ms) | 12 V | 2.0 A pulse | 24 W peak | **Yes (Reserved, staggered)** |

*Idle reserve draw is under ~4 W (< 0.35 A @ 12 V), allowing ≥ 1 hour of verified pickup on the remaining 10% reserve of a properly sized 12 V battery.*

---

## 3. Electronics Pinout & Wiring Harness (ESP32 + Dual MCP23017)

### 3.1 ESP32 Main Controller Pin Map (30-Pin DevKit)

| ESP32 Pin | Function | Connected To | Notes |
| --- | --- | --- | --- |
| **GPIO21 (SDA)** | I²C Data | MCP23017 #1 (0x20), MCP23017 #2 (0x21), DS3231 (0x68), Level Shifter → 20×4 LCD (0x27) | 4.7 kΩ pull-ups to 3.3 V; 5 V LCD via bidirectional level shifter |
| **GPIO22 (SCL)** | I²C Clock | Same I²C bus | Shared clock line |
| **GPIO16 (RX2)** | UART2 RX | Fingerprint Sensor TX (AS608 / R307) | 57600 baud local template matching |
| **GPIO17 (TX2)** | UART2 TX | Fingerprint Sensor RX (AS608 / R307) | Verify 3.3 V logic tolerance |
| **GPIO4** | Data Out | WS2812B LED Chain DIN (6 locker LEDs) | 330 Ω series resistor on DIN |
| **GPIO25** | Digital Out | 5 V Active Buzzer Module | Distinct chime, low-batt & alarm patterns |
| **GPIO26** | Digital Out | Master Charging Rail Cutoff MOSFET | LOW cuts all 6 chargers at 10% battery |
| **GPIO27** | Digital In | AC Mains Present Sense (isolated) | Detects brownout & mains restoration |
| **GPIO34 (ADC1)** | Analog In | Battery Voltage Divider (or INA219) | Triggers 10% cutoff with hysteresis |
| **GPIO32 / GPIO33** | Digital In | Blue (Check) / Green (Final) Buttons | `INPUT_PULLUP`, debounced in firmware |

### 3.2 MCP23017 #1 (`0x20`) — Door & Latch Sensor Inputs (All `INPUT_PULLUP`)

| Port / Pins | Assignment | Behavior |
| --- | --- | --- |
| **GPA0 – GPA5** | Lockers 1–6 Magnetic Door Reed Switches (MC-38) | LOW = Door Closed, HIGH = Door Open |
| **GPB0 – GPB5** | Lockers 1–6 Solenoid Latch Microswitches (DJ3C) | LOW = Latch Engaged (Confirmed Locked) |
| **GPA6** | Thermal Cutoff / Over-Temp Sense | Triggers thermal shutdown & staff alert |
| **GPA7** | Equipment Bay Door Tamper Switch (optional) | Logs service bay access |

*A locker is marked **SECURED** only when BOTH `GPA[i] == LOW` (door closed) AND `GPB[i] == LOW` (latch caught).*

### 3.3 MCP23017 #2 (`0x21`) — Power & Lock Driver Outputs (Via Logic-Level MOSFETs)

| Port / Pins | Assignment | Protection Required |
| --- | --- | --- |
| **GPA0 – GPA5** | Lockers 1–6 Solenoid Unlock MOSFET Gates | **1N4007 flyback diode** across every solenoid coil; 300 ms pulse limit |
| **GPB0 – GPB5** | Lockers 1–6 Per-Locker Charging Cutoff MOSFETs | Independent 60-min timer cutoff per locker; 6-way blade fuse block upstream |

---

## 4. End-to-End System Flow

### 4.1 Routine Charging & Pickup Flow
1. **Arrival & Registration:** Household waits in arrival order → Volunteer opens local Wi-Fi dashboard (`192.168.4.1`) on shared help-desk phone → Selects next available locker → Present household collector scans fingerprint on AS608/R307 → ESP32 saves `(locker_id, template_slot, household_ref, 3600s)` in NVS.
2. **Deposit & Verified Lock:** Assigned locker unlocks → Collector plugs in 1–2 phones, checks charging icons, closes door → ESP32 verifies `MC-38 Reed == CLOSED` **and** `DJ3C Microswitch == LATCHED` → Starts 60-minute timer, lights red busy LED, displays pickup time on LCD. (Failed latch gets 1 retry, then locker is quarantined and household keeps its turn.)
3. **Mid-Session Check (Blue):** Collector scans finger + presses **Blue** → Assigned locker opens → Collector checks or removes 1 phone and closes door → Latch re-verified, original timer continues.
4. **Final Pickup (Green × 2):** Collector scans finger + presses **Green** → Removes all phones, visually checks compartment, closes door, presses **Green again** to confirm empty → ESP32 deletes fingerprint template from reader, clears NVS mapping, logs completion, turns LED green (Free).

### 4.2 Brownout & 10% Solar Cutoff Flow
1. **AC Mains Lost (`GPIO27 == LOW`):** System seamlessly draws from the **solar-charged secondary battery**; active sessions continue charging. LCD & help-desk phone show `On Solar Battery`.
2. **Solar Battery Reaches 10% (`GPIO34 <= LVD` — System Out of Service / Pickup-Only Lockout):**
   - **The station must not be used anymore for charging.** ESP32 drives `GPIO26 LOW` (Master Charging Cutoff latched with hysteresis), pauses all active timers, and blocks all new registrations until AC mains returns or the solar battery recharges past the safe resume threshold.
   - Remaining 10% keeps Rail B (ESP32, LCD, scanner, buzzer, locks) alive **strictly for returning existing phones**.
   - Buzzer chimes, cabinet LCD displays `SOLAR BAT 10% STOP / Pickup only`, and help-desk phone receives `SOLAR BAT 10% · Do Not Use · Call Lockers`.
   - Staff calls out active locker numbers; **registered collectors scan their own finger to retrieve their phones**.
3. **Mains Restored / Total Outage:** If AC mains returns while paused lockers remain locked, timers resume with remaining minutes. If reserve battery exhausts before pickup, staff verifies identity, uses the single-locker **mechanical release**, logs custody handover, and reconciles on restart.

---

## 5. Step-by-Step Build Checklist for the Team
1. **Bench-test electronics first:** Wire ESP32 + DS3231 + 20×4 LCD + AS608/R307 + 2× MCP23017 on a breadboard/perfboard; verify I²C addresses (`0x20`, `0x21`, `0x27`, `0x68`) and single-template enrollment/deletion.
2. **Build & pass Locker #1 gate:** Assemble one compartment mockup with DJ3C lock + microswitch + MC-38 reed + dual-USB converter + 2 MOSFETs + 1N4007 flyback diode. Prove closed-vs-latched detection, 2-phone fit, 60-min thermal stability, and power-free mechanical release.
3. **Wire hybrid solar power bay:** Bench-test AC PSU, Solar Charge Controller, 12 V battery, automatic transfer, and the 10% voltage cutoff with hysteresis (verify zero bounce-back when phone load disconnects).
4. **Replicate Lockers 2–6 & mount portable shell:** Install side carry handles, rubber feet, folding top solar panel, dual exhaust fans, and labeled wiring ducts.
5. **Run full 6-locker & brownout drill:** Verify exclusive access across all 6 lockers, 10% solar cutoff + dual phone/LCD alerts, offline help-desk disconnect resilience, and NVS restart recovery.
