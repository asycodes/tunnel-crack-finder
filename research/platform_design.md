# Monitoring Platform and Human Review: Preliminary Research

Status: **exploratory, `proposed`**. Phase: Discover → Define. Nothing here is a decision; the platform architecture is chosen with `/decide` at G3. Inputs: `PRD.md` v2 (§3, §4, §7.2, §11, §12, §16, §17), `requirements/register.csv`. Sources accessed 2026-12-17 (§4.1: 2026-12-18).

## 1. Requirement frame

| Item | Status | Effect on this study |
|---|---|---|
| BR-13 "software platform to monitor detected cracks" | Confirmed | The platform exists. TR-16 (records and evidence reach the platform and can be reviewed) is the main trace. |
| BR-03 / TR-05 severity with `severity_source` | Confirmed / proposed TR | `severity_source = human` (PRD §12) gives human review a trace. Severity classes stay `proposed` (rule 7). |
| BR-12 / TR-15 position with source and error | Confirmed / proposed TR | Position is shown with its source and error, or as empty. |
| BR-07 / TR-12 connection, offline-first sync | Confirmed / proposed TR (WA-07) | Sync must resume after link loss without loss or duplicates. |
| TR-17 not-inspected areas | Proposed TR (WA-11) | Coverage is shown; uncovered surface is never shown as crack-free. |
| Users, roles, report formats | **KIV-03** | No roles, account types or report exports are designed here. |
| Hosting | Open, Q-13a | Selects between the architectures in §4. |
| Whether data may leave the site | Open, Q-07c, Q-K6b | Selects between cloud and on-site hosting. |
| Same crack across visits | Open, Q-13b (blocking) | `crack_id` stays unique per run; no cross-visit matching is designed. |
| Display of spalling | Open, Q-11a | Spalling records are supported in the data model; how they are shown waits for the answer. |
| Retraining from reviewer corrections ("data flywheel") | **No BR behind it** | Recorded as a `proposed` P1 method that would serve TR-04, TR-05 and TR-14. It needs the author's decision and, if it adds customer-facing behaviour, a customer question (§6). |

## 2. Platform functions and their traces

| ID | Function | Serves | Notes |
|---|---|---|---|
| F-1 | Ingest crack records and evidence images; validate against the Crack Record Contract at write time | TR-16, TR-12 | Idempotent upload keyed by `run_id` + `crack_id`, so a retried sync creates no duplicates. |
| F-2 | Crack list with filters on severity, `severity_confidence`, `severity_source`, flags, run | TR-05, TR-16 | Empty severity is shown as "Unknown", never as S1 or 0. |
| F-3 | Position view: a linear chainage strip of the tunnel with an error bar per crack | TR-15 | Latitude/longitude view only if Q-12b asks for coordinates. Records with empty position are listed separately. |
| F-4 | Coverage view: inspected and not inspected surface per run | TR-17 | Uses the coverage output of the device. Wall, floor and ceiling shown separately (WA-11). |
| F-5 | Evidence viewer: native-resolution crop, frame context, detector mask or box | TR-16, TR-14 | Evidence at native resolution is also what a reviewer needs to judge a thin crack. |
| F-6 | Review action: confirm, correct severity, reclassify (crack, spalling, other, false positive), merge, split, correct position, mark "cannot judge" | TR-05, TR-13, TR-14, TR-15 | Human review of severity is in PRD §3 (Persona B, WA-09). |
| F-7 | Review queue ordered by flags (`rule_vlm_disagree`, `no_scale`, `low_quality_evidence`), low confidence and proposed S3 | TR-05, PRD §16.10 | Includes a random sample stratum (§3.2). |
| F-8 | Agreement metrics: model vs human per `severity_source`; crack vs spalling confusion from reviews | TR-05, TR-07, TR-14 | Reported on reviewed records; these are monitoring figures, separate from the single frozen-section evaluation. |
| F-9 | Label export for training (flywheel) | P1, `proposed` | Only after the author accepts the flywheel. Controls in §3.2. |

## 3. Human-in-the-loop flow

```mermaid
flowchart TD
    A[Device run: detect, track, grade, position] --> B[Local store on device]
    B -->|sync when link available, resumable, idempotent| C[Ingest and schema validation]
    C --> D[(Model records, immutable)]
    D --> E[Review queue: flags, low confidence, proposed S3, random sample]
    E --> F{Reviewer action}
    F -->|confirm| G[(Review records, append-only)]
    F -->|correct severity / class / position| G
    F -->|merge or split| G
    F -->|cannot judge| G
    D --> H[Effective view: latest review, else model output]
    G --> H
    H --> I[Monitoring views F-2 to F-5]
    G --> J[Agreement metrics F-8]
    G -.->|P1, proposed| K[Label export with section and split tag]
    K -.-> L[Training or gallery update, offline]
    L -.-> M[Model registry and device update after verification]
    M -.-> A
```

1. **Capture and local storage.** The device writes validated records and evidence locally. The run completes with no network (TR-12).
2. **Sync.** Upload resumes after a dropped link. Each record carries a key so a repeat upload is ignored. Bandwidth and coverage along the tunnel are `UNVERIFIED` (Q-07a, Q-07b); evidence image size per crack therefore sets whether sync can happen inside the tunnel or only at the portal.
3. **Ingest.** Records failing the contract are rejected with a logged reason; none are silently repaired.
4. **Review queue.** Records are prioritised by flag, confidence and proposed severity. A fixed share of records is drawn at random, so measured agreement is not biased toward hard cases. The share is a config parameter (`initial`).
5. **Review action.** Every action writes a new review record. Model output is never overwritten.
6. **Effective view.** The platform shows the latest review where one exists, with `severity_source = human`, and the model output otherwise. Both stay visible on the detail screen.
7. **Flywheel (P1, proposed).** Reviewed records are exported as labels, used for retraining or for updating a retrieval gallery (see `research/ai_design.md`, pattern 4), and a new model reaches the device only after verification.

### 3.1 Data model rules

- Model records follow the Crack Record Contract (PRD §12) and are immutable after ingest.
- Review records are a separate append-only table: review id, `run_id`, `crack_id`, field changed, previous value, new value, reason, time, and a reviewer reference. Audit needs the reviewer reference; its form (account, name, role) depends on KIV-03 and is not designed.
- Merge and split keep the original `crack_id` values, so the duplicate rate (TR-13) can be measured from reviews.
- **Proposed contract additions for the author to accept or reject before the contract freezes at G3:** `model_version` per record, so errors can be attributed to a model release; `review_state` ∈ {`unreviewed`, `confirmed`, `corrected`, `rejected`}. Neither is in PRD §12 today.

### 3.2 Controls for the flywheel (if accepted)

| Risk | Control |
|---|---|
| Test data leaks into training (rule 8) | Every reviewed record carries its tunnel section. Labels from the frozen test section are never exported. Splits are assigned per contiguous section before export. |
| The frozen test section is evaluated once (rule 8) | Each model release after the first needs a newly frozen, unseen section, or the author accepts in writing that later releases are compared on a validation section only. |
| Biased labels from a hard-case queue | The random stratum in step 4; export records which stratum each label came from. |
| Reviewer inconsistency | Double review of a sample; inter-reviewer agreement (weighted kappa) reported. Target `UNVERIFIED`. |
| Severity scale changes | Until the customer gives a scale (Q-03a), corrections are on the proposed classes. A new scale requires relabelling; labels carry the scale version. |
| Teacher or model labels mistaken for human labels | Each label carries `label_source` (`human`, `teacher`, `model`). |

## 4. Architecture alternatives

| ID | Architecture | Hosting and data residency | Works with WA-07 (offline run, later sync) | HITL support | Build and operations effort | Selected by |
|---|---|---|---|---|---|---|
| PA-1 | Cloud web application: managed database, object storage for evidence, single-page web UI, upload API | Data leaves the site | Yes, sync from the portal or over BR-07 | Custom review UI, full control | Moderate build; low operations | Q-13a = cloud and Q-07c = data may leave |
| PA-2 | Self-hosted containers on the customer's servers, same software as PA-1 | Data stays with the customer | Yes | Same as PA-1 | Moderate build; operations on customer IT (`UNVERIFIED` capacity) | Q-07c = data may not leave; customer hosts |
| PA-3 | Local-first: a site laptop or site server holds the full database; optional replication to a central instance | Data stays on site unless replicated | Yes; inspection, review and storage all work with no external network | Review on site, close to the inspection | Higher build (replication, conflict handling) | Weak or absent off-site network; site review wanted |
| PA-4 | Device-served web UI: the device hosts a read-only view over local Wi-Fi | On the device | Yes | Limited; no multi-run monitoring or shared review | Low | Only as a supplement for field checks; does not cover monitoring across runs on its own |
| PA-5 | Existing tools: an annotation tool (for example Label Studio or CVAT) for review, plus a GIS or asset-management system for the map and history | Depends on the tool's hosting | Yes, through import | Mature review UI; crack-record schema and chainage view need adaptation | Low build; integration and licence review | Customer already runs a GIS or asset system (not asked; see §6) |

Common to all: upload over HTTPS with authentication and encryption (PRD §11), resumable and duplicate-safe; one schema shared by device and platform; evidence stored as files referenced by `evidence_path`.

**Observations.** PA-1 and PA-2 can share one codebase and differ only in deployment, which keeps Q-13a open longer at low cost. PA-3 is the strongest fit if Q-07a/Q-07b show the tunnel connection cannot carry evidence images. PA-5 shortens the review UI work but the chainage strip, coverage view and contract validation (F-1, F-3, F-4) remain custom in every option.

### 4.1 Cloud stacks for PA-1

Each stack provides the parts PA-1 needs: a relational database, object storage for evidence, a host for the web application and upload API. Criteria come from H-PL-1 and the requirements: spatial queries for map coordinates (WA-13, TR-15), uploads that resume after a dropped link (TR-12), a route to self-hosting on the same software if Q-07c or Q-13a rule out cloud (PA-2), and low operations effort for a small scope (BR-13). Sources accessed 2026-12-18. Prices and the regions near the customer's site were not compared, because the customer's location and data-residency rules are unknown (Q-07c).

| ID | Stack | Database and spatial (WA-13) | Evidence upload after a dropped link (TR-12) | Route to self-hosting (PA-2) | Operations | Source status |
|---|---|---|---|---|---|---|
| CL-1 | Supabase (managed): PostgreSQL, Storage, Auth, APIs | PostgreSQL; PostGIS available as an extension with a `geography` type and spatial index | Storage supports TUS resumable uploads, 6 MB client chunks by default; available on self-hosted installs | Open-source stack, self-hostable with S3-compatible storage; the same software can run on customer servers | Managed; one service covers database, storage and auth | Supabase documentation read |
| CL-2 | Google Cloud: Cloud Run (containers) + Cloud SQL for PostgreSQL + Cloud Storage | PostGIS supported for all major PostgreSQL versions on Cloud SQL | Cloud Storage resumable uploads; a session stays valid for up to one week | Containers and PostgreSQL move to customer servers; object storage API differs and needs an adapter | Three managed services to configure and connect | Google Cloud documentation read |
| CL-3 | AWS: container service (App Runner or ECS) + RDS for PostgreSQL + S3 | PostGIS on RDS `UNVERIFIED` (documentation not read in this session) | S3 multipart upload `UNVERIFIED` (documentation not read in this session) | Containers and PostgreSQL portable; S3 API widely implemented by self-hosted stores (`UNVERIFIED`) | Several managed services | Not read |
| CL-4 | Azure: Container Apps + Azure Database for PostgreSQL + Blob Storage | PostGIS on the flexible server `UNVERIFIED` | Blob block upload `UNVERIFIED` | As CL-3 | Container Apps scale to zero by default with HTTP scaling rules; several managed services | Container Apps documentation read; database and storage not read |
| CL-5 | Firebase: Firestore + Cloud Storage | Document database; relational schema and spatial queries need workarounds (`UNVERIFIED` extent) | Cloud Storage resumable uploads | No self-hosted equivalent of Firestore | Managed | Not read; listed because H-PL-1 specifies a relational database |

**Observations.**
- CL-1 is the only stack in which the managed service and a self-hosted install run the same software. This keeps the PA-1 / PA-2 choice open until Q-07c and Q-13a are answered.
- CL-1 and CL-2 both meet the spatial and resumable-upload criteria from documentation that was read. CL-3 and CL-4 probably do as well, but this was not checked in this session.
- CL-5 does not provide the relational database that H-PL-1 specifies.

## 5. What would complete the design

| Missing input | Effect |
|---|---|
| Q-13a hosting, Q-07c data leaving site | Selects PA-1, PA-2 or PA-3 |
| Q-07a, Q-07b connection type and bandwidth | Where sync happens; evidence resolution and compression |
| Q-12b coordinates or chainage | Map or linear view in F-3 |
| Q-13b cross-visit tracking | Adds crack identity across runs and change-over-time views |
| Q-11a spalling | Whether spalling records are shown, hidden or reported |
| KIV-03 users and outputs | Roles, permissions and report formats (not designed until promoted) |

## 6. Proposed customer questions (for `/gap-analysis`, not yet in the register)

- May reviewers' corrections be used to retrain or update the detection model?
- Do you already use a GIS or asset-management system for this tunnel that the results should feed?
- Should a reviewer's identity be recorded with each correction?

## 7. Next steps

- Concept-level platform design with wireframes and sample data marked as sample: `/software-design concept platform`.
- Author decision on the flywheel (§1, last row) and on the two proposed contract fields (§3.1).

## Sources

- Label Studio, https://labelstud.io/ (accessed 2026-12-17)
- CVAT, https://www.cvat.ai/ (accessed 2026-12-17)
- Supabase, Resumable uploads, https://supabase.com/docs/guides/storage/uploads/resumable-uploads ; feature page, https://supabase.com/features/resumable-uploads (accessed 2026-12-18)
- Supabase, Configure S3 storage (self-hosting), https://supabase.com/docs/guides/self-hosting/self-hosted-s3 (accessed 2026-12-18)
- Supabase, PostGIS: geo queries, https://supabase.com/docs/guides/database/extensions/postgis (accessed 2026-12-18)
- Google Cloud, Resumable uploads, https://docs.cloud.google.com/storage/docs/resumable-uploads (accessed 2026-12-18)
- Google Cloud, Configure PostgreSQL extensions (Cloud SQL), https://docs.cloud.google.com/sql/docs/postgres/extensions (accessed 2026-12-18)
- Microsoft, Set scaling rules in Azure Container Apps, https://learn.microsoft.com/azure/container-apps/scale-app (accessed 2026-12-18)
