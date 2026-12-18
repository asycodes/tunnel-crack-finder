# Phone clamp notes

- `clamp.kcl` controls the clear opening between the inner rubber-pad faces. The parameter accepts 58–90 mm and is set to 72 mm. The CAD parameter limit is not a physical travel stop.
- At 72 mm, a 71.5 mm phone has 0.5 mm total lateral clearance; a smaller setting is needed for clamping, depending on pad compression. No grip-force or retention test has been performed.
- The 60 × 30 × 16 mm center sleeve has two opposed sliding tongues, each with 0.2 mm clearance per side. At 90 mm opening the nominal tongue engagement is 11 mm per side.
- Each jaw has a 30 × 12 × 4 mm phone-facing portion and a separate 1 mm rubber pad; its rear carrier joins the sliding tongue. Two M3 locking screws are supplied as separate components; tighten them onto the tongues after adjustment.
- The centered 14 mm diameter × 8 mm boss has a 7.5 mm deep, 5.1054 mm tap-drill bore, with a 1/4-20 UNC callout. The tripod and screw threads are represented by pilot/minor-diameter holes and nominal smooth shafts, not modeled helices; their apparent CAD overlap represents the unmodeled thread form.
- The model is a concept assembly. Tolerances, material, pad compression, screw retention, tapping/insert method and load capacity require verification before use.

# Tilt head notes

- `tilt_head.kcl` contains the tilt assembly; `tiltAngle` defaults to 0° and accepts -30° to +60°. Positive rotation is about +X toward -Y. The parameter limits are not physical stops.
- The yoke is 30 mm outside width, 25 mm overall height, 22 mm deep, with 4 mm arms and a 5 mm base. The 20 mm diameter × 20 mm long barrel has nominal 0.6 mm clearance above the base; its top rises 0.6 mm above the arm tops.
- The pivot uses a 5 mm nominal shaft, 5.2 mm bores and two 0.9 mm friction washers. A grooved 18 mm knob and slotted retaining cap form the lock. Compression, friction and load capacity have not been tested.
- The top stud and the underside mounting socket are assumed 1/4-20 UNC. Threads are nominal smooth geometry and tap-drill bores, not modeled helices; cosmetic thread overlaps are intentional. The underside tapped bore passes through the 5 mm base, so plate screw protrusion must be limited to avoid fouling the barrel.
- No quick-release profile or dimensions were supplied: the underside socket is a generic mounting interface, not a verified match to any plate or receiver. The attached plate and mechanism are not modeled. Check sweep clearance with the actual load and plate before use.
- `main.kcl` displays the new tilt head offset to the side of the existing clamp; they are not assembled together.

# Quick-release, harness, torso and assembly notes

These files were written by Claude Code by hand in the syntax Zoo generated for the parts above; they have not been run outside Zoo Design Studio. Open `main.kcl` (it loads `assembly.kcl`) and check for errors.

| File | Part | Serves | Dimensions |
|---|---|---|---|
| `phone.kcl` | iPhone 16 Pro body | TR-09 envelope; TR-01, TR-06 camera and LiDAR window | Outer size declared by Apple (149.6 × 71.5 × 8.25 mm); camera island size and position are placeholders |
| `clamp*.kcl` | Spring clamp | TR-09, BR-08 | Placeholders |
| `tilt_*.kcl` | Tilt head | TR-01, TR-17 (aim at walls, floor, ceiling; WA-11) | Placeholders |
| `qr_base.kcl` | Quick-release base, latch, insert | TR-09, BR-08 | Placeholders |
| `harness.kcl` | Chest plate (pad and shell), shoulder straps, chest strap, ladder locks, side-release buckles, back keepers | TR-09, BR-08 | Placeholders |
| `torso_ref.kcl` | Mannequin: torso, neck, head, arms, hands, thighs | None; illustrative, not a part | Illustrative proportions |
| `assembly.kcl` | Full chain and tilt parameter | As above | `mountHeight` is a placeholder |

- `qr_base.kcl` uses a T-slot rail (rail block plus overhanging lip on each side) as a stand-in for the dovetail in the prompt. The insert slides down from the top onto a bottom stop and is shown fully engaged. Clearance is 0.2 mm per face. The latch button is a placeholder body with no spring or detent modelled.
- The insert carries a 4.5 mm 1/4-20 nominal stud. It enters the tilt yoke's underside tapped bore, which passes through the 5 mm yoke base; 4.5 mm keeps the stud tip below the base top, so it does not foul the barrel (see the tilt head note on screw protrusion).
- The strap slots in the base are at z = ±21 mm, 40 × 4 mm, through the plate. How the strap is routed through them is not modelled.
- `clamp.kcl` now exports `clampParts` so the assembly can import it; no geometry changed. `main.kcl` now shows the assembly instead of the clamp and tilt head side by side.
- In `assembly.kcl`, the tilt-head layout is repeated from `tilt_head.kcl` so the assembly's `tiltAngle` drives the barrel, stud, clamp and phone together. If the layout in `tilt_head.kcl` changes, change it here too.
- The phone sits with its screen 0.2 mm from the clamp sleeve, facing the body, and its camera island facing forward. The clamp grips the phone at mid-height, so the camera island is clear of the jaws.
- Positive `tiltAngle` turns the camera toward the ceiling. At the limits (-30° and +60°), a hand calculation shows the phone clearing the harness panel; this has not been checked in CAD.
- CAD mass, if the tool reports one, is an estimate and is kept separate from a weighed mass (rule 5).

## Mannequin and harness (second version)

- `torso_ref.kcl` lofts cross-sections: rounded (stadium) sections for the torso and pelvis at 11 heights, circles for the neck, head, arms and thighs, and flat sections for the hands. z = 0 is the hip line. The proportions are illustrative adult values, not measurements of any user. It exports `bodyParts`.
- `harness.kcl` is built in the same body frame and is shaped to those sections:
  - Chest plate: 6 mm foam pad against the body and a 4 mm shell in front, centred 400 mm above the hip line, back face at y = 120.5 mm (the chest surface there).
  - Shoulder straps (35 × 3 mm, inner edge 62 mm from the centre line): each is the body's side profile at the strap's inner edge, offset 2 mm out and extruded across the strap width, so it rises from the plate, passes over the shoulder and runs down the back. It clears the neck by about 4 mm. Near the shoulder top the outer edge stands off the body by up to about 15 mm because the strap is flat across its width.
  - Chest strap (38 × 3 mm, centred 360 mm above the hip line): the torso section offset 1 mm out, from one side of the plate round the back to the other.
  - Ladder-lock buckles join each shoulder strap to a top corner of the plate; side-release buckles join the chest strap to the plate sides; keepers hold each shoulder strap where it crosses the chest strap on the back.
  - The straps follow straight lines between the loft sections, so the gap to the lofted body varies by a few millimetres.
- The profile coordinates in both files were generated by a script from the section table at the top of the script (in the session scratchpad, not in the project). Changing a body section means regenerating both files.
- `assembly.kcl` uses `mountHeight = 400mm` and `chestFrontY = 120.5mm`; they must match `harness.kcl`.

## v2 changes (solution_design_v2.md)

| File | Part | Change | Serves | Dimensions |
|---|---|---|---|---|
| `yaw_swivel.kcl` | Yaw swivel: fixed half (back plate, prongs, knuckles, pin, detent plunger) and moving half (knuckle, arm) | C1 / D-9 | TR-01, TR-17 | Placeholders |
| `led_light.kcl` | LED panel above the phone on an arm from the clamp sleeve; diffuser, cooling fins | C2 | TR-02, TR-03 | Placeholders; product not chosen |
| `led_battery.kcl` | LED battery on the back of the chest strap (cable not modelled) | C2 | TR-03, TR-10 | Placeholders |
| `lens_hood.kcl` | Open collar around the camera island; torch and LiDAR window clear | C10 | TR-01, TR-06 | Placeholders |
| `fiducial_plate.kcl` | 200 × 200 × 3 mm plate with an illustrative 4 × 4 code inside a black border | C5 / D-6 | TR-15 | Placeholders; pattern is not a real dictionary entry |

- `assembly.kcl`:
  - New parameter `yawAngle` (detents −90°, 0°, 90°; default −90°, camera toward +X).
  - The swivel sits between the quick-release insert and the yoke: yaw axis 24 mm ahead of the insert front (`yawAxisY` = 174.7 mm), yoke base 16 mm ahead of the axis (`headY` = 203.2 mm, 40 mm further forward than v1).
  - Every head-side part (fixed head, barrel, stud, clamp, phone, LED, hood) is turned about the yaw axis after its v1 placement.
  - Default `tiltAngle` is 15° (recommended passes tilt upward). The tilt range is now −30° to +45°: at yaw 0° the LED reaches the collar beyond about 50°.
  - A fiducial plate is placed 1 m to the camera side (half the 2 m tunnel width, WA-01) and 1.5 m ahead, at mount height, for reference only.
- Clearances checked by hand: at yaw ±90° the phone edge nearest the body is at y ≈ 139 mm, 8 mm in front of the harness plate. The LED battery sits behind the spine, clear of the back keepers.
- The harness size range (change C6) uses the existing ladder locks; it is not modelled as a separate part.
- `yaw_swivel.kcl`, `led_light.kcl` and `lens_hood.kcl` export flat arrays of separate solids instead of `union()` results. The Zoo engine rejected the union of the swivel blocks ("cannot handle this 3D union yet"), which share faces and cap planes. The moving half's arm starts 5 mm ahead of the axis, clear of the 4.2 mm pin bore, so the bore is cut from the knuckle alone.
- The author built the assembly in Zoo Design Studio on 2026-12-18 after the unions were removed; front, side, back and plate views are in `3D_design/v2/`. Clearances above are hand calculations, not measured in the model.
