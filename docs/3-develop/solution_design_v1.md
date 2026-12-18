# Solution Design v1: Author's Preferred Concept (Hypothesis)

Status: **`proposed`**. Written ahead of G2. This is one concept for comparison; Develop still needs ≥3 hardware and ≥3 software concepts (`research/`). Nothing here is locked until G3 and the customer answers in §5. Inputs: `PRD.md` v2 (incl. WA-12 to WA-14), `requirements/register.csv`, `research/*.md`.

## 0. Design inputs

Author answers of 2026-12-17 are **working assumptions** (PRD §4.3). The customer questions stay open; each WA is replaced when the customer answers.

| Input | Value used here | Label | Customer question still open |
|---|---|---|---|
| VLM location | On the phone | WA-12 | Q-04b |
| Position format and error | Map coordinates, ±0.5 m; surface (left wall, right wall, ceiling, floor) from the image | WA-13 | Q-12a, Q-12b |
| Smallest crack | 2 mm (`min_crack_width_mm`, provenance `initial`) | WA-04 | Q-01a |
| Tunnel width | 2 m; height `UNVERIFIED` | WA-01 | Q-05a (asks the customer to confirm 2 m) |
| Size and weight | Soft target, "close" to 173 g; tolerance undefined | WA-14 | Q-15a |
| Phone | Off-the-shelf phone acceptable | WA-14 | Q-15c |
| Severity | Based on crack size (width, length); thresholds `sev_t1_mm`, `sev_t2_mm` stay `initial` | WA-05 | Q-03a, Q-03b |

Consequence: severity from size needs **width in mm**, and width in mm needs **a known scale** (rule 7, TR-06). A scale source is now a required part of the hardware.

## 1. Hypothesis statement and scope

| ID | Pick | Author's rationale | In scope (P0) | Not fixed here |
|---|---|---|---|---|
| H-AI-1 | **Segmenter** (crack, spalling, other) on every frame → tracker → **live alert from the segmenter** → best native-resolution crop per tracked crack → (a) **measured size** from mask + scale → size-based severity (`severity_source = rule`); (b) **compact VLM on the phone** → JSON `{class_check, severity_opinion, description, flags}`. Rule and VLM disagreement → flag. | VLM runs on candidate cracks only; load scales with cracks per minute. Size-based severity makes the rule the primary grade. | Prompted VLM with schema-constrained decoding; segmenter trained on public data (training only) | Model names (KIV-04); severity thresholds; LoRA, distillation (P1) |
| H-HW-1 | **iPhone 16 Pro** (§3, phone) in a **chest strap harness with a quick-release, tilting phone clamp** (§3, carry; V-1), hands-free, phone torch, **LiDAR as the scale source** (§3, scale). Position: start at a surveyed portal point → VIO chainage with corrections → surface from the image and the phone's orientation → map coordinates through the surveyed tunnel alignment. No dedicated GNSS module. | Single route, 1 km; the phone has camera, IMU, LiDAR, radios, storage, so nothing is clipped on. Head and eye wear judged unsafe. | Phone, harness and clamp, app | Clamp product; mount direction (§4.2); measured values on an evaluation unit (rule 5) |
| H-PL-1 | Lean custom web app + relational DB + object storage on **Supabase** (managed PostgreSQL with PostGIS, Storage with resumable uploads, Auth; §3, platform). Uncertainty- and disagreement-first UI. Map view with position error and surface. | Small scope (BR-13), one schema shared with the device; the same open-source stack can be self-hosted if cloud is not allowed. | Functions F-1 to F-8 (`research/platform_design.md`) | Roles, reports (KIV-03); cross-visit tracking (Q-13b); flywheel (P1); hosting region (Q-07c) |

**Proposed contract additions** (PRD §12, author to accept before G3): `surface` ∈ {`wall_left`, `wall_right`, `ceiling`, `floor`} (TR-15, TR-17); `scale_source` ∈ {`depth`, `laser`, `vio`, empty} (TR-06); `model_version`; `review_state`.

## 2. Traceability check

**pass** = met by design; **partial** = conditional; **tension** = conflicts with a requirement, assumption or rule; **unverified** = depends on an unmeasured value or unanswered question.

| Item | H-AI-1 | H-HW-1 | H-PL-1 | Note |
|---|---|---|---|---|
| BR-01 / TR-01, TR-04 crack ≥ 2 mm (WA-04) | unverified | tension | — | §4.1: 2 mm is ≈5 px at 1 m with 4K video; marginal at 1080p or at oblique view |
| BR-02 / TR-02, TR-03 low light, blur | — | tension | — | Short exposure for blur needs strong light; phone torch output `UNVERIFIED` |
| BR-03 / TR-05 severity + source (WA-05) | pass | partial | pass | Size-based grade exists only where a scale exists |
| TR-06 width only with scale | pass | partial | pass | LiDAR on the chosen phone (§3); range and accuracy `UNVERIFIED` |
| BR-04 / TR-07 VLM per crack (WA-06, WA-12) | pass | unverified | pass | VLM on the phone; sustained fit unmeasured |
| BR-05 / WA-11 / TR-17 all surfaces, coverage | — | tension | pass | Forward chest view: oblique walls, ceiling largely out of view (§4.2) |
| BR-07 / TR-12 offline run, sync | pass | partial | partial | Q-07a/b |
| BR-08 carry and wear | — | pass | — | |
| BR-09 / TR-08 edge, sustained | unverified | unverified | — | Segmenter + VLM + 4K capture + torch on one phone in a vest |
| BR-11 / TR-14 crack vs spalling | partial | — | partial | Q-11a |
| BR-12 / TR-15 position (WA-13, ±0.5 m, map) | — | tension | pass | §4.3: ±0.5 m over 1 km needs frequent absolute corrections; phone GNSS too coarse to anchor |
| BR-13 / TR-16 platform | — | partial | pass | |
| BR-14 / TR-11 live alert | pass | partial | — | Vibration through a vest may not be felt; Q-14a/b |
| BR-15 / TR-09 size, mass, skin temp (WA-14) | — | partial | — | Soft target; phone alone 199 g (third party, +26 g) plus harness and clamp (`UNVERIFIED`); heat against the chest |
| TR-10 battery | unverified | unverified | — | |
| TR-13 one record per crack | partial | — | pass | |
| WA-01 single bore, 2 m wide | — | dependency | — | Height unknown, so ceiling distance unknown |
| KIV-03 / KIV-04 / KIV-06 | KIV-04 may override VLM; KIV-06 blocks LoRA | KIV-06 blocks VIO tuning | KIV-03 not designed | |
| Q-07c / Q-13a data residency, hosting | — | — | unverified | Supabase cloud assumed; region open; same stack self-hostable (PA-2) |

## 3. Why alternatives lose (steelman first)

### AI
| Alternative | Steelman | Where H-AI-1 wins |
|---|---|---|
| VLM grades severity alone | One grading path; VLM sees context | Severity is size-based (WA-05); a VLM opinion is not a measurement (rule 7) |
| Full VLM per frame | One model; full context | Alert must come from the segmenter (principle 5); per-frame VLM on a phone `UNVERIFIED`; downsampling erases 2 mm cracks |
| VLM teacher → tiny student | Lightest runtime | Needs tunnel data (KIV-06); VLM not on device, against WA-12 |
| Embedding retrieval | No LLM runtime | VLM not on device, against WA-12; no gallery |
| VLM after sync | Larger VLM | Against WA-12 |

### Hardware
| Alternative | Steelman | Where H-HW-1 wins |
|---|---|---|
| Dedicated edge device (HC-3) | Own lens, light, global shutter, side cameras | Phone acceptable (WA-14); far less development; soft mass target still favours the phone |
| Hand-held phone | Aims at any surface; perpendicular views | Hands-free (BR-08 "wear"); steadier (`UNVERIFIED`) |
| Helmet mount | Aim follows head; ceiling coverage | **Weak ground**: "dangerous" is unevidenced; helmets may be required PPE (Q-05e) |
| Eyewear | Gaze-aligned | No room for compute and light; tethered version is a split design (PRD §7.1) |
| Dedicated GNSS module | Matches "GPS" wording | No signal inside (rule 10); consumer GNSS accuracy at portals `UNVERIFIED` and likely coarser than 0.5 m |

**Scale source options (needed for WA-05):**

| Option | For | Against |
|---|---|---|
| Phone with a depth sensor (e.g. LiDAR on some phones) | Active, works in the dark; may also help tracking | Phone choice narrowed; mass vs 173 g; range and accuracy `UNVERIFIED` |
| Clip-on laser pair with fixed spacing | Scale visible in every frame; works in the dark; cheap | Added mass; laser safety and site rules (Q-05e); dots must fall on the crack's surface |
| VIO / multi-view triangulation | No added hardware | Accuracy on low-texture lining in low light `UNVERIFIED` |
| Distance from tunnel width (2 m, walker at centre) | Free | Error grows with the walker's offset; not a known scale |

**Scale source pick: phone LiDAR (`scale_source = depth`).** The chosen phone has it built in, so it adds no mass toward BR-15 (WA-14), needs no clip-on module, and emits no visible laser that site rules would have to approve (Q-05e). Its range and accuracy on concrete lining are `UNVERIFIED`.

**Phone pick: iPhone 16 Pro.** Candidates, declared values and prices are in `research/hardware_design.md` §2.3 and §2.4. The criteria come from the design inputs in §0 plus cost: a built-in scale source for size-based severity (WA-05, TR-06), mass close to 173 g (WA-14), the VLM on the phone (WA-12, TR-07), radios for the positioning options (TR-15), an off-the-shelf model (WA-14), and low cost (author's criterion, 2026-12-18; no customer requirement sets a budget).

| Candidate | Steelman | Where the iPhone 16 Pro wins |
|---|---|---|
| iPhone 18 Pro ($1,199) | Newest SoC (A20 Pro); new, with full warranty and longer remaining software support (`UNVERIFIED`) | Same LiDAR scale source; cheaper ($999 at launch in 2024; $759 from Apple's refurbished store in 2026) and 12 g lighter (199 g, third party, vs 211 g) |
| iPhone 18 Pro Max ($1,299) | Same sensors as the 18 Pro; larger battery (capacity not published) | $300 cheaper at launch prices ($540 through the refurbished store) and 50 g lighter |
| iPhone 17e ($599) | Only phone under 173 g (169 g); IP68; A19 | No depth sensor: a clip-on scale module adds mass, cost and a part, and its total cost and mass are `UNVERIFIED` |
| Galaxy A57 (€529), Pixel 10a (£499) | Low cost; 179 g and 183 g | No depth sensor; on-device VLM support `UNVERIFIED` |
| moto g power 2026 ($299.99) | Lowest cost; IP68/IP69; MIL-STD-810H | No depth sensor; entry-level SoC, VLM fit `UNVERIFIED` |
| Galaxy S26 Ultra ($1,299.99) | Android with Camera2; listed for on-device Gemini Nano; 12–16 GB RAM declared | No depth sensor listed; costs $300 more than the iPhone 16 Pro at launch prices |
| Pixel 11 Pro / Pro XL ($1,099 / $1,299) | 204 g (Pro); Tensor G6; UWB (third party) | No depth sensor listed; Gemini Nano support for Pixel 11 not confirmed |
| Fairphone Gen. 6 / 6+ (from €699; $649.99 US) | 193 g; replaceable battery; repairable | No depth sensor; IP55; no vendor on-device GenAI runtime found |
| ROG Phone 9 Pro Edition ($1,499) | 24 GB RAM; bundled clip-on cooler | 227 g before the cooler; no depth sensor; highest price |
| Galaxy XCover7 Pro ($599.99) | Rugged: IP68, MIL-STD-810H subset; replaceable battery | 240 g; no depth sensor; 6 GB RAM |

Against the pick: it is a 2024 model, so its remaining software-update period is shorter than a 2026 model's (length `UNVERIFIED`); its mass and LiDAR presence come from third-party summaries of Apple data, not an Apple page read in this session; Apple does not publish RAM or battery capacity, so the VLM memory budget and battery life (TR-08, TR-10) wait for measurement; the app is iOS-only; the phone alone is 26 g over the reference. Per rule 5, the G3 device choice needs values measured on an evaluation unit or the author's written acceptance of the risk.

**Carry pick: chest strap harness with a quick-release, tilting phone clamp (V-1).** Options are in `research/hardware_design.md` §4.1.

| Alternative | Steelman | Where V-1 wins |
|---|---|---|
| V-2 dock on a MOLLE vest | Robust docks exist for body-worn cameras | Needs a vest with MOLLE loops; no phone adapter found |
| V-3 hi-vis vest with an integrated pocket | One garment; nothing over the PPE | Custom textile; altering a hi-vis vest may affect EN ISO 20471 conformity; depends on the site requiring that vest (Q-05e) |
| V-4 magnetic plate | Fast attach and release | Retention while walking `UNVERIFIED`; still needs a harness or vest |
| V-5 phone-maker harness | Designed for one phone | Tied to one brand that is not the chosen phone |

V-1 is off the shelf, works with any phone size in the candidate set, is worn independently of whatever vest the site requires, keeps the hands free (BR-08), lets the phone be released into the hand, and sets the camera tilt at the clamp (WA-11). Against it: harness and clamp mass is not published (`UNVERIFIED`) and adds to BR-15; a strap worn over a hi-vis vest may cover part of its material (Q-05e).

### Platform
| Alternative | Steelman | Where H-PL-1 wins |
|---|---|---|
| Self-hosted (PA-2) | Data stays with the customer | Needs customer IT (`UNVERIFIED`); same containers keep the switch cheap |
| Local-first (PA-3) | No external network needed | Replication cost; only if Q-07a/b rule out sync |
| Label Studio/CVAT + GIS (PA-5) | Mature tools | Map with error, coverage and contract validation stay custom |

**Cloud stack pick: Supabase, managed (CL-1).** Stacks are in `research/platform_design.md` §4.1. The criteria are spatial queries for map coordinates (WA-13), uploads that resume after a dropped link (TR-12), a route to self-hosting on the same software (PA-2, while Q-07c and Q-13a are open), and low operations effort (BR-13).

| Alternative | Steelman | Where CL-1 wins |
|---|---|---|
| CL-2 Google Cloud (Cloud Run + Cloud SQL + Cloud Storage) | PostGIS and resumable uploads both documented; fine-grained control | Three services to configure; self-hosting needs a storage adapter. CL-1 runs the same software managed or self-hosted |
| CL-3 AWS / CL-4 Azure | Widely used; many regions | Not checked against the criteria in this session; several services to connect |
| CL-5 Firebase | Fast to build | Document database; H-PL-1 specifies a relational database |

Against the pick: platform-specific features (Auth, row-level security, storage API) tie the code to Supabase unless they are kept behind interfaces; region availability near the customer's site and data-residency rules are `UNVERIFIED` (Q-07c); self-hosting still needs customer IT capacity (`UNVERIFIED`).

## 4. Adversarial stress test

### 4.1 Optics: 2 mm cracks at walking speed (illustrative arithmetic; inputs `UNVERIFIED`)

`GSD = surface width in view / pixels`; `blur_px = v_walk × t_exp / GSD`. Example inputs: 26 mm-equivalent lens (≈69° horizontal view), surface perpendicular at 1 m (centre of a 2 m tunnel), walking 1.2 m/s.

| Video width | GSD at 1 m | 2 mm crack | Blur at 1/500 s | 1/2000 s | 1/4000 s |
|---|---|---|---|---|---|
| 3840 px (4K) | 0.36 mm/px | ≈5.5 px | ≈6.7 px | ≈1.7 px | ≈0.8 px |
| 1920 px (1080p) | 0.72 mm/px | ≈2.8 px | ≈3.3 px | ≈0.8 px | ≈0.4 px |

- Under these inputs, 2 mm cracks need 4K capture and exposures near 1/2000–1/4000 s. That needs far more light than ambient zero allows; phone torch output at 1 m is `UNVERIFIED`.
- One pixel of width error is ≈0.36 mm, ≈18 % of a 2 mm crack, which limits size-based severity near the thresholds.
- 4K video + segmenter + VLM raises heat and battery load (TR-08–TR-10).

### 4.2 Mount direction in a 2 m tunnel
- A forward-facing chest camera sees each wall at a grazing angle. A wall point 3 m ahead is ≈3.2 m away and viewed at ≈18° incidence: detail drops roughly threefold in distance and more by foreshortening. 2 mm cracks fall below 2 px under §4.1 inputs.
- Perpendicular views need a sideways-facing mount, so one wall per pass. A return walk could cover the other wall (proposed question below). The ceiling needs an upward view; its distance is unknown (height `UNVERIFIED`).
- The pick optimises hands-free carry at the cost of coverage, which is the inspection's purpose.

### 4.3 Position: ±0.5 m in map coordinates over 1 km
- **Anchor:** consumer phone GNSS accuracy at the portal is `UNVERIFIED` and likely several metres; it cannot anchor ±0.5 m. The run must start at a **surveyed point with known coordinates**.
- **Drift:** to stay within ±0.5 m, absolute corrections are needed every `0.5 m / drift rate`. At 0.1 %, 0.5 % or 1 % drift (`UNVERIFIED`): every 500 m, 100 m or 50 m. Portal-to-portal rescaling removes only the linear scale error.
- **VIO in the dark:** torch-lit plain lining and a light that moves with the camera cause tracking loss. Without markers (Q-12b), beacons, or relocalisation against a previous run's visual map (P1), ±0.5 m is unlikely.
- **Map coordinates** need the surveyed tunnel alignment to better than 0.5 m (Q-12b).
- **Surface from the image** (your idea) fixes the cross-section position: which wall, ceiling or floor. Combined with the phone's orientation from the IMU it can be computed geometrically, with the image as a check. It does not reduce the along-tunnel error, which dominates.

### 4.4 Failure modes and likelihood

This section lists failure modes of H-AI-1, H-HW-1 and H-PL-1 as designed. It holds no mitigations; those belong to v2. Ratings are `proposed` judgements from the failure mechanism and the design inputs in §0. None is measured, and each is revised when a §5 test or a customer answer arrives.

| Scale | H | M | L | U |
|---|---|---|---|---|
| **Likelihood (L)** | Expected in normal use; follows from the design inputs or the §4.1–4.3 arithmetic | Plausible; depends on an `UNVERIFIED` value (phone model, site, customer answer) | Needs an uncommon condition | Cannot be rated until the named question is answered |
| **Consequence (C)** | A `must` TR fails for the run, a safety issue arises, or wrong records look valid | A TR degrades or review work grows; the run still yields usable records | Inconvenience; record correctness unaffected | — |

**Silent** = Y when the outputs still look valid, so neither the inspector nor the reviewer sees the failure.

#### 4.4.1 Compute, power and heat
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-01 | Segmenter, VLM, 4K capture, IMU, upload and torch on one fanless phone inside a vest; sustained load throttles the SoC and segmenter FPS falls | TR-08, TR-11, TR-17 | H | H | Y | Phone model; vest insulation |
| FM-02 | Phone dims or disables the torch when hot or on low battery; exposure then lengthens or SNR falls mid-run | TR-02, TR-03 | M | H | Y | Phone model and OS behaviour (`UNVERIFIED`) |
| FM-03 | OS ends the camera session or kills the app under heat or memory pressure (segmenter + VLM + 4K buffers); in-memory records are lost | TR-08, TR-12 | M | H | N | Phone RAM; model sizes (KIV-04) |
| FM-04 | Battery does not last the runs in one shift | TR-10 | M | H | N | Runs per shift (Q-08c); declared vs measured capacity |
| FM-05 | Performance changes over a run: cold phone and full battery at the start, throttled at the end; results from short tests overstate the full run | TR-04, TR-08 | H | M | Y | — |
| FM-06 | Phone surface against the chest exceeds a comfortable skin temperature | TR-09 | M | M | N | Skin-contact limit (`UNVERIFIED`) |
| FM-07 | IMU bias drifts as the phone heats, adding position error | TR-15 | M | M | Y | IMU model |
| FM-08 | Scale source adds mass and, for lasers, needs site approval; without one, severity is empty for every crack | TR-06, TR-09, WA-05 | M | H | N | Scale-source choice (§3); Q-05e |

#### 4.4.2 Capture and optics
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-09 | Body sway and gait blur frames at the exposures the torch allows (§4.1: 1/2000–1/4000 s needed) | TR-02 | H | H | Y | Torch output (`UNVERIFIED`); walking speed (Q-05d) |
| FM-10 | Auto-exposure lengthens exposure when the surface darkens or the torch dims | TR-02 | H | H | Y | Camera control used by the app |
| FM-11 | Continuous autofocus hunts on dark, low-texture lining; frames go out of focus | TR-01, TR-04 | M | H | Y | Lining texture (Q-01c); phone AF |
| FM-12 | Rolling shutter skews crack geometry during motion | TR-06 | H | M | Y | Sensor readout time |
| FM-13 | Electronic stabilisation crops and warps each frame differently; image scale varies frame to frame | TR-06 | M | M | Y | Whether stabilisation is on |
| FM-14 | Gait is periodic; blurred frames can repeatedly coincide with the crack's best viewing position | TR-02, TR-13 | M | M | Y | Gait frequency (`UNVERIFIED`) |
| FM-15 | Segmenter input is downscaled from 4K; at 1080p a 2 mm crack is ≈2.8 px, below at lower input sizes (§4.1) | TR-01, TR-04 | H | H | Y | Segmenter input size (KIV-04) |
| FM-16 | Video codec bitrate at 4K smears thin, low-contrast lines | TR-01 | M | H | Y | Codec settings |
| FM-17 | Phone ISP noise reduction and sharpening erase real hairlines or create false ones | TR-01, TR-14 | M | H | Y | Phone model |
| FM-18 | A forward view sees the walls at the frame edge, where distortion, vignetting and torch falloff are largest | TR-01, TR-03 | H | H | Y | Mount direction (§4.2) |
| FM-19 | Forward chest view: walls at ≈18° incidence 3 m ahead, ceiling largely out of view (§4.2) | TR-01, TR-17 | H | H | Y | Tunnel height (Q-05a) |
| FM-20 | Light beside the lens flattens surface relief, lowering crack contrast | TR-03, TR-04 | M | M | Y | Crack geometry (`UNVERIFIED`) |
| FM-21 | Wet lining reflects the torch as clipped hotspots | TR-03 | M | M | N | Lining moisture (`UNVERIFIED`) |
| FM-22 | Lens fogs on entering a cool, humid tunnel, or collects dust and drips | TR-01, TR-04 | M | H | Y | Tunnel climate (`UNVERIFIED`) |
| FM-23 | Vest straps or clothing enter the frame | TR-17 | L | L | N | Mount design |
| FM-24 | A phone OS update changes image processing after validation | TR-04 | M | M | Y | Update policy on the phone |
| FM-25 | Different phone models in a fleet give different optics and processing | TR-04, TR-06 | M | M | Y | Q-15c |

#### 4.4.3 Detection and classification
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-26 | Domain shift: public training data (daylight, close range, perpendicular) differs from torch-lit, oblique, blurred tunnel frames | TR-04, TR-14 | H | H | Y | KIV-06 (no tunnel footage) |
| FM-27 | Look-alikes (construction joints, formwork lines, segment joints, cable shadows, water stains, efflorescence, paint marks) detected as cracks | TR-04, TR-14 | M | H | Y | Q-10, Q-11b; tension §16.7 |
| FM-28 | Cracks inside a spalled area; one region carries both classes | TR-14 | M | M | Y | Q-11a |
| FM-29 | Confidence calibration differs between near and far and between frame centre and edge; one threshold behaves differently across the frame | TR-04 | H | M | Y | — |

#### 4.4.4 Tracking and de-duplication
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-30 | Crack longer than the field of view is split into several records; measured length is truncated and severity graded low | TR-13, TR-05 | M | H | Y | Crack lengths (`UNVERIFIED`) |
| FM-31 | Tracker loses ID during blur bursts or dropped frames; one crack gives several records | TR-13 | H | M | Y | FM-01, FM-09 |
| FM-32 | Two neighbouring cracks are merged into one record | TR-13, TR-04 | M | M | Y | Crack density (`UNVERIFIED`) |
| FM-33 | Crack running across two surfaces gets two records or one wrong surface | TR-13, TR-15 | M | L | Y | — |

#### 4.4.5 Measurement and severity
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-34 | Laser dots land on a different plane from the crack (curved lining, edges), wash out under the torch, or vanish on dark or wet concrete | TR-06 | M | H | Y | Scale-source choice (§3) |
| FM-35 | Oblique view measures width in the image plane, not on the surface | TR-06, TR-05 | H | H | Y | Mount direction (§4.2) |
| FM-36 | "Width" is undefined (maximum, mean, at which point); grades are inconsistent | TR-05 | H | M | Y | Q-03a, Q-03b |
| FM-37 | Mask edge bias: at ≈5.5 px, 1 px is ≈18 % of a 2 mm crack (§4.1) | TR-06 | H | H | Y | Segmenter (KIV-04) |
| FM-38 | Blur widens the apparent crack; severity graded high | TR-05, TR-06 | H | H | Y | FM-09 |
| FM-39 | Severity thresholds lie within measurement error; the same crack changes class between runs | TR-05 | M | M | Y | `sev_t1_mm`, `sev_t2_mm` (`initial`) |

#### 4.4.6 VLM
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-40 | Queue grows where cracks cluster; a backlog remains at the end of the run | TR-07, TR-08 | M | M | N | Crack density; VLM speed (unmeasured) |
| FM-41 | Valid JSON with invented content (e.g. "seepage"); reviewers anchor on its confident wording | TR-07, TR-05 | H | M | Y | VLM (KIV-04) |
| FM-42 | Quantisation removes fine visual detail; rule–VLM disagreement flags become so frequent that the flag carries no information | TR-05, TR-07 | M | M | Y | Quantisation level |
| FM-43 | VLM adds nothing over rule severity plus a small classifier (BR-04 still requires it) | TR-07 | M | L | N | Offline comparison (§5) |

#### 4.4.7 Positioning
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-44 | Phone GNSS at the portal cannot anchor ±0.5 m (§4.3) | TR-15 | H | H | Y | Surveyed start point (Q-12b) |
| FM-45 | VIO drift exceeds ±0.5 m between absolute corrections (§4.3) | TR-15 | H | H | Y | Drift rate (unmeasured); Q-12a |
| FM-46 | Light moving with the camera changes how surface features look between frames; VIO loses track | TR-15 | H | H | N | Lining texture (Q-01c) |
| FM-47 | Repeating segment lining makes visual features ambiguous | TR-15 | M | M | Y | Lining type (Q-01c) |
| FM-48 | Reinforcement, rails and cables distort the magnetometer heading | TR-15 | M | M | Y | Whether heading uses the magnetometer |
| FM-49 | Camera and IMU timestamps misaligned on the phone | TR-15 | M | M | Y | Phone model (`UNVERIFIED`) |
| FM-50 | Stored position is the inspector's; offset to the crack is ≈1 m to a wall and more to the ceiling | TR-15 | M | M | Y | Tunnel height (Q-05a) |
| FM-51 | Surveyed alignment uses a different datum or projection from the platform map | TR-15 | M | H | Y | Q-12b |
| FM-52 | No surveyed alignment exists; map coordinates cannot be produced | TR-15 | U | H | N | Q-12b |

#### 4.4.8 Live alert
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-53 | Vibration damped by the vest is not felt | TR-11 | M | H | Y | Q-14b; mount design |
| FM-54 | Sound masked by ventilation or traffic noise, or by hearing protection | TR-11 | M | H | Y | Q-05e, Q-14b |
| FM-55 | Alert arrives after the inspector has passed the crack because FPS has fallen (FM-01) | TR-11 | M | M | Y | Q-14a |

#### 4.4.9 Operator behaviour
Personas are a working assumption (WA-09); who uses the device is KIV-03, and the action on an alert is KIV-05 (not designed). These modes come from the inspector's behaviour, not from a component.

| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| OP-01 | Walking speed varies above the speed the blur budget assumes | TR-02 | H | H | Y | Q-05d |
| OP-02 | Inspector's body direction decides coverage (WA-11); surfaces of interest are skipped | TR-17, TR-01 | H | H | Y | — |
| OP-03 | Stopping or turning in response to an alert changes aim, coverage and VIO motion | TR-15, TR-17 | H | M | Y | KIV-05 |
| OP-04 | Alert fatigue from false positives; the inspector stops responding | TR-11 | M | M | Y | Precision (TR-04) |
| OP-05 | Inspector stops, turns back or revisits a section; chainage stops increasing and records duplicate | TR-13, TR-15 | M | M | Y | — |
| OP-06 | Mount height and angle differ with body size | TR-01, TR-17 | H | M | Y | Mount design |
| OP-07 | Mount sags or rotates during the run; the inspector bends; surface label and coverage go wrong | TR-15, TR-17 | M | M | Y | Mount design |
| OP-08 | Run not started or ended at the surveyed portal point | TR-15 | M | H | Y | Site procedure |
| OP-09 | Phone inserted in the wrong orientation, or the lens covered | TR-01, TR-17 | L | H | N | — |
| OP-10 | Call, notification or screen lock interrupts the app; another app takes the camera | TR-12, TR-17 | M | H | N | Phone policy (personal or dedicated) |
| OP-11 | Inspector unclips the phone to read the screen and watches it instead of their footing | Safety | M | H | N | Q-05e; Q-14b |
| OP-12 | Different inspectors walk and aim differently; results vary between runs of the same section | TR-04, TR-17 | H | M | Y | Q-13b |
| OP-13 | Personal phone used for inspection; personal and inspection data mix | Q-07c | L | M | N | Q-15c |

#### 4.4.10 Sync and data
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-56 | Upload interrupted mid-transfer; a record arrives without its evidence image, or an image without its record | TR-16 | M | M | N | Q-07a, Q-07b |
| FM-57 | Retry after interruption creates duplicate records | TR-13, TR-16 | M | M | Y | Q-07b |
| FM-58 | Records arrive out of order; the phone clock drifts with no network time underground | TR-16 | M | L | Y | — |
| FM-59 | Platform shows a partially synced run as complete | TR-16, TR-17 | M | H | Y | — |
| FM-60 | 4K video and an unsynced backlog fill phone storage; recording stops | TR-12 | M | H | N | Phone storage; Q-07b |
| FM-61 | Background upload competes with inspection for CPU, heat and battery | TR-08, TR-10 | M | M | Y | Q-07b |
| FM-62 | OS suspends background transfers, or the auth token expires while offline | TR-12, TR-16 | M | M | N | Phone OS |
| FM-63 | Only crops are kept; runs cannot be reprocessed with a later model | TR-04 | M | M | N | Storage policy |
| FM-64 | Workers' faces appear in uploaded footage | Q-07c | M | M | Y | Q-07c |
| FM-65 | App version in the field and platform schema version differ | TR-16 | M | M | N | — |
| FM-66 | Cloud hosting or evidence upload is not allowed | TR-12, TR-16 | M | H | N | Q-07c, Q-13a |

#### 4.4.11 Environment and safety
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-67 | Tunnel is a hazardous atmosphere; a consumer phone is not certified for it | Safety | U | H | N | Q-05e |
| FM-68 | Torch glare or laser light reaches other workers' eyes | Safety | M | H | N | Q-05e; scale-source choice |
| FM-69 | Dust or water exceeds the phone's ingress rating | TR-09 | U | M | N | Tunnel conditions (`UNVERIFIED`) |
| FM-70 | Phone falls from the mount | TR-09 | L | M | N | Mount design |

#### 4.4.12 Platform
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-71 | Coverage map marks unseen surface as inspected | TR-17 | M | H | Y | — |
| FM-72 | Cross-run comparison reads ±0.5 m position error, or a change of scale source, as crack growth | TR-15, TR-06 | M | H | Y | Q-13b |
| FM-73 | Review queue grows faster than reviewers can clear it | TR-05, TR-16 | M | M | N | KIV-03 |
| FM-74 | Users read the position error circle as a confidence measure | TR-15 | M | M | Y | — |

#### 4.4.13 Verification
| ID | Failure mode and mechanism | Hits | L | C | Silent | Rating depends on |
|---|---|---|---|---|---|---|
| FM-75 | Tests use a cold phone, short runs, one phone model and a corridor; results do not transfer to a full tunnel run | All TRs | H | H | Y | KIV-06 |

### 4.5 Cascades on a single device
Because one phone carries every function, single failures combine:
- **Heat:** FM-01 → FM-02, FM-10 → FM-09, FM-31, FM-55; dropped frames leave coverage gaps, which FM-71 then hides.
- **Blur:** FM-09 → FM-38 (severity graded high) while FM-46 loses VIO at the same moment, so position error is largest where image evidence is weakest.
- **Alert:** OP-04 or a false positive → OP-03 → FM-46 and coverage holes (OP-02).
- **Sync:** FM-56 → FM-60 → recording stops (TR-12).

### 4.6 Priority by rating
Failure modes rated L = H and C = H, all silent: FM-01, FM-09, FM-10, FM-15, FM-18, FM-19, FM-26, FM-35, FM-37, FM-38, FM-44, FM-45, FM-75, OP-01, OP-02. FM-46 is the only H/H mode that is not silent. The U-rated modes (FM-52, FM-67, FM-69) wait on Q-12b and Q-05e.

## 5. Falsification tests and exit criteria

| Test or customer answer | Disproves if | Switch to |
|---|---|---|
| Q-05a: width ≠ 2 m, or height known | Distances change §4.1–4.2 | Re-run the optics budget |
| Q-01a: customer minimum < 2 mm | GSD or blur budget fails | HC-2 clip-on lens and light, or HC-3 |
| Dark-corridor walk: blur and exposure at 4K with phone torch (approval) | Blur > `max_blur_px` at the exposure the light allows | Added light; side-facing mount closer to the wall |
| Coverage test, forward vs sideways mount | Forward mount misses walls or ceiling at 2 mm | Sideways mount with out-and-back pass; hand-held |
| VIO drift walk over a measured length (approval) | Drift needs corrections more often than markers or beacons allow | Markers or beacons as primary; VIO between them |
| Q-12a ≠ ±0.5 m, or Q-12b: no surveyed alignment | Coordinates cannot be produced | Chainage with error, or beacons with surveyed positions |
| Scale-source bench test on cracks of known width | Width error > threshold spacing | Different scale source; severity left empty and flagged |
| Sustained full-run test on the phone, both models, in the vest (approval) | Throttling, skin temperature over limit, or battery < one run | VLM after the walk on the same phone (still on device, WA-12); ventilated mount |
| VLM vs rule + classifier vs human, offline | VLM agreement adds nothing | VLM describes only; report to author |
| Q-07c no, or Q-13a customer servers | Cloud not allowed | PA-2 self-hosted |

**Proposed customer questions** (for `/gap-analysis`): Does the inspector walk back through the tunnel after a run? Are surveyed coordinates of the portals and the tunnel alignment available? May the device use a laser for measurement?

## 6. Overall user flow

```mermaid
flowchart TD
    subgraph Inspector [Inspector with phone on chest harness]
        A[Start run at surveyed portal point] --> B[Known coordinates + chainage 0 m]
        B --> C[Walk; light on]
        C --> D[Segmenter per frame: crack, spalling, other]
        D -->|crack track| E[Live alert: vibration and sound]
        E --> F[Action on alert: KIV-05, not designed]
        D --> G[Tracker: one ID per physical crack]
        G --> H[Best native-resolution crop]
        H --> I[Measured width and length from mask + scale]
        I --> J[Size-based severity, source = rule]
        H --> K[Compact VLM on phone: class check, severity opinion, description]
        J --> L{Rule and VLM agree?}
        K --> L
        L -->|no| M[Flag rule_vlm_disagree]
        C --> N[VIO chainage + corrections + error]
        H --> O[Surface: wall L/R, ceiling, floor]
        L --> P[(Crack record + evidence on phone)]
        M --> P
        N --> P
        O --> P
        C --> Q[End at portal: rescale chainage; coverage map]
    end
    P --> R[Sync when connected: resumable, duplicate-safe]
    Q --> R
    subgraph Platform [Cloud platform]
        R --> S[Ingest + schema validation]
        S --> T[(Relational DB + object storage)]
        T --> U[Chainage + surface + alignment → map coordinates ± error]
        T --> V[Review queue: disagreement, low confidence, random sample]
        V --> W{Reviewer}
        W -->|confirm / correct / reclassify / merge / position| X[(Append-only reviews)]
        X --> Y[Map, coverage, crack list, agreement metrics]
        U --> Y
    end
```

## 7. Platform UI

The five screens were laid out in Google Stitch and run as a local demo in `UI_design/v1/` (start with `uv run python -m http.server 8000` in that folder; see its `README.md`). Every value on the screens comes from one file, `UI_design/v1/demo_data.js`: 4 runs and 31 crack records in the Crack Record Contract fields (PRD §12), all illustrative. `demo.js` derives the rule severity, flags, coverage, queue order and agreement figures from those records. The rule thresholds in the demo (S1 below 0.3 mm, S2 below 1.0 mm) are placeholders with provenance `initial`; S1 to S3 remain proposed classes (rule 7). The evidence images are drawn placeholders, the same for every record.

| Screen | Serves | Platform functions (`research/platform_design.md` §2) |
|---|---|---|
| Runs | TR-12, TR-16, TR-17 | F-1 (sync state per run, resume), F-4 (coverage %) |
| Map and coverage | TR-15, TR-17 | F-3 (chainage, error circle, records with empty position listed apart), F-4 |
| Review queue | TR-05, TR-14, TR-15 | F-2, F-7 (strata: disagreement, low confidence, no scale, proposed S3, random sample, no position) |
| Crack detail and review | TR-05, TR-06, TR-13, TR-14, TR-15 | F-5, F-6 |
| Health | TR-05, TR-07, TR-14 | F-8 (monitoring figures from reviewed records; not a test-section result) |

**P1 Runs.** One row per run with its sync state: uploading, complete, or partial with a resume action. Coverage stays `--` until the upload is complete.

![P1 Runs (sample data)](../../UI_design/v1/screenshots/runs.png)

**P2 Map and coverage.** Tunnel alignment with each crack's position error as a circle, and the unfolded lining (ceiling, left wall, right wall, floor) showing inspected and not-inspected lengths. Markers show the human grade where reviewed, otherwise the size-rule grade, and `?` where there is no scale. A record whose position is empty is listed below the chart rather than placed on it (rule 10).

![P2 Map and coverage (sample data)](../../UI_design/v1/screenshots/map.png)

**P3 Review queue.** Unreviewed records from all runs, ordered by priority, with rule and VLM grades side by side and the flags that put each record in the queue.

![P3 Review queue (sample data)](../../UI_design/v1/screenshots/queue.png)

**P4 Crack detail and review.** Evidence crop with the segmentation mask and a depth-derived scale bar (absent when the record has no scale), detection and uncertainty values, position with its source, the review form (confirm, correct severity, reclassify, merge, split, correct position, cannot judge; reason required) and the review history.

![P4 Crack detail and review (sample data)](../../UI_design/v1/screenshots/crack_detail.png)

**P5 Health.** Weighted kappa of the size rule and of the VLM against reviewers, width error against gauge readings, a crack/spalling/other confusion table, and flag rates.

![P5 Health (sample data)](../../UI_design/v1/screenshots/health.png)

Not shown in the demo: sign-in and roles (KIV-03, not designed); reviews are not saved; the demo derives flags in the browser, whereas in the design the device writes the contract `flags` and the platform validates them at ingest (F-1).

## 8. Hardware design (3D)

The assembly was modelled in Zoo Design Studio as parametric KCL (`3D_design/v1/kcl/`). Views of the assembly at tilt 0° on an illustrative mannequin:

| Front | Side | Back |
|---|---|---|
| ![H-HW-1 front view](../../3D_design/v1/frontview.png) | ![H-HW-1 side view](../../3D_design/v1/sideview.png) | ![H-HW-1 back view](../../3D_design/v1/backview.png) |

The front view shows the phone with its camera and LiDAR facing forward on the chest plate. The side view shows the stack from the body outward: pad, shell, quick-release, tilt head, clamp, phone. The back view shows the two shoulder straps running down the back to the chest strap, held by keepers where they cross.

| Part (KCL file) | What it is | Serves | Dimensions |
|---|---|---|---|
| Phone (`phone.kcl`) | iPhone 16 Pro body with camera island, torch and LiDAR window | TR-09 envelope; TR-01, TR-06 (camera and LiDAR unobstructed) | Outer size declared by Apple (149.6 × 71.5 × 8.25 mm); camera island size and position are placeholders |
| Spring clamp (`clamp*.kcl`) | Sleeve, sprung jaw, pads, lock screw; holds the phone by its long sides, clear of the camera island | TR-09, BR-08 | Placeholders |
| Tilt head (`tilt_*.kcl`) | Yoke, barrel, stud, lock knob, pivot cap, friction washers; `tiltAngle` −30° to +60° | TR-01, TR-17 (aim at walls, floor, ceiling; WA-11) | Placeholders |
| Quick-release (`qr_base.kcl`) | Base plate with strap slots, T-slot rails, latch and insert; releases the phone into the hand | TR-09, BR-08 | Placeholders |
| Harness (`harness.kcl`) | Chest plate (foam pad and shell), two shoulder straps, chest strap, ladder-lock buckles, side-release buckles, back keepers | TR-09, BR-08 | Placeholders |
| Mannequin (`torso_ref.kcl`) | Reference body for fit and presentation | None; not a part, excluded from mass and parts lists | Illustrative adult proportions |
| Assembly (`assembly.kcl`, `main.kcl`) | Full chain with `tiltAngle` and `mountHeight` (400 mm above the hip line) | As above | `mountHeight` is a placeholder |

Mass of the harness, clamp and tilt head is not computed (BR-15, `UNVERIFIED`), and none of the placeholder dimensions are design values. The KCL source is in `3D_design/v1/kcl/`; open that folder as a project in Zoo Design Studio (`main.kcl` loads the assembly). `NOTES.md` there records the frames, interfaces and placeholders.

## 9. Cloud design

H-PL-1 on Supabase, managed (CL-1). The same open-source stack can run on customer servers (PA-2) if Q-07c or Q-13a rule out cloud hosting.

```mermaid
flowchart LR
    subgraph Phone [iPhone 16 Pro app]
        P1[(Local store: crack records, evidence, coverage)]
        P2[Uploader: resumable, retries after a dropped link]
        P1 --> P2
    end
    subgraph Supabase [Supabase project]
        A[Auth: device and reviewer sign-in]
        S[(Storage bucket: evidence crops and frames, TUS resumable)]
        API[Data API: upsert keyed by run_id + crack_id]
        V[Ingest validation: contract checks at write time]
        DB[(PostgreSQL + PostGIS)]
        API --> V --> DB
    end
    W[Web app: Runs, Map, Queue, Crack detail, Health]
    P2 -->|evidence files| S
    P2 -->|records, coverage, run state| API
    A -.-> P2
    A -.-> W
    W -->|reads, append-only reviews| DB
    W -->|signed evidence URLs| S
```

| Component | Role | Serves |
|---|---|---|
| Uploader on the phone | Sends evidence over TUS resumable uploads (6 MB chunks by default) and records through the data API after each run or when connected; a retried upload resumes rather than restarting | TR-12 |
| Data API with upsert on `run_id` + `crack_id` | A repeated sync creates no duplicate records | TR-12, TR-13 |
| Ingest validation | Rejects records that break the Crack Record Contract, with a logged reason: empty severity stays empty, `width_mm` only with a `scale_source`, `position_error_m` required with a position | TR-05, TR-06, TR-15, TR-16 |
| `runs` table | Run id, date, walked length, anchor, position method, sync state | TR-12, TR-16 |
| `crack_records` table | Contract fields (PRD §12) plus the proposed `surface`, `scale_source`, `model_version`; immutable after ingest | TR-05, TR-06, TR-13, TR-14, TR-15 |
| `coverage_segments` table | Inspected chainage intervals per surface per run | TR-17 |
| `reviews` table | Append-only review actions with reason and reviewer reference; the effective view shows the latest review, else the model output | TR-05, TR-13, TR-14, TR-15 |
| PostGIS alignment | Surveyed tunnel centreline; turns chainage, surface and error into map coordinates | TR-15 (needs Q-12b) |
| Storage bucket | Evidence crop and frame per record, referenced by `evidence_path` | TR-16 |
| Auth | Sign-in for the device and reviewers; roles and permissions not designed | PRD §11 (roles KIV-03) |
| Web app | The five screens in §7 | TR-05, TR-07, TR-12, TR-14 to TR-17 |

Open: hosting region and data residency (Q-07c), cloud or customer servers (Q-13a), and whether the tunnel connection can carry evidence images during a run or only after it (Q-07a, Q-07b).
