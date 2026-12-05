# BantayCharge: interactive 3D explainer

A website that helps the whole group (and the panel) understand **BantayCharge**, a 6-locker phone charging station for evacuation centers that opens with an RFID card plus a face check.

**The core idea:** each locker has a clear card pocket with a reader behind it.
Card in the pocket = nobody owns the locker. Card taken = the locker belongs to that family. Card returned + door shut = free again.

## What is on the site

| Section | What it answers |
|---|---|
| **Explore (3D)** | Detailed model: kiosk, lockers, card pocket layers, solenoid locks, door sensors, chargers, phones, equipment bay, wiring, generator / wall outlet, extinguisher, queue lane. Guided tour, click-any-part info, and a live check-in simulator. |
| **Card logic** | Truth table (card + door → status) and a live state diagram that follows the simulator. |
| **What if…** | Lost card, stolen card, power cut, wrong card, door left open, forced door, emergency evacuation, heat, full lockers, end of evacuation. Each one plays on the 3D model. |
| **A visit** | Check-in and retrieval steps with target timings. |
| **Power** | The two power rails (charging vs. battery-backed control), load bars, and a "cut the power" switch synced with the 3D model. |
| **Safety** | Theft, electrical, heat/fire, generator, power loss, crowds, privacy (RA 10173). |
| **Wiring, Ergonomics, Parts, Build plan** | Wire table and EMI rules, heights, grouped parts list with ₱ totals, 6-phase build plan with tick boxes, tablet ↔ ESP32-S3 messages, who keeps which records. |

## Run locally

Requires Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build
```

## Deploy to Vercel

1. In Vercel: **Add New → Project → Import** this GitHub repo.
2. Vercel detects **Vite** automatically (settings are also pinned in `vercel.json`):
   - Build command: `npm run build`
   - Output directory: `dist`
3. Click **Deploy**. Every push to `main` redeploys.

Fonts and Three.js are bundled, so the site has no external CDN dependencies.

## Where to edit things

| What | File |
|---|---|
| All text: parts, wires, prices, scenarios, tour, safety, build plan | `src/data.js` |
| Shared locker / power state | `src/state.js` |
| 3D model (geometry, camera views, animations) | `src/scene/scene.js` |
| Canvas textures (sign, screen, card, RC522 board, floor) | `src/scene/textures.js` |
| Page UI: tour, simulator, scenarios, diagrams, tables | `src/main.js` |
| Layout and colours | `src/style.css`, `index.html` |

3D units are centimetres: x = width (−50…50), y = height (0…180), z = depth (front is +22.5).
Locker columns are centred at x = 1.25 and 33.75; rows start at y = 115, 85, 55.
