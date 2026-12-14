# RESQCHARGE: An Automated Offline Phone-Charging Locker System for Evacuation Center in Barangay West Fairview, Quezon City

**Capstone proposal draft for team review · Barangay West Fairview, Quezon City**

### Rationale

Residents who leave a phone charging may need to rely on evacuation-center staff to watch it. In the team's five preliminary questionnaires, every respondent agreed that public charging creates a risk of loss or theft. The barangay secretary described a designated, regularly supervised charging area and reported that two or three personnel usually oversee the center. The secretary reported no recorded phone theft and considered the existing ten outlets sufficient. These findings motivate investigation of secure custody and staff workload. They do not establish a local theft rate or a shortage of outlets.

### Objective and research question

Develop and evaluate a station that secures phones while their collectors are away. Can a registered collector retrieve the correct phones independently during a routine session, with less staff time spent on monitoring than at the existing charging table? The evaluation will account for enrollment and exception handling so any reduction in monitoring can be interpreted alongside the work the system adds.

### Proposed system

The team will build six independently locked compartments beside the help desk. Each will accommodate two phones with replaceable multi-tip cables. A volunteer will register one present collector on a shared help-desk phone when a compartment becomes available. The fingerprint reader will hold the template locally for one session. A successful match will open the assigned door. Physical controls and bilingual prompts will support checking a phone and completing pickup without routine staff assistance.

Charging time will begin only after confirmed locking. The station uses AC mains as its primary power source and a solar-charged battery as a secondary charging source during brownouts (rather than direct solar power). If the solar battery drops to 10% remaining (or the safe low-voltage cutoff for the chosen battery), phone charging and timers stop automatically, alerts appear on both the help-desk phone and cabinet LCD, and staff call out active locker numbers so registered collectors can retrieve their phones using the remaining reserve power. At the one-hour limit, power to the phones will stop and the locker will remain secured. The design includes verified pickup on reserve battery, a staff mechanical fallback and documented custody for exceptional handovers. A separate incident record will support authorized review after the active fingerprint registration is deleted. The identifier and retention period require confirmation with the barangay.

### Development and evaluation

1. Validate the physical layout and build one functional compartment. Check phone fit, seated reach, cable clearance, latch confirmation and manual release before buying the remaining locks.
2. Complete the six-locker station. Use one local controller, reader, display and shared help-desk phone across the cabinet. Track component quantities and supplier quotations. Bench-test power and thermal behavior at the intended load before participant trials.
3. Conduct a controlled drill using comparable sessions at the existing table and the RESQCHARGE station. Record staff minutes by task, interventions per session, successful authorized retrievals and outcomes of attempted access to another household's locker. Test assisted pickup, network loss, outages and recovery separately.
4. Demonstrate six working lockers at the defense. Present the design, itemized as-built cost, test conditions, results and limitations. Report the observations even if enrollment or troubleshooting offsets the time saved on monitoring.

### Scope and feasibility

The station supports six households concurrently. Actual peak demand, local procedures and the suitability of the proposed placement require barangay input. A visual empty check depends on the collector, and a session log cannot prove theft. Cost control comes from testing one compartment before replication, sharing the control hardware, and omitting current sensors that the revised workflow no longer needs. Final component prices, project dates and field arrangements remain for the capstone team to confirm.

The [product requirements](PRD.md) define the operating rules and acceptance checks. The [barangay consultation notes](barangay-follow-ups.md) identify questions for review after the PRD.

### Sources

Quezon City University, *RESQCHARGE Survey Responses*, preliminary questionnaire transcription, Bahagi II–VII. Project team, *BantayCharge v2 — Simple Process and Components*, original design reference.
