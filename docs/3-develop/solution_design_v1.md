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
| H-HW-1 | Off-the-shelf phone in a vest mount, hands-free, phone torch or added light, **plus a scale source** (§3, option to choose). Position: start at a surveyed portal point → VIO chainage with corrections → surface from the image and the phone's orientation → map coordinates through the surveyed tunnel alignment. No dedicated GNSS module. | Single route, 1 km; the phone has camera, IMU, radios, storage. Head and eye wear judged unsafe. | Phone, mount, app; scale source | Phone model and OS; mount direction (§4.2); light |
| H-PL-1 | Lean custom web app + relational DB + object storage, cloud-hosted. Uncertainty- and disagreement-first UI. Map view with position error and surface. | Small scope (BR-13), one schema shared with the device. | Functions F-1 to F-8 (`research/platform_design.md`) | Roles, reports (KIV-03); cross-visit tracking (Q-13b); flywheel (P1) |

**Proposed contract additions** (PRD §12, author to accept before G3): `surface` ∈ {`wall_left`, `wall_right`, `ceiling`, `floor`} (TR-15, TR-17); `scale_source` ∈ {`depth`, `laser`, `vio`, empty} (TR-06); `model_version`; `review_state`.

## 2. Traceability check

**pass** = met by design; **partial** = conditional; **tension** = conflicts with a requirement, assumption or rule; **unverified** = depends on an unmeasured value or unanswered question.

| Item | H-AI-1 | H-HW-1 | H-PL-1 | Note |
|---|---|---|---|---|
| BR-01 / TR-01, TR-04 crack ≥ 2 mm (WA-04) | unverified | tension | — | §4.1: 2 mm is ≈5 px at 1 m with 4K video; marginal at 1080p or at oblique view |
| BR-02 / TR-02, TR-03 low light, blur | — | tension | — | Short exposure for blur needs strong light; phone torch output `UNVERIFIED` |
| BR-03 / TR-05 severity + source (WA-05) | pass | partial | pass | Size-based grade exists only where a scale exists |
| TR-06 width only with scale | pass | partial | pass | Depends on the scale source chosen in §3 |
| BR-04 / TR-07 VLM per crack (WA-06, WA-12) | pass | unverified | pass | VLM on the phone; sustained fit unmeasured |
| BR-05 / WA-11 / TR-17 all surfaces, coverage | — | tension | pass | Forward chest view: oblique walls, ceiling largely out of view (§4.2) |
| BR-07 / TR-12 offline run, sync | pass | partial | partial | Q-07a/b |
| BR-08 carry and wear | — | pass | — | |
| BR-09 / TR-08 edge, sustained | unverified | unverified | — | Segmenter + VLM + 4K capture + torch on one phone in a vest |
| BR-11 / TR-14 crack vs spalling | partial | — | partial | Q-11a |
| BR-12 / TR-15 position (WA-13, ±0.5 m, map) | — | tension | pass | §4.3: ±0.5 m over 1 km needs frequent absolute corrections; phone GNSS too coarse to anchor |
| BR-13 / TR-16 platform | — | partial | pass | |
| BR-14 / TR-11 live alert | pass | partial | — | Vibration through a vest may not be felt; Q-14a/b |
| BR-15 / TR-09 size, mass, skin temp (WA-14) | — | partial | — | Soft target; phone + mount + scale source + light > 173 g; heat against the chest |
| TR-10 battery | unverified | unverified | — | |
| TR-13 one record per crack | partial | — | pass | |
| WA-01 single bore, 2 m wide | — | dependency | — | Height unknown, so ceiling distance unknown |
| KIV-03 / KIV-04 / KIV-06 | KIV-04 may override VLM; KIV-06 blocks LoRA | KIV-06 blocks VIO tuning | KIV-03 not designed | |
| Q-07c / Q-13a data residency, hosting | — | — | unverified | Cloud assumed |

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

### Platform
| Alternative | Steelman | Where H-PL-1 wins |
|---|---|---|
| Self-hosted (PA-2) | Data stays with the customer | Needs customer IT (`UNVERIFIED`); same containers keep the switch cheap |
| Local-first (PA-3) | No external network needed | Replication cost; only if Q-07a/b rule out sync |
| Label Studio/CVAT + GIS (PA-5) | Mature tools | Map with error, coverage and contract validation stay custom |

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

### 4.4 Other failure modes
| # | Failure mode | Hits |
|---|---|---|
| 1 | Segmenter, VLM, 4K capture and torch together throttle the phone inside a vest; segmenter FPS falls, alert delay and coverage degrade | TR-08, TR-11, TR-17 |
| 2 | Scale source adds mass and, for lasers, site approval; without it severity is empty for every crack | TR-06, WA-05, Q-05e |
| 3 | VLM adds nothing over rule severity plus a small classifier (report to author; BR-04 still requires it) | TR-07 |
| 4 | Cloud hosting or evidence upload disallowed or impractical | TR-12, TR-16, Q-07c |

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
    subgraph Inspector [Inspector with phone in vest mount]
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

## 7. Platform UI (wireframes; all data is SAMPLE)

**P1 Runs** (TR-16, TR-17)
```
+------------------------------------------------------------------------------+
| Tunnel Crack Monitor                           [Runs] [Map] [Queue] [Health] |
| Run      Date     Length  Coverage  Cracks  Unreviewed  Sync                 |
| R-0003   SAMPLE   1000 m  71 %      14      9           complete             |
| R-0002   SAMPLE   1000 m  64 %      11      0           complete             |
| R-0001   SAMPLE    620 m  --        6       6           partial (resume)     |
+------------------------------------------------------------------------------+
```

**P2 Map and coverage** (TR-15, TR-17)
```
+------------------------------------------------------------------------------+
| Run R-0003 (SAMPLE)   anchor: surveyed portal P1   position: VIO + markers   |
| [ map: tunnel alignment line, crack dots with error circles ± m ]            |
| Unfolded lining     0m        250m        500m        750m       1000m       |
|   Ceiling          ....######..........####.............######......        |
|   Wall L           ##############..##########################...    # = seen |
|   Wall R           ########################....##############...    . = NOT  |
|   Floor            ######################################..........  inspected|
|   Cracks              S2(WR)       ?(C)        S3(WL)        S1(F)           |
| Legend: S1-S3 proposed size classes | ? = no scale | WL/WR/C/F = surface      |
+------------------------------------------------------------------------------+
```

**P3 Review queue** (TR-05, TR-14)
```
+------------------------------------------------------------------------------+
| Review queue (SAMPLE)                    sort: [priority v] stratum: [all v] |
| Pri Crack   Position        Surf  Class      Sev rule/VLM  Width   Flags     |
|  1  R3-C07  412.3 m ±0.6 m  WL    crack      S1 / S3       1.8 mm  disagree  |
|  2  R3-C02  118.0 m ±0.4 m  C     spalling?  -- / S2       --      no scale  |
|  3  R3-C11  806.5 m ±0.9 m  WR    crack      S2 / S2       3.1 mm  random    |
+------------------------------------------------------------------------------+
```

**P4 Crack detail and review** (TR-05, TR-06, TR-13, TR-14, TR-15)
```
+------------------------------------------------------------------------------+
| Crack R3-C07 (SAMPLE)                                         [< prev next >]|
| +---------------------------+  Segmenter: crack 0.83   Surface: wall left    |
| | evidence crop, native res |  Width 1.8 mm, length 420 mm (scale: laser)    |
| | [mask on/off] [scale dots]|  Severity: rule S1 | VLM opinion S3 (0.41)     |
| +---------------------------+  VLM: "branching crack, possible seepage"      |
| Position: lat x.xxxxxx, lon x.xxxxxx (SAMPLE) ±0.6 m | chainage 412.3 m     |
| Action: (o) Confirm ( ) Severity [S? v] ( ) Reclassify [v] ( ) Merge [id]    |
|         ( ) Correct position [   m] ( ) Cannot judge   Reason [__________]   |
|                                                              [Submit review] |
+------------------------------------------------------------------------------+
```

**P5 Health** (TR-05, TR-07, TR-14)
```
+------------------------------------------------------------------------------+
| Agreement on reviewed records (SAMPLE, not a test-section result)            |
| Severity vs human      n   weighted kappa     Width error vs reference       |
|   rule (size)         40   --                   median -- mm, p95 -- mm      |
|   vlm opinion         40   --                                                |
| Crack vs spalling     pred crack  pred spalling  pred other                  |
|   human crack           --          --             --                        |
|   human spalling        --          --             --                        |
| Flags: disagreement --%  no_scale --%  position_error > 0.5 m --%            |
+------------------------------------------------------------------------------+
```

## 8. Hardware concept image

![H-HW-1: inspector with phone in a vest mount (illustrative, not to scale)](solution_design_v1_hardware.svg)

Illustrative only: proportions, light cone and coverage are not to scale and are not measurements. The figure marks the open points: mount direction, ceiling coverage, scale source, and mass against the BR-15 reference.
