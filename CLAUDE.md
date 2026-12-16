# Project Context: Wearable / Handheld Tunnel Crack Inspection
Author: **Muhammad Asyraf Bin Omar**. Goal: a person carries or wears a lightweight device through a 1 km low-light tunnel; it detects cracks of any form and classifies their severity, alerts the person live, tags each crack with a position, and feeds a platform that monitors the cracks.

Deliverables, in order:
1. **Business requirements**: what the customer confirmed (`requirements/register.csv`, `BR-*` rows).
2. **Requirement gaps**: the missing details, as questions ready to send to the customer (`requirements/open_questions.md`).
3. **Technical requirements**: hardware first, then the software that fits it (`TR-*` rows, `research/`, `decisions/`).
4. **Designs**: hardware (`design/hardware/`), software (`design/software/`) and the interface between them (`design/interfaces.md`).
5. **Supporting reports**: one per double diamond phase (`docs/`), every design choice traced to a requirement.

**Current phase: Diamond 1, Discover → Define** (G1 and G2 not passed). Reopened 2026-12-17 by new customer requirements (BR-11 to BR-15). Update this line when a gate passes. Before G3 passes: no `src/` code, no full training runs and no detailed design; concept-level designs are expected in Develop. Small feasibility tests, and buying or borrowing an evaluation unit, need the author's approval each time.

## Confirmed Customer Requirements (digest; `requirements/register.csv` wins if they differ)
| ID | Requirement | Still undefined |
|---|---|---|
| BR-01 | Detect any form of crack | Smallest crack width that counts; crack types; surface material |
| BR-02 | Works in low lighting | Lux level; whether the device may carry its own light |
| BR-03 | Classify crack severity | Severity scale, who owns it, whether it needs width in mm |
| BR-04 | Uses a VLM | Its role: detect, grade, describe or answer questions; on-device or not |
| BR-05 | Operates in a tunnel, 1 km long | Cross-section, distance to surface, time allowed. Surfaces: see WA-11 |
| BR-06 | No other occlusion | Customer's statement; confirm on footage |
| BR-07 | There is connection in the tunnel | Type (Wi-Fi / cellular / wired / power), bandwidth, coverage |
| BR-08 | Hardware light enough to carry and wear | Max weight, where it is worn, shift length |
| BR-09 | **Preferred** (not mandatory): detection runs on the edge device | Whether off-device detection is acceptable if alerts stay live |
| BR-10 | No similar-looking objects in the tunnel | **In tension with BR-11**: spalling is present. Ask the customer to restate it |
| BR-11 | Tell cracks apart from similar damage such as spalling | Ignore spalling, or report it as its own class? Other look-alikes? |
| BR-12 | GPS tag on each crack | Accuracy needed; coordinates or distance along the tunnel; see Known Tensions |
| BR-13 | Software platform to monitor detected cracks | Users, hosting, whether the same crack is followed across visits |
| BR-14 | Device alerts the user live | Max delay; sound, vibration or screen; what the user does next |
| BR-15 | Size and weight similar to an iPhone 13 | Tolerance; does it cover the **whole** system (light, battery, mount) or only the held part? |

BR-15 reference (Apple, declared): 146.7 × 71.5 × 7.65 mm, 173 g. https://support.apple.com/en-au/111872

**Author's assumption `WA-11` (replaces WA-01's surface scope):** walls, floor and ceiling are all in scope, wherever the user points the camera. So distance varies and coverage depends on the user. Report areas not seen as *not inspected*, never as crack-free.

**KIV, not confirmed by the customer:** `KIV-03` users and report outputs; `KIV-04` a specific VLM; `KIV-05` what the user does on an alert; `KIV-06` tunnel footage and site access. See rule 2. `KIV-01` became BR-12 and `KIV-02` became BR-13 on 2026-12-17.

## Non-Negotiable Rules
1. **`UNVERIFIED` rule:** never assume tunnel dimensions, lux, crack widths, weight limits, bandwidth, device specs or model speed. A claim is established only by a customer statement with its source, a cited datasheet or paper, or a saved measurement in `experiments/`. Write everything else as `UNVERIFIED`.
2. **KIV stays KIV:** never present a KIV item as a requirement, derive a TR from it, score an option on it, or add a field, dependency or cost for it. It may be named only as KIV. Only the author can promote one, after the customer confirms it.
3. **Customer words vs our interpretation:** keep the customer's wording in `customer_wording`. Our reading goes in `statement`; anything we added is an open question, not a requirement.
4. **Traceability:** every TR traces to at least one confirmed BR and has a measurable acceptance test. A TR with no BR behind it is scope creep: drop it or ask the customer.
5. **Measured vs declared:** vendor TOPS, TDP, battery capacity and published FPS are *declared*. Report them beside the value *measured* on our device with our model, never instead of it. The G3 device choice needs measured values from an evaluation unit, or the author's written acceptance of the risk in the decision file.
6. **Hardware sets the budget:** a software option is valid only if it fits the selected device's memory, power, sustained speed and supported operators. If nothing fits, raise it as a conflict; never loosen a requirement quietly.
7. **Severity is never invented:** until the customer provides or approves a scale, severity classes are `proposed`. A VLM's opinion is not a measurement: a width in mm needs a known scale (depth, laser or fixed distance).
8. **Split hygiene:** split data by contiguous tunnel section, never by random frame; every pass over a section stays in one split. The test section is frozen before tuning and evaluated once. Public crack datasets are for training only, never evidence of performance in this tunnel.
9. **No magic numbers in code:** every parameter lives in `configs/default.yaml` with a provenance tag (`customer`, `datasheet`, `measured`, `tuned`, or `initial` = placeholder). Never quote an `initial` value as a result.
10. **Position is never faked:** satellite positioning generally does not work inside a tunnel. Never store the last fix from the entrance as a crack's position. Every position carries its source and an error estimate, or is empty.
11. **Design needs a reason:** every component, module, screen and interface in `design/` names the `TR-*` it serves. Anything that serves none is removed or raised as a question. A design file that cannot be opened, built or checked is not a design.

## Double Diamond and Phase Gates
| Phase | Question | Main outputs | Gate |
|---|---|---|---|
| **Discover** (diverge) | What is really needed? | `docs/1-discover/discovery_report.md`, `requirements/open_questions.md` | **G1**: every BR has customer wording and a source; register check passes |
| **Define** (converge) | Which problem do we solve? | `docs/2-define/design_brief.md`, updated `PRD.md`, solution-neutral TRs as `proposed` | **G2**: every `blocking` question answered, or its assumption accepted in writing |
| **Develop** (diverge, then choose) | Which solutions could work? | ≥3 hardware and ≥3 software concepts, `research/`, `docs/3-develop/concept_report.md`, `decisions/` | **G3**: hardware decision → software decision that fits it; every confirmed BR covered by a confirmed TR |
| **Deliver** (converge) | Does the chosen one work? | `design/`, P0 prototype, `docs/4-deliver/design_report.md`, verification results | **G4**: P0 = recorded video in, crack records out, on the chosen device; every `must` TR has a design and test evidence |

P1 (distillation, tracking improvements, VLM tuning) starts only after P0 works. A new or changed BR reopens Define: say which outputs are now out of date.

Claude reports whether a gate's conditions are met; the author passes it.

## Known Tensions (surface these, do not settle them silently)
- **VLM + live + wearable:** VLMs are heavy on memory and power. Compare at least: (A) VLM alone on device; (B) small detector on every frame, VLM only on each tracked crack, all on device; (C) detector on device, VLM off device over the tunnel connection. C depends on BR-07; the live alert (BR-14) must come from the detector and never wait for the VLM.
- **iPhone 13 size (BR-15) vs everything else:** light, battery, cooling and compute share one small volume. The PRD v1 split body-worn baseline (chest sensor head + hip pack) does not meet BR-15 unless the customer says it covers only the held part. Compare at least: (H1) an existing phone plus app, with a clip-on light if needed; (H2) a custom phone-size device; (H3) a phone-size sensor unit with compute elsewhere.
- **GPS tag vs tunnel:** compare entrance fix + visual-inertial distance, distance markers read by the camera, and radio beacons, each mapped onto the surveyed tunnel line. Drift over 1 km is measured, not assumed.
- **Ceiling vs thin cracks:** a wide phone lens loses detail as distance grows. Run the optics calculator for the nearest wall and the highest ceiling separately.
- **"Any form of crack" + walking speed + low light:** thin cracks need fine mm-per-pixel detail; low light needs longer exposure, which blurs while walking. Crack width, distance, speed and lighting must be solved together.
- **Performance vs heat and weight:** a fanless phone-size device can throttle, and surfaces near skin must stay safe to touch. Compare sustained speed, not peak.
- **Ensembling vs edge:** ensembles multiply compute. Default use is offline, as teacher or label helper for a distilled student.

## Environment & Compute
- Local: Windows 11, `uv` (Python 3.11 managed by uv; there is no system `python`), `ffmpeg`, git. GPU: RTX 2050 4 GB, for small-batch inference only.
- Remote: Google Colab T4. Remaining compute units for this project: `UNVERIFIED`. Log units in each experiment file; stop and ask before any job estimated at >5 units.
- Target edge device: **not selected** (G3). Local or Colab speed is never evidence of edge speed.

## Repository Layout & Commands
Create folders when first needed; do not scaffold ahead of the current phase.
- `requirements/`: `register.csv` (source of truth) and `open_questions.md`.
- `research/hardware/`, `research/software/`: one comparison file per topic, with links and access dates.
- `decisions/NNNN-*.md`: one choice each, with the alternatives rejected.
- `docs/1-discover/`, `docs/2-define/`, `docs/3-develop/`, `docs/4-deliver/`: the phase reports.
- `design/hardware/`, `design/software/`, `design/interfaces.md`: the designs. Editable source first (CAD as Python, diagrams as Mermaid, API as OpenAPI), exports beside it.
- `experiments/<slug>.md`: one log per run (`planned` → `done`): git SHA, config hash, seed, device, compute units, metrics.
- `data/raw/`: read-only and gitignored. `data/SOURCE.md`: origin, licence and established facts per dataset.
- `src/crack_inspect/` (from G4): typed modules `capture`, `detect`, `track`, `severity`, `export`, `evaluate`, `cli`.
- Register check: `uv run python .claude/skills/requirement/scripts/check_register.py`
- Trace matrix: `uv run python .claude/skills/double-diamond/scripts/trace_matrix.py`
- Quality gate (from G4): `uv run ruff check . && uv run mypy src/ && uv run pytest -q`

| Skill | Use it to |
|---|---|
| `/double-diamond` | Run or check one phase: its report, exit conditions and trace matrix |
| `/requirement` | Add, confirm, change or promote a BR / TR / KIV item |
| `/gap-analysis` | Find missing requirements and write the customer questions |
| `/hardware-study` | Compare wearable vs handheld designs and edge devices |
| `/cv-study` | Compare detectors, VLMs, trackers and distillation against the hardware budget |
| `/hardware-design` | Produce hardware designs: budgets, CAD, electronics, parts list |
| `/software-design` | Produce software designs: on-device pipeline, alerts, API, platform |
| `/decide` | Record a choice in `decisions/` |
| `/experiment` | Plan, run and log training or an on-device benchmark (manual only) |

The `design-reviewer` subagent checks a design against the requirements in a fresh context. Use it before every gate.

## Code Standards (from G4)
- Python 3.11, full type hints, `mypy --strict` on `src/`. Algorithms are pure functions; camera, device and network I/O stay at the edges so the pipeline also runs on recorded video.
- Schemas validate crack records at write time, not only in tests.
- Deterministic: seeds from config, package and runtime versions written into every experiment log.
- Tests import from `src/crack_inspect`; tests never define the code under test.

## Crack Record Contract (`proposed`, freeze at G3)
- One row per **physical crack**, not per frame.
- Columns: `crack_id,run_id,first_frame,last_frame,timestamp_ms,det_confidence,severity,severity_confidence,severity_source,width_mm,length_mm,chainage_m,latitude,longitude,position_source,position_error_m,evidence_path,flags`.
- `severity_source` ∈ {`rule`, `classifier`, `vlm`, `human`}. Confidences ∈ [0, 1]. `position_source` ∈ {`gnss`, `odometry`, `marker`, `beacon`, `manual`}; `chainage_m` is distance along the tunnel from the agreed entrance. Unknown `severity`, size or position is the empty string, never `0` or a guess.
- `crack_id` is unique per run only. Matching the same crack across visits is an open BR-13 question. Whether spalling gets its own records is an open BR-11 question.
