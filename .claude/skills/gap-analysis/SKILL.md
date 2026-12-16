---
name: gap-analysis
description: Find missing business requirements and turn them into customer questions, each tied to the technical decision it unlocks. Use for step 2 of the plan, before a customer meeting, after customer answers arrive, or when a technical choice is stuck on an unknown.
argument-hint: "[optional: area to focus on, or the customer's answers]"
---

# Find the requirement gaps

Focus: $ARGUMENTS

Output: `requirements/open_questions.md`. Read `requirements/register.csv` and any existing questions first, and never ask something already answered.

## Steps
1. Walk each area below against the register. Mark it answered (with the BR ID), partly answered or missing.
2. Keep a gap only if two plausible answers would lead to different hardware, software, cost or acceptance tests. Drop the rest.
3. Research before asking. Look up what public standards and inspection guides say about crack width, severity classes and tunnel inspection, so a question can offer concrete options. Cite each source with its access date. A standard is an option to offer, not a requirement, until the customer picks it.
4. Rank each question: `blocking` (no hardware or software choice without it), `important` (changes the design) or `later`.
5. Write each question in plain language a non-technical customer can answer in a sentence, with options or an example. One question per item.
6. For each `blocking` question, propose a working assumption and what breaks if it is wrong. The author accepts it or not.

## Areas to cover
| Area | What to pin down | Decision it unlocks |
|---|---|---|
| Crack definition | Smallest width that matters; hairline included?; surface material; wet, stained or painted areas | Camera, lens, distance, lighting |
| Severity | Existing scale or standard; number of classes; based on width, length, pattern, leakage or location; who signs off | Width measurement, depth sensor, labels, VLM role |
| Cost of errors | Is a missed crack or a false alarm worse; acceptable rate of each; who reviews results | Thresholds, metrics, acceptance test |
| VLM | Why a VLM was asked for; what it must output; must it run on device | Whole architecture |
| Tunnel geometry | Height, width, shape; walls, ceiling, floor or all; closest reachable distance | Number of cameras, lens, form factor |
| Light | Measured lux; may the device carry a light; glare limits for others | Lighting, battery, exposure |
| Connection | What "connection" means; bandwidth, coverage, whether our device may join; internet or local only | On-device vs off-device VLM |
| Wearing it | Max weight; helmet, chest, wrist, backpack or handheld; hands needed free; gloves, helmet, other gear | Form factor, device class |
| Duty cycle | Walking speed; time per inspection; runs per day; charging or battery swap | Battery, heat, compute |
| Live use | What the user does on an alert; display, sound or vibration; longest acceptable delay | Latency target, interface |
| Environment and safety | Temperature, humidity, dust, water; explosive-gas area; site equipment approvals | Enclosure, cooling, certification |
| Crack position (BR-12) | Accuracy needed; is distance along the tunnel acceptable, since satellite signals generally do not reach inside; survey drawing of the tunnel line; may markers or beacons be fixed | Positioning method, sensors, record contract |
| Platform (BR-13) | Who uses it; hosted where; follow the same crack across visits; reports or exports needed; number of users and tunnels | Data model, hosting, crack matching |
| Look-alikes (BR-11) | Is spalling ignored or reported as its own class; cracks inside or beside spalling; other damage seen on site | Label classes, record contract, metrics |
| Size limit (BR-15) | Tolerance on size and weight; whole system or only the held part; may it be an actual phone | Hardware concept |
| Data | Existing photos or footage; permission to record; site visit date; confidentiality | Training and test plan, off-device processing |
| Project | Budget, units needed, deadline, demo conditions, success criteria | Build vs buy, scope |

BR-06 (no occlusion) and BR-10 (no similar-looking objects) are customer statements. Ask for photos or a short video: joints, cables, stains and formwork lines can look like cracks to a model even when a person would not confuse them.

KIV items may be asked about, but never presented to the customer as already agreed.

## Format of `open_questions.md`
A table sorted by rank, then area, followed by a clean numbered list of questions to paste into an email or meeting agenda, without our internal notes.

`| ID | Rank | Question | Why it matters (decision unlocked) | Related BR | Working assumption | Status | Answer + source |`

IDs are `Q-01` onwards and are never reused. Status is `open`, `answered` or `assumed` (the author accepted the assumption).

## When answers arrive
Record the answer and its source, set the status, then apply `/requirement` for each new or changed BR. Finish by stating how many `blocking` questions remain before G2.
