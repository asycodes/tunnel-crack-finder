"""Validate requirements/register.csv. Standard library only; exit code 1 on any error."""

from __future__ import annotations

import csv
import re
import sys
from pathlib import Path

COLUMNS = [
    "id", "type", "priority", "status", "statement",
    "customer_wording", "source", "traces_to", "acceptance",
]
STATUSES = {
    "BR": {"confirmed", "proposed", "rejected", "superseded"},
    "TR": {"confirmed", "proposed", "rejected", "superseded"},
    "KIV": {"kiv", "rejected", "superseded"},
}
PRIORITIES = {"BR": {"must", "prefer"}, "TR": {"must", "prefer"}, "KIV": {"none"}}
ACTIVE = {"confirmed", "proposed"}
PLACEHOLDER = re.compile(r"\b(UNVERIFIED|TBD|TBC)\b", re.IGNORECASE)


def parents(row: dict[str, str]) -> list[str]:
    return [p.strip() for p in row["traces_to"].split(";") if p.strip()]


def check(rows: list[dict[str, str]]) -> tuple[list[str], list[str]]:
    """Return (errors, warnings) for the register rows."""
    errors: list[str] = []
    warnings: list[str] = []
    by_id: dict[str, dict[str, str]] = {}

    for row in rows:
        rid = row["id"]
        if rid in by_id:
            errors.append(f"{rid}: duplicate ID")
        by_id[rid] = row

    for row in rows:
        rid, kind, status = row["id"], row["type"], row["status"]
        if kind not in STATUSES:
            errors.append(f"{rid}: unknown type '{kind}'")
            continue
        if not re.fullmatch(rf"{kind}-\d{{2,}}", rid):
            errors.append(f"{rid}: ID does not match type {kind}")
        if status not in STATUSES[kind]:
            errors.append(f"{rid}: status '{status}' not allowed for {kind}")
        if row["priority"] not in PRIORITIES[kind]:
            errors.append(f"{rid}: priority '{row['priority']}' not allowed for {kind}")
        if not row["statement"]:
            errors.append(f"{rid}: empty statement")
        if not row["source"]:
            errors.append(f"{rid}: empty source")

        for parent in parents(row):
            if parent not in by_id:
                errors.append(f"{rid}: traces to unknown ID {parent}")
        if status == "superseded" and not parents(row):
            errors.append(f"{rid}: superseded but traces_to does not name the replacement")

        if kind == "BR" and status == "confirmed":
            if not row["customer_wording"]:
                errors.append(f"{rid}: confirmed without customer wording")
            if "still to be filed" in row["source"]:
                warnings.append(f"{rid}: customer source not filed yet (needed for G1)")

        if kind == "TR" and status in ACTIVE:
            known = [by_id[p] for p in parents(row) if p in by_id]
            if not parents(row):
                errors.append(f"{rid}: no parent BR")
            for parent_row in known:
                pid = parent_row["id"]
                if parent_row["type"] == "KIV":
                    errors.append(f"{rid}: derived from unconfirmed KIV item {pid}")
                elif parent_row["type"] == "TR":
                    errors.append(f"{rid}: traces to {pid}; trace to a BR instead")
                elif parent_row["status"] != "confirmed":
                    errors.append(f"{rid}: parent {pid} is '{parent_row['status']}', not confirmed")
            if not row["acceptance"]:
                errors.append(f"{rid}: no acceptance test")
            elif status == "confirmed" and PLACEHOLDER.search(
                row["statement"] + " " + row["acceptance"]
            ):
                errors.append(f"{rid}: confirmed but still contains a placeholder")

    covered = {
        p for r in rows if r["type"] == "TR" and r["status"] == "confirmed" for p in parents(r)
    }
    uncovered = [
        r["id"] for r in rows
        if r["type"] == "BR" and r["status"] == "confirmed" and r["id"] not in covered
    ]
    if uncovered:
        warnings.append(f"no confirmed TR yet for (needed for G3): {', '.join(uncovered)}")
    return errors, warnings


def main() -> int:
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("requirements/register.csv")
    if not path.is_file():
        print(f"ERROR {path} not found; run from the project root")
        return 1
    # utf-8-sig: Excel on Windows adds a byte-order mark when it saves CSV.
    with path.open(newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        if reader.fieldnames != COLUMNS:
            print(f"ERROR columns must be exactly: {','.join(COLUMNS)}")
            return 1
        raw = list(reader)
    for line, row in enumerate(raw, start=1):
        if None in row or None in row.values():
            print(f"ERROR data row {line} has the wrong number of columns (unquoted comma?)")
            return 1
    rows = [{k: v.strip() for k, v in row.items()} for row in raw]

    errors, warnings = check(rows)
    for message in warnings:
        print(f"WARN  {message}")
    for message in errors:
        print(f"ERROR {message}")
    print(f"{len(rows)} rows, {len(errors)} errors, {len(warnings)} warnings")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
