---
name: hardware-study
description: Compare wearable and handheld designs, edge compute devices, cameras, lighting, battery and cooling for the tunnel crack device. Use for hardware research, form factor, weight, power, heat, battery life or device selection questions.
argument-hint: "[topic, e.g. form factor | compute | camera and light | thermal]"
---

# Hardware study

Topic: $ARGUMENTS

Output: `research/hardware/<topic>.md`. Read `requirements/register.csv` and `requirements/open_questions.md` first. If an unanswered `blocking` question decides the result, do the study as a range of cases and say which answer selects which option.

## Order of work
1. **Imaging first**, because it decides whether cracks are visible at all. Run the calculator for each camera, lens and distance case, taking every input from a requirement, datasheet or stated assumption:
   ```
   uv run python .claude/skills/hardware-study/scripts/optics_budget.py --help
   ```
   If no exposure fits both the blur limit and the light available, change the light, distance, lens or speed before looking at compute.
2. **Form factor:** BR-15 comes first: list the whole system against the iPhone 13 reference in CLAUDE.md. Compare an existing phone with app, a custom phone-size device, and a phone-size sensor unit with compute elsewhere. Then compare mounting: handheld, helmet, chest, and split designs (camera on the head or hand, compute and battery on the belt or back). Judge weight and where it sits, hands-free use, distance and angle to walls and ceiling, steadiness, cable snags, and heat near the body.
3. **Compute:** list candidates from at least three classes: GPU module, NPU accelerator with a small host, and phone-class device or smart glasses. Search for the current line-up and prices; do not rely on memory.
4. **Power and heat:** work out battery energy and weight for a full run including camera, light and radio, with stated conversion losses and reserve. Give the cooling method, exposed surface temperature and throttling behaviour. Look up the applicable touch-temperature standard instead of quoting a limit from memory.
5. **System weight:** total compute, carrier board, camera, lens, light, battery, cooling, enclosure, cables and mount. A bare module's weight is not the device's weight.

## Comparison table
One row per candidate. Mark every value `declared` (with link and access date), `measured` (with experiment link) or `UNVERIFIED`.

`candidate | form factor | system weight | memory and bandwidth | power at the mode used | cooling | sustained speed on a similar model | VLM fits? (size, quantisation) | model runtime and unsupported operators | camera inputs | price and availability | risks`

TOPS figures at different precisions, or with sparsity, are not comparable. Say so rather than ranking on them.

## Rules
- Score against confirmed BRs only. A KIV item is never a criterion; mention its effect in one line at most.
- Remove options that fail a `must`, and name the requirement they fail, before scoring the rest.
- Show whether the ranking changes when the uncertain inputs move. If it does, that input is the next question or measurement.
- Include hot and humid tunnel conditions in the thermal case, not only room temperature.

## Finish with
Two or three shortlisted designs, what would change the ranking, and the cheapest test that would settle it. Propose matching TRs through `/requirement` and record the final choice with `/decide`. Never order hardware.
