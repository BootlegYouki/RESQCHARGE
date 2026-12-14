# RESQCHARGE

Interactive Vite and Three.js showcase for **RESQCHARGE: An Automated Offline Phone-Charging Locker System for Evacuation Center in Barangay West Fairview, Quezon City**. The six-locker cabinet, help-desk display and timed examples are simulations. No resident data is requested.

## Run locally

Use Node 22.12 or newer. Run `npm ci`, then `npm run dev`. Run `npm run build` and `npm run preview` to review production output.

## Updating the showcase

Start with the [PRD](capstone-documents/PRD.md) and [implementation plan](capstone-documents/Implementation-Plan.md). The site reads Markdown and links the matching Word copies in `capstone-documents/` at build time. Update both formats together. Use sample data only in this public bundle.

- Edit the overview and family instructions in `index.html`, the questions and component descriptions in `src/data.js`, and the guided session in `src/main.js`.
- Keep the model state in `src/state.js` and the geometry and printed controls in `src/scene/` consistent with the walkthrough.
- Check the normal turn, one-phone pickup, power interruption, overdue handover, reset and document links on desktop and mobile. Check the text layout with WebGL disabled.
