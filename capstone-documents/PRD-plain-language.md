# RESQCHARGE: An Automated Offline Phone-Charging Locker System for Evacuation Center in Barangay West Fairview, Quezon City

**Product requirements in plain language · For barangay staff and capstone reviewers · Draft for review**

## What will families be able to do?

A family can leave up to two phones charging in a locked compartment and return to collect them. One person from the household registers for that visit. Only that person can open the family's locker during normal use. Staff help with registration and problems. Families can check or collect their phones on their own.

The team plans to build six lockers beside the help desk in Barangay West Fairview, Quezon City. All five survey respondents agreed that phones could go missing at a public charging area. The barangay secretary described a charging table that staff already supervise and reported no recorded phone theft. The project will test whether lockers protect access and reduce the time staff spend watching phones.

## What happens during a visit?

1. **Wait for a turn.** Families stay near the station in arrival order. People returning to collect phones can go straight to the locker controls.
2. **Choose one collector.** When a locker is free, a volunteer uses the help-desk phone to start registration. The collector scans a finger at the cabinet. If they cannot register, another household member who is present can register and become the collector. If nobody can register, staff direct the family to the existing supervised charging area.
3. **Plug in and close the door.** Each short locker holds two phones side by side. It has two replaceable cables, each with USB-C, Lightning and Micro-USB tips. Check the charging symbol on each phone. The station shows the pickup time once it confirms that the door has locked. Each household gets up to one hour of charging time.
4. **Press blue to check.** Scan the registered finger and press blue to read a message or take one phone early. Close the door to secure it again. The original timer continues.
5. **Press green for final pickup.** Scan the registered finger and press green to open the door. Remove every phone, check that the locker is empty, close it, and press green again to confirm. Staff do not count phones at registration. A family that returns for another charging session takes a new turn and registers again.

Instructions will appear in Filipino and English. The team will check whether someone seated can reach the controls, doors and cables.

## When would staff step in?

**The door won't lock.** Try closing it once more. If it still fails, take your phones back. Staff take that locker out of service and give your household the next working locker. You keep your turn.

**A door is left open.** After one minute the station chimes. After two minutes it notifies staff. If a locked door opens unexpectedly, staff receive an immediate alert. The station can sound an alarm even if the help-desk phone is disconnected.

**The collector's fingerprint fails at pickup.** Try once more. If it still fails, staff must verify the registered collector before opening the locker linked to that person's registration. The barangay still needs to confirm how it will verify the person.

**The collector is late.** Charging stops at the one-hour limit, and the phones stay locked. If another family is waiting, staff call out the locker number once. After 30 more minutes, staff may transfer the phones only if someone is still waiting, secure storage is available, and staff can verify the collector later. Staff record what they moved and who took custody. Otherwise, the phones stay in the locker.

## What happens during a brownout?

The station runs primarily on wall power (AC mains), with a **solar-charged battery** as a secondary power source instead of direct solar power. If a brownout happens, phones can continue charging from the solar battery until it drops to **10% remaining** (or the safe low-voltage cutoff for the battery type).

At 10%, the station **must not be used anymore for charging**—it automatically stops phone charging, blocks all new registrations, and enters **pickup-only mode**, saving the last 10% of power strictly for the scanner, display, and locks so families can retrieve their phones. It alerts staff on **both** the help-desk phone and the locker cabinet LCD (with a chime). Staff then call out the active locker numbers so registered collectors can scan their finger and pick up their phones. The station stays locked out of service until wall power returns or the solar battery recharges safely past the resume threshold. If wall power returns while a family's phones are still inside, their remaining charging time resumes (for example, 40 minutes left after 20 minutes used). If only the help-desk phone loses its connection, registered collectors can still pick up their phones.

If all power is lost, authorized staff must be able to release one locker while the others stay locked. Staff record any phones they hand over. Occupied lockers keep their assignments when power returns. A separate emergency control lets authorized staff open all six lockers using a staff PIN and confirmation.

## What information is kept?

The reader saves a fingerprint record so it can recognize the collector during that visit. The station deletes that record after final pickup or a documented transfer to staff. A separate incident record links the collector to the locker and records when it was opened. It contains no fingerprint. The barangay still needs to confirm which reference identifies the collector, who may review the record and when to delete it.

## How will we judge the system?

The team will test one locker first, then demonstrate all six working independently. In the drill, two households should be able to use different lockers without opening each other's doors. Reviewers will observe whether collectors can finish routine pickup on their own. They will compare staff time spent registering, watching and assisting families with the time spent at the current charging table. The team will also demonstrate secondary solar-battery power, the 10% charging cutoff with staff alerts, and verified pickup on the remaining reserve power.

For the complete requirements, see the [full PRD](PRD.md). The [barangay follow-ups](barangay-follow-ups.md) cover the exact site, staff procedures and other decisions that need local input.
