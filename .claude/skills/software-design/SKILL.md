---
name: software-design
description: Produce the actual software design - on-device crack pipeline, live alerts, positioning, sync, API and the monitoring platform. Use for software architecture, specs, interfaces, data model, API or platform screens, after or alongside a computer vision study.
argument-hint: "[concept | detail] [device | platform | interface | all]"
---

# Software design

Scope: $ARGUMENTS

`/cv-study` finds and compares methods; this skill turns the choice into design files. Read the register, the design brief, `research/software/`, `decisions/` and `design/hardware/` first. `detail` needs accepted hardware and software decisions; without them, do `concept` and say so.

## concept (Develop phase)
`design/software/concepts/<name>.md`: what runs on the device, on site and on the server; a Mermaid data-flow diagram; a delay and memory budget; what still works with no connection; and the BR it is most likely to fail.

## detail (Deliver phase)
| File | Contents |
|---|---|
| `design/interfaces.md` | Hardware/software boundary: sensor data, timing, power modes, memory and heat limits each side may rely on |
| `design/software/architecture.md` | System, container and component diagrams; main flows as sequence diagrams |
| `design/software/pipeline.md` | Capture → frame check → detect → track → severity → position → alert → store, each with input, output, time budget and failure behaviour |
| `design/software/alerts.md` | Alert states, repeat suppression (one alert per physical crack), confidence threshold, and fallback when the device is hot or low on battery |
| `design/software/positioning.md` | Method, start and correction points, error growth, how it maps to the tunnel line |
| `design/software/data_model.md` | Entities and schema, matching the Crack Record Contract; how human corrections are kept beside the model's output |
| `design/software/openapi.yaml` | Upload, resume after a lost connection, duplicate-safe retries, sign-in |
| `design/software/platform.md` + `screens/*.html` | Screens as clickable wireframes with sample data marked as sample |
| `design/software/test_plan.md` | Each TR with its test, data and pass limit |

## Design rules
- The live alert comes from the on-device detector. The VLM runs after and may refine the severity; it never delays the alert.
- Inspection and alerts work with no connection. Sync catches up later without losing or duplicating records.
- Spalling is a named class in the pipeline, not background (BR-11). How it is shown waits for the customer's answer.
- The platform shows position error, severity source and areas not inspected. It never shows a missing value as zero or as safe.
- Platform scope is BR-13 only: monitor detected cracks. Extra features are questions, not screens.

## Check before calling it done
1. Validate the OpenAPI file and schema with a tool. Open each wireframe and look at it.
2. Walk one crack through every file, from camera frame to platform screen. Field names, units and IDs must match at each step.
3. Walk three failures: connection lost for the whole run, device too hot, position lost halfway.
4. Every module and screen has a TR ID. Run the trace matrix.
