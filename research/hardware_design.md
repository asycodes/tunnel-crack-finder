# Hardware Form Factors and Compute Architecture: Preliminary Research

Status: **exploratory, `proposed`**. Phase: Discover → Define. No device is shortlisted and no value here is measured. The form factor and device are chosen with `/decide` at G3, after measured values from an approved evaluation unit or the author's written acceptance of the risk (rule 5). Inputs: `PRD.md` v2 (§4, §7.1, §11, §16, §17), `requirements/register.csv`. Sources accessed 2026-12-17.

## 1. Constraints common to every concept

| Constraint | Source | Effect |
|---|---|---|
| Whole carried system similar in size and weight to an iPhone 13: 146.7 × 71.5 × 7.65 mm (80.2 cm³), 173 g | BR-15; Apple, declared; author reading 2026-12-17 that it covers light, battery and mount | Every concept is reported against these values with its difference. Tolerance is open (Q-15a, blocking), so nothing is rejected on an assumed tolerance. |
| Concepts are single holdable units; split carried designs are excluded | PRD §7.1 | The split designs requested for exploration are recorded in §5 for the author's decision and are not scored with the single-unit concepts. |
| Light enough to carry **and wear** | BR-08 | Wearing is within scope. Whether hand-held only is acceptable is Q-08b. |
| Live alert | BR-14 / TR-11 | Needs an alert channel on the carried unit (screen, sound or vibration; Q-14b). |
| Detection on device preferred | BR-09 (prefer) / TR-08 | Off-device detection is not excluded (Q-09). |
| GPS tag on each crack | BR-12 / TR-15 | Satellite positioning generally does not work inside a tunnel (rule 10). See §3. |
| Low light, device may carry its own light | BR-02 / WA-02 / TR-03 | Light output, mass and power are part of every concept's budget. |
| Skin-contact temperature | TR-09, PRD §11 | Limit `UNVERIFIED`. Candidate standard to consult: ISO 13732-1 (hot surfaces, contact). No limit is quoted here. |
| Imaging before compute | `hardware-study` skill | Whether a thin crack is resolvable at ceiling distance is decided by optics (PRD §7.1.1). All inputs are `UNVERIFIED` until Q-01a and Q-05a/b are answered. |

## 2. Compute architecture: (a) phone-centric vs (b) compact edge device

**(a) Phone-centric** maps to PRD HC-1 (phone and app) and HC-2 (phone with a clip-on light or range module). **(b) Compact edge device** with its own camera, positioning sensors and cooling maps to HC-3 (custom handheld unit). HC-4 (processing on a server) can be combined with either.

### 2.1 Compute classes (declared values only)

| Class | Example | Declared compute | Declared memory | Declared power | Declared size / mass | Source |
|---|---|---|---|---|---|---|
| Phone SoC | iPhone 13 (A15) | Not compared; vendor gives no comparable figure | `UNVERIFIED` | `UNVERIFIED` | 146.7 × 71.5 × 7.65 mm, 173 g (whole phone) | Apple |
| NPU accelerator + small host | Hailo-8L M.2 | 13 TOPS INT8 | Uses host memory | ≈1.5 W typical (module only) | Module mass `UNVERIFIED`; host (e.g. Raspberry Pi 5) adds mass and power, `UNVERIFIED` | Raspberry Pi; CNX Software |
| NPU accelerator for generative models + host | Hailo-10H (Raspberry Pi AI HAT+ 2) | 40 TOPS INT4 / 20 TOPS INT8 | 8 GB on board | 2.5 W (Hailo, declared); ≈3 W limit observed by a third party | `UNVERIFIED` | Raspberry Pi; CNX Software; J. Geerling |
| Embedded GPU module | Jetson Orin Nano 8 GB (Super) | 67 TOPS sparse / 33 TOPS dense INT8 | 8 GB | 7–25 W modes | Developer kit with carrier and heatsink: 103 × 90.5 × 34.77 mm (324 cm³, about 4× the BR-15 volume); module mass `UNVERIFIED` | NVIDIA; CNX Software |
| Not yet researched | Rockchip RK3588 boards, Qualcomm embedded modules, smart-glasses SoCs | `UNVERIFIED` | `UNVERIFIED` | `UNVERIFIED` | `UNVERIFIED` | `/hardware-study compute` |

TOPS figures above use different precisions and sparsity, so they are not comparable and are not used for ranking. Sustained speed on our model is `UNVERIFIED` for every row.

### 2.2 Comparison

| Criterion | (a) Phone-centric | (b) Compact edge device + camera + positioning + cooling |
|---|---|---|
| Mass against 173 g (TR-09) | An iPhone 13 alone equals the reference. Any added light, range sensor or mount exceeds it unless a lighter phone is used. Added mass `UNVERIFIED`. | Sum of module, carrier, camera, lens, light, battery, heatsink or fan, enclosure. No complete estimate yet; the developer-kit volume alone is about 4× the reference. |
| Camera control (TR-01, TR-02) | Built-in cameras; manual exposure and focus depend on the platform API. Lens and sensor are fixed. | Free choice of sensor, lens, focal length and global or rolling shutter, which the optics method needs at ceiling distance (PRD §16.4). |
| Light (TR-03) | Built-in torch output `UNVERIFIED`; likely insufficient at ceiling distance (to be checked with the optics method). Clip-on light (HC-2) adds mass. | Light designed for the measured need; its power draw adds to battery and heat. |
| Compute and VLM fit (TR-07, TR-08) | Phone NPU through Core ML or vendor runtimes; small VLMs with phone deployment paths exist (see `research/ai_design.md`). Sustained speed after heating `UNVERIFIED`. | Jetson-class modules run larger models; NPU options need operator support checks. Power 7–25 W (declared, Jetson) is difficult to dissipate in a phone-sized body. |
| Cooling and skin temperature (TR-09) | Passive only; throttling under sustained camera, light and NPU load `UNVERIFIED`. | Heatsink or fan sized for the chosen power mode; fan adds mass, noise and an ingress path. |
| Battery (TR-10) | Built-in battery shared with screen, camera and torch; runtime `UNVERIFIED`. | Sized to the measured load; mass grows with energy. |
| Positioning sensors (TR-15) | IMU, camera, GNSS, Wi-Fi and Bluetooth built in. | Each sensor added and integrated: IMU, optional GNSS for the portal fix, optional UWB or BLE radio. |
| Alert channel (TR-11) | Screen, speaker and vibration built in. | Buzzer, vibration motor or LED to add. |
| Development effort | Low hardware effort; app development and platform permissions. | High: electronics, enclosure, thermal design, drivers. |
| Site suitability (Q-05e) | Consumer device; ingress rating and hazardous-area status `UNVERIFIED`. | Can be designed to site rules once known. |
| Open question that decides it | Q-15c (is an off-the-shelf phone acceptable?) | Q-15a (tolerance on size and mass) |

**Observation.** (a) starts at the BR-15 reference mass and loses on camera control and light; (b) gains control and compute but its known parts already exceed the reference volume. The tension between BR-15 and on-device VLM inference (PRD §16.1, §16.2) applies to both and is not settled here.

## 3. Positioning ("dedicated GPS")

A dedicated GNSS receiver provides a fix at the portals only; inside the tunnel it generally has no signal (rule 10). The last portal fix is never stored as a crack's position. Every option below maps its result onto the surveyed tunnel line (Q-12b) and reports `position_source` and `position_error_m`.

| Option | `position_source` | What it needs | Error over 1 km | Mass / power |
|---|---|---|---|---|
| GNSS at the portals, as the start and end reference | `gnss` | Sky view at the portals | Portal fix only; in-tunnel `UNVERIFIED` | Phone: built in. Edge device: GNSS module, `UNVERIFIED` |
| Visual-inertial odometry (camera + IMU), corrected at both portals | `odometry` | IMU; texture on the lining (risk on plain shotcrete) | Drift `UNVERIFIED`, to be measured | IMU negligible; compute load `UNVERIFIED` |
| Pedestrian dead reckoning (step counting) | `odometry` | IMU | Drift `UNVERIFIED` | Negligible |
| Chainage markers read by the camera | `marker` | Markers on the walls (existence asked in Q-12b) | Bounded by marker spacing, `UNVERIFIED` | Compute only |
| Radio beacons (BLE or UWB) installed along the tunnel | `beacon` | Installation and site permission (Q-05e) | `UNVERIFIED` | Receiver: phone has BLE; UWB in some phones; edge device needs a module |
| Positioning over the tunnel network (BR-07) | `beacon` | Network type and infrastructure (Q-07a) | `UNVERIFIED` | Radio already present |
| Manual tag at a known point | `manual` | User action at reference points | Depends on point spacing | None |

A combination (portal GNSS + odometry + marker or beacon corrections) is the likely shape; the choice waits for Q-12a (accuracy) and Q-12b (coordinates or chainage).

## 4. Carry and wear options for single-unit concepts

Each option below keeps one carried unit and so stays within the PRD §7.1 scope. No option is scored: the criteria need measurements (blur, aim, heat) that do not yet exist.

| Option | Hands-free (BR-08) | Aim at walls and ceiling (WA-11) | Steadiness (TR-02) | Heat near skin (TR-09) | Alert (TR-11) | Main open point |
|---|---|---|---|---|---|---|
| Hand-held | No | Good; user points the device | Hand shake while walking | Hand contact | Screen, vibration | Fatigue over a shift (Q-08c) |
| Lanyard or belt clip | Yes | Poor for ceiling; fixed angle | Swing while walking | Through clothing | Vibration, sound | Coverage depends on a fixed angle (TR-17) |
| Chest or vest mount (single unit in a harness) | Yes | Fixed forward or tilted; ceiling coverage needs a wide field of view or tilt | Better than hand-held (body-coupled) | Through clothing | Vibration, sound | Ceiling distance and field of view (PRD §16.4) |
| Helmet or headwear mount (single unit) | Yes | Follows the head; ceiling easy to aim at | Head motion `UNVERIFIED` | Head contact, stricter comfort | Sound, vibration | Compatibility with required PPE (Q-05e); load on the neck |
| Integrated eyewear (camera, compute, battery and light in the frame) | Yes | Follows gaze | Head motion `UNVERIFIED` | Face contact; compute power severely limited by the frame | Audio, display if present | Light and compute in a frame of glasses mass; on-device VLM unlikely (`UNVERIFIED`) |

## 5. Split designs (outside PRD §7.1, recorded for the author's decision)

PRD §7.1 excludes designs that split the carried equipment across several units, because BR-15 is read as applying to the whole carried system (author, 2026-12-17). These designs are recorded so the trade-off is visible; they are not compared with §4. They re-enter the concept set only if the author changes PRD §7.1, for example after the customer answers whether BR-15 applies to the hand-held or head-worn part alone (proposed question below).

| ID | Design | What it gains | What it costs against BR-15 and other requirements |
|---|---|---|---|
| S-1 | Eyewear camera (and light) tethered to a back-worn edge unit with compute, battery and cooling | Head-aligned aim; heat and battery mass away from the face; room for Jetson-class compute and on-device VLM (BR-09, TR-07) | Whole system mass is the sum of both parts and exceeds 173 g by any likely margin (`UNVERIFIED` amount); cable snag risk (PRD §11); cable or wireless video link to design |
| S-2 | Vest-worn camera head with compute and battery in a back or hip pack | Stable chest-mounted view; larger battery and cooling | Same mass issue; was the v1 baseline, removed after BR-15 |
| S-3 | Phone in pocket or hand plus a wireless camera in eyewear or on the helmet | Uses phone compute and alerts; head-aligned camera | Two devices to charge and pair; wireless video bandwidth and delay (TR-11) `UNVERIFIED` |
| S-4 | Hand-held capture unit plus a hip-pack battery | Small hand unit; long runtime | Same mass issue; cable in the hand path |

Tension raised (rule 12): BR-15 as read today against on-device VLM inference (BR-04, BR-09) and against hands-free wear (BR-08). Only the author settles it, in `decisions/`.

## 6. What would change the ranking

| Input | Effect |
|---|---|
| Q-15a tolerance on size and mass; whether BR-15 covers the whole system | Decides whether (b) and §5 are feasible at all |
| Q-15c off-the-shelf phone acceptable | Removes or keeps (a) |
| Q-04b VLM on device or server | If server is allowed, compute on the carried unit can shrink to the detector |
| Q-01a minimum crack width; Q-05a/b distances | Optics: camera, lens and light, which dominate mass in (b) |
| Q-02b own light allowed and its limits | Light mass and power |
| Q-08b hand-held only or wearable | Removes or keeps §4 wear options |
| Q-05e site rules (PPE, batteries, hazardous area) | May exclude consumer phones or require certified parts |

## 7. Proposed next steps (each needs the author's approval)

1. Run `optics_budget.py` for a phone camera and for two embedded camera and lens pairs at a range of wall and ceiling distances, inputs marked `UNVERIFIED`.
2. Build a mass and volume budget per concept from datasheets (module, carrier, camera, light, battery, cooling, enclosure) against the BR-15 values.
3. Proposed customer question for `/gap-analysis`: "Does 'size and weight similar to an iPhone 13' apply to everything the inspector carries or wears, or to the part held in the hand?"
4. Later, with approval: a sustained-load heat test on an evaluation unit (rule 5).

## Sources

- Apple, iPhone 13 technical specifications, https://support.apple.com/en-au/111872 (accessed 2026-12-17)
- Raspberry Pi AI Kit (Hailo-8L), https://www.raspberrypi.com/products/ai-kit/ (accessed 2026-12-17)
- CNX Software, Raspberry Pi AI Kit, https://www.cnx-software.com/2024/06/04/70-raspberry-pi-ai-kit-combines-official-m-2-hat-with-hailo-8l-ai-accelerator/ (accessed 2026-12-17)
- Raspberry Pi AI HAT+ 2 (Hailo-10H), https://www.raspberrypi.com/products/ai-hat-plus-2/ (accessed 2026-12-17)
- CNX Software, AI HAT+ 2, https://www.cnx-software.com/2026/01/15/raspberry-pi-ai-hat-2-targets-generative-ai-llm-vlm-with-hailo-10h-accelerator/ (accessed 2026-12-17)
- J. Geerling, AI HAT+ 2 tests, https://jeffgeerling.com/blog/2026/raspberry-pi-ai-hat-2 (accessed 2026-12-17)
- NVIDIA, Jetson Orin Nano Super, https://developer.nvidia.com/blog/nvidia-jetson-orin-nano-developer-kit-gets-a-super-boost/ (accessed 2026-12-17)
- CNX Software, Jetson Orin Nano Super kit dimensions, https://www.cnx-software.com/2024/12/18/249-nvidia-jetson-orin-nano-super-developer-kit-targets-generative-ai-applications-at-the-edge/ (accessed 2026-12-17)
