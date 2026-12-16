# Tunnel Crack Finder

A lightweight handheld or wearable device that finds cracks in a 1 km tunnel in low light, tells them apart from spalling, grades their severity, alerts the inspector live, tags each crack with a position, and sends the results to a monitoring platform. A vision-language model (VLM) is part of the solution.

Author: Muhammad Asyraf Bin Omar.

## Status

| Item | State |
|---|---|
| Phase | Diamond 1, **Discover → Define** (gates G1 and G2 not passed) |
| Requirements | BR-01 to BR-15 confirmed by the customer; TR-01 to TR-17 `proposed`; KIV-03 to KIV-06 unconfirmed |
| Customer questions | 38 open, 18 of them blocking (`PRD.md` §17) |
| Hardware, model, platform | Not selected. Chosen at G3 with `decisions/` |
| Tunnel footage | None yet (KIV-06) |
| Code | None. `src/` starts after G3 |

The requirements are ambiguous and the project works ahead of them. Every statement carries a label: `BR` (confirmed), `KIV` (unconfirmed, not used for design), `WA` (working assumption), `TR` (technical requirement) or `UNVERIFIED` (no source or measurement). See `PRD.md` §4.

## Where to find things

| Question | Document |
|---|---|
| What did the customer confirm? | `requirements/register.csv` (source of truth) |
| What are we building, for whom, under which assumptions and tensions? | `PRD.md` |
| How do people and Claude work in this repo? | `CLAUDE.md` |
| Which options exist for the platform, hardware and AI? | `research/platform_design.md`, `research/hardware_design.md`, `research/ai_design.md` |
| What is the author's preferred concept, and how could it fail? | `docs/3-develop/solution_design_v1.md` (`proposed`) |
| What did we choose, and why? | `decisions/` (none yet) |
| How was AI used on the project? | `docs/ai_logs.md` |

## Repository layout

```
CLAUDE.md                 working rules, gates, commands
PRD.md                    product requirements (draft v2)
requirements/
  register.csv            BR / TR / KIV register
research/                 option comparisons with sources and access dates
docs/
  ai_logs.md              AI interaction log
  3-develop/              preferred concept (hypothesis) and its illustration
.claude/
  skills/                 project skills (requirement, studies, designs, decisions)
  agents/                 design-reviewer agent used before each gate
```

Folders such as `decisions/`, `design/`, `experiments/`, `configs/`, `data/` and `src/crack_inspect/` are created when their phase needs them (`CLAUDE.md`, Repository Layout).

## Process

The project follows a double diamond with four gates:

| Phase | Output | Gate |
|---|---|---|
| Discover | Discovery report, open questions | G1: every BR has customer wording and a source |
| Define | Design brief, solution-neutral TRs | G2: blocking questions answered or assumptions accepted in writing |
| Develop | ≥3 hardware and ≥3 software concepts, research, decisions | G3: hardware decision, then software that fits it |
| Deliver | Designs, P0 prototype (recorded video in, crack records out, on the chosen device) | G4 |

Key rules (full list in `CLAUDE.md`): numbers without a source are `UNVERIFIED`; KIV items never drive design; vendor specifications are reported beside measured values; severity stays `proposed` until the customer gives a scale; satellite positioning is not used as an in-tunnel position; data splits follow contiguous tunnel sections.

## Setup

Requirements: Windows 11, [`uv`](https://docs.astral.sh/uv/) (manages Python 3.11), `ffmpeg`, git.

```
# Check the requirement register
uv run python .claude/skills/requirement/scripts/check_register.py

# Build the BR → TR trace matrix
uv run python .claude/skills/double-diamond/scripts/trace_matrix.py

# Optics budget (crack width, distance, blur, light)
uv run python .claude/skills/hardware-study/scripts/optics_budget.py --help
```

From G4 the quality gate is `uv run ruff check . && uv run mypy src/ && uv run pytest -q`.

## Working with Claude Code

Project skills, invoked as slash commands:

| Skill | Use |
|---|---|
| `/double-diamond` | Run or check a phase, its report and exit conditions |
| `/requirement` | Add, confirm, change or promote a BR / TR / KIV item |
| `/gap-analysis` | Find missing requirements and write customer questions |
| `/hardware-study`, `/cv-study` | Compare hardware or computer-vision options |
| `/hardware-design`, `/software-design` | Produce designs |
| `/decide` | Record a choice in `decisions/` |
| `/experiment` | Plan, run and log a training run or benchmark (manual, needs approval) |
