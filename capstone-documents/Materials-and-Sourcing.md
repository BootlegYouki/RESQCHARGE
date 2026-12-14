# RESQCHARGE: An Automated Offline Phone-Charging Locker System for Evacuation Center in Barangay West Fairview, Quezon City

**Materials and purchasing guide · Barangay West Fairview · Six-locker capstone · Philippine supplier references checked 12 December 2026**

## What to buy first

Request a quote for **one complete lock assembly** first. Its latch feedback, emergency release and physical size determine the door design. Borrow the shared phone, bench supply and tools where possible. Test one door with two phones before ordering the remaining five sets. The first successful set becomes part of the final cabinet.

The tables use Philippine pesos and link to example listings. They are planning prices. Confirm stock, exact variant, taxes, delivery to Quezon City and any minimum order before payment. Some suppliers show conflicting availability. Keep out-of-stock items in the estimate until a substitute is quoted.

| Priced items only | First locker | Add five | Six total |
| --- | ---: | ---: | ---: |
| Shared controls | ₱1,807 | ₱0 | ₱1,807 |
| Repeated parts with prices | ₱553 | ₱2,765 | ₱3,318 |
| Partial subtotal | **₱2,360** | **₱2,765** | **₱5,125** |

**This subtotal excludes the locks, cabinet, power system, protection, wiring, expansion boards, labor and delivery.** Those costs could exceed the subtotal. The team needs written quotes before setting a full budget.

## 1. Shared controls

Buy these once for the station. The reader and buttons sit on the cabinet. The volunteer uses a separate phone.

| Item and supplier | Quantity × unit | Line cost | Order notes |
| --- | --- | ---: | --- |
| [ESP32 development board, Circuitrocks AB555](https://circuit.rocks/collections/esp32-devkits) | 1 × ₱440 | ₱440 | 30-pin CH9102 model. Include a compatible Micro-USB data cable. |
| [AS608 optical reader, Circuitrocks AL163](https://circuit.rocks/products/fingerprint-sensor-as608-optical-jm-101b-for-raspberry-pi-and-arduino) | 1 × ₱759 | ₱759 | Stock varies. Verify connector, supply and signal voltages, local matching and deletion of a single record. Confirm with sample enrollment before mounting. |
| [20 × 4 I²C display, e-Gizmo](https://e-gizmo.net/gizmoshop/index.php?path=404_408&product_id=1496&route=product%2Fproduct) | 1 × ₱266 | ₱266 | Pre-order. Check readability of Filipino and English prompts at seated height. |
| [DS3231 clock, e-Gizmo](https://www.e-gizmo.net/gizmoshop/index.php?product_id=1435&route=product%2Fproduct) | 1 × ₱110 | ₱110 | Pre-order. Listing includes a battery. Used for timestamps during offline operation. |
| [Logic-level translator, e-Gizmo](https://e-gizmo.net/gizmoshop/index.php?path=408&product_id=1654&route=product%2Fproduct) | 1 × ₱19 | ₱19 | Confirm I²C compatibility between the 5 V display and 3.3 V controller. |
| [Illuminated push buttons, Circuitrocks](https://circuit.rocks/products/arcade-led-lights-push-button-built-in-switch-5v-illuminated-buttons-diy) | 2 × ₱79 | ₱158 | One blue and one green, momentary action. Verify both colors and panel cutouts. Limited stock. |
| [5 V active buzzer module, Circuitrocks](https://circuit.rocks/products/buzzer-module) | 1 × ₱55 | ₱55 | Listed sold out. Source an equivalent with compatible input and driver. Check that reminder and alarm patterns sound distinct. |

Reuse one Wi-Fi smartphone and a charging lead for the desk. Test the local dashboard with internet disabled. The AS608 is a candidate in the original design. If substituting an R307, price one reader only and repeat the enrollment, matching and deletion checks.

## 2. Parts repeated in every locker

Quantities are physical units. The two driver channels have different duties, one for the latch and one for timed charging cutoff.

| Item and supplier | First | Add | Total | Unit | Six-locker cost |
| --- | ---: | ---: | ---: | ---: | ---: |
| [MC-38 door contact with magnet, Erovoutika](https://www.erovoutika.ph/products/magnetic-switch-mc-38) | 1 | 5 | 6 | ₱155 | ₱930 |
| [WS2812 status light, Circuitrocks](https://circuit.rocks/products/ws2812-5050-rgb-led-breakout-module-addressable-neopixel-compatible) | 1 | 5 | 6 | ₱45 | ₱270 |
| [MOSFET switch module, Circuitrocks](https://circuit.rocks/products/switch-drive-high-power-mosfet-trigger-module) | 2 | 10 | 12 | ₱29 | ₱348 |
| [Dual USB 5 V converter, Circuitrocks](https://circuit.rocks/products/step-down-buck-converter-module-36v-dual-usb-output-dc-buck-booster-step-up-down) | 1 | 5 | 6 | ₱65 | ₱390 |
| [Short three-tip cable, Shopee PH](https://shopee.ph/3-in-1-Cable-for-USB-to-Type%E2%80%91C-Lightning-Micro-USB-Keychain-Fast-short-Charging-cable-i.326711389.53167956153) | 2 | 10 | 12 | ₱115 | ₱1,380 |
| Complete lock, matching catch, latch switch and manual release kit | 1 | 5 | 6 | Quote | Quote |

**Lock selection.** Request the 12 V [eBoxlock DJ3C](https://www.eboxlock.com/Products/DJ3C%20Mini%20Electric%20Solenoid%20Lock.htm) with the optional microswitch and mechanical override kit explicitly included. Ask for the matching catch, dimension drawing, actuation limits, feedback behavior, availability of one sample and landed price. The external MC-38 detects a closed door. Verify independently that the latch signal proves the catch engaged. Reject a design that reports a secure lock with the door merely resting against the frame.

**Charging trial.** The listed converter has a 3 A maximum shared across both outlets. At 5 V that is 15 W per locker, or 90 W across six at the rated maximum before conversion losses. Confirm two phones charge together for an hour at acceptable temperature. Test USB-C, Lightning and Micro-USB on each cable, including two identical phone connectors at once. Check that the short leads reach both phones in cases. The cable is a low-cost sample candidate. Check seller quality and compatibility before buying twelve.

**Driver trial.** Verify 3.3 V control, suitable current and thermal ratings, safe startup and independent cutoff with the actual loads. Obtain six compatible suppression devices for the six coils if protection is absent from the selected lock or driver. Confirm channel and indicator stock before replication.

## 3. Power and backup items to quote

Borrow a current-limited DC bench supply for the first door. Obtain a reviewed power design before ordering the full supply, battery and protection. These examples establish price references only. The final ratings depend on the actual loads.

| Item | Proposed quantity | Reference or requirement |
| --- | --- | --- |
| Charging supply | 1 | [MEAN WELL LRS-200-12, RS Philippines](https://ph.rs-online.com/web/p/switching-power-supplies/1065859), 12 V, 204 W, ₱1,990.99 including VAT. Compare a smaller suitable model after measuring losses and load. |
| Secondary solar-battery backup | 1 set | Quote a solar panel, solar charge controller, automatic transfer from AC mains, battery level/voltage monitor (for 10% charging cutoff with hysteresis), and regulated lock/control output. Reserve the final 10% (or chemistry-safe cutoff) for controls, reader, display, and verified pickup. |
| Rechargeable battery | 1 candidate | [Yuasa NP7-12, RS Philippines](https://ph.rs-online.com/web/p/lead-acid-batteries/0597835), 12 V, 7 Ah, ₱4,025.08 including VAT. Verify charger chemistry, dimensions, terminals and measured runtime before selecting capacity. |
| Regulated control supply | 1 set | Quote a 5 V DC converter sized for the controller board, reader, indicators, display and buzzer, with appropriate logic regulation. |
| Electrical protection | 1 reviewed set | Quote protected mains inlet and cord, disconnect, breaker, residual-current and surge protection, earthing hardware, battery protection, branch fuse holders, correctly rated fuses and spares. |
| Thermal protection | 1 set | Quote monitored temperature cutoff, guarded fans and vents. Determine fan count and placement from the enclosure and full-load test. |

**The lock load needs a separate check.** The DJ3C supplier lists 2 A at 12 V per lock. Six simultaneous releases could demand 12 A momentarily before controls. A supply that powers the display for an hour may still fail to open all doors. Verify peak output, battery transfer, regulator limits and the approved emergency action with the selected hardware. Test individual pickup at all six doors after one hour on battery. Have a qualified electrical reviewer approve the design and enclosure before participant use.

## 4. Cabinet, electronics and fabrication checklist

| Purchase or service | First build | Six-locker requirement |
| --- | --- | --- |
| Mockup and housing | Cardboard layout plus one working door and shelf | One cabinet with six short doors, dividers, shelves, one control panel and one protected equipment bay. Quote sealed plywood and fabricated steel using the same measured drawing. |
| Hinges and fittings | One door set | Six sets of hinges, catches if excluded from locks, mounting plates, screws, smooth edges and door stops. Include stable mounting and anti-tip hardware suited to the site. |
| Staff service access | One protected trial release | One secured access arrangement with keys and six individually identifiable releases. Staff must reach a selected release without exposure to mains parts. |
| Cable management | Two replaceable leads and guides | Twelve guides or strain reliefs, grommets and room to change cables. Check door clearance and avoid pinch points. |
| Controller expansion | Prepare a pin list | Count six door contacts, six lock feedback inputs, six releases, six charger switches and the shared controls. Price [MCP23017 expansion](https://circuit.rocks/products/mcp23017-i2c-16-input-output-port-expander) at ₱149 per 16-channel board as a reference, listed sold out. Determine board count after pin and address review. |
| Assembly materials | One perfboard and connector set | Quote circuit boards, signal buffers, resistors, capacitors, terminal blocks, locking plugs, wire by measured length and rating, ferrules, heat shrink, cable duct, standoffs and insulation. |
| Identification | Temporary test labels | Six door numbers, bilingual instructions, blue and green button legends, staff labels, wiring labels and a station sign. |
| Test equipment | Borrow where possible | Multimeter, USB power meters, suitable test loads, sample phones, thermometer, hand tools, crimping and soldering tools. Arrange access to all twelve loads for the defense trial. |
| Services and spares | Record actual costs | Quote cutting, finishing, fabrication, electrical review, transport and delivery. Price spare leads, fuses and one spare lock separately after the trial. |

Use controller storage for the initial session trial. Decide whether additional storage is necessary after confirming log retention and expected use. The current design omits current sensors, their multiplexer, a tablet, a second fingerprint reader and extra buttons per door.

## 5. Release the second order

1. Record the exact samples, seller, dated quote, delivered unit cost, stock status and lead time. Keep borrowed equipment separate from purchases.
2. Confirm reliable enrollment and deletion, confirmed locking, one failed-close retry, power-free staff release, two-phone fit and a full timed charging session. Document defects and repeat failed trials.
3. Freeze the cabinet drawing and revised parts list. Order five more matching door sets and ten more cables only after the sample passes. Recheck quote totals and avoid counting bundled parts twice.
4. Record the full cost as delivered parts plus fabrication, paid services and consumables. Track spares, replacement of rejected parts and borrowed equipment separately. Report actual cost and measured performance at the defense.

See the [implementation plan](Implementation-Plan.md) for trial sequencing and the [full PRD](PRD.md) for acceptance requirements.
