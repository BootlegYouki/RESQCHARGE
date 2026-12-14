# RESQCHARGE: An Automated Offline Phone-Charging Locker System for Evacuation Center in Barangay West Fairview, Quezon City

**Product Requirements Document (PRD) · Detailed Capstone Specification · Draft for Team & Faculty Review**

| Field | Detail |
| --- | --- |
| **Project Title** | RESQCHARGE: An Automated Offline Phone-Charging Locker System for Evacuation Center in Barangay West Fairview, Quezon City |
| **Target Site** | Evacuation Center, Barangay West Fairview, Quezon City |
| **Document Status** | Draft for Team, Adviser, and Barangay Review |
| **Station Capacity** | 6 independent lockers (1 household per locker, up to 2 phones per locker, 12 charging ports total) |
| **Connectivity Model** | Fully offline (local Wi-Fi between cabinet controller and one shared help-desk phone; no internet required) |
| **Power Architecture** | Primary: AC mains · Secondary: Solar-charged battery with 10% reserve cutoff and hysteresis |

---

## 1. Executive Summary and Problem Statement

During evacuations, displaced households rely on mobile phones to coordinate with relatives, receive emergency advisories, and contact local authorities. Public charging tables in evacuation centers require either residents to remain beside their devices or evacuation-center staff to continuously monitor unattended phones.

**Preliminary evidence and limits:**
- The team's preliminary survey covers **five respondents**. All five agreed on the possibility of phone loss or theft in public charging areas (B2), and all five rated organized charging assignment as necessary or highly necessary (D4).
- Only the **barangay secretary** supplied operational details in the available record, reporting a regularly supervised charging area, ten outlets considered sufficient, and two to three staff overseeing the center.
- The survey record does **not** establish a recorded charging-table theft rate or peak simultaneous household demand.

**Product goal:**
Deliver a self-contained, offline, six-locker phone-charging station placed beside the evacuation-center help desk that:
1. Prevents unauthorized pickup by binding each active locker to one present household collector via local fingerprint authentication.
2. Reduces the staff time spent watching charging phones while accounting for registration and exception handling.
3. Maintains safe charging during brownouts through a **solar-charged battery as a secondary power source**, automatically stopping phone charging at **10% remaining battery** to preserve verified pickup and alert staff.

---

## 2. Objectives, Scope, and Non-Goals

### 2.1 Measurable Objectives
- **Access exclusivity:** In multi-household trials, 100% of enrolled collectors open only their assigned locker; unregistered scans and post-checkout scans are denied.
- **Routine independence:** Enrolled collectors complete mid-session checks and final pickups without routine staff assistance after registration.
- **Staff workload comparison:** Measure and compare staff minutes and intervention counts across registration, monitoring, and pickup between the supervised charging table and the RESQCHARGE station.
- **Power resilience:** Sustain charging on the secondary solar-charged battery during AC mains loss, stop phone charging cleanly at 10% reserve without bounce-back, notify staff on both the help-desk phone and cabinet LCD, and allow verified pickup on all six lockers using the remaining reserve.

### 2.2 System Scope (In Scope)
- **Staged build:** Build and validate **one complete compartment** (fit, seated reach, confirmed locking, power-free mechanical release, and timed charging) before replicating to all six compartments.
- **Six independent compartments:** Each serving one household and holding up to two cased phones side by side, with two replaceable multi-tip cables (USB-C, Lightning, Micro-USB).
- **Shared front-panel controls:** One 20×4 I²C LCD (Filipino and English prompts), one optical fingerprint reader, two illuminated momentary buttons (Blue = Check, Green = Final Pickup), and one buzzer.
- **Shared help-desk phone interface:** Local web dashboard over the station's offline Wi-Fi AP for registration, live status, alerts, verified staff pickup, and emergency all-door release.
- **Hybrid power system:** AC mains primary supply, solar-charged battery secondary supply for charging, low-battery cutoff at 10% with hysteresis, reserve power for controls/locks, and staff-only mechanical override per door.

### 2.3 Explicit Non-Goals (Out of Scope)
- **No internet or cloud dependency:** Registration, matching, timing, logging, and alerts must function completely offline.
- **No per-locker current sensors or automatic full-charge detection:** Electrical current cannot reliably infer phone battery percentage or confirm an empty compartment; the system uses a fixed 60-minute powered timer and a two-step visual empty check.
- **No direct solar-to-phone charging:** Solar panels charge the secondary battery bank via a charge controller rather than powering phones directly, avoiding voltage instability during cloudy or stormy conditions.
- **No permanent biometric database:** Fingerprint templates exist only for active sessions and are deleted upon final pickup or documented custody transfer.
- **No backup collectors per session:** Exactly one present household member enrolls per turn and serves as the sole routine collector.
- **No center-wide biometric wipe as a routine closing action:** Deletions occur per session as each locker closes or transfers custody.

---

## 3. Stakeholders and User Roles

| Role | Description | Primary Interactions |
| --- | --- | --- |
| **Registered Collector** | One present household member enrolled for a single charging turn. | Enrolls fingerprint, deposits 1–2 phones, checks or removes a phone (Blue), completes final pickup and empty confirmation (Green). |
| **Waiting Household** | Evacuees queued near the help desk awaiting an open locker. | Waits in arrival order; called forward only when a working locker is available. |
| **Help-Desk Volunteer / Staff** | Evacuation-center personnel operating the shared help-desk phone. | Initiates registrations, responds to alerts (door open, timeout, 10% low battery), calls out locker numbers, performs verified assisted pickups, and logs custody handovers. |
| **Authorized Barangay Supervisor** | Designated staff with override authority (roles to be confirmed with Barangay West Fairview). | Authorizes emergency all-door release (PIN + confirmation), uses mechanical overrides during total power loss, and reviews time-limited incident logs. |
| **Capstone Evaluators** | Faculty panelists and drill observers. | Inspects single-locker gate, six-locker demo, brownout/10% cutoff behavior, access exclusivity, and staff workload metrics. |

---

## 4. System Overview and Hardware Architecture

The station consists of four physical and logical subsystems:

1. **Six-Locker Cabinet:**
   - Placed beside the help desk with separate space for the registration queue and an unobstructed approach for returning collectors (including seated/wheelchair reach).
   - Six short, side-by-side-phone compartments, each equipped with:
     - 12 V electric solenoid/latch lock with **verified latch-engaged microswitch** and **staff-only mechanical override**.
     - External magnetic door-contact sensor (e.g., MC-38) to distinguish door-closed from latch-engaged.
     - Per-locker WS2812 RGB status LED.
     - Two short, staff-replaceable 3-in-1 cables (USB-C, Lightning, Micro-USB) powered by a dedicated dual-USB 5 V step-down converter (target 3 A shared / 15 W max per locker; 90 W nominal across six lockers before losses).
     - Independent MOSFET switching channels for latch actuation and timed charging cutoff.
2. **Shared Front Control Panel:**
   - 20×4 backlit I²C LCD showing bilingual (Filipino/English) instructions, pickup times, door status, and low-battery or alarm notices.
   - Local optical fingerprint sensor (AS608 or R307) storing active session templates on-module.
   - Two illuminated momentary push buttons: **Blue** (Check / Partial Pickup) and **Green** (Final Pickup / Empty Confirmation).
   - Active 5 V buzzer with distinct audio patterns for open-door reminders, low-battery alerts, and unexpected-opening alarms.
3. **Controller and Local Network:**
   - ESP32 microcontroller with I/O expansion (e.g., MCP23017) for six doors, lock feedback switches, MOSFET channels, and shared peripherals.
   - DS3231 battery-backed real-time clock (RTC) for offline timestamps.
   - Nonvolatile storage (NVS) retaining active locker-to-template mappings, remaining charging time, and session states across power cycles.
   - Local Wi-Fi access point serving the help-desk web dashboard on one shared volunteer smartphone.
4. **Protected Equipment Bay and Hybrid Power System:**
   - Locked service compartment isolating AC mains wiring, breakers, RCD/surge protection, earthing, power supplies, solar charge controller, secondary battery, battery-level monitor, and thermal protection/fans from residents and routine cable service.
   - Staff-only mechanical release access positioned so any single locker can be opened without electricity and without exposing mains components.

---

## 5. Functional Requirements

### 5.1 Routine Operation

| ID | Requirement | Required Behavior and Rules |
| --- | --- | --- |
| **FR-01** | **Arrival and Queueing** | Maintain arrival order near the help desk with clear access for returning collectors. Allow enrollment **only** when a working locker is available. Restrict each household to **one active locker** at a time. Confirm the household identifier format with Barangay West Fairview before field use. |
| **FR-02** | **Registration and Biometric Binding** | A volunteer starts registration on the shared help-desk phone over the local station network. One present household member enrolls a fingerprint at the cabinet reader for that turn. If the first member cannot enroll, another present member may enroll and become the sole routine collector. If no present member can enroll, direct the household to the existing supervised charging area. |
| **FR-03** | **Deposit and Charging Setup** | Assign an available working locker. Provide two short, staff-replaceable multi-tip cables (USB-C, Lightning, Micro-USB) so up to two cased phones lie visible side by side. Prompt the collector to visually verify the charging icon on each phone. Omit phone count from registration records. |
| **FR-04** | **Verified Locking and Session Start** | Require both door closure and confirmed latch engagement before marking the locker secured, starting the **60-minute powered charging timer**, and displaying the pickup time. If the latch fails to engage, allow **one retry**. On a second failure, prompt the household to retrieve their phones, alert staff, withdraw that locker from assignment, and preserve the household's turn for the next working locker. |
| **FR-05** | **Mid-Session Check / Partial Pickup (Blue)** | On a valid fingerprint match followed by pressing **Blue**, unlock only the collector's assigned locker. The collector may check messages or remove one phone. Upon closing, re-verify latch engagement and preserve the original remaining charging timer. |
| **FR-06** | **Final Pickup and Two-Step Empty Check (Green)** | On a valid fingerprint match followed by pressing **Green**, unlock only the assigned locker. The collector removes all remaining phones, visually inspects the compartment, closes the door, and presses **Green a second time** to confirm the locker is empty. Only after confirmation: end the session, delete the fingerprint template from the reader, verify deletion, and clear the active locker mapping before reuse. Any new charging visit requires fresh enrollment at the back of the line. |
| **FR-07** | **60-Minute Powered Charging Limit** | Cut charging power to the locker automatically after **60 minutes of powered access** and send a timeout notification to the help-desk phone. Retain the door lock and collector registration until final pickup or documented overdue transfer. |

### 5.2 Exceptions, Alerts, and Staff Overrides

| ID | Requirement | Required Behavior and Rules |
| --- | --- | --- |
| **FR-08** | **Open-Door Reminder and Unexpected-Opening Alarm** | After a deliberate unlock, sound a reminder chime and display the locker number if the door remains open for **1 minute**. At **2 minutes**, send one staff alert while keeping the assignment active. If a secured locker opens without an authorized unlock event, trigger an **immediate local alarm and staff alert**, identify the affected locker on the LCD and help-desk phone, and log the incident. |
| **FR-09** | **Failed Fingerprint Scan and Assisted Pickup** | Allow one retry on a failed scan. If scanning still fails, authorized staff verify the claimant using the barangay's confirmed identity procedure, select the matching active registration on the help-desk phone, confirm the linked locker, and trigger a single-locker assisted unlock. Log the override event. Final pickup still requires empty-locker confirmation. |
| **FR-10** | **Overdue Pickup and Conditional Custody Transfer** | At the 60-minute timeout, if another household is waiting, staff call out the locker number once. After an additional **30 minutes** (90 minutes total since powered start), staff may remove and transfer the phones **only if all three conditions hold**: (a) another household is waiting, (b) secure custody storage is available, and (c) staff can verify the original collector at later handover. Before clearing the locker and deleting the fingerprint template, staff must log the exact items removed, timestamp, locker number, and custody handover. If any condition is unmet, keep the locker secured. |
| **FR-11** | **Emergency All-Door Release** | Provide a staff-only electronic release for all six lockers on the help-desk phone, protected by a **staff PIN** plus an **explicit confirmation step**. Log every emergency release. Routine assisted pickup must never use the all-door release. Note: a shared PIN alone cannot identify an individual operator. |
| **FR-12** | **Help-Desk Phone Disconnection Resilience** | If the shared help-desk phone disconnects from the local Wi-Fi AP, pause new registrations while keeping local fingerprint pickup (Blue and Green) fully operational. Unexpected openings and low-battery cutoffs must still sound locally and display on the cabinet LCD. Queue and display all outstanding alerts when the help-desk phone reconnects. |

### 5.3 Power, Recovery, Records, and Interface

| ID | Requirement | Required Behavior and Rules |
| --- | --- | --- |
| **FR-13** | **Secondary Solar-Battery Charging and 10% Lockout** | Operate primarily on AC mains and switch to a **solar-charged battery** as the secondary charging source during brownouts (not direct solar). Monitor battery level/voltage; when the battery drops to **10% remaining** (or the chemistry-safe low-voltage cutoff), **stop all charging and put the station in Pickup-Only / Do-Not-Use lockout** (cut the phone-charging rail immediately, pause charging timers, and block all new users/registrations). Latch charging off with **hysteresis** (no bounce-back when load drops) so the station cannot be used again until AC mains returns or the solar battery recharges past the safe resume threshold. Reserve the remaining 10% strictly for controls/reader/LCD/locks to return existing phones, and notify staff on **both** the help-desk phone and cabinet LCD (+ chime). Staff call out active locker numbers so registered collectors can scan and retrieve their phones. |
| **FR-14** | **Mechanical Override and Restart Recovery** | Provide a staff-only mechanical release to open any **one selected locker** with all electrical power disconnected while keeping the other five secured. Preserve all occupied locker assignments and remaining timers in nonvolatile storage across controller restarts. Require manual custody logging and staff reconciliation before reassigning any locker opened mechanically during a total outage. |
| **FR-15** | **Data Lifecycle and Incident Logging** | Store active fingerprint templates only in the reader and active locker mappings in ESP32 NVS. Delete templates immediately on session close or documented transfer. If deletion is interrupted, lock that compartment out of service until reconciled. Maintain a separate, time-limited incident log (collector reference, locker, timestamps, access events, outcomes) with **zero fingerprint data**. |
| **FR-16** | **Bilingual UI and Seated Accessibility** | Present all cabinet LCD prompts, button legends, and door numbers in **Filipino and English** with legible status indicators not relying on color alone. Mount all six doors, cables, scanner, display, and buttons within seated reach, validated on a full-size physical mockup before fabrication. |

---

## 6. Power Management and Solar Backup Specification

### 6.1 Power Architecture Principles
- **Primary Power (AC Mains):** Powers the 12 V charging bus (supporting up to 12 phones across 6 lockers), the regulated 5 V logic rail, and battery maintenance charging under normal grid conditions.
- **Secondary Power (Solar-Charged Battery):** A solar panel charges a dedicated rechargeable battery bank via a solar charge controller. During an AC mains brownout, the station draws charging and control power from this battery bank—**never directly from the solar panel**—ensuring stable DC voltage regardless of cloud cover or storms.
- **Dedicated Reserve Allocation (10% Cutoff):** Phone charging is treated as a sheddable load. At **10% state of charge** (or the safe low-voltage disconnect threshold for the chosen battery chemistry—e.g., ~10% for LiFePO4/Li-ion, or the manufacturer-recommended cutoff if SLA is selected), the controller disconnects the phone-charging rail while keeping the control, display, biometric reader, and lock actuation rail energized.
- **Hysteresis (Anti-Bounce-Back):** Disconnecting 12 charging phones causes battery terminal voltage to rebound. Firmware/hardware must enforce a **resume threshold** (e.g., AC mains restored, or solar battery recharged past 25–30%) before re-enabling phone charging.
- **Fail-Secure Locking:** A mains outage, solar-battery cutoff, or controller restart must **never** automatically unlock any compartment.

### 6.2 Power State Machine

| State | Trigger | Phone Charging | Charging Timers & Registration | Controls, Scanner, LCD & Locks | Staff & User Action |
| --- | --- | --- | --- | --- | --- |
| **S1: Normal (AC Mains)** | AC mains present | Active (up to 60 min/session) | Active | Active | Normal registration, check, and final pickup. |
| **S2: Secondary Solar-Battery** | AC mains lost; solar battery > 10% | Active on solar-charged battery | Active | Active | Station continues charging; LCD & help-desk phone indicate "On Solar Battery." |
| **S3: Low-Battery Lockout (≤ 10% · Do Not Use)** | Solar battery drops to 10% (or safe LVD) | **Cut off immediately** (latched with hysteresis) | **Station locked out (do not use)** — new registrations & charging blocked | **Pickup-only on reserved 10%** (target ≥ 1 hr to return existing phones) | Alert sent to **both** help-desk phone and cabinet LCD (+ chime). Staff call out active locker numbers; **registered collectors scan their own finger to pick up phones** since the station can no longer be used for charging. |
| **S4: Mains Restored (from S3)** | AC mains returns while paused lockers remain occupied | Resumes for still-locked sessions | Resumes with remaining time; pickup time updated | Active | Uncollected sessions receive their remaining powered minutes. |
| **S5: Total Power Depletion** | Reserve battery fully exhausted before pickup | Off | Preserved in NVS | Off | Staff use individual mechanical release for returning collectors after verifying identity and recording custody handover. Lockers require reconciliation before reuse on restart. |

---

## 7. Non-Functional Requirements

| Category | Requirement |
| --- | --- |
| **Offline Reliability** | 100% of core functions (registration, biometric match, lock control, timers, alerts, RTC timestamps, incident log) operate without internet access. |
| **Electrical Safety** | Isolate all AC mains components inside the locked equipment bay with proper disconnect, circuit breaker, RCD/surge protection, earthing, branch fuses, and coil flyback suppression. Users and routine cable replacement must have zero exposure to mains voltage. |
| **Thermal Safety** | Include guarded ventilation fans, airflow paths, and monitored thermal cutoff sized for 12 simultaneous phone loads inside the enclosure; validate temperature rise under full load prior to participant drills. |
| **Peak Lock Actuation** | Size the 12 V power and reserve battery path to handle solenoid lock current (e.g., 2 A per DJ3C lock; stagger or budget peak current if emergency all-door release actuates all six doors). |
| **Ergonomics & Accessibility** | Validate door height, shelf depth, cable reach, scanner angle, and LCD legibility for seated and standing users on a full-size cardboard/wood mockup before final fabrication. |
| **Maintainability** | Use modular, staff-replaceable charging cables with strain relief and clear wiring labels; allow a single faulty locker to be withdrawn from service without shutting down the other five. |
| **Security & Integrity** | No lock may report "secured" unless the latch-engaged switch confirms catch engagement (door-closed magnet alone is insufficient). Interrupted fingerprint deletions must quarantine the affected locker until reconciled. |

---

## 8. Exception and Edge-Case Handling Matrix

| Scenario | System Detection | Automated Response | Staff / Collector Action |
| --- | --- | --- | --- |
| **Latch fails to catch** | Door magnet closed, latch microswitch not engaged | Prompt 1 retry; on 2nd fail, alert staff, withdraw locker from service, preserve household turn | Collector takes phones; staff assigns next working locker. |
| **Door left open after unlock** | Door open > 1 min / > 2 min | 1 min: local chime + LCD locker #; 2 min: single staff alert; session kept | Collector closes door or staff checks locker. |
| **Forced / unexpected opening** | Secured locker opens without authorized unlock | Immediate local alarm + LCD locker # + immediate staff alert + incident log entry | Staff inspects locker immediately and follows incident protocol. |
| **Fingerprint scan fails** | Two consecutive failed matches | Deny unlock; prompt staff assistance | Staff verifies identity per barangay procedure, selects active registration, unlocks only linked locker, logs override. |
| **Session timeout (60 min)** | Powered timer reaches 0 | Cut locker charging; keep locked; notify help desk | If queue exists, staff calls locker # once; after +30 min, transfer only if all 3 custody conditions are met. |
| **Solar battery hits 10%** | Battery voltage/SoC hits cutoff | Cut all phone charging (with hysteresis), pause timers/registrations, alert help-desk phone + cabinet LCD + chime | Staff calls out active locker numbers; collectors scan finger to pick up phones on reserve power. |
| **Help-desk phone disconnects** | Local Wi-Fi client heartbeat lost | Pause new registrations; keep local Blue/Green pickup & local alarms active; queue alerts | Collectors continue normal pickup; staff reviews queued alerts on reconnect. |
| **Total power loss** | All DC rails unpowered | Fail-secure locks stay closed; assignments preserved in NVS | Staff verifies collector, uses single-locker mechanical override, records custody handover, reconciles on restart. |
| **Interrupted template deletion** | Power loss/error during checkout erase | Quarantine locker from reassignment | Staff/system reconciles deletion before marking locker available. |

---

## 9. Data Model and Privacy Controls

### 9.1 Active Session Record (ESP32 Nonvolatile Storage)
- `locker_id` (1–6)
- `session_state` (`AVAILABLE`, `ACTIVE`, `PAUSED_LOW_BATT`, `TIMED_OUT`, `QUARANTINED`, `OUT_OF_SERVICE`)
- `template_slot_id` (pointer to on-reader fingerprint slot; deleted on close/transfer)
- `household_ref` and `collector_ref` (format confirmed with Barangay West Fairview; synthetic IDs only during public/browser demos)
- `powered_seconds_remaining` (initialized to 3600 s; pauses when charging is cut)
- `pickup_deadline_ts` (updated via DS3231 RTC on start and mains restoration)

### 9.2 Incident Log (Separate, Time-Limited)
- Records: `event_id`, `timestamp` (DS3231), `locker_id`, `collector_ref`, `event_type` (`ENROLL`, `CHECK`, `FINAL_PICKUP`, `ASSISTED_UNLOCK`, `OVERDUE_TRANSFER`, `EMERGENCY_RELEASE`, `UNEXPECTED_OPEN`, `LOW_BATT_CUTOFF`, `MANUAL_OVERRIDE`), and `outcome`.
- **Biometric exclusion:** No fingerprint images or templates are ever stored in the incident log or transmitted to the help-desk phone.
- **Evidentiary boundary:** Access history supports investigation but does not by itself establish who stole a device.
- **Pre-field privacy gate:** Before collecting any identifiable resident data in Barangay West Fairview, confirm with the barangay: (1) collector identifier, (2) authorized log reviewers, (3) log retention period, (4) incident preservation procedure, and (5) user collection notice.

---

## 10. Verification, Build Gates, and Acceptance Criteria

### 10.1 Stage Gate 1: One-Locker Build Gate (Must Pass Before Replicating)
- Fit and simultaneously charge **two cased phones** side by side using both multi-tip cables (USB-C, Lightning, Micro-USB).
- Verify seated and standing reach on a full-size mockup.
- Prove controller distinguishes **door-closed** from **latch-engaged** (reject any lock that reports secured when merely resting on the frame).
- Demonstrate **power-free staff mechanical release** with the door shut, cabinet in position, and all power disconnected.
- Complete a full 60-minute timed charging session and measure temperature rise and power draw.

### 10.2 Stage Gate 2: Six-Locker Defense Acceptance Matrix

| Verification Area | Test Procedure and Required Evidence |
| --- | --- |
| **Six-locker access exclusivity** | Run overlapping sessions across all 6 doors and 12 charging ports. Confirm each enrolled collector opens only their own locker, unregistered scans are denied, and a fresh scan after final deletion cannot reopen the locker. |
| **Timing and exception handling** | Exercise mid-session partial pickup (Blue), two-step final pickup (Green), 1-min chime and 2-min staff open-door alert, unexpected-opening alarm, failed-latch retry and quarantine, 60-min charging cutoff, conditional +30-min overdue transfer, verified assisted pickup, and PIN + confirmed emergency release. Record observed timestamps and state transitions. |
| **Hybrid solar power and 10% cutoff** | Interrupt AC mains during active sessions and verify seamless secondary charging from the solar-charged battery. Trigger the 10% cutoff threshold and verify: (a) phone charging and timers stop immediately without voltage-rebound bounce-back, (b) alerts appear on **both** the help-desk phone and cabinet LCD (+ chime), and (c) registered collectors can still complete verified pickup across all 6 occupied lockers on the remaining reserve. Verify paused sessions resume with remaining time when AC mains returns. |
| **Communications and restart recovery** | Disconnect the help-desk phone; demonstrate local fingerprint pickup, local unexpected-opening alarm, and alert sync on reconnect. Power-cycle the controller and verify occupied locker assignments and remaining timers survive intact. |
| **Workload and usability drill** | Run comparable sessions at the existing supervised charging table and the RESQCHARGE station. Record staff minutes and interventions separately for registration, monitoring, and pickup. Measure routine pickup completion without staff assistance; report exception trials separately. Test bilingual prompts and the two-phone visual empty check with first-time users. |
| **Defense reporting** | Report observed access outcomes, charge delivered under 12-port load, staff time comparison, itemized as-built cost, and study limitations. Explicitly state that a controlled drill cannot measure real-world theft-rate reduction. |

---

## 11. Risks, Mitigations, and Open Barangay Decisions

| Risk | Mitigation |
| --- | --- |
| **Battery chemistry damage at 10% cutoff** | Select LiFePO4/Li-ion where a 10% reserve is safe, or adjust the low-voltage disconnect to the chemistry-safe threshold (e.g., 20–30% if SLA is used) while still reserving sufficient energy for ≥ 1 hour of verified pickup. |
| **Voltage rebound causing charging oscillation** | Enforce software/hardware hysteresis so charging remains locked out until AC mains returns or solar battery recharges past a higher resume threshold. |
| **Simultaneous lock current spike during emergency release** | Stagger solenoid actuation sequentially in firmware (e.g., 200–300 ms per door) so peak 12 V current stays within reserve battery and regulator ratings. |
| **Phone left inside after final pickup** | Require door closure + second Green button confirmation + bilingual visual-check prompt; document that the station cannot electronically sense forgotten devices. |
| **Unconfirmed local procedures** | Complete all nine items in [Barangay West Fairview follow-ups](barangay-follow-ups.md) before any field deployment with identifiable resident data. |

---

## 12. Design Basis and References

- Quezon City University, *RESQCHARGE Survey Responses*, Bahagi II–VII, preliminary questionnaire transcription supplied by the project team.
- Project team, *BantayCharge v2 — Simple Process and Components*, pp. 1–2, initial design reference.
- Companion documents: [Plain-Language PRD](PRD-plain-language.md), [Capstone Proposal](Capstone-Proposal.md), [Implementation Plan](Implementation-Plan.md), [Materials and Sourcing Guide](Materials-and-Sourcing.md), and [Barangay West Fairview Follow-Ups](barangay-follow-ups.md).
