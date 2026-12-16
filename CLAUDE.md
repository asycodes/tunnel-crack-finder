# How Claude works in this repo

Author: **Muhammad Asyraf Bin Omar**. Project: a lightweight handheld or wearable device that finds and grades cracks in a low-light tunnel.

This file says **how** to work. It changes rarely. **What** we build and **why** lives elsewhere:

| Question | Source (if two disagree, the higher one wins) |
|---|---|
| What did the customer confirm? | `requirements/register.csv` (source of truth) |
| What are we building, for whom, under which assumptions, tensions and open questions? | `PRD.md` |
| What did we choose, and why? | `decisions/` |

Read `PRD.md` §4 (requirements, KIV, working assumptions) and §16 (known tensions) before any study, design or report.

## Working focus

The project leans on **planning and research**: Discover, Define and Develop in the double diamond. The requirements are ambiguous and the project is working ahead of them: there is no tunnel data, no user interface preference and no confirmed user group yet.

- **Current phase: Diamond 1, Discover → Define** (G1 and G2 not passed). Reopened 2026-12-17 by new customer requirements BR-11 to BR-15. Update this line when a gate passes.
- **Develop (to G3):** design several complete solutions (hardware, software and their interface) at concept level, compare them, and choose one at G3. No `src/` code and no full training runs before G3.
- **Deliver (to G4):** prototype the chosen solution only. Detail each part only as far as the available evidence allows; where data or user preferences are missing, keep the design at concept level and list what would complete it.
- Small feasibility tests, and buying or borrowing an evaluation unit, need the author's approval each time.
- **Diverge before converging.** Do not favour a form factor or architecture because it was listed first or used before. Keep several concepts open until a decision in `decisions/` closes them. Size and weight targets (e.g. BR-15) are hardware specifications; they do not prescribe a product type.

## Writing style

All prose (PRD, reports, research, decisions, designs, replies) is professional, direct and scientific.
- State facts and their sources plainly. Prefer "The size and weight targets (BR-15) are hardware specifications" to "The size and weight target is an envelope, not a product type".
- No dramatic wording, slogans, rhetorical contrasts ("X, not Y"), metaphors or emphasis for effect.
- No mechanical or templated phrasing; vary sentence structure as a technical author would.
- Use precise terms and units. Say what is unknown and why, without hedging what is known.
- Keep only current content. Version control holds the history, so documents carry no change logs or records of superseded text.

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
12. **Tensions are surfaced, not settled:** the known tensions in `PRD.md` §16 are raised wherever they apply and decided only by the author in `decisions/`.

## Double Diamond and Phase Gates
| Phase | Question | Main outputs | Gate |
|---|---|---|---|
| **Discover** (diverge) | What is really needed? | `docs/1-discover/discovery_report.md`, `requirements/open_questions.md` | **G1**: every BR has customer wording and a source; register check passes |
| **Define** (converge) | Which problem do we solve? | `docs/2-define/design_brief.md`, updated `PRD.md`, solution-neutral TRs as `proposed` | **G2**: every `blocking` question answered, or its assumption accepted in writing |
| **Develop** (diverge, then choose) | Which solutions could work? | ≥3 hardware and ≥3 software concepts, `research/`, `docs/3-develop/concept_report.md`, `decisions/` | **G3**: hardware decision → software decision that fits it; every confirmed BR covered by a confirmed TR |
| **Deliver** (converge) | Does the chosen one work? | `design/`, P0 prototype, `docs/4-deliver/design_report.md`, verification results | **G4**: P0 = recorded video in, crack records out, on the chosen device; every `must` TR has a design and test evidence |

- Claude reports whether a gate's conditions are met; the author passes it.
- A new or changed BR reopens Define: say which outputs are now out of date.
- P1 (distillation, tracking improvements, VLM tuning) starts only after P0 works.
- Use the `design-reviewer` subagent before every gate, in a fresh context.

## Keeping documents in step
- A customer statement goes into `register.csv` first (`/requirement`), then into the `PRD.md` digest. Never the other way round.
- Customer questions live in `requirements/open_questions.md`; `PRD.md` §17 mirrors them.
- **AI log:** after each interaction, append one row to `docs/ai_logs.md` (Goal, what was asked, what was given, how it was checked, what was changed or rejected). Fill the "checked" and "changed" cells only with what the author actually said or did; otherwise write `author to fill`.

## Environment & Compute
- Local: Windows 11, `uv` (Python 3.11 managed by uv; there is no system `python`), `ffmpeg`, git. GPU: RTX 2050 4 GB, for small-batch inference only.
- Remote: Google Colab T4. Remaining compute units for this project: `UNVERIFIED`. Log units in each experiment file; stop and ask before any job estimated at >5 units.
- Target edge device: **not selected** (G3). Local or Colab speed is never evidence of edge speed.

## Repository Layout & Commands
Create folders when first needed; do not scaffold ahead of the current phase.
- `requirements/`: `register.csv` (source of truth) and `open_questions.md`.
- `research/hardware/`, `research/software/`: one comparison file per topic, with links and access dates.
- `decisions/NNNN-*.md`: one choice each, with the alternatives rejected.
- `docs/1-discover/` … `docs/4-deliver/`: the phase reports. `docs/ai_logs.md`: the AI interaction log.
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
| `/hardware-study` | Compare form factors, edge devices, cameras, light, battery and cooling |
| `/cv-study` | Compare detectors, VLMs, trackers and distillation against the hardware budget |
| `/hardware-design` | Produce hardware designs: budgets, CAD, electronics, parts list |
| `/software-design` | Produce software designs: on-device pipeline, alerts, API, platform |
| `/decide` | Record a choice in `decisions/` |
| `/experiment` | Plan, run and log training or an on-device benchmark (manual only) |

## Code Standards (from G4, for the prototype of the chosen solution)
- Python 3.11, full type hints, `mypy --strict` on `src/`. Algorithms are pure functions; camera, device and network I/O stay at the edges so the pipeline also runs on recorded video.
- Schemas validate crack records at write time, not only in tests. The schema is the Crack Record Contract in `PRD.md` §12.
- Deterministic: seeds from config, package and runtime versions written into every experiment log.
- Tests import from `src/crack_inspect`; tests never define the code under test.
