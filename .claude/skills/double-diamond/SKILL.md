---
name: double-diamond
description: Run, resume or check one double diamond phase (discover, define, develop, deliver) and write its report with links back to requirements. Use when starting or closing a phase, preparing a gate review, writing the design report, or asking what to do next.
argument-hint: "[discover | define | develop | deliver | status]"
---

# Double diamond phase

Phase: $ARGUMENTS (if empty, use `status`)

Read `CLAUDE.md`, `PRD.md`, the register and the previous phase's report first. Do one phase per session. Do not start the next phase until the author passes the gate.

## status
Run both checks, then list: current phase, exit conditions met and not met, files made out of date by newer requirements, and the single most useful next step.
```
uv run python .claude/skills/requirement/scripts/check_register.py
uv run python .claude/skills/double-diamond/scripts/trace_matrix.py
```

## discover (diverge)
Use `/gap-analysis`. Research current inspection practice, crack and spalling guidance, existing products, and how others locate things in tunnels. Do not propose solutions yet.
**Report:** `docs/1-discover/discovery_report.md`: what we know with sources, what we do not know, contradictions between requirements, and the questions to send.

## define (converge)
1. State the problem in one paragraph with no solution in it.
2. Write solution-neutral TRs through `/requirement`: what must be achieved and how it is tested, not which part to use.
3. Split shared limits into budgets: mass, volume, power, heat, alert delay, position error. Each has an owner (hardware or software) and a margin.
4. Update `PRD.md`. Replace what the new requirements broke and add a change log line.

**Report:** `docs/2-define/design_brief.md`: problem, users, ranked requirements, budgets, accepted assumptions, what is out of scope.

## develop (diverge, then choose)
1. Propose at least three hardware and three software concepts that differ in principle, not in part numbers. Give each the same inputs. If subagents are used, give each concept its own, so one idea does not steer the others.
2. Study them with `/hardware-study` and `/cv-study`. Sketch each with `/hardware-design concept` and `/software-design concept`.
3. Remove concepts that fail a `must` and name the BR. Score the rest on the budgets, and show how the ranking moves when uncertain inputs change.
4. Test the riskiest assumption of the leading concept with `/experiment`.
5. Pick hardware, then the software that fits it, with `/decide`. Keep one fallback.

**Report:** `docs/3-develop/concept_report.md`: concepts, drawings, comparison, what was rejected and why.

## deliver (converge)
1. `/hardware-design detail`, then `/software-design detail`, keeping `design/interfaces.md` in step with both.
2. Build P0, then test every `must` TR by its acceptance test. Log results in `experiments/`.
3. Run the `design-reviewer` subagent. Fix or answer every finding.

**Report:** `docs/4-deliver/design_report.md`, written for a reader who has not seen the repo: need → chosen design → why → evidence → limits. Include the trace matrix and the list of unmet or untested TRs.

## Every report
- Opens with the answer in five lines or fewer.
- Cites BR and TR IDs beside each choice, and links to the research, decision or experiment behind it.
- Marks numbers `declared`, `measured` or `UNVERIFIED`.
- Ends with open risks and what the next phase needs.

Close by running both checks and stating which gate conditions are met. The author passes the gate.
