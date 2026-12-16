# Product Requirements Document: Handheld / Wearable Tunnel Crack Inspection

Author: **Muhammad Asyraf Bin Omar** · Status: **Draft v2** · Audience: internal (project team and author) · Current phase: **Discover → Define** (see `CLAUDE.md`)

> **How to read this document.** This PRD says *what* we build and *why*. How Claude works on it is in `CLAUDE.md`. The customer's requirements are ambiguous, so every statement here carries one of four labels:
>
> | Label | Meaning | Can a TR be derived from it? |
> |---|---|---|
> | `BR-*` **Confirmed** | The customer said it. Wording kept as given in the register. | Yes |
> | `KIV-*` **Unconfirmed (Keep In View)** | Raised or implied, not confirmed by the customer. | **No** (CLAUDE.md rule 2). Named only as KIV. |
> | `WA-*` **Working assumption** | Our placeholder for an undefined detail of a *confirmed* BR, so work can proceed. Replaced when the customer answers. | Only as a provisional TR, marked `WA-dependent` |
> | `UNVERIFIED` | A number or claim with no customer statement, cited datasheet/paper, or saved measurement behind it. | Never quoted as a result |
>
> `requirements/register.csv` is the source of truth. If this document and the register differ, the register wins. Open questions for the customer are in §17.

---

## 1. Executive Summary

A person carries or wears a lightweight device through a **1 km tunnel in low light**. The device **detects cracks of any form**, **tells them apart from similar damage such as spalling**, **classifies their severity**, **alerts the person live**, and **tags each crack with a position**. A **vision-language model (VLM)** is part of the solution. Results feed a **software platform that monitors the detected cracks**. The device should be **similar in size and weight to an iPhone 13**. Running detection on the device itself is **preferred, not mandatory**.

The size and weight targets (BR-15) are hardware specifications for the whole system, which must be light and holdable. They do not prescribe a product type; §7.1 lists the hardware concepts compared in Develop.

**MVP (P0) goal:** recorded video in, one record per physical crack out (evidence image, proposed severity, position with its source and error), end to end on the chosen device. Distillation, tracking improvements and VLM tuning (P1) come after P0 works.

**Deliverables, in order:**
1. **Business requirements**: what the customer confirmed (`requirements/register.csv`, `BR-*` rows).
2. **Requirement gaps**: the missing details, as questions ready to send to the customer (`requirements/open_questions.md`, mirrored in §17).
3. **Technical requirements**: hardware first, then the software that fits it (`TR-*` rows, `research/`, `decisions/`).
4. **Designs**: hardware (`design/hardware/`), software (`design/software/`) and the interface between them (`design/interfaces.md`).
5. **Supporting reports**: one per double diamond phase (`docs/`), every design choice traced to a requirement.

---

## 2. Mission

**Mission statement:** enable one person to inspect a 1 km tunnel on foot with a handheld device, producing a located and traceable list of cracks with their severity, in low light and without heavy equipment.

**Core principles:**

1. **Requirements before solutions.** Every TR traces to a confirmed BR. Other items are recorded as KIV or as open questions.
2. **Several concepts until G3.** Hardware and software concepts are compared until a decision in `decisions/` selects one.
3. **Honest numbers.** Vendor specs are declared, not measured. Public dataset scores say nothing about this tunnel. Unknown values stay `UNVERIFIED` or empty.
4. **Hardware sets the budget.** Software is chosen to fit the device's sustained memory, power, heat and operator support.
5. **Live alert from the detector.** The live alert (BR-14) never waits for the VLM. The pipeline also runs on recorded video.
6. **Severity is the customer's.** Severity classes stay `proposed` until the customer supplies or approves a scale.
7. **Position with its source.** Every position carries its source and error estimate, or is empty. Areas not covered are reported as not inspected.

---

## 3. Target Users

> Who uses the device and who uses its results has **not been confirmed** (`KIV-03`). The personas below are a **working assumption (`WA-09`)** used only to write user stories. BR-13 confirms a monitoring platform exists, but not who uses it.

### Persona A (assumed): Field inspector, the person who walks
- Walks the tunnel carrying or wearing the device and points it at walls, floor and ceiling (WA-11).
- Needs the device to be light and holdable (BR-15), safe to handle, and simple to operate: start, walk, stop.
- Receives a live crack alert (BR-14). **What they do with an alert is unconfirmed (`KIV-05`).**

### Persona B (assumed): Reviewer / engineer
- Uses the monitoring platform (BR-13) to review cracks, their positions and evidence, and to confirm or correct severity (`severity_source = human`).
- **Who this is and what output they need beyond the platform is unconfirmed (`KIV-03`).**

### Persona C: Project team (us)
- Needs repeatable experiments, traceable requirements, and a pipeline that runs on the same recorded video on a laptop, in Colab and on the device.

---

## 4. Requirements

### 4.1 Confirmed Business Requirements

Digest of `requirements/register.csv` (the register wins if they differ). Source for BR-01 to BR-15: customer (lucas@zapdoslabs.com), 2026-12-16.

| ID | Requirement | Still undefined → question in §17 |
|---|---|---|
| BR-01 | Detect any form of crack | Smallest crack width that counts; crack types; surface material |
| BR-02 | Works in low lighting | Lux level; whether the device may carry its own light |
| BR-03 | Classify crack severity | Severity scale, who owns it, whether it needs width in mm |
| BR-04 | Uses a VLM | Its role: detect, grade, describe or answer questions; on device or not |
| BR-05 | Operates in a tunnel, 1 km long | Cross-section, distance to surface, time allowed. Surfaces: see WA-11 |
| BR-06 | No other occlusion | Customer's statement; confirm on footage |
| BR-07 | There is connection in the tunnel | Type (Wi-Fi / cellular / wired / power), bandwidth, coverage |
| BR-08 | Hardware light enough to carry and wear | Where it is worn or held, shift length. Weight now anchored by BR-15 |
| BR-09 | **Preferred** (not mandatory): detection runs on the edge device | Whether off-device detection is acceptable if alerts stay live |
| BR-10 | No similar-looking objects in the tunnel | **In tension with BR-11**: spalling is present. Ask the customer to restate it |
| BR-11 | Tell cracks apart from similar damage such as spalling | Ignore spalling, or report it as its own class? Other look-alikes? |
| BR-12 | GPS tag on each crack | Accuracy needed; coordinates or distance along the tunnel; see §16 |
| BR-13 | Software platform to monitor detected cracks | Users, hosting, whether the same crack is followed across visits |
| BR-14 | Device alerts the user live | Max delay; sound, vibration or screen; what the user does next |
| BR-15 | Size and weight similar to an iPhone 13 | Tolerance; hard limit or target |

**BR-15 specification.** Reference: iPhone 13, 146.7 × 71.5 × 7.65 mm, 173 g (Apple, declared; https://support.apple.com/en-au/111872). The target applies to the whole carried system, including light, battery and any mount, which must be light and holdable (author, 2026-12-17). Off-device equipment, such as a server reached over the tunnel connection, is not part of the carried system. The tolerance is open (Q-15a), so each concept is reported with its difference from the reference values and none is rejected on an assumed tolerance.

### 4.2 Unconfirmed Business Requirements (KIV)

These must **not** drive design, cost, schema fields or scoring until the author promotes them after customer confirmation (`/requirement`).

| ID | Item | Effect if promoted |
|---|---|---|
| KIV-03 | **Users and outputs:** who walks, who reviews, and what they receive beyond the platform (CSV, PDF report) | Adds report outputs and user roles to the platform design. |
| KIV-04 | **A specific VLM**, or a required VLM role or location | Could require software option A or exclude option C (§7.2), which changes the compute class. |
| KIV-05 | **What the user does on a live alert** (stop, mark, re-scan, continue) | Determines the alert workflow and any on-device marking or re-scan function. |
| KIV-06 | **Tunnel data:** existing footage, a recording date, site access, and graded crack samples | Until available, success criteria define methods but no targets, and severity remains `proposed`. |

### 4.3 Working Assumptions

Each fills an undefined detail of a **confirmed** BR so design can proceed, and is replaced when the linked question is answered. The author must accept each in writing for G2.

| ID | Assumption | For | Question |
|---|---|---|---|
| WA-01 | **Generic tunnel:** a single bore with a path where people normally walk. **Width 2 m** (author, 2026-12-17). Height, and so the distance to the ceiling, is `UNVERIFIED`. | BR-05 | Q-05a–b |
| WA-02 | The device **may carry its own light**. Ambient light is treated as near zero. | BR-02 | Q-02a–b |
| WA-03 | The surface is a concrete or shotcrete lining. Other materials are `UNVERIFIED`. | BR-01 | Q-01c |
| WA-04 | "Any form of crack" means any visible linear discontinuity, whatever its orientation or pattern. The **minimum width is a parameter** (`min_crack_width_mm`, `initial`) until the customer gives one; the author's working value is **2 mm** (2026-12-17). | BR-01 | Q-01a–b |
| WA-05 | Severity uses a **proposed** ordinal scale (§7.3) **based on crack size** (author, 2026-12-17), so it needs width and length in mm and a known scale. Without a scale, `width_mm` and the size-based severity are empty. | BR-03 | Q-03a–c |
| WA-06 | The VLM grades and describes cracks the detector has already found. It does not do per-frame detection. | BR-04 | Q-04a–b |
| WA-07 | Inspection completes with no connection; the tunnel connection is used for sync and upload to the platform. | BR-07, BR-13 | Q-07a–c |
| WA-09 | Personas A and B in §3 | KIV-03 | Q-K3 |
| WA-10 | BR-06 and BR-10 are taken at face value but checked as risks on the first footage. BR-10 is in tension with BR-11. | BR-06, BR-10 | Q-06, Q-10 |
| WA-11 | **Walls, floor and ceiling are all in scope**, wherever the user points the camera. Distance varies and coverage depends on the user. Areas not seen are reported as not inspected. | BR-05 | Q-05c |
| WA-12 | The VLM runs **on the device** (author, 2026-12-17). | BR-04, BR-09 | Q-04b |
| WA-13 | Crack position is given as **map coordinates** with a target error of **±0.5 m** (author, 2026-12-17). The surface (left wall, right wall, ceiling, floor) is determined from the image. | BR-12 | Q-12a–b |
| WA-14 | BR-15 is a **soft target**: a carried system close to the reference is acceptable, and an **off-the-shelf phone** is acceptable (author, 2026-12-17). "Close" has no tolerance yet. | BR-15 | Q-15a, Q-15c |

---

## 5. Scope

### In scope (P0 / MVP)
- Capturing lit video of tunnel surfaces (walls, floor, ceiling; WA-11) with a holdable device that meets BR-15.
- Detecting cracks and distinguishing them from spalling and other look-alikes (BR-01, BR-11).
- Tracking detections across frames into **one record per physical crack**.
- Proposed severity per crack from rules and/or the VLM, with `severity_source` recorded (BR-03, BR-04).
- A live alert to the user, driven by the detector (BR-14).
- A position for each crack with its source and error estimate, or empty (BR-12).
- Exporting crack records and evidence to a monitoring platform (BR-13); coverage reported as inspected / not inspected.
- An evaluation harness that splits by tunnel section (CLAUDE.md rule 8).

### Out of scope until promoted (KIV) or later phases
- ❌ Report formats and user roles beyond the platform (KIV-03).
- ❌ A customer-specified VLM, or VLM Q&A (KIV-04).
- ❌ Alert workflow beyond the alert itself (KIV-05).
- ❌ Matching the same crack across visits, until Q-13b is answered.
- ❌ Distillation, ensemble teachers, VLM fine-tuning: **P1**, after P0 works.
- ❌ Any `src/` code or full training run before G3 passes.

---

## 6. User Stories

> Stories tagged *(WA)* rest on a working assumption.

1. **As the field inspector** *(WA-09)*, I want to start a run with one action and walk at my normal pace, so that the inspection fits in a shift. *Pace and shift length are `UNVERIFIED` (Q-05d, Q-08c).*
2. **As the field inspector**, I want a device of about the size and weight of a phone (BR-15) that I can carry for a full shift (BR-08) and that stays at a safe surface temperature.
3. **As the field inspector**, I want the device to light the surface itself *(WA-02)*, so that low ambient light does not stop the inspection (BR-02).
4. **As the field inspector**, I want to be alerted while I am still near a crack (BR-14). *What I then do is KIV-05.*
5. **As the field inspector**, I want to see which surfaces I have not yet covered *(WA-11)*, so that "not inspected" is not mistaken for "no cracks".
6. **As the reviewer** *(WA-09)*, I want one record per physical crack with an evidence image and a position along the tunnel (BR-12, BR-13).
7. **As the reviewer**, I want cracks and spalling kept apart (BR-11), and each severity to show its source and confidence (BR-03).
8. **As the project team**, I want the pipeline to run on recorded video, so every result can be reproduced on a laptop, in Colab and on the device.

---

## 7. Solution Space (input to Develop)

> **Status: `proposed`.** Nothing here is a decision. Concepts are compared in `/hardware-study` and `/cv-study` and closed only in `decisions/`. Every product spec is *declared* until measured on our unit with our model.

### 7.1 Hardware concept families

Every concept is a single holdable unit. Its whole carried mass and size, light and battery included, are reported against the BR-15 reference values. Designs that split the carried equipment across several units (for example a chest sensor head with a hip pack) exceed BR-15 and are not considered.

| ID | Concept | Compute | Main risks |
|---|---|---|---|
| HC-1 | Existing smartphone with an inspection app | Phone SoC | Camera detail at ceiling distance; built-in light output; sustained performance under heat |
| HC-2 | Smartphone with a clip-on module (light, and optionally a range sensor) | Phone SoC | Added mass and size against BR-15; module power and attachment |
| HC-3 | Custom handheld unit: camera, light, compute and battery in one body | Embedded NPU or GPU module | Heat and battery capacity in a small enclosure; development effort |
| HC-4 | Handheld capture unit with processing on a server over the tunnel connection | Off-device server; minimal on-device detection for alerts | Dependence on BR-07 link quality; BR-09 prefers on-device detection; BR-14 alert delay |

Carry options (in the hand, on a lanyard, or on a clip) apply to each concept and are compared with it for hands-free use, aim at walls and ceiling, and image steadiness. Compute classes to compare: phone SoC, embedded NPU with a small host, embedded GPU module, off-device server. Specifications come from cited datasheets and are then measured.

#### 7.1.1 Optics sizing method (values `UNVERIFIED`)
Crack width, distance, walking speed and lighting are solved **together**, separately for the nearest wall and the highest ceiling (WA-11).

- Ground sample distance: `GSD = d × p / f` (d = distance to surface, p = pixel pitch, f = focal length).
- Detectability: `GSD ≤ min_crack_width_mm × k_detect`; k_detect is **measured**, not assumed.
- Motion blur: `blur_px = v_walk × t_exp / GSD ≤ max_blur_px`, which sets the maximum exposure and so the light needed at distance d.
- Coverage: field of view at distance d with overlap between frames at `fps` and `v_walk`.
- Outcome: a feasible region, or a **documented conflict** sent to the customer. Requirements are never loosened quietly.

Calculator: `uv run python .claude/skills/hardware-study/scripts/optics_budget.py --help`.

### 7.2 Software options

| Option | Description | Status |
|---|---|---|
| A | VLM alone on device, every frame | Unlikely to sustain frame rate on a device of BR-15 size; kept for comparison |
| B | Small detector/segmenter on every frame → tracker → VLM only on each tracked crack's best crop, all on device | Candidate; feasibility depends on the device chosen |
| C | Detector on device; VLM off device over the tunnel connection | Depends on BR-07 details (Q-07) |

In every option the **live alert comes from the detector** and never waits for the VLM (BR-14).

**Pipeline blocks** (modules from G4): capture → frame QC → detect (crack vs spalling) → track → evidence select → severity (rule and/or VLM) → position → export / sync to platform. The same capture interface reads live sensors or recorded video.

**Positioning options (BR-12)** to compare, each mapped onto the surveyed tunnel line: entrance satellite fix + visual-inertial distance; distance markers read by the camera; radio beacons. Drift over 1 km is measured, not assumed.

#### 7.3 Proposed severity scale (`proposed`, CLAUDE.md rule 7)
| Class | Proposed meaning | Basis |
|---|---|---|
| S1 Minor | Fine crack, no visible displacement or seepage | Width below `sev_t1_mm` (`initial`) |
| S2 Moderate | Wider or longer crack, or branching | Width between `sev_t1_mm` and `sev_t2_mm` (`initial`) |
| S3 Severe | Wide crack, visible displacement or seepage | Width above `sev_t2_mm` (`initial`), or a visible sign of damage |
| Unknown | Not enough evidence or no scale | Empty `severity` |

The customer's scale or a standard they nominate replaces this table entirely (Q-03).

### 7.4 Integration plan (hardware × software)

| Step | What is integrated | Gate | Exit evidence |
|---|---|---|---|
| I0 | Register, open questions, WAs accepted | G1 → G2 | Register check passes; blocking questions answered or WAs accepted |
| I1 | Desk feasibility per concept: optics sizing (7.1.1), BR-15 mass/volume budget, positioning error budget; detector speed on laptop/Colab (**not** edge evidence) | G2 → G3 | `research/` comparison files; feasible region or documented conflict |
| I2 | Evaluation unit (approved): detector + VLM candidates on recorded video; sustained FPS, memory, power, surface temperature **measured** over a run as long as a 1 km walk | G3 | `experiments/` logs; hardware then software decision in `decisions/` |
| I3 | Capture prototype in the chosen concept, recording while walking a test corridor | G4 (P0) | Measured blur, exposure and coverage |
| I4 | P0 end to end on device: recorded video in → crack records out, positioned, synced to the platform | G4 (P0) | Evaluation on the frozen test section (§10) |
| I5 | Live alert while walking, measured delay | G4 | Measured alert delay against Q-14a |
| I6 | P1: distillation, tracking, VLM tuning | P1 | Before/after on the same frozen section |

---

## 8. Technical Requirements (proposed)

All `proposed`, solution-neutral where possible. Thresholds are config parameters with `initial` provenance until answered. No TR is derived from a KIV item. All are in the register as `proposed`, where each acceptance test is written with its threshold (`UNVERIFIED` until answered or measured).

| ID | Requirement | Traces to | Acceptance test (method; target `UNVERIFIED`) |
|---|---|---|---|
| TR-01 | Image detail resolves cracks of `min_crack_width_mm` at both the nearest wall and the highest ceiling distance | BR-01, BR-05 (WA-04, WA-11) | Measured GSD and recall on reference cracks of known width at both distances |
| TR-02 | Motion blur at walking speed ≤ `max_blur_px` | BR-01, BR-02 | Measured blur on test-chart recordings while walking |
| TR-03 | Adequate exposure in ambient light ≈ 0 using on-board light | BR-02 (WA-02) | Histogram and SNR in a dark corridor |
| TR-04 | Crack recall and precision per physical crack on the frozen test section ≥ targets | BR-01, BR-06, BR-10 | Single evaluation on the frozen section |
| TR-05 | Each crack record carries severity, confidence and `severity_source` | BR-03 (WA-05) | Schema validation + agreement with human grading |
| TR-06 | `width_mm` only with a known scale; otherwise empty | BR-03 | Unit test + accuracy on reference cracks |
| TR-07 | A VLM grades and describes each tracked crack | BR-04 (WA-06) | VLM output or a logged reason on every crack; agreement with human grading |
| TR-08 | The pipeline runs within the device's **sustained** memory, power and thermal budget for a full 1 km run | BR-08, BR-09 | Measured on the evaluation unit over a full-length run |
| TR-09 | Device size and mass compared with the BR-15 reference, margin reported; skin-contact temperature within a safe limit | BR-08, BR-15 | Measured dimensions and mass of the whole system; surface temperature over a full run |
| TR-10 | Battery lasts ≥ one inspection run plus margin | BR-05, BR-08 | Measured runtime on a full-length run |
| TR-11 | Live alert within `max_alert_delay_s` of a crack entering view, from the detector | BR-14, BR-09 | Measured end-to-end delay; target set when Q-14a is answered |
| TR-12 | Inspection completes with no network; sync uses the tunnel connection when available | BR-07, BR-13 (WA-07) | Run with network off; then a sync test |
| TR-13 | One record per physical crack: duplicate rate ≤ target | BR-01, BR-03 | Measured duplicates on the test section |
| TR-14 | Cracks are distinguished from spalling and other look-alikes | BR-11 | Confusion matrix crack vs spalling vs background on the test section |
| TR-15 | Every crack has a position with `position_source` and `position_error_m`, or an empty position | BR-12 | Position error against surveyed reference points along the tunnel |
| TR-16 | Crack records and evidence reach the monitoring platform and can be reviewed there | BR-13 | End-to-end test from a recorded run to the platform |
| TR-17 | Surfaces not covered in a run are reported as not inspected | BR-01, BR-05 (WA-11) | Coverage map from a test run compared with ground truth |

---

## 9. Technology Stack

**Development:** see `CLAUDE.md` (Environment & Compute).

**Pipeline (from G4, indicative):** Python 3.11; OpenCV for video I/O and frame QC; PyTorch for training; ONNX export → the chosen device's runtime; a quantized VLM runtime supported by that device; schema validation of crack records at write time; configuration in `configs/default.yaml` with provenance tags.

**Not chosen yet:** form factor, device, camera and light, detector, VLM, tracker, positioning method, platform hosting. Decided at G3 through `/hardware-study`, `/cv-study` and `/decide`.

---

## 10. Data & Evaluation

- **Tunnel footage: none yet (KIV-06).** Until it exists: public crack datasets **for training only**; walking tests in an accessible dark corridor (with approval) to measure blur, exposure and range; no performance claim for "this tunnel".
- **Splits:** by contiguous tunnel section; the test section is frozen before tuning and evaluated once (CLAUDE.md rule 8).
- **Ground truth:** physical cracks and spalling annotated per section; width measured on site where possible; position against surveyed points; severity from the customer's scale once given.
- **Metrics:** recall and precision per physical crack; crack vs spalling confusion; duplicate rate; width error; severity agreement per `severity_source`; position error along the tunnel; coverage; alert delay; sustained FPS, memory, power, surface temperature and runtime on device.

---

## 11. Safety, Security & Configuration

- **Worker safety:** skin-contact temperature limit; nothing that snags; light that does not dazzle others. Site safety rules are `UNVERIFIED` (Q-05e).
- **Data:** raw video stays on the device or in `data/raw/`. Who may access footage and whether it may leave the site is `UNVERIFIED` (Q-K6b, Q-07c).
- **Connection and platform:** inspection never needs the network (WA-07). Sync is authenticated and encrypted. Platform hosting is open (Q-13a).
- **Configuration:** every parameter in `configs/default.yaml` with provenance. Never quote an `initial` value as a result.

---

## 12. Interfaces & Data Contract

**Crack Record Contract** (`proposed`, frozen at G3), one row per **physical crack**:

```
crack_id,run_id,first_frame,last_frame,timestamp_ms,det_confidence,severity,severity_confidence,severity_source,width_mm,length_mm,chainage_m,latitude,longitude,position_source,position_error_m,evidence_path,flags
```

- `severity_source` ∈ {`rule`, `classifier`, `vlm`, `human`}. Confidences ∈ [0, 1].
- `position_source` ∈ {`gnss`, `odometry`, `marker`, `beacon`, `manual`}. `chainage_m` is distance along the tunnel from the agreed entrance.
- Unknown `severity`, size or position is the empty string, never `0` or a guess.
- `flags` carries e.g. `rule_vlm_disagree`, `no_scale`, `low_quality_evidence`.
- `crack_id` is unique per run only. Matching the same crack across visits is open (Q-13b). Whether spalling gets its own records is open (Q-11a).

---

## 13. Success Criteria

**P0 success definition:** on recorded tunnel video, end to end on the chosen device, the system outputs one record per physical crack with an evidence image, a proposed severity with its source, and a position with its source and error (or empty), visible on the platform, and is evaluated once on a frozen test section.

**Functional:**
- ✅ Same code path on recorded video and live
- ✅ Every crack record passes schema validation at write time
- ✅ Live alert comes from the detector, not the VLM
- ✅ Every confirmed BR covered by at least one TR with an acceptance test (G3)
- ✅ Sustained device performance measured over a full-length run

**Quantitative targets: not set.** They need customer answers (Q-01a, Q-03, Q-12a, Q-14a, Q-15a) and tunnel footage (KIV-06).

---

## 14. Implementation Phases

| Phase | Goal | Key outputs | Gate |
|---|---|---|---|
| Discover | Customer wording + source for every BR; gaps found | `register.csv`, `open_questions.md`, discovery report | **G1** |
| Define | Questions answered or WAs accepted; solution-neutral TRs | design brief, this PRD | **G2** |
| Develop | ≥3 hardware and ≥3 software concepts compared; hardware then software chosen | `research/`, concept report, `decisions/`; I1–I2 | **G3** |
| Deliver | P0 on the chosen device | `design/`, `src/crack_inspect/`; I3–I5 | **G4** |
| P1 | Distillation, tracking, VLM tuning | I6 | after P0 |

---

## 15. Future Considerations (KIV only, not planned work)

- KIV-03: report formats and user roles beyond the platform.
- KIV-04: a customer-specified VLM or a Q&A role.
- KIV-05: a richer live-alert workflow.

---

## 16. Risks & Known Tensions

Surface these where they apply; only the author settles them, in `decisions/`.

1. **VLM + live + wearable.** VLMs are heavy on memory and power. Compare options A, B and C (§7.2). The live alert must come from the detector and never wait for the VLM.
2. **iPhone 13 size and weight (BR-15) vs the other requirements.** Light, battery, cooling and compute share the volume and mass of one holdable unit. The concepts in §7.1 are compared on how they allocate that budget.
3. **GPS tag vs tunnel (BR-12).** Satellite positioning generally does not work inside a tunnel. Compare entrance fix + visual-inertial distance, distance markers read by the camera, and radio beacons, each mapped onto the surveyed tunnel line. Drift over 1 km is measured.
4. **Ceiling vs thin cracks.** A wide lens loses detail as distance grows. Run the optics method for the nearest wall and the highest ceiling separately.
5. **"Any crack" + walking speed + low light.** Thin cracks need fine detail; low light needs longer exposure, which blurs. Width, distance, speed and lighting are solved together.
6. **Performance vs heat and weight.** A fanless small device can throttle, and surfaces near the skin must stay safe. Compare sustained speed, not peak.
7. **BR-10 vs BR-11.** BR-10 says there are no look-alike objects; BR-11 says spalling must be told apart. Ask the customer to restate BR-10.
8. **User-dependent coverage (WA-11).** The user points the camera, so coverage varies. Unseen areas must be reported as not inspected.
9. **No tunnel footage (KIV-06).** Public datasets may not represent this lining, lighting or blur. Never claim performance on this tunnel without footage.
10. **Severity disagreement.** Rule-based and VLM grades can differ. Disagreements are flagged for human review.
11. **Ensembling vs edge.** Ensembles multiply compute: use them offline as teachers or label helpers (P1).

---

## 17. Open Questions for the Customer

Mirrored in `requirements/open_questions.md` (to be created). **Blocking** = needed for G3; others can be closed with an accepted WA.

| ID | Question | About | Blocking | Replaces |
|---|---|---|---|---|
| Q-01a | What is the smallest crack width that must be found (mm)? | BR-01 | **Yes** | WA-04 |
| Q-01b | Which crack types or patterns matter? | BR-01 | No | WA-04 |
| Q-01c | What is the surface material (cast concrete, shotcrete, segments, masonry, rock)? | BR-01 | **Yes** | WA-03 |
| Q-02a | How dark is the tunnel (lux, or fully dark / some fixed lights)? | BR-02 | No | WA-02 |
| Q-02b | May the device carry its own light? Any limits? | BR-02 | **Yes** | WA-02 |
| Q-03a | Is there a severity scale or standard you use? Who owns it? | BR-03 | **Yes** | WA-05 |
| Q-03b | Does severity need crack width in mm, or is a visual grade enough? | BR-03 | **Yes** | WA-05 |
| Q-03c | Can you share cracks you have already graded? | BR-03 | No | KIV-06 |
| Q-04a | What should the VLM do: detect, grade, describe, or answer questions? | BR-04 | **Yes** | WA-06 |
| Q-04b | Must the VLM run on the device, or may it run on a server over the tunnel connection? | BR-04, BR-07 | **Yes** | WA-06, WA-12 |
| Q-05a | Tunnel shape and size (width, height or diameter)? We currently assume a width of 2 m: please confirm or correct it, and give the height. | BR-05 | **Yes** | WA-01 |
| Q-05b | Where do people walk, and how far is that from the walls and the ceiling? | BR-05 | **Yes** | WA-01 |
| Q-05c | Confirm that walls, floor and ceiling are all in scope | BR-05 | No | WA-11 |
| Q-05d | How long may one 1 km inspection take? Normal walking pace? | BR-05 | No | — |
| Q-05e | Site safety rules affecting the device (lights, batteries, PPE, hazardous area)? | BR-05 | No | — |
| Q-06 | Confirm no cables, pipes, signs or equipment in front of the surfaces | BR-06 | No | WA-10 |
| Q-07a | What connection is there (Wi-Fi, cellular, wired), and is there power along the tunnel? | BR-07 | No | WA-07 |
| Q-07b | Bandwidth, and coverage along the full 1 km? | BR-07 | No | WA-07 |
| Q-07c | May data (video) leave the site? | BR-07 | No | — |
| Q-08b | Should the unit be hand-held only, or may it also be worn on a lanyard or clip? | BR-08 | No | — |
| Q-08c | How long is a shift, and how many runs per shift? | BR-08 | No | — |
| Q-09 | Is off-device detection acceptable if the live alert still arrives in time? | BR-09 | No | — |
| Q-10 | Please restate "no similar-looking objects", given spalling is present (BR-11) | BR-10 | **Yes** | WA-10 |
| Q-11a | Should spalling be ignored, or reported as its own class? | BR-11 | **Yes** | — |
| Q-11b | Are there other look-alikes to separate (joints, stains, cables, markings)? | BR-11 | No | — |
| Q-12a | How accurate must a crack's position be? | BR-12 | **Yes** | WA-13 |
| Q-12b | Coordinates (latitude/longitude) or distance along the tunnel from an entrance? Is there a surveyed tunnel line or chainage markers? | BR-12 | **Yes** | WA-13 |
| Q-13a | Who uses the platform, and where is it hosted (your servers, cloud)? | BR-13 | No | — |
| Q-13b | Should the platform follow the same crack across repeat inspections? | BR-13 | **Yes** | — |
| Q-14a | What is the maximum delay for a live alert? | BR-14 | **Yes** | — |
| Q-14b | Sound, vibration, screen, or a mix? | BR-14 | No | — |
| Q-15a | How close to an iPhone 13 must the size and weight be: a hard limit or a target, and with what tolerance? | BR-15 | **Yes** | WA-14 |
| Q-15c | Is an off-the-shelf phone acceptable, or must it be a dedicated device? | BR-15 | No | WA-14 |
| Q-K3 | Who uses the device and the results, and what should they receive besides the platform? | KIV-03 | No | WA-09 |
| Q-K4 | Do you have a specific VLM in mind? | KIV-04 | No | — |
| Q-K5 | When the user gets an alert, what should they do? | KIV-05 | No | — |
| Q-K6a | Is there footage of this tunnel? If not, when could we record a pilot? | KIV-06 | **Yes (for targets)** | — |
| Q-K6b | Can we access the tunnel, and who may see or keep the footage? | KIV-06 | **Yes (for targets)** | — |

---

## 18. Appendix

**Related documents:**
- `CLAUDE.md`: how Claude works in this repo (rules, gates, commands)
- `requirements/register.csv`: BR / TR / KIV register (source of truth)
- `requirements/open_questions.md`: customer questions (to be created from §17)
- `docs/ai_logs.md`: AI interaction log
- `research/`, `decisions/`: option comparisons and choices (to be created)
