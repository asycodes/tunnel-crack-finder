---
name: decide
description: Record one project decision in decisions/ with its evidence and rejected alternatives. Use when the author picks a form factor, device, camera, model, architecture or method, or asks to compare final options and settle on one.
argument-hint: "[decision to record]"
---

# Record a decision

Decision: $ARGUMENTS

The author decides; Claude prepares and records. If no choice has been made, write the file as `proposed` with a recommendation and ask.

## Steps
1. Read the linked BR and TR rows, research files, experiments and earlier decisions. Stop and report if the choice contradicts a confirmed BR or an accepted decision.
2. Check order: the software choice comes after the hardware choice it must fit (CLAUDE.md rule 6).
3. Create `decisions/NNNN-<slug>.md` with the next free number, using the template below.
4. Never edit the substance of an accepted decision. Write a new one and mark the old one `superseded by NNNN`.
5. List the TRs that follow and offer to add them with `/requirement`. Say whether a phase gate's conditions are now met.

## Template
```markdown
# NNNN: <choice in one sentence>
Status: proposed | accepted | superseded by NNNN
Date: YYYY-MM-DD
Requirements: BR-.., TR-..

## Context
What forced the choice, in three sentences or fewer.

## Options
| Option | Meets every must? | Main strength | Main weakness | Evidence (declared / measured / UNVERIFIED) |

## Decision
What was chosen and the deciding reason.

## Why not the others
One line each.

## Consequences
What gets easier, what gets harder, what is now fixed.

## Open assumptions
Each UNVERIFIED input this rests on, and how it will be checked.

## Revisit if
The specific result or customer answer that would reopen this.
```
