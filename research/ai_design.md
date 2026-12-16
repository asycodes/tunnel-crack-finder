# VLM Candidates and Pipeline Patterns: Preliminary Research

Status: **exploratory, `proposed`**. Phase: Discover → Define. No device is shortlisted, so the memory, power and operator budget that a software option must fit (rule 6) is unknown; nothing here is ranked as a choice. Software is chosen at G3 after the hardware decision. All speeds are declared by their authors for their own setup; our speed is `UNVERIFIED`. Inputs: `PRD.md` v2 (§2, §4, §7.2, §7.3, §16), `requirements/register.csv`, `research/hardware_design.md`. Sources accessed 2026-12-17.

## 1. Requirement frame

| Item | Status | Effect |
|---|---|---|
| BR-04 uses a VLM; TR-07 "a VLM grades and describes each tracked crack" | Confirmed / proposed TR (WA-06) | The VLM's role and location are open (Q-04a, Q-04b, blocking). A pattern that removes the VLM from the device is checked against TR-07 below. |
| BR-14 live alert; PRD principle 5 | Confirmed | The live alert comes from the detector and never waits for the VLM. |
| BR-11 / TR-14 crack vs spalling | Confirmed / proposed TR | Spalling is a named class in every pattern. |
| BR-03 / TR-05, TR-06 severity | Confirmed / proposed TR | Classes are `proposed` (PRD §7.3). A VLM grade is an opinion; `width_mm` needs a known scale (rule 7). |
| BR-09 / TR-08 on-device, sustained budget | Confirmed (prefer) / proposed TR | Fit is judged after the device is chosen. |
| KIV-04 a specific VLM | KIV | The customer named no model. The models below are candidates only. |
| KIV-06 tunnel data | KIV | No tunnel images or graded cracks exist; any fine-tuning, distillation or gallery depends on them. Public datasets are for training only (rule 8). |
| Fine-tuning and distillation | P1 (PRD §5) | Start after P0 works. P0 uses the VLM with prompting and constrained output. |

## 2. Candidate VLMs (declared values)

| Family | Sizes (total parameters) | Vision input | Weights licence | Deployment paths declared | Declared speed | Remarks |
|---|---|---|---|---|---|---|
| MobileVLM V2 (Meituan, Feb 2024) | 1.7B (MobileLLaMA 1.4B), 3B (2.7B), 7B (Vicuna-7B) | CLIP ViT-L/14 at 336 px with a lightweight projector | Model cards tagged Apache-2.0; repository notes that checkpoints keep their original licences (LLaMA/Vicuna lineage), so the terms need legal review | llama.cpp | 21.5 tok/s on Snapdragon 888 CPU and 65.3 tok/s on Jetson Orin GPU (MobileVLM V1 paper; model size and setup per the paper) | Oldest family here; 336 px input loses thin cracks unless a crop is used |
| Qwen2.5-VL (Alibaba, Jan 2025) | 3B, 7B, 32B, 72B | Native dynamic resolution; grounding (boxes) supported | 3B: Qwen Research Licence (non-commercial); 7B: Apache-2.0; larger sizes to check | Transformers, vLLM, llama.cpp community builds | `UNVERIFIED` for our setups | 3B licence blocks product use without permission; 7B is too heavy for a BR-15 device (`UNVERIFIED`), suited to server or teacher roles |
| Qwen3.5 small (Alibaba, 2 Mar 2026) | 0.8B, 2B, 4B, 9B dense; larger family members up to 397B-A17B | Natively multimodal (early fusion), image and video | 0.8B: Apache-2.0 (model card); other sizes to check | Jetson AI Lab page for 0.8B; LiteRT and Core ML community conversions | `UNVERIFIED` | Newest family; vision benchmark claims are the vendor's own |
| InternVL3.5 (OpenGVLab, Aug 2025) | 1B (1.1B), 2B (2.3B), 4B (4.7B), up to 241B | InternViT ≈0.3B encoder with dynamic tiling | `UNVERIFIED`; check model cards | Transformers, LMDeploy | `UNVERIFIED` | Same 0.3B encoder across small sizes; tiling keeps detail at a compute cost |
| Apple FastVLM (CVPR 2025) | 0.5B, 1.5B, 7B LLM variants (Qwen2) | FastViTHD hybrid encoder designed for high resolution with fewer tokens | `LICENSE_MODEL` terms `UNVERIFIED`; must be read before any product use | MLX and Core ML checkpoints; iOS demo app | 0.5B: 85× faster time-to-first-token than LLaVA-OneVision-0.5B at 1152 × 1152 (paper) | Strongest phone (Apple) path; high-resolution encoder suits thin cracks |
| SmolVLM2 (Hugging Face, Feb 2025) | 256M, 500M, 2.2B | Image splitting into tiles | Apache-2.0 (2.2B card; 256M and 500M to confirm) | Transformers, ONNX, MLX | `UNVERIFIED` | Smallest memory footprint; weakest reasoning expected (`UNVERIFIED` for this task) |

**Weight memory, arithmetic estimate only.** At 4-bit quantisation, weights take about 0.5 byte per parameter: ≈0.13 GB (256M), ≈0.4 GB (0.8B), ≈1 GB (2B), ≈2.3 GB (4.7B), ≈3.5 GB (7B). Vision encoder activations, the KV cache, the detector and the runtime come on top. Quantisation effects on thin-crack recall must be measured (cv-study).

**Concerns common to all candidates:** thin cracks erased by downsampling to the encoder's input size; hallucinated cracks or severities; validity of structured output; whether the same crack receives the same grade on repeat runs and from different angles; uncalibrated self-reported confidence.

## 3. Pipeline patterns

### Pattern 1: fast detector + native-resolution crop + compact VLM with structured JSON (LoRA in P1)

`frame → detector/segmenter (crack, spalling, other) → tracker → alert → best crop per tracked crack at native resolution → compact VLM → JSON {class, severity, confidence, description, flags} → record`

- Corresponds to PRD option B. The VLM runs once per tracked crack, so its load scales with cracks per minute rather than frames per second.
- Output is constrained to a JSON schema whose enumerations are the proposed classes; invalid output is retried once, then logged as a reason (TR-07).
- P0: prompted model with constrained decoding. P1: LoRA fine-tuning on reviewed tunnel crops, which needs KIV-06 data and the platform review loop (`research/platform_design.md`).
- `severity_confidence` from the VLM is uncalibrated; candidates are token probabilities over the class enumeration or agreement with rule-based severity.
- Risks: detector and VLM both resident within the device budget (TR-08); detector misses are never seen by the VLM.

### Pattern 2: full dedicated VLM on frames

`frame (or keyframe) → VLM → JSON with boxes, class, severity → record`

- Corresponds to PRD option A. There is no separate detector, so the alert would come from the VLM; this conflicts with PRD principle 5 and TR-11 as written. Raised for the author; kept for comparison.
- Variant: VLM on keyframes at a low rate. Coverage gaps between keyframes count against TR-17.
- Risks: sustained frame rate on a BR-15 device (`UNVERIFIED`, likely low); thin cracks at full-frame input resolution; box quality from VLM grounding.

### Pattern 3: offline VLM as teacher, tiny student at runtime

`offline: large VLM or ensemble labels crops (class, severity, description) → human audit → student training`  
`runtime: frame → student detector/classifier → tracker → alert → record`

- The VLM runs on a workstation, Colab or server; the device runs only the student. Fits the tightest hardware budgets.
- Against TR-07: on-device records carry no VLM grade. TR-07 is met only if Q-04a/Q-04b accept an offline VLM role, or if the VLM also grades each record after sync (pattern 5). Raised as a tension.
- Teacher labels are not ground truth (rule 7); `label_source = teacher`; audited by hand, with emphasis on low-light frames. The student must be compared with the same student trained on human labels alone, or the teacher's gain is unproven.
- PRD places distillation in P1.

### Pattern 4: embedding retrieval + lightweight classifier (no language model at runtime)

`frame → detector → crop → image encoder → embedding → k-nearest neighbours against a labelled gallery + linear classifier → class, severity, nearest examples → record`

- The encoder can be a VLM's vision tower or a standalone image encoder; candidates are to be compared.
- Updating the gallery with reviewed crops changes behaviour without retraining, which pairs with the platform review loop. The nearest gallery examples can be shown to the reviewer as the basis of a grade.
- Against BR-04/TR-07: no VLM at runtime. Same tension as pattern 3; compliant only through an offline or post-sync VLM role.
- Risks: needs a labelled gallery (KIV-06); generic embeddings may not separate width-driven severity classes; domain shift between public datasets and this lining.

### Alternatives

| ID | Pattern | Role of the VLM | Notes |
|---|---|---|---|
| 5 | Detector, tracker and rule or classifier severity on device; VLM on the platform or a server after sync (PRD option C, deferred) | Grades and describes every record after sync | Inspection and alerts work offline (TR-12). Depends on Q-04b and Q-07c (may images leave the site). |
| 6 | Pattern 1 on device with pattern 3 offline | On device and as teacher | The offline teacher improves the detector; the compact VLM keeps TR-07 on device. P1. |
| 7 | Segmentation + geometric rules for severity (width and length with a known scale) + VLM for description and flags only | Describes; flags disagreement with the rule grade | `severity_source = rule` primary; needs a scale (laser, depth or fixed distance) for mm (TR-06). |
| 8 | Classical image-processing baseline (ridge or line filters, morphology, thresholds) | None | Required simple baseline for every comparison (cv-study); not a candidate design. |
| 9 | Open-vocabulary detector as an offline labelling aid | None at runtime | Speeds up annotation of public and tunnel data; labels audited by hand. |

## 4. Pattern comparison (qualitative; no values measured)

| Criterion | 1 Detector + crop + compact VLM | 2 Full VLM | 3 Teacher → student | 4 Embedding retrieval | 5 VLM after sync |
|---|---|---|---|---|---|
| BR-04 / TR-07 as written | Meets | Meets | Depends on Q-04a/b | Depends on Q-04a/b | Depends on Q-04b |
| Alert from detector (BR-14, principle 5) | Meets | Conflict | Meets | Meets | Meets |
| Thin-crack detail (TR-01, TR-04) | Native crop helps the VLM; detector input size limits recall | Full-frame downsampling | Student input size limits recall | Detector input size limits recall | Same as 1 on device |
| Crack vs spalling (TR-14) | Detector + VLM check | VLM only | Student, taught by VLM | Gallery examples | Detector on device, VLM later |
| Severity provenance (TR-05, rule 7) | `vlm`, with rule cross-check | `vlm` | `classifier` | `classifier` | `rule`/`classifier`, then `vlm` |
| On-device load (TR-08) | Detector + small VLM | Highest | Lowest | Low | Detector only |
| Works with no network (TR-12) | Yes | Yes | Yes | Yes | Grading waits for sync |
| Usable in P0 without tunnel data | Yes, prompted VLM | Yes | No (needs data to distil) | No (needs gallery) | Yes |

## 5. Model fit per pattern (provisional)

| Model | Pattern 1 (on device) | Pattern 2 | Pattern 3 (teacher) | Pattern 4 (encoder) | Pattern 5 (server) |
|---|---|---|---|---|---|
| SmolVLM2 256M / 500M | Candidate for the smallest budgets | Fastest option to test | Too small as teacher | Encoder candidate | No |
| SmolVLM2 2.2B | Candidate | Possible | Weak teacher | Encoder candidate | Possible |
| FastVLM 0.5B / 1.5B | Candidate on Apple phones (Core ML/MLX); licence to clear | Candidate given high-resolution encoder | No | Encoder candidate | No |
| MobileVLM V2 1.7B / 3B | Candidate on Jetson via llama.cpp; low input resolution | Weak | No | Possible | No |
| Qwen3.5 0.8B / 2B / 4B | Candidate; Apache-2.0 at 0.8B | Possible at 0.8B | No | Encoder candidate | Possible |
| Qwen3.5 9B and larger | No (size) | No | Teacher candidate | No | Candidate |
| Qwen2.5-VL 3B | Licence blocks product use without permission | — | Research use only | — | — |
| Qwen2.5-VL 7B / 32B / 72B | No (size) | No | Teacher candidate | No | Candidate |
| InternVL3.5 1B / 2B | Candidate; licence to check | Possible | No | Encoder candidate | Possible |
| InternVL3.5 4B and larger | Possible at 4B on larger devices | No | Teacher candidate | No | Candidate |

"Candidate" means worth testing once a device is shortlisted. Fit within memory, power and operator support is `UNVERIFIED` for every cell.

## 6. Riskiest assumptions and smallest experiments (planned only; each needs the author's approval and `/experiment`)

| Assumption | Smallest test | Evidence it gives |
|---|---|---|
| A compact VLM can separate a crack from spalling on a native-resolution crop without fine-tuning | Prompted grading of crops from a public dataset that labels both, on the local RTX 2050 with 2–4 small models | Feasibility on public data only; no claim about this tunnel (rule 8) and no edge speed |
| Constrained JSON output is valid and repeatable | Same crops graded repeatedly and with small crop shifts; validity rate and grade agreement | Repeatability per model |
| Generic image embeddings separate crack, spalling and background | Linear probe and k-NN on frozen embeddings from 2–3 encoders, public data | Whether pattern 4 merits further work |

## 7. Questions that decide the pattern

Q-04a (VLM role), Q-04b (on device or server), Q-K4 (a specific VLM), Q-07c (may images leave the site), Q-03a/Q-03b (severity scale and width), Q-11a (spalling as a class), Q-K6a (tunnel footage).

## Sources

- MobileVLM V2, arXiv 2402.03766, https://arxiv.org/abs/2402.03766; repository https://github.com/Meituan-AutoML/MobileVLM; model card https://huggingface.co/mtgv/MobileVLM_V2-1.7B (accessed 2026-12-17)
- MobileVLM V1, arXiv 2312.16886, https://arxiv.org/abs/2312.16886 (accessed 2026-12-17)
- Qwen2.5-VL-3B licence, https://huggingface.co/Qwen/Qwen2.5-VL-3B-Instruct/blob/main/LICENSE; Qwen2.5-VL-7B, https://huggingface.co/Qwen/Qwen2.5-VL-7B-Instruct (accessed 2026-12-17)
- Qwen3.5-0.8B model card, https://huggingface.co/Qwen/Qwen3.5-0.8B; release report, https://www.marktechpost.com/2026/03/02/alibaba-just-released-qwen-3-5-small-models-a-family-of-0-8b-to-9b-parameters-built-for-on-device-applications/; Jetson AI Lab, https://www.jetson-ai-lab.com/models/qwen3-5-0-8b/ (accessed 2026-12-17)
- InternVL3.5, arXiv 2508.18265, https://arxiv.org/abs/2508.18265; repository https://github.com/OpenGVLab/InternVL (accessed 2026-12-17)
- FastVLM, arXiv 2412.13303, https://arxiv.org/abs/2412.13303; repository https://github.com/apple/ml-fastvlm (accessed 2026-12-17)
- SmolVLM2, https://huggingface.co/blog/smolvlm2; model card https://huggingface.co/HuggingFaceTB/SmolVLM2-2.2B-Instruct (accessed 2026-12-17)
