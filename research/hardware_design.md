# Hardware Form Factors and Compute Architecture: Preliminary Research

Status: **exploratory, `proposed`**. Phase: Discover → Define. No device is shortlisted and no value here is measured. The form factor and device are chosen with `/decide` at G3, after measured values from an approved evaluation unit or the author's written acceptance of the risk (rule 5). Inputs: `PRD.md` v2 (§4, §7.1, §11, §16, §17), `requirements/register.csv`. Sources accessed 2026-12-17 (§2.3, §2.4 and §4.1: 2026-12-18).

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

### 2.3 Phone candidates for (a)

All values are **declared** by the maker unless the source column names a third party. None is measured on our model (rule 5). Δ mass is against the BR-15 reference of 173 g; the mount, light and any scale module add to it. Sources accessed 2026-12-18.

| Phone | Size (mm), mass | Δ mass | SoC, RAM | Depth sensor (scale, TR-06) | UWB (beacon option, TR-15) | Ingress | Battery | On-device VLM path (WA-12, TR-07) | Source |
|---|---|---|---|---|---|---|---|---|---|
| Apple iPhone 18 Pro | 150.0 × 71.9 × 8.75, 211 g | +38 g | A20 Pro, dual 16-core Neural Engine; RAM not published (`UNVERIFIED`) | LiDAR Scanner listed on the shared 18 Pro / Pro Max specification page | Second-generation UWB | IP68 (6 m, 30 min, IEC 60529) | Capacity in mAh not published by Apple | Core ML / MLX; FastVLM has Core ML checkpoints (`research/ai_design.md`, licence to clear) | Apple |
| Apple iPhone 18 Pro Max | 163.4 × 78.0 × 8.75, 249 g | +76 g | As 18 Pro | LiDAR Scanner | Second-generation UWB | IP68 (6 m, 30 min) | Not published by Apple; third parties disagree (5088 and 5391 mAh) | As 18 Pro | Apple; GSMArena; DeviceSpecifications |
| Samsung Galaxy S26 Ultra | 163.6 × 78.1 × 7.9, 214 g | +41 g | Snapdragon 8 Elite Gen 5 for Galaxy; 12 GB (256/512 GB), 16 GB (1 TB) | None listed (`UNVERIFIED`) | Not found in the sources read (`UNVERIFIED`) | IP68 (1.5 m, 30 min) | 4855 mAh rated, 5000 mAh typical | Listed in the ML Kit GenAI (Gemini Nano) device table; Qualcomm runtimes; image-input support per device `UNVERIFIED` | Samsung; Qualcomm; O2; Google Fi; Google ML Kit |
| Google Pixel 11 Pro XL | 162.7 × 76.5 × 8.5, 226 g | +53 g | Tensor G6; 12 or 16 GB (third party) | None listed (`UNVERIFIED`) | UWB (third party) | IP68 (third party) | 5115 mAh typical, 5000 mAh minimum | ML Kit GenAI lists Pixel 10 at Gemini Nano v3; Pixel 11 entry not confirmed (`UNVERIFIED`) | Google Store; GSMArena |
| Google Pixel 11 Pro | 152.7 × 71.9 × 8.4, 204 g | +31 g | Tensor G6 | None listed (`UNVERIFIED`) | As Pro XL (`UNVERIFIED`) | As Pro XL (`UNVERIFIED`) | 4850 mAh | As Pro XL | Google Store; Vodafone UK |
| Fairphone (Gen. 6) / (Gen. 6+) | 156.57 × 73.28 × 9.6, 193 g (shop: 191.4 g) | +20 g | Snapdragon 7s Gen 3, 8 GB (Gen. 6); Snapdragon 7s Gen 4, 12 GB (Gen. 6+) | None | `UNVERIFIED` | IP55 | 4415 mAh, user-replaceable | No vendor GenAI runtime found; generic Android runtimes only (`UNVERIFIED`) | Fairphone support |
| ASUS ROG Phone 9 Pro Edition | 163.8 × 77 × 8.9, 227 g | +54 g, plus cooler | Snapdragon 8 Elite; 24 GB LPDDR5X; 1 TB | None | `UNVERIFIED` | IP68 | 5800 mAh (third party) | Qualcomm runtimes; most RAM in the set. AeroActive Cooler X Pro (clip-on fan) included with this edition; its mass `UNVERIFIED` and counts toward BR-15 | ASUS; GSMArena; Digital Trends |
| Samsung Galaxy XCover7 Pro (rugged) | 168.6 × 79.9 × 10.2, 240 g | +67 g | Snapdragon 7s Gen 3; 6 GB (128 GB model) | None | `UNVERIFIED` | IP68; tested against a subset of MIL-STD-810H | 4350 mAh, replaceable | `UNVERIFIED` | Samsung; Tesco Mobile; GSMArena |
| Apple iPhone 16 Pro | 149.6 × 71.5 × 8.25 (Apple), 199 g (third party) | +26 g | A18 Pro; RAM not published (`UNVERIFIED`) | LiDAR Scanner in Apple's sensor list (third-party summary) | `UNVERIFIED` | `UNVERIFIED` | Not published by Apple | As iPhone 18 Pro (Core ML / MLX) | Apple Refurbished; MacRumors; GSMArena; Vodafone UK; iDownloadBlog |
| Apple iPhone 17e | Height 5.78 in, depth 0.31 in; 169 g | −4 g | A19; 8 GB (third party) | None listed | `UNVERIFIED` | IP68 | Up to 26 h video playback (declared) | Core ML / MLX | Apple Support; Beebom |
| Google Pixel 10a | 153.9 × 73 × 9, 183 g | +10 g | Tensor G4; 8 GB | None listed | `UNVERIFIED` | `UNVERIFIED` | 5100 mAh typical | Gemini Nano support for 10a `UNVERIFIED` | Google Store |
| Samsung Galaxy A57 | 161.5 × 76.8 × 6.9, 179 g | +6 g | Exynos 1680; 8 or 12 GB | None listed | `UNVERIFIED` | `UNVERIFIED` | 5000 mAh | `UNVERIFIED` | GSMArena; SamMobile |
| Motorola moto g power (2026) | 208 g; size `UNVERIFIED` | +35 g | MediaTek Dimensity 6300 (entry level) | None listed | `UNVERIFIED` | IP68 and IP69; MIL-STD-810H | 5200 mAh | `UNVERIFIED` | FoneArena; Beebom; BetaNews |
| Nothing Phone (4a) | ≈205 g; size `UNVERIFIED` | +32 g | `UNVERIFIED`; 8 or 12 GB | None listed | `UNVERIFIED` | IP64 | `UNVERIFIED` | `UNVERIFIED` | GSMArena; MySmartPrice |

**Observations.**
- The iPhone 17e (169 g) is the only candidate under 173 g on its own. The Galaxy A57 (+6 g) and Pixel 10a (+10 g) are close. Among the flagships, the lightest are the Fairphone (+20 g), the Pixel 11 Pro (+31 g) and the iPhone 18 Pro (+38 g).
- Only the iPhone Pro models (18 Pro, 18 Pro Max and 16 Pro) list a built-in depth sensor. On the other phones, a scale source for size-based severity (WA-05, TR-06) means a clip-on module whose mass is added to the phone's.
- The phones with the most declared memory (ROG Phone 9 Pro Edition, 24 GB) and the rugged option (XCover7 Pro) are among the heaviest.
- Apple does not publish RAM or battery capacity. Memory budgets for the VLM on an iPhone therefore wait for a measurement (rule 5).
- Camera control (manual exposure and focus, TR-02, TR-03) is provided through AVFoundation on iOS and Camera2 on Android. The capability level per phone model is `UNVERIFIED` and was not checked in the sources above.

### 2.4 Cost

Cost is the author's selection criterion (2026-12-18); no customer requirement sets a budget. Prices are US list prices at launch in USD, unless stated. They vary by region, storage tier and date, and several makers changed them during 2026. Price per phone only; mount, scale module and software are excluded. Sources accessed 2026-12-18.

| Phone | Price (base storage) | Depth sensor | Mass | Note | Source |
|---|---|---|---|---|---|
| Motorola moto g power (2026) | $299.99 | No | 208 g | IP68/IP69; entry-level SoC | BetaNews |
| Nothing Phone (4a) | £349 / €349 (not sold in the US) | No | ≈205 g | IP64 | GSMArena |
| Google Pixel 10a | £499 (UK list); US price differs between store snapshots | No | 183 g | | Google Store |
| Samsung Galaxy A57 | €529 (Europe) | No | 179 g | | SamMobile |
| Apple iPhone 17e | $599 (256 GB) | No | 169 g | Only candidate under 173 g | PhoneArena |
| Samsung Galaxy XCover7 Pro | $599.99 (Verizon) | No | 240 g | Rugged | Verizon |
| Fairphone (Gen. 6+) | $649.99 (US); Europe €749 after a €100 rise (Gen. 6: €699) | No | 193 g | | Notebookcheck; Android Authority |
| Apple iPhone 16 Pro | $999 at launch (2024); $759 (128 GB) from Apple Certified Refurbished in 2026, one-year warranty, stock varies | **Yes (LiDAR)** | 199 g | 2024 model | MacRumors; Apple Refurbished |
| Google Pixel 11 Pro | $1,099 | No | 204 g | | 9to5Google |
| Apple iPhone 18 Pro | $1,199 | **Yes (LiDAR)** | 211 g | | MacRumors |
| Apple iPhone 18 Pro Max | $1,299 | **Yes (LiDAR)** | 249 g | | MacRumors |
| Google Pixel 11 Pro XL | $1,299 | No | 226 g | | 9to5Google |
| Samsung Galaxy S26 Ultra | $1,299.99 at launch; one report of $1,399.99 from October 2026 | No | 214 g | | Samsung US newsroom; TechRepublic |
| ASUS ROG Phone 9 Pro Edition | $1,499 | No | 227 g | Cooler included | Tom's Guide |

**Observations.**
- The iPhone 16 Pro is the lowest-cost phone with a built-in depth sensor: $200 below the iPhone 18 Pro at launch prices, or $440 below through the refurbished store, and 12 g lighter (third-party mass).
- Below $760, no phone has a depth sensor. A low-cost phone needs a clip-on scale module, whose cost and mass are `UNVERIFIED`.
- The entry-level phones (moto g power, Nothing Phone (4a)) have the least compute in the set. Whether a segmenter and a compact VLM fit on them is `UNVERIFIED` and needs measurement (rule 5).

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

### 4.1 Chest and vest mount designs

These options detail the chest or vest row of §4 for a phone-centric concept. Sources accessed 2026-12-18. Whether the site requires a high-visibility vest or other PPE is unknown (Q-05e). EN ISO 20471 is listed because it would apply if one is required: it sets minimum areas of fluorescent and retroreflective material per class (Class 3: 0.80 m² and 0.20 m²; OSHwiki).

| ID | Design | Example (declared) | Hands-free (BR-08) | Mass in BR-15 (TR-09) | Aim at walls and ceiling (WA-11) | Works with site PPE (Q-05e) | Development effort | Open points |
|---|---|---|---|---|---|---|---|---|
| V-1 | Chest strap harness with a quick-release phone clamp | SmallRig 6308: spring clamp with padded jaws, quick-release base with safety lock, chest 30.7–47.25 in; Ulanzi CM028: magnetic harness, portrait or landscape | Yes; the phone can be released into the hand | Harness and clamp mass not published by these makers; one generic kit lists 265 g (`UNVERIFIED` for the products named) | Tilt set at the clamp head | Worn over or under clothing, independent of any site vest; a strap over a hi-vis vest may cover part of its material | Off the shelf | Mass; whether the strap position conflicts with PPE |
| V-2 | Dock on an existing vest (MOLLE loops) | Motorola Klick Fast KF-MOLLEVEST: dock for body-worn cameras on MOLLE loops | Yes | Dock mass `UNVERIFIED`; vest supplied by the site or added | Fixed by the dock; tilt depends on the adapter | Needs a vest with MOLLE loops; hi-vis vests with MOLLE `UNVERIFIED` | Low; a phone adapter for the dock was not found (`UNVERIFIED`) | Phone adapter; vest availability |
| V-3 | Hi-vis vest with an integrated phone pocket and a camera window | Custom textile; no product researched | Yes | Vest mass replaces a strap; counts if the vest is not already required PPE | Fixed by pocket position | Same garment as the PPE; altering the vest may affect EN ISO 20471 conformity (`UNVERIFIED`) | Highest: textile design and conformity check | Conformity; sizes |
| V-4 | Magnetic plate on a vest or harness | Ulanzi CM028 (magnetic); Qi2 / MagSafe magnet rings | Yes | Plate mass `UNVERIFIED` | Tilt depends on the plate mount | Plate attaches to a harness or vest | Off the shelf | Retention force while walking `UNVERIFIED` |
| V-5 | Phone-specific harness from a phone maker | Crosscall X-Chest: harness whose attachment part ships only with some Crosscall phones | Yes | `UNVERIFIED` | `UNVERIFIED` | As V-1 | Off the shelf | Tied to one phone brand |

**Observations.**
- V-1 and V-4 work with any phone in the 150–169 mm candidate range of §2.3 and do not depend on the site's PPE. V-2 and V-3 depend on a vest the site may or may not require.
- None of the makers above publishes harness mass. The carried mass against BR-15 therefore stays `UNVERIFIED` until one is weighed.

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
- Apple, iPhone 18 Pro and 18 Pro Max technical specifications, https://www.apple.com/iphone-18-pro/specs/ (accessed 2026-12-18)
- Apple Support, iPhone 18 Pro, https://support.apple.com/en-ae/148590 ; iPhone 18 Pro Max, https://support.apple.com/en-us/148591 (accessed 2026-12-18)
- GSMArena, iPhone 18 Pro Max, https://www.gsmarena.com/apple_iphone_18_pro_max-14716.php ; DeviceSpecifications, https://www.devicespecifications.com/en/model/9f476840 (accessed 2026-12-18)
- O2, Galaxy S26 Ultra specifications, https://www.o2.co.uk/help/phones-sims-and-devices/samsung/galaxy-s26-ultra-android-16/specifications ; Google Fi, https://fi.google.com/about/phones/samsung-galaxy-s26-ultra-specs (accessed 2026-12-18)
- Samsung, Galaxy S26 Ultra, https://www.samsung.com/sg/business/smartphones/galaxy-s/galaxy-s26-ultra-cobalt-violet-1tb-sm-s948bzvqxsp/buy/ (accessed 2026-12-18)
- Qualcomm, Galaxy S26 series with Snapdragon 8 Elite Gen 5 for Galaxy, https://www.qualcomm.com/snapdragon/news/just-announced--the-samsung-galaxy-s26-series--powered-by-snapdr (accessed 2026-12-18)
- Google Store, Pixel 11 Pro and 11 Pro XL technical specifications, https://store.google.com/product/pixel_11_pro_specs (accessed 2026-12-18)
- GSMArena, Pixel 11 Pro XL, https://www.gsmarena.com/google_pixel_11_pro_xl_5g-14800.php ; Vodafone UK, Pixel 11 Pro, https://deviceguides.vodafone.co.uk/google/pixel-11-pro-android-17/specifications (accessed 2026-12-18)
- Google, ML Kit GenAI APIs overview and device list, https://developers.google.com/ml-kit/genai (accessed 2026-12-18)
- Fairphone, Technical specifications for The Fairphone (Gen. 6) and (Gen. 6+), https://support.fairphone.com/hc/en-us/articles/38046290703122 (accessed 2026-12-18)
- ASUS, ROG Phone 9 Pro Edition specifications, https://rog.asus.com/phones/rog-phone-9-pro/spec/ ; Digital Trends review, https://digitaltrends.com/mobile/asus-rog-phone-9-pro-review (accessed 2026-12-18)
- Samsung, Galaxy XCover7 Pro, https://www.samsung.com/uk/smartphones/others/galaxy-xcover7-pro-black-128gb-sm-g766bzkdeeb ; Tesco Mobile, https://support.tescomobile.com/customer/device/Samsung/GalaxyXCover7Pro (accessed 2026-12-18)
- SmallRig 6308 Quick Release Chest Strap Mount, https://www.bhphotovideo.com/c/product/1981752-REG/smallrig_6308_quick_release_chest_strap.html (accessed 2026-12-18)
- Ulanzi CM028 Go-Quick II magnetic chest mount, https://www.ulanzi.com/collections/phone-gears/products/chest-mount-harness-c021gbb1 (accessed 2026-12-18)
- Motorola Solutions, Klick Fast dock for MOLLE vests, https://shop.motorolasolutions.com/klick-fast-dock-for-molle-vests/product/KF-MOLLEVEST (accessed 2026-12-18)
- Apple Support, iPhone 16 Pro technical specifications, https://support.apple.com/en-gb/121031 (accessed 2026-12-18)
- Apple Refurbished iPhone 16 Pro, https://www.apple.com/shop/refurbished/iphone/iphone-16-pro ; MacRumors, refurbished iPhone 16 Pro pricing, https://www.macrumors.com/2026/02/04/apple-refurbished-iphone-16-and-16-pro/ (accessed 2026-12-18)
- GSMArena, iPhone 16 Pro, https://www.gsmarena.com/apple_iphone_16_pro-13315.php ; Vodafone UK, iPhone 16 Pro, https://deviceguides.vodafone.co.uk/apple/iphone-16-pro-ios-27/specifications ; iDownloadBlog, iPhone 16 Pro tech specs, https://www.idownloadblog.com/2024/09/09/iphone-16-pro-16-pro-max-tech-specs/ (accessed 2026-12-18)
- Apple Support, iPhone 17e technical specifications, https://support.apple.com/en-us/126470 ; Beebom comparison, https://gadgets.beebom.com/compare/apple-iphone-17e-8gb-512gb-vs-samsung-galaxy-s26-ultra-12gb-512gb ; PhoneArena price, https://www.phonearena.com/news/apple-iphone-17e-main-upgrade-tough-choice-the-one-that-hurts-samsung-most-opinion_id178645 (accessed 2026-12-18)
- Google Store, Pixel 10a specifications, https://store.google.com/us/product/pixel_10a_specs ; UK, https://store.google.com/gb/product/pixel_10a_specs (accessed 2026-12-18)
- GSMArena, Galaxy A57, https://www.gsmarena.com/samsung_galaxy_a57_5g-14379.php ; SamMobile, https://www.sammobile.com/news/galaxy-a57-is-official-thinner-lighter-faster-but-more-expensive/ (accessed 2026-12-18)
- FoneArena, moto g power (2026), https://www.fonearena.com/blog/471235/moto-g-power-2026-price-specifications.html ; Beebom, https://gadgets.beebom.com/news/moto-g-power-2026-with-dimensity-6300-and-5200mah-battery-launched ; BetaNews, https://betanews.com/article/motorolas-299-99-moto-g-power-2026-adds-water-resistance-and-a-larger-display (accessed 2026-12-18)
- GSMArena, Nothing Phone (4a), https://www.gsmarena.com/nothing_phone_(4a)_5g-14503.php ; MySmartPrice review, https://www.mysmartprice.com/personal-tech/mobiles/mobiles-reviews/nothing-phone-4a-review/ (accessed 2026-12-18)
- Verizon, Galaxy XCover7 Pro, https://www.verizon.com/business/shop/products/devices/smartphones/samsung-galaxy-xcover7-pro ; GSMArena, https://www.gsmarena.com/samsung_galaxy_xcover7_pro-13780.php (accessed 2026-12-18)
- Android Authority, Fairphone Gen 6 price increase, https://androidauthority.com/fairphone-gen-6-series-price-increase-3743986 ; Notebookcheck, https://www.notebookcheck.net/Fairphone-6-and-Fairphone-6-Plus-get-more-expensive-in-Europe-but-not-in-the-US.1471623.0.html (accessed 2026-12-18)
- 9to5Google, Pixel 11 Pro launches for $1,099, https://9to5google.com/2026/08/12/pixel-11-pro-launches-for-1099/ (accessed 2026-12-18)
- MacRumors, Apple announces iPhone 18 Pro and Pro Max, https://www.macrumors.com/2026/09/09/apple-announces-iphone-18-pro-and-iphone-18-pro-max/ (accessed 2026-12-18)
- Samsung US newsroom, Galaxy S26 series availability, https://news.samsung.com/us/samsung-galaxy-s26-series-and-galaxy-buds4-series-now-available-worldwide ; TechRepublic, https://www.techrepublic.com/article/news-samsung-galaxy-s26-ultra-cheat-sheet/ (accessed 2026-12-18)
- Tom's Guide, ROG Phone 9 Pro review, https://www.tomsguide.com/phones/android-phones/asus-rog-phone-9-pro-review-gaming-pro-and-battery-life-legend (accessed 2026-12-18)
- Crosscall, X-Chest, https://www.crosscall.com/en_GB/x-chest-CHST.BO.NN000.html (accessed 2026-12-18)
- OSHwiki, Protective clothing: reflective clothing (EN ISO 20471 classes), https://oshwiki.osha.europa.eu/no/themes/protective-clothing-reflective-clothing (accessed 2026-12-18)
