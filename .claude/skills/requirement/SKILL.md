---
name: requirement
description: Add, confirm, change, promote or reject a requirement in requirements/register.csv. Use when the customer confirms or changes something, when deriving a technical requirement, or when a KIV item comes up as a possible requirement.
argument-hint: "[what changed, and who said it]"
---

# Update the requirements register

Request: $ARGUMENTS

`requirements/register.csv` is the source of truth. Read it before changing anything.

## Row types
| Type | Allowed status | Meaning |
|---|---|---|
| `BR` | `confirmed`, `proposed`, `rejected`, `superseded` | Business requirement. `confirmed` only if the customer said it |
| `TR` | `proposed`, `confirmed`, `rejected`, `superseded` | Technical requirement we derived. `confirmed` only if the author approved it |
| `KIV` | `kiv`, `rejected`, `superseded` | Idea the customer has not confirmed |

`priority` is `must` or `prefer` for BR and TR, `none` for KIV. `traces_to` holds IDs separated by `;`.

## Steps
1. Decide which case applies:
   - **The customer said it:** BR. Record their exact words in `customer_wording`, and who, when and where in `source`. If the source is missing, ask the author for it.
   - **We inferred it:** not a `confirmed` BR. Add it as `proposed`, or as a question in `requirements/open_questions.md`.
   - **We derived it from a BR:** TR. Write one testable statement with a number, unit and test condition in `acceptance`. A value with no evidence is written `UNVERIFIED`, and the TR stays `proposed`.
   - **The author is promoting a KIV item:** ask for the customer confirmation first. Then add a new BR with the next free ID, and mark the KIV row `superseded` with the new ID in `traces_to`.
2. Never reuse or renumber an ID. When a meaning changes, mark the old row `superseded`, put the new ID in its `traces_to`, and add a new row.
3. When a BR changes, list every TR, decision and research file that depends on it and say what must be rechecked. Do not rewrite those files without asking.
4. Run the check and fix every error:
   `uv run python .claude/skills/requirement/scripts/check_register.py`
5. If a BR or KIV row changed, update the digest in `CLAUDE.md` to match.

## Report
State the rows changed (old → new), what is affected downstream, and any question it opens.

## Example TR
`TR-01,TR,must,proposed,"Camera resolves the smallest required crack width at the working distance",,"derived from BR-01",BR-01,"At least UNVERIFIED px across a crack of UNVERIFIED mm at UNVERIFIED mm distance, on a printed crack-width target"`
