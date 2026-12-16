"""Check whether a camera setup can resolve a crack while the user walks.

Assumes the camera faces the surface squarely, the distance is much larger than the
focal length, and the lens is distortion-free. Oblique views and lens blur make the
real result worse, so treat a pass as "worth testing", not as proof.
Every input is required on purpose: take each one from a requirement or datasheet.
"""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass


@dataclass(frozen=True)
class Budget:
    gsd_mm_per_px: float
    crack_px: float
    max_distance_mm: float
    across_m: float
    along_m: float
    max_exposure_ms: float
    min_fps: float
    passes: int
    total_minutes: float


def compute(
    *,
    crack_mm: float,
    min_crack_px: float,
    distance_mm: float,
    pixel_um: float,
    focal_mm: float,
    across_px: int,
    along_px: int,
    speed_m_s: float,
    max_blur_px: float,
    overlap: float,
    tunnel_m: float,
    surface_width_m: float,
) -> Budget:
    """Pinhole-camera estimate of detail, blur, frame rate and coverage."""
    pixel_mm = pixel_um / 1000
    gsd = pixel_mm * distance_mm / focal_mm
    across_m = gsd * across_px / 1000
    along_m = gsd * along_px / 1000
    if surface_width_m <= across_m:
        passes = 1
    else:
        step_m = across_m * (1 - overlap)
        # Small tolerance so float noise at an exact fit does not add a pass.
        passes = 1 + math.ceil((surface_width_m - across_m) / step_m - 1e-9)
    return Budget(
        gsd_mm_per_px=gsd,
        crack_px=crack_mm / gsd,
        max_distance_mm=crack_mm / min_crack_px * focal_mm / pixel_mm,
        across_m=across_m,
        along_m=along_m,
        max_exposure_ms=max_blur_px * gsd / speed_m_s,
        min_fps=speed_m_s / (along_m * (1 - overlap)),
        passes=passes,
        total_minutes=passes * tunnel_m / speed_m_s / 60,
    )


def positive(text: str) -> float:
    value = float(text)
    if not math.isfinite(value) or value <= 0:
        raise argparse.ArgumentTypeError("must be a finite number greater than 0")
    return value


def positive_int(text: str) -> int:
    value = int(text)
    if value <= 0:
        raise argparse.ArgumentTypeError("must be greater than 0")
    return value


def fraction(text: str) -> float:
    value = float(text)
    if not 0 <= value < 1:
        raise argparse.ArgumentTypeError("must be at least 0 and below 1")
    return value


def main() -> None:
    parser = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    add = parser.add_argument
    add("--crack-mm", type=positive, required=True, help="smallest crack width to see")
    add("--min-crack-px", type=positive, required=True, help="pixels needed across that crack")
    add("--distance-mm", type=positive, required=True, help="camera to surface")
    add("--pixel-um", type=positive, required=True, help="sensor pixel size")
    add("--focal-mm", type=positive, required=True, help="real focal length, not 35 mm equivalent")
    add("--across-px", type=positive_int, required=True, help="pixels across the walking direction")
    add("--along-px", type=positive_int, required=True, help="pixels along the walking direction")
    add("--speed-m-s", type=positive, required=True, help="walking speed")
    add("--max-blur-px", type=positive, required=True, help="allowed motion blur")
    add("--overlap", type=fraction, required=True, help="overlap of frames and passes, 0 to <1")
    add("--tunnel-m", type=positive, required=True, help="tunnel length")
    add("--surface-width-m", type=positive, required=True, help="surface to cover around the section")
    args = vars(parser.parse_args())
    b = compute(**args)
    ok = b.crack_px >= args["min_crack_px"]

    print(f"Detail on surface      {b.gsd_mm_per_px:.4f} mm/px")
    print(f"Crack width in image   {b.crack_px:.2f} px (needs {args['min_crack_px']:g}): "
          f"{'PASS' if ok else 'FAIL'}")
    print(f"Max distance for that  {b.max_distance_mm:.0f} mm")
    print(f"Frame footprint        {b.across_m:.3f} m across x {b.along_m:.3f} m along")
    print(f"Longest exposure       {b.max_exposure_ms:.3f} ms (walking only; hand shake adds blur)")
    print(f"Minimum useful FPS     {b.min_fps:.2f}")
    print(f"Passes for full cover  {b.passes} with one camera, {b.total_minutes:.1f} min walking")


if __name__ == "__main__":
    main()
