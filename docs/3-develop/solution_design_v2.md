# Solution Design v2: Failure-Mode Revision of v1 (Hypothesis)

Status: **`proposed`**. v2 revises `solution_design_v1.md` against its rated failure modes (v1 §4.4), from L = H / C = H down to L = M / C = M. The changes below were discussed with and agreed by the author on 2026-12-18. Everything in v1 that this file does not change still applies. Nothing is locked until G3; Develop still needs ≥3 hardware and ≥3 software concepts.

## 0. Design inputs

v1 §0 applies unchanged (WA-01, WA-04, WA-05, WA-11 to WA-14). The minimum crack width is 2 mm (WA-04): the detection target, the measurement and the severity thresholds start at 2 mm, and narrower cracks are not required.

Author decisions of 2026-12-18 that shape v2:

| ID | Decision |
|---|---|
| D-1 | Keep one phone. Multiple cameras for separate viewpoints are not adopted in v2 because of cost; they go to the customer as a question (§11). |
| D-2 | Inspectors get a recommended pass protocol (two passes), not a compulsory one. The platform reports the approximate coverage each run achieved. |
| D-3 | Both models stay live. The live alert carries the severity, so the inspector can find severe cracks and inspect them on the spot. |
| D-4 | No upload during a run; everything uploads after it. |
| D-5 | Heat is measured in v2, not designed against: each run logs the values needed to decide whether heat management is required. |
| D-6 | Absolute position corrections come from fiducial plates. |
| D-7 | Alerts stay on the phone. A separate alert device is justified only if its cost matches the feature; not in v2. |
| D-8 | The VLM answers two questions: is it a crack, and how severe is it. |
| D-9 | The tilt head gets a yaw axis. |
| D-10 | v2 includes the AI design (inference, training, data flywheel) as change C11, with matching platform screens. |
| D-11 | Inference and P0 training are designed in full; the data flywheel is designed at concept level, marked P1, and depends on access to the site (KIV-06). |
| D-12 | A miss audit is included: reviewers check randomly sampled full-resolution frames for cracks the models did not record. |
| D-13 | Phones download new model sets only when docked; a run uses one model set throughout. |

## 1. Hypothesis statement (changes from v1)

| ID | v2 pick (changes from v1 in bold) | Serves |
|---|---|---|
| H-AI-2 | Segmenter on **full-resolution tiles** of every frame → tracker → live alert from the segmenter → best **sharp** native-resolution crop per tracked crack → (a) width **from an intensity profile across the crack, on a crop rectified to the surface plane with LiDAR depth and the phone's pose**, with **uncertainty**, combined over the track's sharp frames → size-based severity; (b) compact VLM on the phone, live, with **a fixed answer set: crack check (crack, spalling, or a named look-alike) and severity opinion, each tied to evidence in the crop** → **second-stage alert with severity**; **VLM deferred to after the run under heat or queue load**; **segmenter, VLM and prompt versioned as one model set on every record**; **segmenter trained on public data with tunnel-style augmentation (P0); data flywheel from reviewed records and a miss audit (P1)**. | TR-01, TR-04 to TR-08, TR-11, TR-13, TR-14, TR-16 |
| H-HW-2 | iPhone 16 Pro in the chest strap harness with the quick-release clamp; **tilt head with a yaw axis (detents at 0° and ±90°)**; **dedicated LED light on the phone clamp, offset from the lens, with its battery on the harness**; LiDAR as the scale source; **fiducial plates at surveyed positions** for absolute position; **camera exposure, focus and stabilisation locked by the app**; **phone locked to the app during a run**. | TR-01 to TR-03, TR-06, TR-09, TR-15, TR-17, BR-08 |
| H-PL-2 | Supabase (CL-1) as in v1 §9, plus **plate and alignment reference data with an explicit coordinate reference system**, **per-run telemetry**, **estimated coverage per surface**, **evidence checksums**, **schema version on every record** and **face blurring before upload**. | TR-12, TR-15 to TR-17 |

**Proposed contract additions** (PRD §12; author to accept before G3, in addition to the v1 proposals): `width_uncertainty_mm`; `view_incidence_deg`; `camera_pitch_deg`, `camera_roll_deg`, `camera_yaw_deg`; `vlm_class_check` ∈ {`crack`, `spalling`, `construction_joint`, `formwork_line`, `stain`, `cable_shadow`, `other`}; `schema_version`; `evidence_sha256`; `model_set`, `segmenter_version`, `vlm_version`, `prompt_version` (extending v1's `model_version`). New `flags` values: `borderline_severity`, `oblique_view`, `vlm_not_crack`, `vlm_deferred`.

## 2. Changes and the failure modes they address

| # | Change | Failure modes addressed | Effect |
|---|---|---|---|
| C1 | Recommended pass protocol, yaw axis, coverage estimate (§3) | FM-18, FM-19, FM-71, OP-02, OP-12 | Partly: coverage is improved and reported, not made complete |
| C2 | Light and exposure: dedicated offset LED, locked shutter, focus and stabilisation, sharp-frame selection, walking-speed warning | FM-02, FM-09, FM-10, FM-11, FM-12, FM-13, FM-14, FM-17, FM-20, FM-21, FM-38, FM-68, OP-01 | FM-12 and FM-17 partly (shutter limits skew; ISP control depends on the camera API) |
| C3 | Resolution and measurement: full-resolution tiles from camera buffers, profile-based width, surface rectification, track fusion, uncertainty and borderline flag, long-crack joining | FM-15, FM-16, FM-29, FM-30, FM-31, FM-35, FM-36, FM-37, FM-38, FM-39 | FM-29 partly (calibration needs tunnel data, KIV-06); FM-36 needs Q-03a/b |
| C4 | Live compute with telemetry; records written to storage at once; no upload during the run | FM-01, FM-03, FM-04, FM-05, FM-06, FM-40, FM-55, FM-61 | FM-01, FM-04, FM-05, FM-06, FM-40, FM-55 measured, not fixed (D-5) |
| C5 | Positioning with fiducial plates, VIO between them, post-run drift correction, LiDAR offset to the crack | FM-07, FM-44, FM-45, FM-46, FM-47, FM-48, FM-50, FM-51, OP-05, OP-08 | FM-46 and FM-07 partly: plates bound the error, VIO can still lose track between them |
| C6 | Pose on every frame; level check at start; harness size range | OP-06, OP-07, FM-71 | |
| C7 | Phone configuration: locked to the app, Do Not Disturb, dedicated managed phone, pinned OS version | OP-10, OP-11, FM-24, FM-25 | OP-11 partly |
| C8 | VLM fixed answer set: crack check and severity, tied to evidence | FM-27, FM-28, FM-41, FM-42 | FM-27 and FM-28 partly (look-alikes still need tunnel data, KIV-06; Q-11a) |
| C9 | Sync and platform: commit with evidence and checksum, storage check, archive video, face blurring, schema version, background upload with token refresh, monotonic clock, legend, cross-run error | FM-56, FM-58, FM-60, FM-62, FM-63, FM-64, FM-65, FM-72, FM-74 | FM-57 and FM-59 were already covered by v1 §9 |
| C10 | Environment procedure: acclimatise the phone, lens hood, scheduled lens wipe | FM-21, FM-22 | |
| C11 | AI design: on-device inference with VLM deferral and model sets; P0 training with tunnel-style augmentation; miss audit; P1 data flywheel with section splits, shadow evaluation and docked model delivery (§9) | FM-26, FM-27, FM-29, FM-72, FM-75 | Partly. P0 augmentation narrows FM-26 without closing it; the flywheel acts on FM-26, FM-27 and FM-29 only from P1 and only with site recordings (KIV-06). The miss audit makes FM-26 visible from P0. |

**Left open in v2** (in scope, not addressed by a design change):

| Failure mode | Reason |
|---|---|
| FM-26, FM-27 (part), FM-75 (part) | Closing them needs tunnel footage (KIV-06). C11 acts on them only from P1. Until then: a capture pilot and a full-length test with telemetry (§10), each needing the author's approval. |
| FM-53, FM-54 | Alerts stay on the phone (D-7); vibration through the harness and sound in tunnel noise remain accepted risks. |
| OP-03, OP-04 | The inspector's action on an alert is KIV-05 and not designed. v2 also adds a second alert per crack (C4 / §5), which may increase OP-03. |
| FM-32, FM-49 | Merged neighbouring cracks and camera–IMU timing: no change proposed; timing is handled inside ARKit (`UNVERIFIED`). |
| FM-66 | Cloud hosting not allowed: a hosting decision (Q-07c, Q-13a), answered by switching to PA-2. |
| FM-73 | Reviewer capacity depends on who reviews (KIV-03). |

**Re-rate:** FM-08 and FM-34 describe the laser scale option, which v1 did not pick. They are replaced in the v2 failure-mode pass by the LiDAR equivalents (§12).

## 3. Capture: pass protocol and coverage estimate (C1, C6)

**Hardware.** The tilt head gains a yaw axis between the quick-release insert and the yoke, with detents at 0° (forward) and ±90° (sideways), so the camera can face a wall square-on while the inspector walks straight ahead. Pitch (`tiltAngle`) is reduced from v1's −30° to +60° to −30° to +45°, because the LED on the clamp (§4) meets the fixed head above about 50° at yaw 0° (`3D_design/v2/kcl/NOTES.md`). Serves TR-01, TR-17.

**Recommended protocol (not compulsory).**

| Pass | Direction | Yaw | Tilt | Main target |
|---|---|---|---|---|
| 1 | Portal P1 → P2 | 90° to one side | Upward, set so the frame reaches the wall's upper part and the ceiling edge | One wall, part of the ceiling |
| 2 | P2 → P1 | Same detent as pass 1 | Same | The other wall (walking back turns the same detent towards it), part of the ceiling |
| Optional | Either | 0° | Up | Ceiling centre, where the two passes leave a gap |

With the v1 §4.1 example inputs (≈69° field of view, wall 1 m away), each sideways pass covers a band of about 1.4 m of wall per frame; which band depends on the tilt. Wall height, ceiling height and tunnel shape are `UNVERIFIED` (Q-05a), so the protocol states the target bands rather than promising full surfaces. The floor is not a target of the recommended passes. An inspector may use any other pattern; the coverage estimate reports what was achieved.

**Coverage estimate.** For each sharp frame the app projects the camera footprint onto a model of the tunnel cross-section using the recorded pose (pitch, roll, yaw), the camera intrinsics and the position along the tunnel. A patch of surface counts as covered only where the distance and viewing angle would resolve a 2 mm crack (from `min_crack_width_mm` and the §4.1 arithmetic; thresholds `initial`). The cross-section model uses LiDAR measurements of width and height taken during the run where the surfaces are within LiDAR range (range on lining `UNVERIFIED`), and the estimated dimensions (2 m wide, WA-01; height entered at run start) elsewhere. The result is coverage per surface per metre of chainage, labelled as an estimate with the model source used. Serves TR-17.

**Pose and fit.** Pitch, roll and yaw are stored for every frame and with every record. At run start the app checks that the mount is level and that the yaw detent matches the chosen pass; during the run it flags drift of the mount from that pose. The harness has an adjustment range for different body sizes. Serves TR-15, TR-17.

## 4. Light, exposure and measurement (C2, C3)

**Light.** A dedicated LED panel on the phone clamp, so that it turns with the camera in yaw and tilt, offset above the lens so that it shows surface relief, aimed at the target surface and shielded so it does not shine at other workers. It has its own battery on the back of the harness chest strap, with a cable along the strap. Product, output, mass and run time are not chosen (`UNVERIFIED`). Serves TR-02, TR-03; safety (FM-68).

**Camera control.** The app sets a fixed short exposure (`exposure_s`, `initial`; v1 §4.1 suggests 1/2000–1/4000 s at 1.2 m/s), focus fixed at the planned surface distance, and stabilisation off. Image-processing controls (noise reduction, sharpening) are set to the minimum the camera API allows (extent `UNVERIFIED`). Serves TR-01, TR-02, TR-06.

**Sharp frames and walking speed.** Each frame gets a sharpness score; measurement uses only frames above `min_sharpness` (`initial`). Walking speed from VIO is compared with `max_walk_speed_mps` (`initial`, from the blur budget); above it, the phone warns the inspector. Serves TR-02, TR-05.

**Resolution.** The segmenter runs on full-resolution tiles taken from the camera's frame buffers before video encoding, so a 2 mm crack keeps its ≈5.5 px at 1 m (v1 §4.1). The recorded video is a separate, lower-resolution archive. Serves TR-01, TR-04.

**Width.** For each tracked crack:
1. The crop is rectified to the surface plane from LiDAR depth and the pose. Above `max_incidence_deg` (`initial`) the width is left empty and the record is flagged `oblique_view`.
2. Width is measured from an intensity profile fitted across the crack, not by counting mask pixels.
3. Measurements from the track's sharp frames are combined into one value with `width_uncertainty_mm`.
4. If the width is within its uncertainty of a severity threshold, the record is flagged `borderline_severity`; the class is not changed.
5. A crack longer than the field of view is joined along the track using VIO, so length is not truncated.

Which width counts (maximum or mean along the crack) is a customer definition (Q-03a, Q-03b). v2 uses the maximum as a working assumption for the author to accept. Serves TR-05, TR-06, TR-13.

## 5. Live models, alert and telemetry (C4, C8)

**Two-stage live alert** (TR-11):
1. The segmenter raises the alert (vibration and sound) when a crack track starts, as in v1.
2. When the track's best crop is chosen (after the crack leaves the view), the size-rule severity and the VLM's answers are computed, and a second alert with the severity follows. A distinct pattern marks a proposed S3 or a VLM "not a crack" answer. The screen shows the latest severity for an inspector who stops to inspect.

The delay of stage 2 is the time until the crack leaves the view plus the VLM's latency (`UNVERIFIED`). The inspector's action on either alert stays KIV-05.

**VLM answer set** (TR-07, TR-14). The VLM returns JSON with:
- `class_check`: `crack`, `spalling`, `construction_joint`, `formwork_line`, `stain`, `cable_shadow` or `other`;
- `severity_opinion`: S1 to S3 (proposed classes) or empty;
- `evidence`: for each answer, the visible feature in the crop it rests on, chosen from a fixed list (e.g. visible gap, straight edge, regular spacing, discoloration without gap);
- `confidence` per answer.

Free-text description is kept short and shown as opinion. The size rule remains the primary grade (WA-05, rule 7); the VLM's severity is an opinion beside it.

**Records and uploads.** Each record and its crops are written to phone storage when created. Nothing uploads during the run (D-4).

**Telemetry** (D-5; TR-08, TR-10; rule 5). Per run, sampled through the run: phone thermal state, battery level, segmenter frames per second, frames dropped, VLM latency per crack and VLM queue length, LED battery level where readable. These are measured values for the G3 device decision and show whether heat management is needed.

## 6. Positioning with fiducial plates (C5)

**Site set-up (once).** Plates with a printed fiducial pattern are fixed to the lining at known chainages, on both walls at a set height, so that both recommended passes see them. A surveyor measures each plate's coordinates and the tunnel centreline. The platform stores them with an explicit coordinate reference system. Plate spacing is set from the drift test in §10 (`UNVERIFIED`). Plates at both portals are the start and end points. Serves TR-15.

**During a run.**
- The app starts a run only after detecting the start-portal plate, and ends it at the end-portal plate (OP-08).
- Between plates, position comes from visual-inertial odometry (ARKit: camera, IMU, LiDAR depth). Heading comes from VIO, not the magnetometer (FM-48).
- When a plate is in view, the app computes the phone's pose relative to it from the plate's known size, checked against LiDAR depth, which gives an absolute position.
- A crack's position is the camera's position plus the LiDAR-measured offset along the viewing ray, not the inspector's position (FM-50).

**After the run.** Drift found at each plate is distributed back over the stretch since the previous plate; crack positions are corrected and each carries an error that grows with distance from the nearest plate. On the return pass, the same plates are seen again, which checks the correction. Records with no valid position (tracking lost and no plate to recover from) keep an empty position (rule 10).

ARKit's own local 3D map is not stored in v2; saving it to relocalise on later runs is a P1 option.

## 7. Phone configuration and environment (C7, C10)

- A dedicated phone, managed by the organisation, with the OS version pinned after validation and one phone model per fleet (FM-24, FM-25).
- During a run the phone is locked to the app with Guided Access and Do Not Disturb; the run screen shows only run state, the last alert and its severity (OP-10, OP-11).
- Before entry the phone acclimatises to tunnel temperature to avoid lens fog; a lens hood is fitted; the lens is wiped at each portal (FM-21, FM-22).

## 8. Sync and platform (C9)

v1 §9 applies, with these additions:

| Component | Change | Serves |
|---|---|---|
| Uploader | Starts after the run; runs as a background transfer with token refresh; a record is committed only with its evidence and a matching SHA-256 | TR-12, TR-16 |
| Pre-run check | Free storage checked against the planned run length before start | TR-12 |
| On-phone processing | Faces blurred in evidence and archive video before upload | Q-07c |
| Ordering | Records ordered by a monotonic run clock and chainage, not the phone's wall clock | TR-16 |
| Archive | Low-resolution run video kept with all candidate crops, so runs can be reprocessed | TR-04 |
| `schema_version` | On every record; ingest rejects unknown versions with a logged reason | TR-16 |
| `plates`, `alignment` tables | Surveyed plate positions and centreline with their coordinate reference system | TR-15 |
| `run_telemetry` table | §5 telemetry per run | TR-08, TR-10 |
| `coverage_estimates` table | Estimated coverage per surface per metre with its model source | TR-17 |
| Map legend and cross-run view | Circles labelled as position error, not confidence; differences between runs inside the combined error are not shown as change | TR-15 |
| `audit_frames` table and storage | Full-resolution audit frames per run, reviewer marks and links to records (§9.3) | TR-04 |
| `labels` table | Labels from review and the miss audit with `label_source`, kept apart from model predictions (§9.3) | TR-05, TR-14 |
| `model_sets` registry (P1 use) | Model sets with versions, dataset snapshot, gate result and status (current, previous, candidate); the phone reads it when docked | TR-16 |
| `datasets`, `evaluations` (P1) | Dataset snapshot manifests with splits by section; shadow and gate results per candidate | TR-04 |

## 9. AI design: inference, training and data flywheel (C11)

This section states how the two models run on the phone (P0), how they are trained before any tunnel data exists (P0), and how reviewed records train later versions (P1). PRD §5 places VLM fine-tuning, distillation and tracking improvements in P1, after P0 works; the flywheel in §9.3 is therefore a concept and starts only when recordings from the site exist (KIV-06). No full training run takes place before G3; small feasibility tests need the author's approval each time. Model names stay candidates (`research/ai_design.md` §5); none is chosen here (KIV-04 names no model, and the G3 choice needs values measured on the phone, rule 5).

### 9.1 Inference on the phone (P0)

| Step | Input | Output | Runs | Serves |
|---|---|---|---|---|
| 1. Capture | Camera buffers at full resolution, pose, LiDAR depth | Frame with pose and depth | Every frame | TR-01, TR-15 |
| 2. Sharpness | Frame | Sharpness score; frame marked usable above `min_sharpness` | Every frame | TR-02 |
| 3. Tiling | Usable frame | Full-resolution tiles (`tile_px`, `tile_overlap_px`, `initial`) | Every usable frame | TR-01 |
| 4. Segmenter | Tiles | Masks for crack and spalling, with confidence | As often as the budget allows; achieved rate logged as telemetry | TR-04, TR-14 |
| 5. Tracker | Masks, VIO pose | One track per physical crack | Every segmented frame | TR-13 |
| 6. Stage-1 alert | New track | Vibration and sound | On track start | TR-11 |
| 7. Best crop | Track's frames | Sharpest crop with the lowest view angle | When the track ends | TR-05 |
| 8. Measurement | Crop, depth, pose | Width ± uncertainty, length, rule severity (§4) | Per track | TR-05, TR-06 |
| 9. VLM | Crop | JSON answer set (§5) | Per track, from a queue | TR-07, TR-14 |
| 10. Stage-2 alert and record | Steps 8 and 9 | Severity alert; record written to storage | Per track | TR-11, TR-16 |

**Runtime and scheduling.** Both models run as Core ML models on the phone. The segmenter has priority over the VLM. The VLM works through a queue in track order. When the queue exceeds `vlm_queue_max` or the phone reports a thermal state of serious or worse (both `initial`), the VLM step is deferred: the record is written with the rule severity, flagged `vlm_deferred`, and the VLM processes it on the phone after the run, while the phone is docked and before upload. Every record therefore still carries a VLM answer or a logged reason (TR-07), and the VLM stays on the device (WA-12). A deferred record has no stage-2 VLM alert; the rule severity alert still follows.

**Decoding.** The VLM uses greedy decoding with output constrained to the JSON schema of §5. Invalid output is retried once, then logged as a reason.

**Quantisation and memory.** The weight precision of each model is chosen by measurement on the iPhone 16 Pro: recall on reference cracks of 2 mm and above, latency, memory and sustained thermal behaviour (§10). Both models must be resident at once; their combined memory is `UNVERIFIED` until measured.

**Versions.** Segmenter, VLM and prompt are released together as a *model set* (for example M-0.2). Every record carries `model_set`, `segmenter_version`, `vlm_version`, `prompt_version` and the config hash, so that any record can be traced to the exact models and parameters that produced it.

### 9.2 Training before tunnel data (P0)

**Segmenter.**
- Data: public crack and spalling datasets with pixel masks, and look-alike classes where a dataset labels them. Each dataset is recorded in `data/SOURCE.md` with its origin and licence. These data are for training only and are never evidence of performance in this tunnel (rule 8).
- Classes: crack, spalling, other (background and look-alikes).
- Pixel scale: training images are rescaled so that a 2 mm crack spans the pixel width expected at the planned working distances (about 5.5 px at 1 m, v1 §4.1), since public images are taken at other distances.
- Augmentation imitating tunnel capture, each with parameters marked `initial`:

| Augmentation | Imitates | Failure mode |
|---|---|---|
| Radial light falloff and vignetting from an off-axis source | LED light (§4) | FM-18, FM-20 |
| Motion blur within the blur budget | Walking (§4) | FM-14 |
| Sensor noise at high gain | Short exposure in the dark | FM-10 |
| Video and image compression | Encoder and storage | FM-16 |
| Sharpening and noise-reduction artefacts | Phone image processing | FM-17 |
| Perspective warp up to `max_incidence_deg` | Oblique views | FM-19 |
| Specular hotspots | Wet lining | FM-21 |

- Metrics: recall and precision per physical crack (TR-04) and crack/spalling separation (TR-14); mask overlap is secondary.
- Compute: Colab T4. Each run is logged in `experiments/` with git SHA, config hash, seed, compute units and metrics; any job estimated above 5 units needs the author's approval first.
- Export: conversion to Core ML is checked by comparing the converted and original model outputs on a fixed set of images; unsupported operators are reported before a model is accepted.

**VLM.** No fine-tuning in P0. The prompt, the JSON schema, the evidence list (§5) and any example crops are versioned configuration with provenance tags. The VLM's confidence values are reported as given and are uncalibrated.

**Limit.** These steps narrow the gap to tunnel images (FM-26) but cannot close it; only recordings from the site can show the size of the gap.

### 9.3 Data flywheel (P1; starts when site recordings exist, KIV-06)

```mermaid
flowchart LR
    A[Run on the phone<br/>model set fixed for the run] --> B[Upload after the run<br/>records, crops, audit frames, archive video]
    B --> C[Review queue<br/>strata + random sample]
    B --> D[Miss audit<br/>random full-resolution frames]
    C --> E[(Labels<br/>label_source = human or gauge)]
    D --> E
    E --> F[Dataset snapshot<br/>splits by tunnel section]
    F --> G[Training<br/>segmenter fine-tune, VLM LoRA]
    G --> H[Shadow evaluation<br/>archived runs, validation sections]
    H --> I{Release gate}
    I -- passes --> J[Model registry]
    I -- fails --> G
    J --> K[Phone downloads when docked]
    K --> A
```

| Step | What happens | Rule or requirement |
|---|---|---|
| Labels | Reviewer actions (confirm, reclassify, correct severity, gauge width) become labels with `label_source` ∈ {`human`, `gauge`}, the reviewer and the time. "Cannot judge" produces no label. Model and VLM outputs are stored as predictions beside the labels and never become labels. | Rule 7 |
| Selection | The review queue strata (disagreement, low confidence, borderline, oblique, VLM "not a crack", no scale, proposed S3) pick informative records. A random sample stratum (`review_random_fraction`, `initial`) keeps figures unbiased, because flagged records alone are not representative. | TR-05, TR-14 |
| Miss audit | The phone saves full-resolution frames at random times fixed before the run (`audit_frames_per_run`, `initial`), independent of detections. A reviewer marks every crack visible in each audit frame and links each mark to an existing record where one exists. Unlinked marks are misses. This gives a recall estimate per run and, in P1, labels for cracks the segmenter did not find. The audit runs from P0, because it measures recall even before any retraining. | TR-04 (FM-26) |
| Hard negatives | Records reviewers reclassify as joints, formwork lines, stains or cable shadows become negative examples. | TR-14 (FM-27) |
| Width correction | Gauge readings against measured widths give a bias correction per scale source and distance band, with provenance `tuned`. Severity thresholds are never learned; they remain the customer's scale. | TR-06, rule 7 |
| Confidence calibration | Segmenter confidence is calibrated against labels per distance band and frame region. | TR-04 (FM-29) |
| Dataset snapshot | Each training set is a versioned snapshot (`dataset_version`) listing its records, labels and splits. | Rule 9 |
| Splits | The 1 km route is divided into contiguous chainage sections, assigned to train, validation and test before any labels are used. Every run and pass over a section stays in that section's split. The test section is frozen; its records are reviewed but never enter training. Public data enter training only. | Rule 8 |
| Training | Segmenter fine-tuning on train sections plus public data; VLM LoRA on reviewed crops; distillation is optional. Compute as in §9.2. | PRD §5 (P1) |
| Shadow evaluation | A candidate model set runs offline (server or Colab) on archived runs and audit frames of the validation sections and is compared with the current set on the same inputs. Speed, memory and heat are measured separately on an evaluation phone. A candidate never runs on inspection phones before it passes the gate. | Rule 5, FM-75 |
| Release gate | The candidate replaces the current set only if it is no worse on the validation sections in per-crack recall and precision, crack/spalling separation and agreement with reviewers, and if it fits the phone's measured budget. Gate margins are `initial`. Use of the test section in the gate is an open tension (§12). | TR-04, TR-08, TR-14 |
| Delivery | Approved model sets sit in a model registry on the platform. The phone downloads a new set only when docked and charging (D-13). A run uses one model set from start to end; the previous set is kept for rollback. | TR-16 |
| Monitoring | The Health screen breaks agreement, flags and audit results down by model set. Cross-run comparison shows the model set of each record, so that a change of model is not read as a change in the tunnel (FM-72). | TR-05, TR-15 |

**What the flywheel cannot do.** It does not start without access to the site (KIV-06). It learns this tunnel; how well a model transfers to other tunnels is unknown. Reviewer capacity limits how many labels it receives (FM-73, KIV-03). Its figures on the platform are monitoring figures; a performance claim needs the frozen test section (rule 8).

## 10. Falsification tests for v2 (each needs the author's approval)

| Test | Disproves if | Switch to |
|---|---|---|
| Dark-corridor walk with the LED and locked exposure | Blur above `max_blur_px` or exposure too dark at `exposure_s` | Brighter light; slower walking limit |
| VIO drift walk over a measured length, with plates | Drift needs plates closer than the site can accept | Beacons as primary; more passes |
| LiDAR range and width accuracy on cracks of known width ≥ 2 mm, at wall and ceiling distances | Width error larger than the threshold spacing, or ceiling out of range | Width empty with `no_scale` beyond range; another scale source |
| Coverage estimate against surveyed test markers on the lining | Estimate marks unseen markers as covered | Revise the cross-section model or the resolvability limit |
| Full-length run with both models live and telemetry | Throttling, dropped frames or battery below one run | Heat management in v3 (D-5) |
| Two-stage alert latency | Stage 2 arrives after the inspector has moved on | Show severity on the run screen only |
| VLM answer set vs human review, offline | Crack check adds nothing over the segmenter | VLM severity opinion only |
| Core ML conversion and quantisation of candidate models on the iPhone 16 Pro | Converted outputs differ from the originals, recall on 2 mm reference cracks falls, or both models do not fit memory together | Smaller VLM, higher precision, or VLM after the run only |
| Augmentation value: segmenter with and without tunnel-style augmentation, compared on dark-corridor recordings of reference cracks | No gain from augmentation | Plain public-data training; earlier capture pilot |
| Miss audit sample size: recall estimate from audit frames on a corridor run with known reference cracks | Uncertainty too wide at a feasible number of frames per run | Pool audits across runs; more frames per run |

## 11. Customer questions raised by v2 (for `/gap-analysis`)

- Is a second camera or phone for separate viewpoints acceptable, given its cost (D-1)?
- May fiducial plates be fixed to the lining, and can their positions and the tunnel centreline be surveyed (extends Q-12b)?
- Is a two-pass walk acceptable in the time available for an inspection?
- Is a body-worn LED light permitted on site (extends Q-05e)?
- May evidence images, audit frames and run video leave the site to train models, and may models trained on them be used on other tunnels (extends Q-07c)?

## 12. Tensions and v2 failure modes to rate

**Tensions** (PRD §16; decided only by the author):
- BR-15 / WA-14: the LED panel and its battery add mass to a design whose phone alone is already 26 g over the reference.
- BR-05: two passes double the walking distance per inspection.
- TR-15: ±0.5 m depends on plate spacing, which depends on site approval and an unmeasured drift rate.
- TR-11: a second alert per crack may add to alert fatigue (OP-04).
- Rule 8 and model releases: the frozen test section is evaluated once, while the flywheel releases model sets repeatedly. Options: (a) freeze a new test section for each release; (b) gate releases on validation sections and evaluate the frozen test section only at G4 and at stated milestones. Option (a) uses up sections of a 1 km route quickly. Open for the author.
- PRD §5 and the flywheel: P1 starts after P0 works, while the miss audit and labels accumulate from the first site runs.
- FM-73 and C11: the miss audit and the random review sample add reviewer work (KIV-03).

**Candidate failure modes introduced by v2**, to be rated in a v2 failure-mode pass after the designs below exist: plates dirty, covered or missing; LED battery runs out mid-run; LED heat next to the phone; yaw detent slips; pass protocol skipped (it is a recommendation); side-facing view gives VIO fast-moving, close-up features; LiDAR out of range at the ceiling (replaces FM-08 and FM-34); coverage model wrong for a non-rectangular cross-section; stage-2 alert confuses the inspector; reviewers confirm records without checking them; labels drift between reviewers; selection bias from training mostly on flagged records; the model learns one tunnel and fails in another; a model update changes severity counts between visits; VLM deferral leaves many records without a live severity on a hot day; audit frames happen to miss the stretches where cracks are.

## 13. Hardware design (3D)

The v2 parts were added to a copy of the v1 KCL project in `3D_design/v2/kcl/` (Zoo Design Studio, KCL 3.0); `NOTES.md` there lists each part, its dimensions and the clearances checked by hand. The author built the assembly in Zoo on 2026-12-18 and rendered the views below from that source. The clearances in `NOTES.md` were computed by hand and have not been measured in the model. All dimensions are `initial`; product choices for the LED, its battery and the plate material are open (`UNVERIFIED`).

| Part (file) | Change from v1 | Serves |
|---|---|---|
| Yaw swivel (`yaw_swivel.kcl`) | New vertical-axis joint between the quick-release insert and the tilt yoke; spring plunger for detents at 0° and ±90°. Moves the head 40 mm forward of the harness. | TR-01, TR-17 (C1, C6) |
| Tilt head (`assembly.kcl`) | Every head part now turns about the yaw axis; tilt limited to −30° to +45° by an assertion. The assembly is shown at yaw −90° (camera toward the right wall) and tilt 15°. | TR-01, TR-17 |
| LED light (`led_light.kcl`) | Panel on an arm from the clamp, above the camera island; follows yaw and tilt. | TR-02, TR-03 (C2) |
| LED battery (`led_battery.kcl`) | Case on the back of the chest strap, away from the buckles. | TR-02, TR-03 |
| Lens hood (`lens_hood.kcl`) | Collar around the camera island to cut stray light from the LED and head torches. | TR-02, TR-03 (C2) |
| Fiducial plate (`fiducial_plate.kcl`) | 200 × 200 × 3 mm plate with an 8 × 8 cell code (illustrative pattern), shown on a wall 1 m to the right. | TR-15 (C5) |

Harness size range (§7) is not modelled; the mannequin and harness are unchanged from v1.

The views show the assembly at yaw −90° (camera toward the wall on the inspector's right) and tilt 15°. Because the clamp sits ahead of the yaw axis, turning the head to the side moves the phone about 60 mm toward the camera side of the harness panel (front view). The camera island with its hood and the LED above it face the wall (side view). The LED battery sits on the back of the chest strap between the strap junctions (back view). The plate view shows the fiducial plate on the wall the camera faces, 1 m to the side and 1.5 m ahead.

**Front view (yaw −90°, tilt 15°)**

![v2 front view](../../3D_design/v2/frontview.png)

**Side view, from the wall the camera faces**

![v2 side view](../../3D_design/v2/sideview.png)

**Back view: LED battery on the chest strap**

![v2 back view](../../3D_design/v2/backview.png)

**Fiducial plate on the wall, with the wearer**

![v2 fiducial plate view](../../3D_design/v2/fiducial_plate.png)

## 14. Platform UI

The v1 screens were extended in `UI_design/v2/` (serve that folder with `uv run python -m http.server 8001`; see its `README.md`). Every value comes from `UI_design/v2/demo_data.js`: 4 runs, 29 records, 18 audit frames and 3 model sets, all illustrative, with widths from 2.2 mm (WA-04) and rule thresholds S1 below 4 mm and S2 below 8 mm (`initial`). The demo derives the new flags: `borderline_severity` when a threshold lies within the width uncertainty, `oblique_view` when the view is more than 60° (`initial`) from perpendicular and the width is left empty, and `vlm_not_crack` when the VLM crack check returns a class other than crack or spalling. The evidence images remain drawn placeholders.

| Screen | v2 additions | Serves |
|---|---|---|
| Runs | Passes per run against the recommended two (R-0002 shows a single-pass run); estimated coverage overall and per surface, with the cross-section model in the tooltip; device telemetry (peak thermal state, FPS, battery; details in the tooltip) | TR-08, TR-10, TR-12, TR-16, TR-17 |
| Map and coverage | Fiducial plates on the alignment and on the wall lanes, missed plates outlined in red with a note; coverage per lane; coverage model stated under the lanes; position error growing with distance from the nearest plate | TR-15, TR-17 |
| Review queue | Width ± uncertainty; VLM crack-check class when it differs from the segmenter; new strata Borderline, Oblique, VLM: not a crack | TR-05, TR-14, TR-15 |
| Crack detail and review | Width ± uncertainty as the maximum along the crack, view angle; VLM crack check with its evidence; nearest plate and its distance; pass and camera yaw, pitch and roll; model set and versions | TR-05, TR-06, TR-13, TR-14, TR-15, TR-16 |
| Health | Share of records with each new flag; VLM crack check against reviewers; device telemetry per run; figures by model set with its status, training data and release gate | TR-05, TR-07, TR-08, TR-10, TR-14, TR-16 |
| Miss audit (new) | Audit frames per run with the reviewer's marks, links to records, the number of missed cracks and a recall estimate with its sample size | TR-04, TR-14 |

Telemetry figures on the screens are sample values; real ones come from the measurements in §10.

**P1 Runs (sample data)**

![P1 Runs (sample data)](../../UI_design/v2/screenshots/runs.png)

**P2 Map and coverage (sample data)**

![P2 Map and coverage (sample data)](../../UI_design/v2/screenshots/map.png)

**P3 Review queue (sample data)**

![P3 Review queue (sample data)](../../UI_design/v2/screenshots/queue.png)

**P4 Crack detail and review (sample data)**

![P4 Crack detail and review (sample data)](../../UI_design/v2/screenshots/crack_detail.png)

**P5 Health (sample data)**

![P5 Health (sample data)](../../UI_design/v2/screenshots/health.png)

**P6 Miss audit (sample data)**

![P6 Miss audit (sample data)](../../UI_design/v2/screenshots/audit.png)

## 15. Cloud design

v1 §9 with the additions in §8 above. The flywheel's flow between the phone, the platform and the training environment is the diagram in §9.3; the training environment (Colab T4 in P0 tests) sits outside the platform and receives only dataset snapshots, subject to the customer's answer on images leaving the site (§11).
