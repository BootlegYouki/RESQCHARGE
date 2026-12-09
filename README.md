# BantayCharge: Offline Fingerprint Charging Station (Interactive 3D Explainer)

An interactive 3D explainer for **BantayCharge**, a **6-locker (24-port), 100% offline fingerprint phone charging station** for evacuation centers.

**Core principles:**
- **1 Locker / Family** — 4 phone ports shared per Tent # (strictly 1 active locker per Tent #)
- **Zero Cards or Codes** — R307 / AS608 optical fingerprint sensor + two large illuminated wet-hand physical buttons (**BLUE · Just Checking** and **GREEN · Done Charging**)
- **100% Offline** — ESP32 hosts a local Help Desk Wi-Fi dashboard (`192.168.4.1`) with zero internet required
- **Backup Battery** — 12 V DC Mini-UPS + internal SLA/LiFePO4 backup battery keeps the scanner, 20×4 LCD, and solenoid locks working for hours during blackouts

## What is on the site

| Section | What it covers |
|---|---|
| **Explore 3D** | Full 3D model: front kiosk (20×4 I²C LCD, R307 fingerprint sensor, Blue & Green wet-hand push buttons, active piezo buzzer), Help Desk volunteer phone beside the cabinet, 6 lockers (4-port USB, 24 tethered cables, INA219 current sensors, 12 V solenoids with internal emergency release, reed switches, WS2812B LEDs), rear spine (ESP32, MCP23017 + level shifter, DS3231 RTC, optional microSD, TCA9548A I²C mux, 12 MOSFETs, dual cooling fans + 45 °C cutoff), key-locked 230 V equipment bay (Rail A PSU, Rail B Mini-UPS + backup battery, 5 V buck, 30 mA RCCB, breaker & voltage protector, 6-way fuse block, weatherproof AC inlet, earth bonding), generator / wall outlet, extinguisher, queue lane. |
| **PART 1 — How It Works** | The 4 pillars, 5-step process (~10 s Help Desk Tent # sign-up, ~5 s self-service charging, ~3 s wet-hand Blue/Green pickup + Forgotten-Phone Safety Check, Auto Early Full-Charge & 2-Hour Overdue Alerts, 1-Tap Close Center Privacy Reset), Locker Status Light Guide, Blackout callout, Sensor Logic Truth Table, and Live State Diagram. |
| **What if…** | Forgotten phone, early 100% full-charge, 2-hour overdue power cutoff, blackout, live-wire earthing fault, 2nd locker attempt, wet hands, forced entry, door left open, >45 °C heat cutoff, all lockers full, and end-of-evacuation privacy reset—all playable live on the 3D model. |
| **Power & Safety** | Dual-rail power architecture (Rail A vs. battery-backed Rail B Mini-UPS), live power-cut simulation, 30 mA RCCB & earthing explainer, and RA 10173 hardware privacy. |
| **Wiring, Ergonomics, PART 2 Components & Build Plan** | Wire sizing & I²C mux rules, Filipino family & wheelchair reach ergonomics, all 24 hardware components organized into 6 subsystems with clickable 3D links, 6-phase build checklist, local Help Desk Wi-Fi API, and offline storage architecture. |

## Run locally

Requires Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build
```
