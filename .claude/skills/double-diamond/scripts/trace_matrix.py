"""Print a Markdown matrix: requirement -> TR -> design -> decision -> test evidence.

A file counts for a TR when it mentions the ID (for example TR-04). That shows a link
exists, not that the design is right; use the design-reviewer subagent for that.
Standard library only. Usage: trace_matrix.py [--strict] [project_root]
"""

from __future__ import annotations

import csv
import re
import sys
from pathlib import Path

TEXT = {".md", ".py", ".csv", ".yaml", ".yml", ".json", ".mmd", ".html", ".txt", ".sql"}
TR_ID = re.compile(r"\bTR-\d{2,}\b")
DONE = re.compile(r"^\W*status\W+done\b", re.IGNORECASE | re.MULTILINE)


def mentions(root: Path, folder: str, *, only_done: bool = False) -> dict[str, list[str]]:
    """Map each TR ID to the files in a folder that mention it."""
    found: dict[str, list[str]] = {}
    for path in sorted((root / folder).rglob("*")):
        if not path.is_file() or path.suffix.lower() not in TEXT:
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        if only_done and not DONE.search(text):
            continue
        for tr in sorted(set(TR_ID.findall(text))):
            found.setdefault(tr, []).append(path.relative_to(root).as_posix())
    return found


def main() -> int:
    args = sys.argv[1:]
    strict = "--strict" in args
    positional = [a for a in args if a != "--strict"]
    root = Path(positional[0]) if positional else Path(".")
    register = root / "requirements" / "register.csv"
    if not register.is_file():
        print(f"ERROR {register} not found; run from the project root")
        return 1
    with register.open(newline="", encoding="utf-8-sig") as handle:
        rows = list(csv.DictReader(handle))

    active = [r for r in rows if r["status"] in {"confirmed", "proposed"}]
    trs = [r for r in active if r["type"] == "TR"]
    hardware = mentions(root, "design/hardware")
    software = mentions(root, "design/software")
    shared = mentions(root, "design")
    decisions = mentions(root, "decisions")
    tests = mentions(root, "experiments", only_done=True)

    def cell(files: list[str] | None) -> str:
        return "<br>".join(files) if files else "-"

    gaps: list[str] = []
    print("| BR | TR | Hardware | Software | Interface / other design | Decision | Test evidence |")
    print("|---|---|---|---|---|---|---|")
    for br in (r for r in active if r["type"] == "BR"):
        label = f"{br['id']} {br['statement']}".replace("|", "/")
        linked = [t for t in trs if br["id"] in re.split(r"\s*;\s*", t["traces_to"].strip())]
        if not linked:
            print(f"| {label} | **none** | - | - | - | - | - |")
            gaps.append(f"{br['id']}: no TR")
        for tr in linked:
            tid = tr["id"]
            owned = set(hardware.get(tid, [])) | set(software.get(tid, []))
            other = [f for f in shared.get(tid, []) if f not in owned]
            print(
                f"| {label} | {tid} ({tr['status']}) | {cell(hardware.get(tid))} "
                f"| {cell(software.get(tid))} | {cell(other)} "
                f"| {cell(decisions.get(tid))} | {cell(tests.get(tid))} |"
            )
    for tr in trs:
        if tr["id"] not in shared:
            gaps.append(f"{tr['id']}: no design mentions it")
        if tr["id"] not in tests:
            gaps.append(f"{tr['id']}: no finished experiment mentions it")
    known = {r["id"] for r in trs}
    for tid in sorted(set(shared) - known):
        gaps.append(f"{tid}: used in {', '.join(shared[tid])} but not an active TR")

    print(f"\n**Gaps: {len(gaps)}**\n")
    for gap in gaps:
        print(f"- {gap}")
    return 1 if strict and gaps else 0


if __name__ == "__main__":
    sys.exit(main())
