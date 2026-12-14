# RESQCHARGE: An Automated Offline Phone-Charging Locker System for Evacuation Center in Barangay West Fairview, Quezon City

**Implementation plan · Barangay West Fairview, Quezon City · Capstone team working draft**

## 1. What the team will deliver

Build an offline charging station with six working doors and twelve charging connections. Demonstrate that each registered collector can retrieve their own phones while other households’ doors stay locked. Measure whether staff spend less time watching phones after accounting for registration and assistance.

The project has three deliverables. A functioning cabinet demonstrates access control. A public website explains how a visit works using simulated sessions. A defense report documents results, costs, limitations and outstanding field decisions. Six lockers are the agreed demonstration capacity. The preliminary survey did not measure peak simultaneous demand.

### Proposed sequence and ownership

The team still needs to assign people and dates. One person may cover several roles. Schedule the defense rehearsal after the six-locker tests.

| Stage | Lead role | Completion evidence |
| --- | --- | --- |
| 1. Confirm the setting | Research lead | Annotated site layout, draft staff procedure and open questions |
| 2. Prove one locker | Hardware lead | Working door, accessible mockup and measured load |
| 3. Build the workflow | Firmware lead | One complete session, exceptions and recovery demonstrated |
| 4. Update the website | Web lead | Reviewed desktop and phone walkthroughs using sample records |
| 5. Replicate and test | Integration lead | Six doors and twelve ports exercised together |
| 6. Run the drill | Evaluation lead | Comparison results, defects, actual costs and defense materials |

Work on the showcase and simulated records can start during site consultation. Purchase the remaining door assemblies after the single-locker checks. Collect identifiable field data only after the local procedures are confirmed.

Use the [full PRD](PRD.md) for agreed requirements, the [plain-language guide](PRD-plain-language.md) for participants and the [proposal](Capstone-Proposal.md) for the research objective.

## 2. Site decisions and the first locker

### Confirm the operating environment

Review the [barangay questions](barangay-follow-ups.md) with staff who know the center. Record the answer, source, date and any effect on the design. Until then, use synthetic collector and household references in demonstrations.

- Sketch a location beside the help desk. Show where people wait, how a returning collector reaches the scanner and how staff reach the protected service area. Check seated access and available power.
- Determine how staff distinguish households from individuals. Document what evidence allows a failed-scan pickup, how to verify the collector after a transfer, and where unclaimed phones can be held.
- Agree who may authorize emergency actions and review incidents. Record the retention and deletion rules, including open investigations. Confirm how the team will explain fingerprint use to participants.
- Ask how long outages have lasted. Keep the one-hour backup target visible until a timed test establishes the actual result.

### Build a full-size mockup first

Mark all six doors at proposed heights. Have seated and standing reviewers reach the controls, far corners and cable ends. Fit two large cased phones side by side with both cables connected. Record clear internal width, height and depth, connector clearance and cable reach. Revise the mockup if a phone is hidden, a hand cannot reach it or a door pulls on a connector.

### Prove the selected lock

Test a single real door. The controller must distinguish a latched door from one merely touching its frame. Check an ordinary close, a failed latch, one retry and the staff-only mechanical release with power disconnected. Confirm that staff can use the release with the cabinet installed and the compartment closed.

Record the lock model, measured operating demand, fit, feedback behavior and photographs of the trial. Resolve any failure before ordering the other five. Have a qualified reviewer check electrical protection, the equipment bay and heat management before participant use.

## 3. Program the station and staff phone

### Keep each session independent

Use one local controller and one shared fingerprint reader. Store the active template in the reader and persist the corresponding locker, session status and remaining time on the controller. The phone initiates registration and displays alerts. Routine pickup must work with the phone disconnected.

1. **Assign.** Serve the next waiting household once a working locker is available. Refuse a second active locker for the same household. Register one present collector. If enrollment fails, another present household member may register instead. Direct anyone unable to enroll to the supervised table.
2. **Secure.** Show the assigned number and prompt the collector to check both charging icons. Start a 60-minute turn only after the latch confirms. On a second failed close, withdraw that locker, arrange recovery of the phones and preserve the household’s turn.
3. **Check.** A matching scan and blue press open only the assigned door. On closing, verify the latch again and preserve elapsed time. A one-minute open door prompts a chime. At two minutes, alert staff once.
4. **Finish.** A matching scan and green press allow final pickup. Require door closure and a second green press confirming the visual empty check. Clear the fingerprint and active assignment before reuse. If deletion is interrupted, withhold that locker until the records agree.
5. **Expire.** Cut charging at the limit and notify the desk. Keep the phones secured. If someone is waiting, call the locker number once. After another 30 minutes, allow a documented transfer only with a waiting household, secure storage and a confirmed way to verify the collector later.

### Make exceptions traceable

After an unsuccessful scan and retry, staff verify the original collector and confirm the door linked to that registration. Require the staff PIN and a separate explicit confirmation for emergency release of all six doors. Record access times, type, outcome, locker and traceable collector reference separately from fingerprints. A shared staff PIN alone cannot identify an individual operator.

During a brownout, switch phone charging to the secondary solar-charged battery (not direct solar). When the solar battery reaches 10% remaining (or the safe low-voltage cutoff), cut phone charging with hysteresis, pause enrollment and charging timers, and reserve the remaining battery for controls, reader, display, and locks. Notify staff on both the help-desk phone and cabinet LCD (with a chime) so staff can call out active locker numbers for verified collector pickup. After mains returns while a paused session is still locked, restore remaining time and update pickup time. Reconcile any manually opened locker against the custody record before reuse.

## 4. Update and maintain the website showcase

### Give a first-time visitor one clear path

Open with the station, its purpose and its capacity. Show how one family uses it from the help desk to final pickup. Keep detailed operating rules, survey evidence and test plans available for visitors who want to inspect them. Label demonstrations as simulations and distinguish planned performance from measured results.

| Visitor question | What the showcase should communicate |
| --- | --- |
| What is being built? | Six short lockers, two phones per locker, a separate help-desk phone, a shared reader, display and two buttons |
| Who can pick up? | One person registers per turn. Blue keeps the session active. Green requires a second press after the empty check. |
| When is the locker free? | The timer stops charging. Pickup or a documented transfer ends custody. |
| What if something fails? | Show staff alerts, offline pickup, paused time, mechanical recovery and the conditions for staff intervention. |
| What is still unverified? | The site, identification procedure, retention and hardware test results require confirmation. |

### Keep the simulation consistent

Use one set of values for capacity and timings wherever practical. Update the cabinet, explanatory text, prompts, counters, diagrams and reset state together. Retire legacy references to four phones per locker, two-hour charging, permanent tent links, backup collectors, automatic full-charge detection and center-wide erasure.

Use fictitious records in the browser. Never solicit an actual fingerprint or resident identifier in the public showcase. Show that the collector checks the phones visually. Charging animations represent available power and cannot establish the battery percentage.

### Check each release

Walk through the main flow on a phone and desktop. Verify readable type, keyboard access, visible focus, clear button labels, legible status without color alone, and a usable explanation if 3D rendering is unavailable. Check reset, repeated interactions and navigation during a demonstration. Run the production build and record browser or layout issues before presenting.

## 5. Replicate the cabinet and track cost

### Purchase in stages

Get comparable supplier quotes in Philippine pesos. For each line record model, source, quote date, quantity, unit price, delivery cost and whether the team is buying, borrowing or reusing it. Keep the first working assembly in the six-locker total if it passes. Record rejected parts and rework separately.

| Cost group | Quantity and decision point |
| --- | --- |
| Doors and locks | One trial set, then five matching sets. Include a per-door closure check, latch confirmation, status light, manual release provision and charging cutoff. |
| Charging | Twelve replaceable cables, each supporting USB-C, Lightning and Micro-USB. Provide twelve connections and confirm two simultaneous devices per locker. |
| Shared controls | One ESP32, reader, clock, display, buzzer, pair of action buttons and shared help-desk phone. Check available controller connections before selecting expansion hardware. |
| Cabinet and power | Quote enclosure, service access, mounts, power equipment, backup battery, protection, cooling and fabrication after measuring the first assembly. |
| Trial and upkeep | Record consumables, spares, transport, cable replacements and any paid review or fabrication separately. |

For each item, multiply units purchased by unit price. Add delivery, fabrication and other paid costs once. Present both cash spent and the estimated replacement value of borrowed equipment. Report the difference between planned and actual costs and explain the largest changes. Prices and dates remain open until quotations and team availability are known.

### Integrate all six doors

Label each physical door, controller input, status light and staff screen consistently. Check one door at a time, then run six overlapping sessions. Verify independent charging cutoffs, correct latch feedback and exclusive access. Test twelve connected loads together and record delivered power and temperature over time. Check the selected hardware’s rated limits with the electrical reviewer and resolve any overheating or unstable operation before the drill.

## 6. Prove the result and prepare the defense

### Record expected and observed behavior

Use a trial sheet with date, build version, starting state, action, expected result, observed result, pass or fail, and a retest reference. Use trial codes in shared evidence. Treat an unintended release, false locked indication or premature reassignment as a reason to stop the affected test and correct the fault.

| Trial | Evidence required |
| --- | --- |
| Access and reuse | Overlap six sessions. Verify only the assigned door opens, an unregistered scan is denied and a finished registration no longer works. |
| Timing | Check the full hour, partial pickup, time cutoff, retained custody and conditional overdue transfer. Demonstrate no transfer without the required conditions. |
| Power | Interrupt AC mains after 20 powered minutes and verify secondary solar-battery charging. Trigger the 10% cutoff and confirm charging and timers stop without bounce-back, alerts appear on the help-desk phone and LCD, and all six occupied lockers still allow verified pickup on the remaining reserve. Confirm paused sessions resume with 40 minutes remaining when mains returns. |
| Recovery | Exercise phone disconnection, unexpected opening, local alarm, missed alerts on reconnect, total outage, staff release and restart with assignments intact. |
| Staff actions | Show failed-scan verification and a single linked opening. Check canceled and confirmed all-door release separately. Verify incident entries and fingerprint deletion. |

### Compare workload fairly

Use equivalent household counts, session lengths and staffing conditions at the supervised table and the RESQCHARGE station. Observe staff time spent on registration, direct monitoring and pickup assistance. Count each staff member’s minutes once per task. Divide total staff minutes by completed sessions for each setup. Report raw counts, excluded trials, exception cases and any overlapping duties that affect the comparison.

Ask first-time users to check one phone and leave the other secured, then complete final pickup. Record incorrect button presses, help requests, forgotten devices and reach difficulties. Report how many routine sessions finished without assistance after registration. Show observed access outcomes and workload differences without inferring a reduction in actual theft rates.

### Present and revise

Demonstrate one normal visit and one exception live. Use timestamped test records for long waits and backup runtime. Label accelerated website examples clearly. Present the measured cost, limitations and pending barangay decisions. When a decision changes, update the PRD, plain-language guide, proposal, showcase and relevant test cases together. Record which checks were repeated.
