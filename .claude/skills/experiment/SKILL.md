---
name: experiment
description: Plan, run and log one training run, model comparison or on-device benchmark.
argument-hint: "[what to test]"
disable-model-invocation: true
---

# Run one experiment

Test: $ARGUMENTS

## 1. Plan, then stop for approval
Create `experiments/<slug>.md` with status `planned`:
- Question, and the decision or TR the answer affects.
- Hypothesis and the result that would prove it wrong.
- Baseline, and the **one** thing that changes.
- Data and split (by tunnel section), device, config path, seed.
- Metrics with pass and fail limits written **before** running.
- Estimated time and compute units. Over 5 units needs explicit approval.

Before G3, only feasibility tests that answer a hardware or software study question are allowed. Show the plan and wait for the author's yes.

## 2. Run
- Record git SHA, config hash, package and runtime versions. Commit first or note that the tree is dirty.
- Tune on the tuning split only. Touch the frozen test section once, only when the author asks for the final evaluation.
- Keep failed and cancelled runs in the log.

## 3. Extra rules for on-device benchmarks
- Use the real pipeline: camera or recorded video in, crack record out. Model-only time is reported separately.
- Use the power mode, enclosure, mounting and battery intended for use. An open board on a desk is not a wearable.
- Run until temperature and speed settle, or for the full inspection time, whichever is longer. Log speed, power, chip temperature, surface temperature and ambient temperature over time.
- Report median and p95 delay, first-minute and settled FPS, peak memory, energy per run and throttling events.
- Stop if a surface that touches the body reaches the limit set in the plan. No skin contact before the surface temperature has been measured.

## 4. Log and conclude
Set status to `done` with results beside the baseline, spread across seeds where training is involved, compute units used, and five or more failure examples looked at by eye. Answer the question as `supported`, `not supported` or `inconclusive`. Then say which TR, research file or decision should change, without changing it unasked.
