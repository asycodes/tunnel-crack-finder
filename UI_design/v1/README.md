# Platform UI demo (v1)

Five screens generated with Google Stitch (Runs, Map, Queue, Crack detail, Health), rendered from one shared data file. All values are illustrative sample data, not measurements or results.

Run from this folder:

```
uv run python -m http.server 8000
```

Then open http://localhost:8000. The screens load Tailwind, fonts and icons from the internet.

| File | Purpose |
|---|---|
| `demo_data.js` | The only place demo values live: tunnel, runs, coverage and crack records (PRD §12 fields). Edit this to change the demo. |
| `demo.js` | Derives rule severity, flags, coverage, queue order and Health figures from the data, renders each screen and links the screens. |
| `*_tunnel_crack_monitor.html` | Stitch screens, with their sample values removed and hooks added for `demo.js`. |
| `evidence_crop.svg`, `evidence_frame.svg` | Drawn placeholder evidence images; every record shows the same pair. |
| `index.html` | Opens the Runs screen. |

The rule-severity thresholds in `demo_data.js` (S1 under 0.3 mm, S2 under 1.0 mm) are placeholders (`initial`); S1 to S3 stay proposed classes. Review actions on the Queue and Crack detail screens are not saved.
