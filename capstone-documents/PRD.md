# RESQCHARGE product requirements

**Capstone design draft for team review · Barangay Fairview, Quezon City**

## Purpose and scope

Protect phones against unauthorized pickup during charging while reducing the time evacuation-center staff spend watching devices. The defense deliverable is one offline station with **six independently working lockers**, each serving one household and accommodating up to two phones. Build and validate one compartment before replicating it. Six is the prototype capacity. Peak simultaneous household demand remains unknown.

The preliminary survey covers five respondents. All agreed on the possibility of loss or theft in public charging areas (B2), and all rated organized assignment necessary or highly necessary (D4). Only the barangay secretary supplied the operational answers in the available record. The secretary reported a regularly supervised charging area, ten outlets considered sufficient, and two or three staff overseeing the center. The answers do not establish a recorded charging-table theft. Evaluate prevention through controlled access trials and measure staff workload directly.

## Routine operation

| Stage | Required behavior |
| --- | --- |
| Arrival | Place the station beside the help desk with clear access for returning collectors. Waiting households stay nearby in arrival order. Enroll only when a working locker is available. Limit each household to one active locker. Confirm the household identifier with the barangay. |
| Registration | A volunteer uses one shared help-desk phone over the local station network. One present household member enrolls at the cabinet reader for this session. Another present member may enroll instead if the first cannot. Whoever enrolls is the sole routine collector. Direct people unable to enroll to the existing supervised charging area. |
| Deposit | Assign an available locker. Provide two short, staff-replaceable cables per locker, each supporting USB-C, Lightning and Micro-USB. Both phones lie visible side by side. Prompt the collector to check charging on each phone. Omit device count from registration. |
| Start | Sense door closure and confirm the latch has actually caught. Only then show the locker as secured, start the 60-minute timer and display the pickup time. A failed latch gets one retry. After a second failure, prompt the family to take their phones, alert staff, withdraw the locker from assignment and preserve the family's turn. |
| Check | After a fingerprint match, the blue button opens only the assigned locker. The collector may read a message or remove one phone. Confirm locking again on closure and preserve the original timer. |
| Finish | After a match, green opens the assigned locker for final pickup. The collector removes all remaining phones, visually checks the compartment, closes the door and presses green again to confirm it is empty. End the session, confirm fingerprint deletion and clear the active mapping before reuse. A new visit requires fresh enrollment at the back of the line. |
| Time limit | Stop charging after 60 minutes of powered access and notify the help desk. Retain the lock and collector registration. Omit per-locker current sensors and early full-charge notifications. Actual device charge and an empty compartment cannot be inferred from electrical current. |

Use the shared cabinet display, fingerprint reader and two front-panel buttons. Provide Filipino and English prompts and legible labels. Design all six compartments and controls for seated reach. Validate door and cable reach on a full-size mockup. Keep door status visible and distinguish a normal open-door reminder from an unexpected-opening alarm.

## Exceptions and staff access

- After a deliberate unlock, chime and display the locker number if the door stays open for one minute. At two minutes, alert staff once. Keep the assignment. An unexpected opening of a secured locker triggers an immediate staff alert. Preserve the record and identify the affected door.
- If the collector fails a scan and retry, authorized staff verify the person using the barangay's confirmed procedure, select that collector's active registration, then confirm the linked locker. Log the opening. Final pickup still requires the empty-locker confirmation.
- At timeout, staff call out the locker number once if a household is waiting. After another 30 minutes, staff may move the phones only if someone is waiting, secure custody is available and staff can verify the original collector at later handover. Record what staff actually remove, time, locker and custody handover before clearing the assignment. Otherwise retain the locked session.
- Provide a staff-only electronic emergency release for all six doors, requiring the staff PIN and explicit confirmation on the shared phone. A routine assisted pickup opens only the selected session's locker. Record staff overrides. A shared credential by itself cannot identify its individual operator.
- If the help-desk phone disconnects, pause registrations and keep existing pickup operational. An unexpected opening sounds a local alarm and identifies the locker on the cabinet display. Show outstanding alerts when the phone reconnects.

## Power, cabinet and recovery

Pause charging, new sessions and charging timers during a brownout. Keep the controls, reader, display and lock actuation available for pickup on backup power for at least one hour. Resume remaining charging time on restoration and update the pickup time. A power interruption alone must never release a door.

Provide staff-only mechanical opening of one selected compartment without electricity while the others stay secured. Select a latch with both verifiable locking and a documented mechanical override. Verify staff access with the door shut and the cabinet in its intended position. Keep user and service access away from mains components.

Preserve occupied assignments across restart. A manual release during a total outage requires a custody record and staff reconciliation before reassignment. Retain the original design's protected equipment bay, electrical protection, ventilation and thermal protection as engineering requirements. Size protection and power hardware for the revised twelve-port cabinet and validate before use with participants.

## Records and privacy

The reader retains a fingerprint template for the active session. The ESP32 retains the template-slot-to-locker mapping and session state in nonvolatile storage. End-of-session deletion also applies following a documented custody transfer. Omit center-wide fingerprint erasure as a routine closing action. An interrupted deletion must leave the locker unavailable until the station reconciles the record.

Keep a separate, time-limited incident log with a traceable collector reference, locker, timestamps, access events and outcome. Exclude fingerprint material from that log. Access history supports investigation and does not establish who stole a device. Confirm the identifier, authorized reviewers, retention period, incident preservation procedure and collection notice before collecting identifiable field data.

## Build and acceptance

| Check | Evidence to collect |
| --- | --- |
| One-locker build gate | Show two cased phones fit and connect together, check seated reach, distinguish shut from locked, and release the closed locker from the staff side with all power disconnected. |
| Six-locker defense | Demonstrate all six doors and twelve ports. With overlapping household sessions, each enrolled collector opens only their own locker. A fresh scan after final deletion cannot reopen it. |
| Timing and failure handling | Exercise partial pickup, two-step final pickup, open-door and unexpected-open alerts, failed latch, timeout, overdue handover, verified staff pickup and confirmed emergency release. Record observed times and state transitions. |
| Power and communications | Interrupt a running session and confirm the timer resumes with its remaining time. After one hour without mains, verify pickup at each of six occupied lockers. Disconnect the help-desk phone and demonstrate local pickup, alarm and reconnect behavior. Verify assignments survive a full restart. |
| Workload and usability | Run comparable sessions at the supervised table and prototype. Record staff minutes and interventions for registration, monitoring and pickup separately. Observe routine pickup without staff help and report exception trials separately. Test bilingual prompts and the two-phone empty check with first-time users. |
| Reporting | Report observed access outcomes, charge delivered under load, staff time and limitations. A drill cannot estimate the change in real-world theft rates. |

Operational questions remain in [Barangay follow-ups](barangay-follow-ups.md). Select dimensions, components and battery capacity from measurements and the one-locker trial. Agree on drill participants and a comparison protocol before evaluation.

## Design basis

Quezon City University, *RESQCHARGE Survey Responses*, Bahagi II–VII, preliminary questionnaire transcription supplied by the project team. *BantayCharge v2 — Simple Process and Components*, pp. 1–2, initial design supplied by the team. This revision uses RESQCHARGE as the working title.
