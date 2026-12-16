---
name: hardware-design
description: Produce the actual hardware design for the crack inspection device - block diagram, mass/power/thermal budgets, parametric CAD, electronics and parts list. Use for concept sketches or detailed hardware specs, enclosure, mount, light, battery or assembly work, after or alongside a hardware study.
argument-hint: "[concept | detail] [which concept or part]"
---

# Hardware design

Scope: $ARGUMENTS

`/hardware-study` finds and compares options; this skill turns one into design files. Read the register, the design brief, `research/hardware/` and `decisions/` first. `detail` needs an accepted hardware decision; without one, do `concept` and say so.

## concept (Develop phase)
One folder per concept in `design/hardware/concepts/<name>/`:
- `concept.md`: one-paragraph idea, Mermaid block diagram, how it is held or worn, and the BR it is most likely to fail.
- `budget.csv`: `item,qty,mass_g,volume_cm3,power_w,source,basis,tr_ids`, where `basis` is `declared`, `measured` or `UNVERIFIED`. Compute totals by script, not by hand, and compare them with the BR-15 reference.
- A simple CAD block model with every major part at real size, to prove it fits.

## detail (Deliver phase)
In `design/hardware/`:
| File | Contents |
|---|---|
| `spec.md` | Each spec with value, tolerance, TR ID and test |
| `architecture.md` | Block diagram, power tree, data links, connector list |
| `optics.md` | Calculator runs for nearest wall, highest ceiling and floor |
| `cad/*.py` | CAD as Python (CadQuery), dimensions read from one parameter file; export STEP and STL |
| `electronics/` | Only if custom electronics are needed: KiCad project, with the rule check report |
| `bom.csv` | Part, maker, part number, quantity, price, link, access date, second source, TR IDs |
| `thermal_power.md` | Heat paths, worst-case temperature, full-run energy with margin |
| `assembly.md` | Build order, fasteners, sealing, service access |
| `dfmea.md` | What can fail, effect on finding cracks or on the wearer, how it is caught |

Buy before building: if an existing phone or module meets the TRs, the design work is the light, mount, case and app, not a circuit board.

## Check before calling it done
1. Run every script from a clean start.
2. For each CAD model, print the bounding box, volume and estimated mass, check that parts do not overlap, then render views and **look at them**.
3. Budgets must close with margin. If they do not, report the conflict and the BR; do not trim an input to make it fit.
4. Every spec and part has a TR ID. Run the trace matrix.

## Say plainly what still needs a person
Circuit board layout for high-speed or radio parts, battery safety, ingress and electrical certification, hazardous-area approval, and manufacturability need a qualified engineer or supplier. List them in `spec.md`. Never order parts.
