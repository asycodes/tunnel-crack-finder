# Product video v1: script and storyboard

Status: **narration approved by the author (2026-12-18).**

- Audience: new users and technical judges at a hackathon-style review (non-commercial use). Narration uses the ElevenLabs free plan, which requires attribution: "Voice: elevenlabs.io" on the end card and in the video description. One video, about 3 minutes 15 seconds, 1920 × 1080, narrated, captioned, with a licence-free music bed chosen after the narration exists.
- Design shown: `docs/3-develop/solution_design_v2.md` (hardware H-HW-2, AI H-AI-2 with C11, platform H-PL-2).
- Problem framing: `PRD.md` §1, §2 and §4.1 (BR-01 to BR-15), stated generally. The customer's name, any site and any logo are not shown.
- Honesty rules carried into the video: the design is a concept in the Discover/Define phase; every platform screen is labelled *sample data* and every render *concept*; no detection, accuracy, speed or battery figure is presented as a result; no statistic appears without a cited source (none is used in this draft).

## Narration (for approval)

Word count ≈ 430; about 2,650 characters, so the full narration fits several times in the voice service's free monthly allowance.

| Scene | Narration |
|---|---|
| S1 Problem | Concrete tunnel linings develop cracks. Each one has to be found, told apart from similar damage such as spalling, graded, and located, so that engineers can decide what to repair. In a one-kilometre tunnel with little or no light, this is done on foot. Satellite positioning does not reach inside a tunnel, so locations are hard to record, and the result depends on what the inspector could see and note at the time. |
| S2 Solution | This concept puts the inspection on a phone worn on the chest. A harness holds the phone hands-free, an LED panel lights the lining, and two AI models on the phone find cracks and grade them while the inspector walks. Everything they find goes to a review platform. |
| S3 Site set-up | Before the first inspection, small printed plates are fixed to the tunnel walls at surveyed positions. They give the phone fixed reference points, so every crack can be placed along the tunnel with a stated error. |
| S4 The walk | An inspection starts at the plate by the entrance. The inspector turns the camera head to face one wall and walks to the far end, then walks back, so the same setting faces the other wall. Two passes are recommended, not required. When a crack comes into view, the phone alerts the inspector. Once it has passed, a second alert gives its measured width, a proposed severity, and the vision-language model's check of whether it really is a crack. No network is needed during the walk. |
| S5 After the run | Back at the entrance, the phone is docked. It finishes any model work it postponed during the walk, then uploads the records, evidence images and a low-resolution video. The platform estimates how much of each surface was actually seen, and keeps the phone's temperature, frame rate and battery for every run. |
| S6 Review | On the platform, each run shows its coverage. The map places every crack along the tunnel, with a circle for its position error and the plates the phone detected. Surfaces that were not seen are marked as not inspected. The review queue puts uncertain records first: where the size rule and the model disagree, where a width sits close to a severity limit, or where the model doubts it is a crack. A reviewer checks the evidence and confirms or corrects it. A miss audit shows random full-resolution frames, so reviewers can count the cracks the models did not find. |
| S7 Improvement | Every review becomes a label. Reviewed records and audit frames train the next models, which are tested on archived runs before release. Phones download a new model set only when docked, and every record keeps the version that produced it. |
| S8 Status | This is a design concept. The screens use sample data, and no performance figures exist yet. The next steps are walking tests in a dark corridor, and answers to the open requirement questions. |

## Storyboard

Times are planned; the final cut follows the length of the generated narration.

| Scene | Time | Visuals | On-screen text | Source |
|---|---|---|---|---|
| S1 | 0:00–0:35 | Drawn tunnel interior, dark, a torch beam moving along the lining revealing cracks and a spalled patch; a satellite icon crossed out at the portal | "1 km · low light · on foot" | PRD §1, BR-01, BR-02, BR-05, BR-11; CLAUDE.md rule 10 |
| S2 | 0:35–0:55 | three.js turntable of the v2 assembly; labels appear on phone, LED, yaw swivel, harness | "Concept" badge | H-HW-2, `3D_design/v2/` |
| S3 | 0:55–1:10 | Plate render; top-down tunnel diagram with plates appearing at intervals on both walls | "Fiducial plates at surveyed positions" | v2 §6 |
| S4 | 1:10–1:50 | Top-down animation of pass 1 and pass 2 with the camera's view cone; phone mock-ups: pre-run check, run screen, stage-1 alert, stage-2 alert | "Pass 1 → / ← Pass 2 (recommended)", "No network needed" | v2 §3, §5; phone mock-ups (below) |
| S5 | 1:50–2:05 | Phone mock-up: docked, deferred VLM work, upload progress; cut to Runs screen | "Upload after the run" | v2 §5, §8, §9.1 |
| S6 | 2:05–2:45 | Screen recording of the v2 demo: Runs → Map (zoom on plates and error circles) → Queue (strata) → Crack detail → Miss audit | "Sample data" badge throughout | v2 §14, `UI_design/v2/` |
| S7 | 2:45–3:05 | Animated flywheel diagram; Health screen card "By model set"; phone mock-up "model set updated while docked" | "Planned (P1)" badge | v2 §9.3 |
| S8 | 3:05–3:15 | Plain status card: phase, what exists, next steps; end card with project title and repository link | "Design concept · sample data · no performance figures yet" | `CLAUDE.md` working focus |

## Phone mock-ups to design (in the style of the Stitch platform screens)

| Screen | Content | Serves |
|---|---|---|
| Pre-run check | Start plate detected, mount level, yaw detent matches the pass, storage free, model set in use, LED battery | TR-12, TR-15, TR-17 |
| Run | Pass and direction, chainage, walking-speed indicator, last alert, elapsed time; the phone is locked to the app | TR-02, TR-11, TR-15 |
| Alert, stage 2 | Width ± uncertainty, proposed severity, VLM crack check with evidence, chainage and surface | TR-05, TR-07, TR-11, TR-14 |
| Docked | Deferred VLM work, upload progress, model set download when available | TR-07, TR-12, TR-16 |

## Production pipeline

| Part | Method |
|---|---|
| Narration | ElevenLabs text-to-speech through its API, one request per scene, so scenes can be regenerated separately |
| Music | A licence-free track chosen after the narration exists, mixed under the voice with ducking |
| Platform footage | Scripted browser recording of `UI_design/v2/` (Playwright with the installed Chrome) |
| Diagrams, tunnel illustration, phone mock-ups | HTML/SVG pages animated by a time parameter and captured frame by frame in headless Chrome |
| Turntable | three.js page loading a glTF export of the v2 assembly from Zoo, rendered frame by frame |
| Captions | Burned in, plus `captions.srt` |
| Assembly | `build.py` calling ffmpeg; output H.264 MP4 under 10 MB for the README |
