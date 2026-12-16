# Product Requirements Document: Wearable / Handheld Tunnel Crack Inspection

Author: **Muhammad Asyraf Bin Omar** · Status: **Draft v1 (working baseline)** · Audience: internal (project team and author) · Current phase: **1 → 2** (see `CLAUDE.md`)

> **How to read this document.** The customer's requirements are ambiguous. This PRD keeps four kinds of statement apart and labels every one:
>
> | Label | Meaning | Can a TR be derived from it? |
> |---|---|---|
> | `BR-*` **Confirmed** | The customer said it. Wording is kept as given. | Yes |
> | `KIV-*` **Unconfirmed (Keep In View)** | Asked for or implied, but not confirmed by the customer. | **No** (CLAUDE.md rule 2). Can only be named as KIV. |
> | `WA-*` **Working assumption** | Our placeholder for an undefined detail of a *confirmed* BR, so that design work can proceed. Replaced as soon as the customer answers. | Only as a provisional TR, marked `WA-dependent` |
> | `UNVERIFIED` | A number or claim with no customer statement, cited datasheet/paper, or saved measurement behind it. | Never quoted as a result |
>
> The open questions for the customer are in Section 17. `requirements/register.csv` is the source of truth once it exists. If this document and the register differ, the register wins.

---

## 1. Executive Summary

The product is a lightweight inspection device that a person carries or wears while walking through a **1 km tunnel in low light**. It records the tunnel surface, **detects cracks of any form**, and **classifies their severity**. A **vision-language model (VLM)** is part of the solution. Live detection on the device is **preferred but not mandatory**.

Because the customer's requirements are still ambiguous, this PRD sets out a **working baseline (v1)** for hardware, software and how they fit together. Its purpose is to let research, feasibility tests and planning start now. **The baseline is not a G3 decision.** The G3 hardware and software choices must be recorded in `decisions/` and backed by measured values from an evaluation unit, or by the author's written acceptance of the risk (CLAUDE.md rule 5).

**MVP (P0) goal:** recorded video in, one record per physical crack out (with evidence image and proposed severity), end to end on the chosen edge device. Live alerts while walking and VLM tuning come after P0 works.

---

## 2. Mission

**Mission statement:** let one person cover a 1 km tunnel on foot and come out with a reliable, traceable list of cracks and their severity, without heavy equipment and without depending on good lighting.

**Core principles:**

1. **Requirements before solutions.** Every technical requirement traces to a confirmed BR. Anything else is a KIV item or an open question, not scope.
2. **Honest numbers.** Vendor specs are declared, not measured. Public dataset scores say nothing about this tunnel. Unknown values stay `UNVERIFIED` or empty, never guessed.
3. **Hardware sets the budget.** Software is chosen to fit the device's sustained memory, power, heat and operator support, not its peak or brochure numbers.
4. **Offline-first, live-preferred.** The pipeline must work on recorded video. Running live on the device is an upgrade path (BR-09 is preferred, not mandatory).
5. **Severity is the customer's.** Severity classes stay `proposed` until the customer supplies or approves a scale. A VLM's opinion is never presented as a measurement.

---

## 3. Target Users

> Who uses the device and who uses its results has **not been confirmed** (see `KIV-03`). The personas below are a **working assumption (`WA-09`)** used only to write user stories. They are not requirements.

### Persona A (assumed): Field inspector, the person who walks
- Walks the normal walkway through the tunnel carrying or wearing the device.
- Needs the device to be light, hands-free or one-handed, safe to wear, and simple: start, walk, stop.
- May receive a live crack alert (BR-09, preferred). **What they do with an alert is unconfirmed (`KIV-05`).**

### Persona B (assumed): Reviewer / engineer
- Reviews the crack list and evidence images after the walk and confirms or corrects severity (`severity_source = human`).
- **The output format (CSV, report, review screen) is unconfirmed (`KIV-03`).** The baseline produces only the crack record CSV plus evidence images, as defined in the proposed Crack Record Contract (Section 12).

### Persona C: Project team (us)
- Needs repeatable experiments, traceable requirements, and a pipeline that runs on the same recorded video on a laptop, in Colab and on the edge device.

---

## 4. Requirements

### 4.1 Confirmed Business Requirements

From `CLAUDE.md` (digest). The customer's exact wording and source are still to be recorded in `requirements/register.csv` (Gate G1).

| ID | Requirement (customer) | Still undefined → question in Section 17 |
|---|---|---|
| BR-01 | Detect any form of crack | Smallest crack width that counts; crack types; surface material |
| BR-02 | Works in low lighting | Lux level; whether the device may carry its own light |
| BR-03 | Classify crack severity | Severity scale, who owns it, whether it needs width in mm |
| BR-04 | Uses a VLM | Its role (detect / grade / describe / answer questions); on device or not |
| BR-05 | Operates in a tunnel, 1 km long | Cross-section, distance to surface, which surfaces, time allowed |
| BR-06 | No other occlusion | Customer's statement; to confirm on footage |
| BR-07 | There is connection in the tunnel | Type (Wi-Fi / cellular / wired / power), bandwidth, coverage |
| BR-08 | Hardware light enough to carry and wear | Max weight, where it is worn, shift length |
| BR-09 | **Preferred** (not mandatory): live detection on the edge | Max delay; what the user does with a live alert |
| BR-10 | No similar-looking objects in the tunnel | Customer's statement; to confirm on footage |

### 4.2 Unconfirmed Business Requirements (KIV)

These must **not** drive design, cost, schema fields or scoring until the author promotes them after customer confirmation (`/requirement`).

| ID | Item | Origin | Effect on the baseline if it were promoted |
|---|---|---|---|
| KIV-01 | GPS tag per crack | Raised, not confirmed | Satellite positioning generally does not work inside a tunnel. The real question would be how to locate a crack along the tunnel (e.g. distance from portal). Not in the schema. |
| KIV-02 | Platform to track cracks over time | Raised, not confirmed | Would need stable crack identity across visits plus a backend. Not in scope. |
| KIV-03 | **Users and outputs:** who walks, who reviews, and what deliverable they receive (CSV + images / PDF report / review screen) | Author, 2026-12-16 | A review screen or report generator would add a UI work package. It must not grow into KIV-02. |
| KIV-04 | **VLM specifics:** whether the customer names a specific VLM, requires it on the device, or expects a specific role (grading, description, Q&A) | Author, 2026-12-16 | Could force option A or rule out option C (Section 7.2), changing the hardware class. |
| KIV-05 | **Live behaviour:** maximum alert delay; what the walker does on an alert (stop, mark, re-scan, ignore) | Author, 2026-12-16 | Determines whether live mode needs a display, audio/haptic feedback, or a "re-scan" workflow. |
| KIV-06 | **Tunnel data:** existing footage, a recording date, site access, and crack samples the customer has already graded | Author, 2026-12-16 | Until it exists, success criteria have methods but no targets, and severity remains `proposed`. |

### 4.3 Working Assumptions (v1 baseline only)

Each assumption fills an undefined detail of a **confirmed** BR so that design can proceed. Each is replaced when the linked question is answered. The author must accept each one in writing for G2 (CLAUDE.md G2 rule).

| ID | Assumption | For | Question |
|---|---|---|---|
| WA-01 | **Generic tunnel:** a single bore with a walkway (path where people normally walk) along at least one side. The inspector stays on the walkway. Surfaces in scope are the lining visible from the walkway (side wall and, if the optics allow, the crown). Cross-section and distance to surface are `UNVERIFIED`. | BR-05 | Q-05a–d |
| WA-02 | The device **may carry its own light**. Ambient light is treated as near zero. | BR-02 | Q-02a–b |
| WA-03 | The surface is a concrete or shotcrete lining. Other materials (masonry, segments with joints, rock) are `UNVERIFIED`. | BR-01 | Q-01c |
| WA-04 | "Any form of crack" means any visible linear discontinuity in the lining, whatever its orientation or pattern (longitudinal, transverse, diagonal, map cracking). The **minimum width is a parameter** (`min_crack_width_mm`, provenance `initial`) until the customer gives one. | BR-01 | Q-01a–b |
| WA-05 | Severity uses a **proposed** ordinal scale (Section 7.3). Width in mm is estimated only where a range measurement gives a known scale. Otherwise `width_mm` is empty. | BR-03 | Q-03a–c |
| WA-06 | The VLM grades and describes cracks that the detector has already found. It does not do the per-frame detection. | BR-04 | Q-04a–b, KIV-04 |
| WA-07 | The tunnel connection is used only for non-critical sync and upload. Inspection must complete with no connection. | BR-07 | Q-07a–c |
| WA-08 | The device is worn on the body (chest-mounted sensor head, compute and battery at the waist or back). A handheld variant of the same sensor head is the fallback. | BR-08 | Q-08a–c |
| WA-09 | Personas A and B in Section 3 | KIV-03 | Q-K3 |
| WA-10 | BR-06 and BR-10 are taken at face value (no occlusion, no look-alike objects) but are treated as **risks to check** on the first real footage, not as guarantees. | BR-06, BR-10 | Q-06, Q-10 |

---

## 5. Scope

### In scope (P0 / MVP)
- Capturing lit video of the tunnel lining while walking the walkway, on a body-worn sensor head (WA-08).
- Storing raw video plus per-frame metadata (timestamp, exposure, range to surface) on the device.
- Detecting or segmenting cracks on frames, **on the edge device**, from recorded video (P0) and, where the budget allows, live (BR-09, preferred).
- Tracking detections across frames into **one record per physical crack**.
- Proposed severity per crack from rules and/or the VLM, with `severity_source` recorded.
- Exporting the crack record CSV and evidence images (Section 12).
- An evaluation harness that uses splits by tunnel section (CLAUDE.md rule 8).

### Out of scope until promoted (KIV) or later phases
- ❌ Locating cracks by GPS (KIV-01). Locating them along the tunnel by other means is also not in scope until KIV-01 is promoted.
- ❌ Tracking cracks over time, dashboards, a central platform (KIV-02).
- ❌ Review UI, PDF report generator (KIV-03).
- ❌ Customer-specified VLM, or VLM conversation/Q&A (KIV-04).
- ❌ Alert workflow beyond a basic signal (KIV-05).
- ❌ Distillation, ensemble teachers, VLM fine-tuning: these start in **P1**, after P0 works.
- ❌ Any `src/` code or full training run before G3 passes (CLAUDE.md).

---

## 6. User Stories

> Stories tagged *(WA)* rest on a working assumption and are revised when it is answered.

1. **As the field inspector** *(WA-08, WA-09)*, I want to start a run with one action and walk the tunnel at my normal pace, so that the inspection fits within a shift. *Pace and shift length are `UNVERIFIED` (Q-05d, Q-08c).*
2. **As the field inspector**, I want the device to light the surface itself *(WA-02)*, so that low ambient light does not stop the inspection (BR-02).
3. **As the field inspector**, I want the device to be light and comfortable on my body and never hot where it touches me, so that I can wear it for the whole walk (BR-08).
4. **As the field inspector**, I would like to be told about a crack while I am still near it (BR-09, preferred), so that I can respond on the spot. *How I respond is KIV-05.*
5. **As the reviewer** *(WA-09)*, I want one row per physical crack with an evidence image, so that I am not reviewing the same crack across hundreds of frames.
6. **As the reviewer**, I want each severity to show where it came from (rule, classifier, VLM or human) and its confidence, so that I know what to double-check (BR-03, CLAUDE.md rule 7).
7. **As the project team**, I want the whole pipeline to run on recorded video, so that every result can be reproduced and compared on a laptop, in Colab and on the edge device.
8. **As the project team**, I want every threshold in `configs/default.yaml` with a provenance tag, so that no placeholder is mistaken for a result (CLAUDE.md rule 9).

---

## 7. Working Baseline v1: Architecture

> **Status: `proposed`.** This is the starting point for `/hardware-study` and `/cv-study`. It is not a decision. Every spec quoted for a product is *declared* until measured on our unit with our model.

### 7.1 Hardware baseline (v1)

**Form factor:** a split, body-worn system *(WA-08)*:

| Module | Where worn | Baseline v1 content | Why | Alternatives kept open |
|---|---|---|---|---|
| **Sensor head** | Chest harness or shoulder mount, facing the lining on the walkway side | Global-shutter colour camera + lens chosen with the sizing method in 7.1.1; co-located LED illumination, ideally **strobed in sync with exposure**; single-point laser range sensor aimed at the centre of the frame; IMU | Global shutter and short strobed exposure limit motion blur while walking (low light + walking tension). The range sensor gives a per-frame scale so widths in mm can be estimated (CLAUDE.md rule 7). The IMU helps with blur and frame-quality filtering. | Rolling-shutter camera with continuous light (cheaper, more blur); stereo or depth camera instead of a point range sensor (more weight and power); two cameras for both walls |
| **Compute + storage** | Hip or back pack | Edge AI module with GPU or NPU acceleration, local storage (NVMe/SD) for raw video | Needs to run a detector every frame plus a small VLM on each tracked crack (Option B) | See candidate list below |
| **Power** | Same pack | Swappable battery pack sized to shift length (`UNVERIFIED`, Q-08c) | Heat stays away from the chest; battery can be swapped | Integrated battery in a handheld unit |
| **Feedback** | Wrist or ear | Phone or small display over a local link, or audio/haptic cue | Covers BR-09 alerts. The workflow itself is KIV-05. | No live feedback (offline-only mode) |

**Candidate edge compute families to compare in `research/hardware/`** (no specs quoted here; every figure must come from a cited datasheet and then a measurement):
- NVIDIA Jetson Orin family (GPU, CUDA/TensorRT): **v1 baseline candidate** because its toolchain supports both a CNN detector and quantized small VLMs on one device.
- Raspberry Pi 5–class SBC + Hailo-class NPU accelerator: lighter and cheaper. VLM support on the NPU is `UNVERIFIED`. Likely pushes the design towards Option C.
- Qualcomm/Rockchip-class SoC modules with an NPU: operator support for VLMs is `UNVERIFIED`.
- Smartphone as compute + camera (handheld fallback): sustained thermal performance is `UNVERIFIED`.

#### 7.1.1 Optics sizing method (to be filled with real values)
Crack width, distance, walking speed and lighting must be solved **together**. All symbols are config parameters. Their values are `UNVERIFIED` until answered or measured.

- Ground sample distance on the surface: `GSD = d × p / f` (d = distance to surface, p = pixel pitch, f = focal length).
- Detectability: `GSD ≤ min_crack_width_mm × k_detect`. k_detect is how many pixels a crack needs in our imagery. It is **measured**, not assumed. Sub-pixel cracks can be visible from contrast, but this must be shown on footage.
- Motion blur: `blur_px = v_walk × t_exp / GSD ≤ max_blur_px`. This sets the maximum exposure time. That in turn sets the light power needed at distance d.
- Coverage: field of view at distance d must cover the lining band in scope (WA-01), with overlap between frames at frame rate `fps` and speed `v_walk`.
- Outcome: a feasible region, or a **documented conflict** (CLAUDE.md rule 6), e.g. "the smallest width cannot be resolved at walking speed with an acceptable light". Conflicts go to the customer. Requirements are never loosened quietly.

### 7.2 Software baseline (v1)

**Architecture choice for v1: Option B** (from the Known Tensions in `CLAUDE.md`):

| Option | Description | v1 status |
|---|---|---|
| A | VLM alone on device, every frame | **Rejected for v1**: per-frame VLM cost on a worn device is very unlikely to be sustainable. Revisit only if KIV-04 demands it. |
| **B** | Small detector/segmenter on every frame (or every Nth) → tracker → VLM only on each tracked crack's best evidence crop, **all on device** | **Baseline v1** |
| C | Detector on device; VLM off device over the tunnel connection | **Fallback** if the device cannot host a VLM. Depends on BR-07 details (Q-07) and weakens BR-09. |

**Pipeline (modules as defined in CLAUDE.md, built from G4):**

```
capture ─▶ frame QC ─▶ detect (seg) ─▶ track ─▶ evidence select ─▶ severity ─▶ export
  │           │             │             │             │                 │           │
 video +    drop blurred / per-frame     merge frames  sharpest, best-   rule on      CSV +
 range +    under-exposed  crack masks   into physical  lit crop per      width/length evidence
 IMU log    frames (IMU,   + confidence  crack IDs      crack             + VLM grade  images
            sharpness)                                                    + description
```

- **capture:** reads either the live sensor or recorded video plus metadata through the same interface, so the pipeline also runs on recorded video (CLAUDE.md code standard).
- **frame QC:** rejects frames whose blur or exposure would make detection unreliable. Rejections are logged, because a gap in coverage is a finding too.
- **detect:** a lightweight segmentation model (crack masks, not just boxes), so length and width can be measured. Candidates to compare in `/cv-study`: YOLO-family segmentation models, lightweight U-Net/DeepLab-style crack segmenters. Pre-trained on public crack datasets **for training only** (CLAUDE.md rule 8), then adapted on tunnel footage (KIV-06).
- **track:** associates masks across frames (IoU/motion-based, ByteTrack-style, aided by the IMU) so that one physical crack = one record.
- **evidence select:** chooses the best frame or crop per crack track for the reviewer and the VLM.
- **severity:**
  - *Rule path:* width and length from mask skeleton × per-frame scale from the range sensor → proposed severity class (`severity_source = rule`). Empty `width_mm` when there is no valid range reading.
  - *VLM path (WA-06):* a small, quantized VLM grades the evidence crop against the proposed scale and writes a short description (`severity_source = vlm`). It runs **asynchronously** on the device, so it never blocks per-frame detection. Candidates in `/cv-study`: small open VLMs that can run on the selected device (e.g. ~1–4B parameter class). Fit and speed are `UNVERIFIED` until measured.
  - If the rule and VLM paths disagree, the record is flagged for human review. Neither silently overrides the other.
- **export:** writes the crack record CSV, validated against its schema at write time, plus evidence images.

#### 7.3 Proposed severity scale (v1, `proposed`, rule 7)
| Class | Proposed meaning | Basis |
|---|---|---|
| S1 Minor | Fine crack, no visible displacement or seepage | Width below `sev_t1_mm` (`initial`) |
| S2 Moderate | Wider or longer crack, or branching | Width between `sev_t1_mm` and `sev_t2_mm` (`initial`) |
| S3 Severe | Wide crack, visible displacement, spalling or seepage at the crack | Width above `sev_t2_mm` (`initial`), or VLM/visual sign of damage |
| Unknown | Not enough evidence or no scale | Empty `severity` |

Thresholds are placeholders. The customer's scale or a standard they nominate replaces this table entirely (Q-03).

### 7.4 Integration plan (hardware × software)

Each step needs the author's approval where CLAUDE.md requires it (evaluation units, feasibility tests, compute > 5 Colab units).

| Step | What is integrated | Gate | Exit evidence |
|---|---|---|---|
| I0 | Requirements frozen as far as possible: register, open questions, WAs accepted | G1 → G2 | Register check passes; every blocking question answered or a WA accepted in writing |
| I1 | Desk feasibility: optics sizing (7.1.1) with datasheet values; public-dataset detector speed on laptop/Colab (**not** evidence of edge speed) | G2 → G3 | `research/` comparison files; feasible region or documented conflict |
| I2 | Evaluation unit (approved): detector + VLM candidates run on the device on recorded video; sustained FPS, memory, power and surface temperature **measured** over a run as long as a 1 km walk | G3 | `experiments/` logs; hardware and software decisions in `decisions/` |
| I3 | Sensor head prototype: camera + strobe + range + IMU synchronised, recording to the compute pack while walking a test corridor | G4 (P0) | Synchronised recordings; measured blur and exposure |
| I4 | P0 end to end on device: recorded tunnel video in → crack CSV + evidence out | G4 (P0) | Evaluation on the frozen test section (Section 10) |
| I5 | Live mode: detection + tracking live while walking; VLM asynchronous; alert signal | P1 | Measured alert delay against KIV-05 once confirmed |
| I6 | P1 improvements: distillation from offline teachers/ensembles, tracking improvements, VLM tuning | P1 | Before/after on the same frozen test section |

---

## 8. Technical Requirements (proposed, v1)

All are `proposed`. Thresholds are config parameters with `initial` provenance until answered. TRs marked **WA** depend on a working assumption and are re-checked when it is replaced. No TR is derived from a KIV item.

| ID | Requirement | Traces to | Acceptance test (method; target `UNVERIFIED`) |
|---|---|---|---|
| TR-01 | Image detail on the lining at working distance resolves cracks of `min_crack_width_mm` | BR-01, BR-05 (WA-01, WA-04) | Measured GSD and detection recall on reference cracks of known width at the working distance |
| TR-02 | Motion blur at walking speed ≤ `max_blur_px` | BR-01, BR-02 | Measured blur on test-chart recordings while walking |
| TR-03 | Adequate exposure in ambient light ≈ 0 using on-board light | BR-02 (WA-02) | Histogram and SNR on recordings in a dark corridor; check at the lux level once Q-02a is answered |
| TR-04 | Crack recall and precision per physical crack on the frozen tunnel test section ≥ targets | BR-01, BR-06, BR-10 | Single evaluation on the frozen section (Section 10) |
| TR-05 | Each crack record carries severity, confidence and `severity_source` from the proposed scale | BR-03 (WA-05) | Schema validation + agreement with human grading on the test section |
| TR-06 | `width_mm` is reported only with a valid range reading; otherwise empty | BR-03 | Unit test of the rule + accuracy on reference cracks of known width |
| TR-07 | A VLM grades and describes each tracked crack | BR-04 (WA-06) | Every exported crack has VLM output or a logged reason why not; agreement with human grading reported |
| TR-08 | The full pipeline runs on the edge device within its **sustained** memory, power and thermal budget for a whole 1 km run | BR-08, BR-09 | Measured on the evaluation unit over a full-length recorded run |
| TR-09 | Worn system mass ≤ `max_worn_mass_kg`; skin-contact surface temperature within a safe limit | BR-08 (WA-08) | Weighed; surface temperature measured during a full run |
| TR-10 | Battery lasts ≥ one inspection run plus margin (`shift_length` once known) | BR-05, BR-08 | Measured runtime on a full-length run |
| TR-11 | Live mode: crack signal within `max_alert_delay_s` of the crack entering view | BR-09 (preferred) | Measured end-to-end delay. Target set only when KIV-05 is confirmed |
| TR-12 | Inspection completes with no network; sync uses the tunnel connection when available | BR-07 (WA-07) | Run with network disabled; then a sync test once the connection type is known |
| TR-13 | One record per physical crack: duplicate rate across frames ≤ target | BR-01, BR-03 | Measured duplicates on the test section |

---

## 9. Technology Stack (baseline v1)

**Development:** Windows 11, `uv` with Python 3.11, `ffmpeg`, git. Local GPU (RTX 2050 4 GB) for small-batch inference only. Google Colab T4 for training (remaining units `UNVERIFIED`; stop and ask before any job > 5 units).

**Pipeline (from G4):** Python 3.11, full type hints, `mypy --strict`; OpenCV for video I/O and frame QC; PyTorch for training; ONNX export → device runtime (TensorRT if a Jetson-class device is chosen; the vendor's NPU compiler otherwise); a quantized VLM runtime supported by the chosen device; schema validation of crack records at write time (e.g. pydantic); configuration in `configs/default.yaml` with provenance tags; `ruff`, `mypy`, `pytest`.

**Device side:** the vendor's OS image for the chosen module; camera driver and hardware trigger for strobe sync; local storage for raw video.

**Not chosen yet:** detector architecture, VLM, tracker, edge device, camera and lens. These are decided at G3 through `/cv-study`, `/hardware-study` and `/decide`.

---

## 10. Data & Evaluation

- **Tunnel footage: none yet (KIV-06).** Until it exists: (1) use public crack datasets **for training only**; (2) record walking tests in an accessible dark corridor or similar structure to measure blur, exposure and range (with approval); (3) report no performance claim for "this tunnel".
- **Splits:** by contiguous tunnel section, never by random frame. Every pass over a section stays in one split. The test section is frozen **before** tuning and evaluated **once** (CLAUDE.md rule 8).
- **Ground truth:** physical cracks annotated per section, with width measured on site where possible (reference cracks). Severity labels come from the customer's scale once given.
- **Metrics:** recall and precision per physical crack; duplicate rate; width error where a reference exists; agreement between severity and human grading (per `severity_source`); sustained FPS, memory, power, surface temperature and runtime on the device; alert delay (live mode).
- **Logging:** every run logged in `experiments/<slug>.md` with git SHA, config hash, seed, device, compute units and metrics.

---

## 11. Safety, Security & Configuration

- **Worker safety:** skin-contact temperature limit; no sharp edges or snag points; cable routing that does not catch; light that does not dazzle other people in the tunnel (aim and shielding). Site safety rules for the tunnel are `UNVERIFIED` (Q-05e).
- **Data:** raw video stays on the device or in `data/raw/` (gitignored, read-only). Who may access the footage and whether it may leave the site is `UNVERIFIED` (Q-K6b).
- **Connection:** the device must not need the network to inspect (WA-07). Any sync is authenticated and encrypted. The method depends on the connection type (Q-07a).
- **Configuration:** every parameter in `configs/default.yaml` with provenance (`customer`, `datasheet`, `measured`, `tuned`, `initial`). Never quote an `initial` value as a result.

---

## 12. Interfaces & Data Contract

**Crack Record Contract** (`proposed`, frozen at G3), one row per **physical crack**:

```
crack_id,run_id,first_frame,last_frame,timestamp_ms,det_confidence,severity,severity_confidence,severity_source,width_mm,length_mm,evidence_path,flags
```

- `severity_source` ∈ {`rule`, `classifier`, `vlm`, `human`}. Confidences ∈ [0, 1].
- Unknown `severity`, `width_mm` or `length_mm` is the empty string, never `0` or a guess.
- `flags` carries e.g. `rule_vlm_disagree`, `no_range`, `low_quality_evidence`.
- **No location, GPS or platform fields** while KIV-01 and KIV-02 are unconfirmed. Position along the tunnel can only be inferred from `timestamp_ms` and is not a requirement.
- Output format for people (report, review screen) is KIV-03. Only CSV + evidence images are produced in P0.

---

## 13. Success Criteria

**P0 success definition:** on recorded tunnel video, running end to end on the chosen edge device, the system outputs one record per physical crack with an evidence image and a proposed severity whose source is recorded, and it is evaluated once on a frozen test section.

**Functional:**
- ✅ Pipeline runs on recorded video and (after I5) live from the sensor, through the same code path
- ✅ Every crack record passes schema validation at write time
- ✅ Every confirmed BR is covered by at least one TR with an acceptance test (G3)
- ✅ Sustained (not peak) device performance measured over a full-length run

**Quantitative targets:** **not set.** They need customer answers (Q-01a, Q-03, Q-08a, KIV-05) and tunnel footage (KIV-06). Until then this PRD defines **how** each is measured (Section 10), not the target.

---

## 14. Implementation Phases (mapped to gates)

| Phase | Goal | Key outputs | Gate |
|---|---|---|---|
| 1. Business requirements | Customer wording + source for every BR | `requirements/register.csv` | **G1** |
| 2. Requirement gaps | Questions sent; answers or accepted WAs | `requirements/open_questions.md` (Section 17) | **G2** |
| 3. Technical requirements | Hardware decision (form factor + device), then software that fits it; TRs traced | `research/`, `decisions/`, `TR-*` rows; I1–I2 | **G3** |
| 4. Prototype P0 | Recorded video in → crack records out, on device | `src/crack_inspect/`; I3–I4 | **G4 (P0)** |
| 5. P1 | Live mode, distillation, tracking, VLM tuning | I5–I6 | after P0 |

Claude reports whether a gate's conditions are met. The author passes it.

---

## 15. Future Considerations (KIV only, not planned work)

- KIV-01: locating cracks along the tunnel (not GPS: satellite positioning generally does not work in a tunnel).
- KIV-02: tracking cracks across repeat visits. *v1 risk note: the baseline's per-run `crack_id` would not give identities that match across visits, so KIV-02 would need extra work later.*
- KIV-03: review screen or inspection report.
- KIV-04: a customer-specified VLM or a Q&A role.
- KIV-05: a richer live-alert workflow.

---

## 16. Risks & Known Tensions

1. **VLM + live + wearable.** VLMs are heavy on memory and power. *Mitigation:* Option B (VLM only on tracked cracks, asynchronous). Option C as fallback. Measure sustained performance on an evaluation unit before G3.
2. **"Any crack" + walking speed + low light.** Thin cracks need fine detail; low light needs longer exposure, which blurs. *Mitigation:* strobed light + global shutter + the sizing method in 7.1.1. Raise a conflict if there is no feasible region.
3. **Performance vs heat and weight.** A fanless worn device may throttle; surfaces near the skin must stay safe. *Mitigation:* compute in a hip/back pack away from the chest; compare sustained, not peak.
4. **No tunnel footage (KIV-06).** Public datasets may not represent this lining, lighting or blur. *Mitigation:* collect a pilot recording early; never claim performance on this tunnel without it.
5. **Generic tunnel assumption (WA-01) may be wrong.** Distance to the lining or the walkway layout could break the optics sizing. *Mitigation:* the sizing is parameterised and re-run when Q-05 is answered.
6. **BR-06 / BR-10 statements** (no occlusion, no look-alike objects) may not hold. Cables, joints, stains and markings often look like cracks. *Mitigation:* check on the first footage; keep a false-positive category in evaluation.
7. **Severity disagreement.** A rule-based and a VLM-based grade can differ. *Mitigation:* flag, never override silently; human review sets the final value.
8. **Ensembling vs edge.** Ensembles multiply compute. *Mitigation:* use them offline only, as teachers or label helpers (P1).

---

## 17. Open Questions for the Customer

Mirrored in `requirements/open_questions.md` (to be created in Phase 2). **Blocking** means needed for G3. Others can be closed with an accepted WA.

| ID | Question | About | Blocking | Replaces |
|---|---|---|---|---|
| Q-01a | What is the smallest crack width that must be found (in mm)? | BR-01 | **Yes** | WA-04 |
| Q-01b | Which crack types/patterns matter (longitudinal, transverse, diagonal, map cracking, at joints)? | BR-01 | No | WA-04 |
| Q-01c | What is the lining surface (cast concrete, shotcrete, segments, masonry, bare rock)? | BR-01 | **Yes** | WA-03 |
| Q-02a | How dark is the tunnel (lux, or a description: fully dark / some fixed lights)? | BR-02 | No | WA-02 |
| Q-02b | May the device carry its own light? Any limits (brightness, colour, flashing)? | BR-02 | **Yes** | WA-02 |
| Q-03a | Is there a severity scale you use, or a standard you follow? Who owns it? | BR-03 | **Yes** | WA-05 |
| Q-03b | Does severity need crack width in mm, or is a visual grade enough? | BR-03 | **Yes** | WA-05 |
| Q-03c | Can you share examples of cracks you have already graded? | BR-03 | No | KIV-06 |
| Q-04a | What should the VLM do: detect, grade, describe, or answer questions? | BR-04 | **Yes** | WA-06 |
| Q-04b | Must the VLM run on the worn device, or may it run on a server over the tunnel connection? | BR-04, BR-07 | **Yes** | WA-06 |
| Q-05a | Tunnel shape and size (width, height or diameter)? | BR-05 | **Yes** | WA-01 |
| Q-05b | Where is the walkway and how far is it from the walls and the crown? | BR-05 | **Yes** | WA-01 |
| Q-05c | Which surfaces must be inspected (one wall, both walls, crown, floor)? | BR-05 | **Yes** | WA-01 |
| Q-05d | How long may one inspection of the 1 km take? Normal walking pace? | BR-05 | No | — |
| Q-05e | Site safety rules affecting the device (lights, batteries, PPE, hazardous-area rating)? | BR-05 | No | — |
| Q-06 | Confirm "no occlusion": no cables, pipes, signs or equipment in front of the lining? | BR-06 | No | WA-10 |
| Q-07a | What connection is there (Wi-Fi, cellular, wired) and is there power along the tunnel? | BR-07 | No | WA-07 |
| Q-07b | Bandwidth, and coverage along the full 1 km? | BR-07 | No | WA-07 |
| Q-07c | May data (video) be sent off-site, or must it stay local? | BR-07 | No | — |
| Q-08a | Maximum weight the person can carry or wear? | BR-08 | **Yes** | WA-08 |
| Q-08b | Where should it be worn (chest, head, belt, backpack), or is handheld acceptable? | BR-08 | **Yes** | WA-08 |
| Q-08c | How long is a shift, and how many runs per shift? | BR-08 | No | — |
| Q-09 | If live detection is used, how quickly must an alert arrive? | BR-09 | No | KIV-05 |
| Q-10 | Confirm "no similar-looking objects": no painted lines, joints, cables or stains that look like cracks? | BR-10 | No | WA-10 |
| Q-K3 | Who will use the device and who will use the results? What should they receive (CSV, PDF report, review screen)? | KIV-03 | No | WA-09 |
| Q-K4 | Do you have a specific VLM in mind, or any rule about which one we use? | KIV-04 | No | — |
| Q-K5 | When the walker gets an alert, what should they do (stop, mark, re-scan, continue)? | KIV-05 | No | — |
| Q-K6a | Is there existing footage of this tunnel? If not, when could we record a pilot? | KIV-06 | **Yes (for targets)** | — |
| Q-K6b | Can we access the tunnel, and who may see or keep the footage? | KIV-06 | **Yes (for targets)** | — |
| Q-K1 | Do you need each crack's position in the tunnel? If so, how precise? | KIV-01 | No | — |
| Q-K2 | Do you need to track the same cracks across repeat inspections? | KIV-02 | No | — |

---

## 18. Appendix

**Related documents (this repo):**
- `CLAUDE.md`: project context, non-negotiable rules, phase gates, crack record contract
- `requirements/register.csv`: BR / TR / KIV register (source of truth; to be created)
- `requirements/open_questions.md`: customer questions (to be created from Section 17)
- `research/hardware/`, `research/software/`: option comparisons (to be created)
- `decisions/`: G3 decisions (to be created)

**Change log:**
- 2026-12-16: v1 draft. Replaced an unrelated template PRD. Added KIV-03 to KIV-06 and WA-01 to WA-10 as directed by the author. Working baseline v1 set to body-worn split hardware + Option B software.
