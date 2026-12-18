# Tunnel Crack Finder

**Problem statement.** Cracks of any form in a 1 km tunnel must be found in low light, told apart from similar damage such as spalling, graded by severity and tagged with a position, by one person carrying a device similar in size and weight to an iPhone 13 that alerts them live, uses a vision-language model and reports to a monitoring platform. (BASED ON AMBIGIOUS REQUIREMETNS GIVEN)

Each part of this statement is a requirement confirmed by the customer (`requirements/register.csv`).

> **Status:** concept design v2 (`docs/3-develop/solution_design_v2.md`). All screens show sample data. There are no tunnel recordings yet, and no detection, speed, battery or position accuracy has been measured. The device is chosen at gate G3, which has not been reached.

Author: Muhammad Asyraf Bin Omar.

## Video


https://github.com/user-attachments/assets/7a3a30be-aaa2-4044-b0e5-cb8056eb2e40


Voice generated with ElevenLabs (elevenlabs.io). Music: "Wallpaper" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0. Sources: `media/product_video_v1/SOURCE.md`.

The components below follow the data path: the hardware captures, the AI on the phone detects and grades, and the platform stores, reviews and returns model updates.

## 1. Hardware

An iPhone 16 Pro on a chest harness carries the camera, LiDAR depth sensor, motion sensors and both AI models. A yaw swivel turns the camera to face one wall per pass, and an LED panel on the clamp lights the lining. Printed fiducial plates at surveyed positions give the phone absolute position fixes along the tunnel.

```mermaid
flowchart LR
    subgraph Carried["Carried by the inspector"]
        H[Chest harness] --> Q[Quick-release clamp]
        Q --> Y["Yaw swivel<br/>detents 0° / ±90°"]
        Y --> T["Tilt head<br/>−30° to +45°"]
        T --> P["iPhone 16 Pro<br/>camera · LiDAR · IMU · models"]
        T --> L["LED panel<br/>+ lens hood"]
        B["LED battery<br/>back strap"] -- cable --> L
    end
    F["Fiducial plates<br/>surveyed, both walls"] -. absolute position fix .-> P
    P -- "upload when docked" --> S[(Platform)]
```

| Part | Design choice |
|---|---|
| Compute and sensing | iPhone 16 Pro: main camera, LiDAR depth for scale, IMU for visual-inertial odometry |
| Mount | Chest harness, quick-release clamp, yaw swivel with detents at 0° and ±90°, tilt limited to −30° to +45° |
| Light | LED panel on the clamp, offset from the lens, with a lens hood; battery on the back strap |
| Position reference | 200 × 200 mm fiducial plates at surveyed chainages; between plates, visual-inertial odometry |

Satellite positioning does not reach inside a tunnel, so the customer's "GPS tag" is met with a chainage and an error estimate from the plates. Whether this satisfies the customer is an open question. All dimensions are placeholders (`initial`), and the mass of the carried system is `UNVERIFIED`. Source: `3D_design/v2/kcl/` (Zoo, KCL).

<table>
<tr>
<td><img src="3D_design/v2/frontview.png" alt="Front view, camera turned to the right wall" width="100%"></td>
<td><img src="3D_design/v2/sideview.png" alt="Side view from the wall the camera faces" width="100%"></td>
</tr>
<tr>
<td align="center">Front view (yaw −90°, tilt 15°)</td>
<td align="center">Side view, from the wall the camera faces</td>
</tr>
<tr>
<td><img src="3D_design/v2/backview.png" alt="Back view with the LED battery on the strap" width="100%"></td>
<td><img src="3D_design/v2/fiducial_plate.png" alt="Fiducial plate on the wall" width="100%"></td>
</tr>
<tr>
<td align="center">Back view: LED battery on the strap</td>
<td align="center">Fiducial plate on the wall</td>
</tr>
</table>

## 2. AI

Two models run on the phone. A segmenter finds cracks and spalling on full-resolution tiles and raises the first alert. A compact vision-language model (VLM) then checks the best crop of each crack and gives a severity opinion. Width is measured from the crop with LiDAR scale and is the primary grade. The VLM's answer is reported beside it.

```mermaid
flowchart LR
    C["Frame<br/>+ pose + depth"] --> S{"Sharp<br/>enough?"}
    S -- yes --> T["Full-resolution<br/>tiles"] --> G["Segmenter<br/>crack / spalling masks"]
    G --> K["Tracker<br/>one track per crack"]
    K --> A1(["Stage-1 alert<br/>vibration + sound"])
    K --> B["Best crop<br/>sharpest, lowest view angle"]
    B --> W["Width ± uncertainty<br/>→ rule severity"]
    B --> V["VLM<br/>crack check + severity opinion"]
    W --> A2(["Stage-2 alert<br/>severity"])
    V --> A2
    A2 --> R[("Crack record<br/>on the phone")]
```

| Element | Design choice |
|---|---|
| Detection | Segmenter on full-resolution tiles of every usable frame; runs ahead of the VLM |
| Tracking | One track per physical crack, using the phone's pose |
| Measurement | Width from an intensity profile on a crop rectified with LiDAR depth, with an uncertainty; severity by a size rule (classes `proposed`) |
| VLM | Fixed JSON answer set: crack check (crack, spalling or a named look-alike) and severity opinion, each tied to visible evidence |
| Load control | Under heat or queue load the VLM step is deferred to after the run, on the phone; the record is flagged `vlm_deferred` |
| Versions | Segmenter, VLM and prompt are released together as a model set, stored on every record |

**Training.** Before tunnel data exists (P0), the segmenter is trained on public crack datasets with tunnel-style augmentation. Public datasets are used for training only and are not evidence of performance in this tunnel. Once site recordings exist (P1), reviewed records and a miss audit feed a data flywheel:

```mermaid
flowchart LR
    A["Runs on phones"] --> B["Upload<br/>records, crops, audit frames"]
    B --> C["Review + miss audit"]
    C --> D[("Labels<br/>human or gauge")]
    D --> E["Dataset<br/>split by tunnel section"]
    E --> F["Training"]
    F --> G["Shadow test<br/>archived runs"]
    G --> H{"Release<br/>gate"}
    H -- fails --> F
    H -- passes --> I["Model set download<br/>when docked"]
    I --> A
```

Detailed design: `docs/3-develop/solution_design_v2.md` §5 and §9.

## 3. Platform

The phone needs no network during the walk. After the run, while docked, it finishes any deferred VLM work and uploads records, evidence, audit frames, telemetry and a low-resolution archive video. The platform runs on Supabase (Postgres, Storage, Auth). Reviewers confirm or correct each record there, and the reviewed labels feed the flywheel.

```mermaid
flowchart LR
    P["Phone app<br/>offline during the run"] -- "after the run<br/>SHA-256 checked" --> DB[("Supabase<br/>Postgres · Storage · Auth")]
    DB --> W["Web platform<br/>Runs · Map · Queue · Detail · Miss audit · Health"]
    W -- "reviews and labels" --> DB
    DB -- "dataset snapshots" --> TR["Training environment<br/>outside the platform"]
    TR -- "model set after release gate" --> DB
    DB -- "download when docked" --> P
```

| Element | Design choice |
|---|---|
| Upload | Starts after the run; a record is committed only with its evidence and a matching SHA-256; faces blurred on the phone first |
| Records | `schema_version` on every record; ordering by run clock and chainage |
| Reference data | `plates` and `alignment` tables with an explicit coordinate reference system |
| Coverage and telemetry | Estimated coverage per surface per metre; device telemetry per run |
| Learning data | `audit_frames`, `labels` (with `label_source`), `model_sets` registry |

**Phone app (sample data).** Mock-ups in the Google Stitch style, from `UI_design/v2/phone/phone_app.html`.

<table>
<tr>
<td><img src="UI_design/v2/phone/screenshots/precheck.png" alt="Pre-run checks" width="160"></td>
<td><img src="UI_design/v2/phone/screenshots/run.png" alt="Recording" width="160"></td>
<td><img src="UI_design/v2/phone/screenshots/alert.png" alt="Severity alert" width="160"></td>
<td><img src="UI_design/v2/phone/screenshots/docked.png" alt="Run finished, uploading" width="160"></td>
<td><img src="UI_design/v2/phone/screenshots/update.png" alt="Model update (planned, P1)" width="160"></td>
</tr>
<tr>
<td align="center">Pre-run checks</td>
<td align="center">Recording</td>
<td align="center">Severity alert</td>
<td align="center">Docked, uploading</td>
<td align="center">Model update (P1)</td>
</tr>
</table>

**Web platform (sample data).** Run it with `uv run python -m http.server 8001` in `UI_design/v2/`.

<table>
<tr>
<td><img src="UI_design/v2/screenshots/map.png" alt="Map and coverage" width="100%"></td>
<td><img src="UI_design/v2/screenshots/queue.png" alt="Review queue" width="100%"></td>
</tr>
<tr>
<td align="center">Map and coverage</td>
<td align="center">Review queue</td>
</tr>
<tr>
<td><img src="UI_design/v2/screenshots/crack_detail.png" alt="Crack detail and review" width="100%"></td>
<td><img src="UI_design/v2/screenshots/audit.png" alt="Miss audit" width="100%"></td>
</tr>
<tr>
<td align="center">Crack detail and review</td>
<td align="center">Miss audit</td>
</tr>
<tr>
<td><img src="UI_design/v2/screenshots/runs.png" alt="Runs" width="100%"></td>
<td><img src="UI_design/v2/screenshots/health.png" alt="Health" width="100%"></td>
</tr>
<tr>
<td align="center">Runs</td>
<td align="center">Health</td>
</tr>
</table>

Detailed design: `docs/3-develop/solution_design_v2.md` §8, §14 and §15.

## Repository layout

```
CLAUDE.md                 working rules, gates, commands
PRD.md                    product requirements
requirements/
  register.csv            BR / TR / KIV register (source of truth)
  open_questions.md       questions for the customer
research/                 option comparisons with sources and access dates
docs/
  3-develop/              concept designs v1 and v2
  ai_logs.md              AI interaction log
3D_design/v2/             hardware CAD as KCL (Zoo) and rendered views
UI_design/v2/             web platform and phone app mock-ups, screenshots
media/product_video_v1/   product video: script, narration, stage, build scripts
.claude/
  skills/                 project skills (requirements, studies, designs, decisions)
  agents/                 design-reviewer agent used before each gate
```

Folders such as `decisions/`, `design/`, `experiments/`, `configs/`, `data/` and `src/crack_inspect/` are created when their phase needs them.

## Process

The project follows a double diamond with four gates. It is in Discover and Define: gates G1 and G2 have not been passed.

| Phase | Output | Gate |
|---|---|---|
| Discover | Discovery report, open questions | G1: every requirement has the customer's wording and a source |
| Define | Design brief, solution-neutral technical requirements | G2: blocking questions answered or assumptions accepted in writing |
| Develop | At least three hardware and three software concepts, research, decisions | G3: hardware chosen, then software that fits it |
| Deliver | Designs and a P0 prototype: recorded video in, crack records out, on the chosen device | G4 |

Numbers without a source are marked `UNVERIFIED`; vendor specifications are reported beside measured values; severity classes stay `proposed` until the customer gives a scale; data splits follow contiguous tunnel sections. The full rules are in `CLAUDE.md`.

## Setup

Requirements: Windows 11, [`uv`](https://docs.astral.sh/uv/) (manages Python 3.11), `ffmpeg`, git.

```
# Check the requirement register
uv run python .claude/skills/requirement/scripts/check_register.py

# Build the requirement trace matrix
uv run python .claude/skills/double-diamond/scripts/trace_matrix.py

# Serve the web platform mock-up at http://127.0.0.1:8001
cd UI_design/v2 && uv run python -m http.server 8001
```

From G4 the quality gate is `uv run ruff check . && uv run mypy src/ && uv run pytest -q`.

## Where to find things

| Question | Document |
|---|---|
| What did the customer confirm? | `requirements/register.csv` |
| Requirements, assumptions, tensions and open questions | `PRD.md` |
| Current concept design | `docs/3-develop/solution_design_v2.md` |
| Option research | `research/` |
| How AI was used on the project | `docs/ai_logs.md` |
| Working rules for this repository | `CLAUDE.md` |
