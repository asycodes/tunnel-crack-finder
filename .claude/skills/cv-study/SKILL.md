---
name: cv-study
description: Compare computer vision and VLM approaches for crack detection, severity grading, tracking, distillation and low light, against the limits of the candidate edge devices. Use for software architecture, model choice, dataset, BoT-SORT, ensembling or teacher-student questions.
argument-hint: "[topic, e.g. architecture | detector | VLM | tracking | distillation | datasets]"
---

# Computer vision study

Topic: $ARGUMENTS

Output: `research/software/<topic>.md`. Read the register, `research/hardware/` and `decisions/` first.

## 1. State the budget
For each shortlisted device, write down the memory available to models, sustained power, required delay, runtime (such as TensorRT, ONNX Runtime or a vendor NPU compiler) and unsupported operators. If no device is shortlisted, label the study "exploratory" and make no final pick.

## 2. Compare system architectures before models
| Option | Check |
|---|---|
| A. VLM alone on device | Does it fit, does it find thin cracks at its input resolution, can it keep up? |
| B. Detector on every frame, VLM once per tracked crack, on device | Can both stay loaded within memory and heat limits? |
| C. Detector on device, VLM off device | Needs BR-07 answered. What still works when the link drops? May images leave the site? |

BR-04 asks for a VLM, so a design without one does not meet the requirements. If evidence says the VLM adds nothing, report that to the author as a finding; do not drop it.

## 3. Then compare the parts
- **Detection:** boxes, oriented boxes or segmentation. Cracks are thin and often diagonal, so a box is mostly background and resizing a full frame can erase them. Compare tiling or higher input size against speed. Measuring width needs a mask and a scale in mm.
- **Cracks vs look-alikes (BR-11):** calling spalling a crack is a false positive; missing a crack beside spalling is a false negative. Label spalling, joints, stains and formwork lines as their own classes instead of plain background, keep cracks that run through spalling, and report a crack/spalling confusion matrix. Look for public sets that label both, and check their licences.
- **Severity:** rules on measured width and length, a classifier, the VLM, or a mix. Limit the VLM to fixed classes with structured output. Check that the same crack gets the same grade on repeat runs and from different angles.
- **Tracking:** goal is one ID per physical crack, so it is graded and counted once. Cracks do not move; the camera does. BoT-SORT is the first candidate because it compensates for camera motion, but test it on plain, low-texture lining. Compare with ByteTrack and simple mask or position matching. Measure duplicates and merges per 100 m.
- **Teacher to student:** large model or ensemble offline as teacher, device-sized student. Compare with the same student trained on labels alone, or the gain is unproven. Audit teacher labels by hand on low-light frames.
- **Ensembling:** offline by default. On device only if the measured sustained budget still holds.
- **Low light:** better lighting and exposure, then training augmentation, then image enhancement. Enhancement costs time and can invent or erase thin lines, so test detection with and without it.
- **Quantisation:** check recall on thin cracks after conversion, not only overall accuracy.

## 4. Datasets
For each: link, licence (including commercial use), surface material, lighting, crack widths if known, label type, severity labels, and likely duplicates across splits. Public road or building cracks may not match this tunnel. State the gap and how much site footage is needed.

## 5. Evidence
- Prefer papers, official repositories and model cards; give link and access date. Check licences of code **and** weights.
- Published speed on another device or input size is `declared` for that setup only. Our speed is `UNVERIFIED` until measured.
- Include one strong simple baseline in every comparison.

## Metrics to propose as TRs
Crack-level recall by width band, false alarms per 100 m, severity confusion matrix with under-grading reported separately, duplicates per 100 m, crack/spalling confusion, p95 camera-to-alert delay, and sustained FPS after the device heats up. Targets come from the customer's error tolerance, not from published benchmarks.

## Finish with
A ranked shortlist per device, what eliminated the rest, the riskiest assumption, and the smallest `/experiment` that would test it. Record the choice with `/decide`.
