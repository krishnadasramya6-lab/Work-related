# 18 — Discovery Findings (M0 log)

Facts confirmed about the real systems. Add to this file as each fact is
checked. `docs/04-integration-contracts.md` Part C is the full checklist.

## Confirmed

| Date | Fact | Source | What it means |
|---|---|---|---|
| 2026-11-30 | Windchill version is **13.1.2.10** | Ramya (Windchill admin) | Modern release. Windchill REST Services (the OData interface) ships with 13.x, so `restFirst` is the right default strategy. Still to check: which REST domains are enabled. |
| 2026-11-30 | Jira is **Cloud** | Ramya | Use Jira REST API v3 and ADF text format. Jira Cloud cannot reach the on-premise Bridge, so polling stays the primary change signal (ADR-0003). Xray is therefore expected to be Xray Cloud — to confirm. |
| 2026-11-30 | A **separate Windchill test system exists** | Ramya | The Rehearsal stage has a home. All discovery and write tests run there, never on production. Its address is held by Ramya and goes in deployment config, not in this repository. |
| 2026-11-30 | Ramya has on-premise server access and Windchill admin rights | Ramya | She installs the Bridge and runs discovery steps on the server. |
| 2026-11-30 | **Xray is installed** on the Jira Cloud site | Ramya | Confirms ADR-0009. Still to confirm it is Xray Cloud (expected, since Jira is Cloud) and who can create its API key. |
| 2026-11-30 | A **Jira sandbox exists** — details held by Saish | Ramya (to verify with Saish) | The Rehearsal stage has a Jira side too. Address, access and whether Xray is installed there are not yet known. |
| 2026-11-30 | **Windchill REST Services are switched on** on the test system; 31 domains listed at `/Windchill/servlet/odata` | Ramya (screenshot of service root) | All four domains the design needs are present: **ProdMgmt v7, DocMgmt v7, ChangeMgmt v8, PrincipalMgmt v6**. `restFirst` strategy confirmed as viable. |
| 2026-11-30 | Extra domains present: **EventMgmt v7, Workflow v5, Audit v6, SavedSearch v6, ConfigurableLinks v1, EffectivityMgmt v5, DocumentControl v1, IE v1, CAPA v7, NC v7, QMS v7** | same | EventMgmt may let Windchill notify the IIM of changes instead of polling only (revisit ADR-0003 for the Windchill side). Workflow may drive lifecycle steps over REST, lowering the Info\*Engine fallback risk. IE v1 exposes Info\*Engine through the same door if a fallback is needed. ConfigurableLinks is a candidate home for Jira links on Windchill objects. All still to be exercised. |
| 2026-11-30 | **ChangeMgmt v8** offers the record sets `ChangeRequests`, `ChangeNotices`, `ChangeTasks`, `ProblemReports`, `Variances`, `Changeables`, plus the function `GetChangeLinkType` | Ramya (screenshot of the ChangeMgmt service document) | Every change object the design names (ECR, ECN, Change Task, Problem Report) is reachable over REST. `Changeables` is the route to the parts and documents a change affects, which change impact (`docs/15`) needs. The domain references PTC v5, DataAdmin v7, PrincipalMgmt v6 and ConfigurableLinks v1. Still to check: which sets allow create and update, and filtering by modified date. |
| 2026-11-30 | **DocMgmt v7** offers one record set, `Documents` | Ramya (screenshot of the DocMgmt service document) | Windchill documents are reachable over REST, which the requirement links (T1) and baseline publishing (`docs/14`) both need. The domain references PTC v5, DataAdmin v7, PrincipalMgmt v6, Visualization v4 and ConfigurableLinks v1. Still to check: create, revise, attach a file, and whether the four publication document types exist. |
| 2026-11-30 | **ProdMgmt v7** offers one record set, `Parts` | Ramya (screenshot of the ProdMgmt service document) | Parts are reachable over REST. The domain references NavCriteria v5, EffectivityMgmt v5, BomTransformation v3, CADDocumentMgmt v5, ProdPlatformMgmt v5, DocMgmt v7 and ConfigurableLinks v1, which suggests parts lists (BOM), effectivity and CAD links are reached through `Parts`. Still to check: how to read a part's BOM and its where-used parents, and how fast that is on real structures (`docs/15` §5–6). |
| 2026-11-30 | **One Change Request read successfully.** Type is a custom soft type `ComIrillicChangeRequest` ("IRILLIC Change Request") with a custom attribute `ComIrillicDepartment` and life cycle "IRILLIC Change Request Life Cycle". Full field list in `fixtures/windchill/change-request-sample.md`. | Ramya (pasted response) | (1) Soft-type awareness is required from day one, as `docs/04` §B.4 warned. (2) Enumerations arrive as `Value` + `Display`, so value maps key on `Value`. (3) `LastModified` exists with a +05:30 offset — normalise to UTC; filtering on it still to test. (4) `CreatedBy`/`ModifiedBy` are display names only; real user identity needs the `Creator`/`Modifier` links, which matters for echo suppression and people matching. (5) `ReservedBy` exposes checkout. (6) `AffectedObjects`, `ProcessObjects` and `Attachments` are navigation links, as change impact and ADR-0015 need. (7) A browser gets Atom XML by default; the connector must ask for JSON. One lifecycle state seen so far: `RESOLVED`. |
| 2026-11-30 | **One Document read successfully** (type `PTC.DocMgmt.Presentation`). Field list in `fixtures/windchill/document-sample.md`. | Ramya (pasted response) | (1) `Revision` (`A`) and `Version` (`A.1`, revision.iteration) are separate fields, which is exactly what revision-aware links need (Constitution Article 5, INV-T1). (2) Three identifiers exist: `ID` (`OR:…`), `VersionID` (`VR:…`) and `MasterID`. **Design point to verify:** `ID` very likely changes with every iteration, so a trace link must be keyed on `MasterID` plus `Revision`, not on `ID` as `docs/02` §1 currently assumes. Confirm by reading the `Versions` and `Revisions` links of a document with history. (3) `CheckoutState` and `WorkInProgressState` expose checkout, needed for the "checked out, cannot update" case. (4) `PrimaryContent` and `Attachments` links exist for file content. (5) Lifecycle state `INWORK` seen. |
| 2026-11-30 | **One Part read successfully** (soft type `Packagingpart`). Field list in `fixtures/windchill/part-sample.md`. | Ramya (pasted response) | (1) **A custom attribute `ComIrillicHighLevelAssemblyPartBoolean` already exists on parts.** This is very likely the High Level Assembly marker ADR-0015 needs; confirm with Saish/PDS Vision. (2) `UsedBy` is the where-used link and `Uses` is the BOM link, so change impact traversal (`docs/15` §5) has a REST route; speed on real structures still to measure. (3) `View` (`Design`) is explicit, as view-aware traversal needs. (4) `Alternates` and `Substitutes` exist, so cycle-safe traversal is a real requirement, not a precaution. (5) `DescribedBy`, `References` and `PartDocAssociations` link parts to documents. (6) Further custom attributes include `ComIrillicSafety_Critical` and `ComIrillicCritical_Component`, candidates for impact classification. (7) Same `ID` / `VersionID` / `MasterID` pattern as documents. |
| 2026-11-30 | `ComIrillicHighLevelAssemblyPartBoolean` **is** the High Level Assembly marker | Saish, relayed by Ramya | ADR-0015 routing keys on this attribute. A part with it set to true is an HLA. |
| 2026-11-30 | **`$format=json` works.** The JSON form is `{"@odata.context", "value": [...], "@PTC.AppliedContainerContext.LocalTimeZone": "Asia/Calcutta"}`; each record carries `@odata.type` with the soft type | Ramya (pasted response) | The connector's JSON reader matches the real shape; spec 001 passes against the real response. The server reports its time zone, useful for date handling. |
| 2026-12-04 | **Ramya has access to the Jira sandbox** (a separate Jira Cloud site) | Ramya | Jira discovery can start, read-only, through the browser as was done for Windchill. The site address is held by Ramya and goes in deployment config, not in this repository. Still open: is Xray installed in the sandbox, who creates API tokens, and the `Epic Category` field. |
| 2026-12-04 | **Jira sandbox has 20 projects** (`fixtures/jira/projects.md`). A project **`ECR` "Change Management"** exists. Product ELM001 is split across projects: `EUN` User Needs, `ED` DIR, `ER` Risk, `EV2` VER, `EWI` Work Items, `LNM` SW, `ELM` CONFIG. A `DRR` "DocumentReleaseRegister" project exists. 11 projects are company-managed (classic), 9 are team-managed (next-gen). | Ramya (pasted response) | (1) `ECR` is the "ECR project" of ADR-0015 trigger 1, and it is company-managed. (2) **Requirements are organised as one Jira project per record type per product**, not one project of Epics — ADR-0010's "requirements are Epics" needs checking against the issue types in `EUN`/`ED`. (3) Risk lives in its own project (`ER`), matching the approach note. (4) **Team-managed projects keep their own fields, issue types and workflows.** A shared `Epic Category` field and one status map will not apply to them automatically; if an HLA is routed to a team-managed project such as `HT`, the IIM needs per-project settings. (5) `DRR` suggests document releases are already tracked in Jira — relevant to the Document Control Notification module. |
| 2026-12-04 | **Xray is installed in the Jira sandbox.** Its issue types are present: `Xray Test`, `Test Set`, `Test Plan`, `Test Execution`, `Sub Test Execution`, `Precondition`. Full list in `fixtures/jira/issue-types.md`. | Ramya (pasted response) | Confirms ADR-0009 for the sandbox. **Naming trap:** Xray's test type is called `Xray Test` because Irillic already had its own, unrelated issue type called `Test`. The connector must identify Xray types by id or by the Xray API, never by the name "Test". |
| 2026-12-04 | **Irillic uses many purpose-made issue types**, including `Software Requirement Specification`, `Design Specification`, `Sub-System`, `Composite`, `Sub Module Description`, `Sw-ARCH`, `Sw-UNIT`, `Feature`, `Risk`, `Hazard Question`, `CAPA`, `Defect`, `Document`, `DocumentReleaseEntry`. | same | (1) Requirements are very likely held in these types, not as Epics. **ADR-0010 ("requirements are Epics") must be re-confirmed with Ramya and Saish** before the trace engine is built; it does not affect spec 001, which creates Change Epics. (2) `Risk` and `Hazard Question` show risk management is already modelled in Jira. (3) `DocumentReleaseEntry` is the record type behind the DRR project. |
| 2026-12-04 | Issue-type names repeat: `Epic` exists 5 times, `Task` 12 times, each team-managed project owning its own copy | same | The IIM must resolve an issue type by **project + name → id** at activation, never by name alone (`docs/04` §A.5 already requires this for fields; extend it to issue types). |
| 2026-12-04 | **ECR project statuses read** (`fixtures/jira/ecr-project-statuses.md`). Epics there have three statuses: `To Do`, `In Progress`, `DONE`. A type `High-Level Objective` in the same project has five: `Open`, `Under Review`, `Implementation`, `Resolved`, `Canceled`. | Ramya (pasted response) | (1) Spec 001 settings updated with the real Epic status names; all checks pass. (2) Epics have no review or cancelled status, so several Windchill change states will map to the same Jira status, and a cancelled change has no natural Epic status. (3) **Open question:** the `High-Level Objective` workflow mirrors a change-request life cycle (it even has `Resolved`, the state seen in Windchill). Is that the type intended for the change record in the ECR project, with Epics only for the per-HLA work? To ask Saish. |
| 2026-12-04 | **Jira sandbox priorities** are the standard five: `Highest`, `High`, `Medium`, `Low`, `Lowest` (`fixtures/jira/priorities.md`) | Ramya (pasted response) | The Jira side of the spec 001 priority map is confirmed. The Windchill side is not: only `LOW` has been seen. |
| 2026-12-04 | **25 change requests read from the test Windchill** (`iim/test/fixtures/change-requests-list.json`, host name replaced). States in use: `UNDERREVIEW`, `IMPLEMENTATION`, `RESOLVED`. Priorities in use: `LOW`, `HIGH`. Categories: `COST_REDUCTION`, `DESIGN_ISSUE`, `DOCUMENTATION_ISSUE`, `PRODUCT_IMPROVEMENT`, `OTHER`. Complexity: `SIMPLE` (Fast Track), `COMPLEX` (Full Track), or empty while under review. | Ramya (pasted response) | (1) Spec 001 state map replaced with the three real states; all 25 records run through the engine: 23 become Epics, 2 are held. (2) **The Windchill change-request states (Under Review → Implementation → Resolved) match the Jira `High-Level Objective` workflow in the ECR project (Open → Under Review → Implementation → Resolved / Canceled) almost name for name.** Strong evidence that type was designed for change records; see question 1 for Saish. (3) Two records (00008, 00009) are the standard Windchill change request, not the IRILLIC soft type; the flow holds them, as check A12 requires. Decide whether to accept the standard type too. (4) Numbering changed over time: `00006`…`00020`, then `ECN-MKG-00021`, `ECR-RND-00024`. Numbers carry a department code and are not uniform; never parse them. (5) `MEDIUM` priority and any cancelled state have not been seen and remain assumptions. |
| 2026-12-04 | **Document identity across revisions confirmed** (`fixtures/windchill/document-revisions.md`). For one document, `MasterID` and `Number` are the same in every revision; `ID` and `VersionID` are different in each. | Ramya (pasted response) | (1) **Design correction, now confirmed:** a trace link to a Windchill document or part is keyed on `MasterID`, with the revision recorded beside it. `ID` identifies one revision only. `docs/02` §3 updated. (2) Each revision is its own row in the `Documents` set, so "the current revision" must be asked for explicitly. (3) `$filter` works on `Revision`, so server-side filtering is available on at least some properties. (4) Document states seen: `INWORK`, `UNDERREVIEW`, `APPROVEDNOTEFFECTIVE`. (5) Not yet shown: whether `ID` also changes between iterations of one revision (all rows are iteration 1). |
| 2026-12-04 | **Filtering and ordering by `LastModified` work on `ChangeRequests`.** `$filter=LastModified gt 2026-10-01T00:00:00Z` returned none; the same with `2026-08-01` returned 22 of the 25 records, in ascending order, from 2026-08-05 to 2026-09-16, including "demo CR" (2026-08-31). The three omitted (00007, 00008, 00009) are older. | Ramya (two pasted responses) | Polling on a modification-time watermark (ADR-0003, `docs/06` §2) is viable for change requests on this server. `$orderby` works, so the watermark can advance in order. Timestamps carry +05:30; a filter value in UTC (`Z`) was accepted. **Still to verify:** (1) that a lifecycle state change, an attachment, or a change to affected objects updates `LastModified` — if not, polling would miss them; (2) the same filter on `Documents` and `Parts`; (3) paging behaviour beyond one page. |
| 2026-12-04 | `$select` of `ComIrillicHighLevelAssemblyPartBoolean` on `Parts` fails: "not defined in type 'Part'" | Ramya (pasted error) | Custom attributes belong to the soft types, not to the base `Part`. To select or filter on the HLA marker the connector must query **per soft type** (OData type-cast segment) or read full records. Affects ADR-0015 routing and `docs/15` traversal. |
| 2026-12-04 | **15 parts read** (`fixtures/windchill/parts-list.md`). Part types seen: standard `Part`, `Packagingpart`, `Productdefinitionpart`, `Appearancepart`, `Irillicparts`, `Electricalpart`. Views seen: `Design`, `Manufacturing`, `Purchase part view`. States seen: `DRAFT`, `INWORK`, `RELEASED`. | Ramya (pasted response) | (1) **The same part exists once per view**: one `MasterID` appears in `Design` and again in `Manufacturing`, with different states. A part revision is therefore identified by `MasterID` + `View` + `Revision`, and change impact must name its view (`docs/15` §5 already requires this). (2) `MasterID` is stable across revisions for parts too (0000000005 at A, B, C). (3) **Two revision schemes are in use**: letters (A, B, C) and numbers (1). Revisions must be compared as recorded values, never assumed to be letters or ordered alphabetically. (4) Part numbers have two formats; never parse them. |
| 2026-12-04 | **`UsedBy` works.** `Parts('…WTPart:2160555')/UsedBy` (demopart1.prt) returned 5 rows, all the one parent `sampleassembly.asm` (`MasterID` …2161159): revision A in Design, A in Manufacturing, B in Design, B in Manufacturing, C in Design. | Ramya (pasted response) | (1) Where-used is available over REST with no custom work; change-impact traversal (`docs/15` §5) and spec 002 can rely on it. (2) **`UsedBy` returns every revision and every view of each parent**, so one real parent arrives as several rows. Traversal must group by `MasterID`, keep one view, and choose the revision deliberately. (3) **`Latest` is `true` on all five rows**, including superseded revisions A and B: it means "latest iteration of this revision", not "latest revision". It cannot be used to find the current revision. (4) `Version` reads like `A.2 (Design)` or `B.1 (Manufacturing, Production)`: iteration, view and BOM type in one display string; do not parse it. (5) Still to check: speed on a deep, real structure, and how to ask for the current released revision of a parent. |
| 2026-12-04 | **Two Problem Reports read** (`fixtures/windchill/problem-report-sample.md`). Type `Problemreport` ("IRILLIC Problem Report"), own life cycle. Priority field is `IssuePriority`. | Ramya (pasted response) | (1) Problem Reports are reachable, as ADR-0015 trigger 1 needs. Only state `RESOLVED` seen; the state that means "approved" is still unknown. (2) **`Description` is HTML** (`<p>…</p>`). The Windchill connector now converts rich text to plain text; a check was added to spec 001. (3) **`NeedDate` is a date-time at local midnight** (`2026-03-17T00:00:00+05:30`), exactly the case check A10 guards: read as UTC it would become 16 March. (4) Names and timestamps line up between Problem Reports and Change Requests ("demo PR" 00005 → "demo CR" 00006; "Demo PR Change request" 00006 → CR 00007), so a change request is raised from a problem report; the link itself (`ProcessObjects`/`ProcessLinks`) is still to read. (5) `Requester` holds a user name (`wcadmin`). |
| 2026-12-04 | **EUN "ELM001_User_Needs" project** offers only Epic, Story, Task, Bug, Sub-task and Composite, with statuses Backlog, Selected for Development, In Progress, DONE | Ramya (pasted response) | (1) **Correction to the 2026-12-04 issue-type finding:** the user-needs project has no purpose-made requirement type, so user needs there must be Epics, Stories or Composites. ADR-0010 ("requirements are Epics") may well be right for this project; which of the three is used is still unknown and stays on Saish's list. The purpose-made types (Software Requirement Specification, Design Specification…) may belong to other projects such as `LNM` or `ED`. (2) Workflows differ per project: `ECR` Epics use To Do / In Progress / DONE, `EUN` Epics use Backlog / Selected for Development / In Progress / DONE. Status maps must be per project, not global. (3) No requirement status means "approved" or "baselined", consistent with Posture A (ADR-0008): approval lives in Windchill. |
| 2026-12-04 | **Affected objects of all 25 change requests read in one request** using `$expand=AffectedObjects` (`fixtures/windchill/change-request-affected-objects.md`). 15 change requests have affected objects: parts, documents and CAD documents. | Ramya (pasted response) | (1) `$expand` works, so a change and what it affects arrive in one call. (2) **Three levels of identity confirmed with real data:** `MasterID` = the object for life; `VersionID` = one revision; `ID` = one iteration. The same part appears in CR 00013 at revision 1 and in CR 00020 at revision 2 with the same `MasterID`, different `VersionID`. A revision-aware link can store `MasterID` + `VersionID`. (3) **A change request names a specific revision** of each affected object, which is what impact analysis and Constitution Article 5 need. (4) Affected objects carry no `@odata.type` and no `View`; kind comes from the ID prefix, view only from a display string. To get type-specific attributes such as the HLA marker, the part must be re-read from `ProdMgmt/Parts`. (5) A change can affect CAD documents (`EPMDocument`) as well as parts and documents; decide whether those take part in HLA routing. (6) More part types: Mechanical, Optics, Purchase, Miscellaneous. One part shows as "End Item". (7) Records contain employees' names; fixtures in this repository leave them out. |
| 2026-12-04 | **Full record of part "U System" read** (`Parts('…WTPart:8216258')`). Entity type `PTC.ProdMgmt.Mechanicalassembly`, shown to users as "Mechanical Part". `EndItem` is `true`. `ComIrillicHighLevelAssemblyPartBoolean` is **null**. `ComIrillicLevel` is `"1"`. | Ramya (pasted response) | (1) The HLA marker exists on this part type but is **not filled in**: null on both parts read so far. It is likely that no part on the test system has been marked yet. (2) **Null is not "no".** The traversal must treat three values: true (an HLA), false (not an HLA), null (not stated). Default: null is treated as "not an HLA" for routing, and a change whose affected parts reach no HLA at all is held for a person, never dropped (Constitution Article 6). (3) The display name ("Mechanical Part") differs from the entity type (`Mechanicalassembly`); match on the entity type. (4) `EndItem` and `ComIrillicLevel` may relate to what counts as a high-level assembly; ask Saish. |
| 2026-12-04 | **Filtering on the HLA marker works when the part type is named.** `Parts/PTC.ProdMgmt.Mechanicalassembly?$filter=ComIrillicHighLevelAssemblyPartBoolean eq true` returned four parts, all Design view, revision 1: `DEMODISPLAY1231`, `ELM001-B-0083` Power box assembly, `ELM001-B-0064` U-System, `ELM001-B-0040` ELM-Trolley-Assembly. | Ramya (pasted response) | (1) **Correction:** the marker *is* in use; four assemblies are marked. The earlier guess that none had been marked was wrong. The part "U SYSTEM" read before is a different, unmarked test part. (2) The type-cast form of the query is the way to select and filter on Irillic's custom part attributes. (3) The list of HLAs for the Settings page routing table (ADR-0014/0015) can be read from Windchill this way, one query per part type. (4) Only `Mechanicalassembly` was asked; other part types may carry marked parts too. |

## A fully resolved change, end to end (screenshot from Ramya, 2026-12-04)

Test change request ECR-RND-00028 (Resolved), "Tasks for Change Process" table.
Not yet confirmed by reading the records over REST.

- Change request steps: Analyze Change Request (vote "Full-Track Review") →
  Schedule CRB Review (Approve) → Create New Change Notice.
- That produced change notice ECN-RND-10067: Schedule CIB Review (Approve) →
  Audit Change Notice (Complete).
- Under the change notice sit **change tasks**, each with Complete → Review →
  Approve steps (workflow "IRILLIC Change Activity Workflow"; a "Rework" vote
  loops back):
  - Generic - Design Change Task (10090)
  - **HLA - Design Change Task** (10086, for the U system)
  - **HLA - Design Change Task** (10087, for the Trolley)
  - Process Engineering Change Task (10089)
  - Risk Change Task (10088)
- So "HLA - Design Change Task" is a change task **type**, and there is one per
  impacted HLA. This looks like the place where impacted HLAs are recorded
  (ADR-0015 trigger 2): a person creates one such task per HLA when planning
  the change notice.
- Consequence to decide: the Epic per HLA can be driven by these tasks (people
  choose the HLAs) instead of, or checked against, the upward walk of spec 002.
- Numbers on this record follow the pattern ECR-RND-00028 / ECN-RND-10067,
  unlike the plain 00006-style numbers on older records.
- To confirm next: how a task names its HLA (affected object, or only the
  task's name).

### The HLA change task itself (screenshot, task 10086, 2026-12-04)

- Type "HLA - Design Change Task", state Resolved. Business attributes:
  - **High Level Assembly:** `U SYSTEM` — the task names its HLA in an attribute.
  - **Is requirements getting impacted?** Yes
  - **Is Verification getting impacted?** Yes
- Affected Objects: TESTING CHILD PART 1, U SYSTEM, WIRE, each at 4.4 (Design).
- Resulting Objects: TESTING CHILD PART 1 and WIRE at 5.4 (Design), Released,
  release target "Change". The HLA itself was not revised.
- So ADR-0015 trigger 2 can be: an HLA change task exists under the change
  notice → one Epic for the HLA it names. People choose the HLAs; "nearest or
  all" is no longer a software decision. The two yes/no attributes are the
  natural drivers for the requirement-level change request (ADR-0012) and for
  re-verification scope (docs/15).
- To confirm over REST: the attributes' internal names, whether "High Level
  Assembly" is free text, a fixed list or a part number, and at which task
  state the Epic should be created.

### What the ECR project in Jira holds today (screenshot, 2026-12-04)

- 9 records, keys ECR-1 to ECR-14. Eight have status **Resolved** (resolution
  Done), one has **Implementation** (Unresolved). Those statuses exist only on
  the **High-Level Objective** type, not on Epic (To Do / In Progress / DONE).
  The Type column was not on screen; to be confirmed by opening one record.
- Titles are typed by hand as "<Windchill number> - <name>", for example
  "ECR-RND-14 - Heat Sink Change". Two are "ELM001-DPP-01 v6p0 - Initial
  Product Release…".
- Priorities in use: Medium, High, Highest.
- Consequence: spec 001's target type and status map should likely become
  High-Level Objective with Under Review / Implementation / Resolved /
  Canceled, and the title "<number> - <name>". All three are settings.

### One real change record in Jira, opened (ECR-14, screenshots, 2026-12-04)

- Type confirmed: **High-Level Objective**. Status Implementation.
- Title "ECR-RND-25 - <name>". Fields on the Summary tab: **Project Name**
  (ELM), **Model Number** (LF81), **QMS Tracking Number** (ECR-RND-25),
  Description, **Action Plan** (a web address). Fix versions is used.
- Further tabs: Step 1 Impact Assessment, Step 2 Major / Minor ECR
  Classification, Step 3 Risk Management, Step 4 Requirements Planning,
  Step 5 Verification Planning. Their fields have not been seen yet.
- No "Epic Category" field is shown. With High-Level Objective as its own
  type, the ADR-0010 discriminator is not needed for change records.
- Linked work items, link type **"is parent of"**, about 30 children created
  by hand in other projects, each titled `<plan> for <module> due to "<change title>"`:
  - LNM: "SRS Plan for <module>" (statuses Submitted, INPROGRESS)
  - ED: "Design Plan for <module>" (To Do, In Progress, Completed) — modules
    include U-System, CCU, Light Unit, Camera Head, Trolley
  - EV2: verification plans, "VEP-xx-… <module>" (Pending, INPROGRESS, READY)
  - EWI: one design output file record (Draft)
- So today's manual practice is not "one Epic per HLA". It is: one
  High-Level Objective per change, parent of several plan records per module
  (requirements, design, verification). This lines up with the Windchill HLA
  change task and its two yes/no attributes (requirements impacted,
  verification impacted). The child record types are not yet known.
- Design consequence, not yet decided: whether the IIM should create these
  child records, and of which kinds, instead of Epics. ADR-0010 and ADR-0015
  will need an amendment once decided.

### One plan record opened (ED-2341, screenshots, 2026-12-04)

- Type: **Epic**, in project ELM001_DIR. Title `Design Plan for <module> due to "<change title>"`.
- Reporter is **Automation for Jira**: these plan Epics are created by a Jira
  automation rule, not by hand. Its trigger is not yet known.
- **Components = U-System**: the module (HLA) is carried as a Jira component.
  Fix versions is set. Tabs: General, QMS Version Control. Field "DIR Type".
- Description: "This issue captures all the DIRs added or updated due to …".
- Links on the Epic:
  - **covers** → the requirement records it touches, e.g.
    "[Approved] [Rev 4.0] CG[1] DIR-SYS-02 - Acquisition Specifications",
    status Approved. Requirement state and revision are written into the title.
  - **is child of** → the change record ECR-14 (High-Level Objective)
  - **is verified by** → the verification plan for the same module (EV2)
  - **supersedes** → the same module's Design Plan from the previous change
- So ADR-0010 ("each change also gets an Epic") matches practice: one Epic per
  module per change, per discipline. The requirement proper is the DIR record
  the Epic covers, not the Epic.
- Jira already holds a revision and an Approved status on requirement records
  by convention. The pack's statement "Jira has no revision control" needs
  re-reading against this; how those revisions are approved is not yet known.
- Open: what triggers the automation, and therefore whether the IIM should
  create these Epics or only supply the change record and its modules and let
  the existing automation do the rest.

### The automation rules in the Change Management project (screenshots, 2026-12-04)

About 40 rules ("flows"), all enabled, owned by Saish, one per plan kind and
module. Their labels (Step 3, Step 4, Step 5) match the tabs on the change
record. Ramya can open Space settings, so she can view them.

| Rules | Creates |
|---|---|
| Step 3 | Risk Management Plan |
| Step 4.1.x | Design Plan for U-System (4K White; 4K NIR/ICG) |
| Step 4.2.x | Design Plan for CCU; Light Unit (White; NIR); Camera Head (White; NIR); Trolley |
| Step 4.3.x | Design Plan for CCU - CM; CCU - CCUC; CCU - TDI; Light Unit - SCPMB; Light Unit - TDI |
| Step 4.4.x | SRS Plan for the same five software modules |
| Step 5.1.x to 5.3.x | Verification Plan for each of the modules above |
| Step 5.4.x | Software Verification Plan for the five software modules |

- Jira's module list is longer and finer than the four assemblies marked as
  HLA on the test Windchill. A mapping "Windchill HLA value → Jira module"
  will be needed, as a setting.
- Likely design: the IIM creates the change record and fills in which modules
  are impacted (from the Windchill HLA change tasks); the existing rules then
  create the plan Epics. Depends on each rule's trigger — not yet seen.

### Inside one rule: "Step 4.2.6: Create Design Plan for Trolley" (screenshot, view-only, 2026-12-04)

1. **When** the value changes for the field "2.6 Do you wish to initiate a new
   Design Plan for Trolley?"
2. **If** the record type is High-Level Objective
3. **If** that field equals **Yes**
4. **Then** create a new **Epic** in **ELM001_DIR**
5. **Then** link the change record to the newly created Epic

Confirmed design direction: each plan Epic is started by a yes/no field on the
change record. The IIM does not need to create the Epics; it can set the right
yes/no fields (from the Windchill HLA change tasks) and the existing rules do
the rest. The field names per module are still to be read from the Step 4 and
Step 5 tabs.

### A Problem Report in state Rejected (screenshot, 2026-12-04)

- IRILLIC Problem Report TP001-PR-00036, state **Rejected**, reached by an
  admin using Actions → Set State from Under Review (not through the workflow).
- So the Problem Report lifecycle **has a Rejected state**. Still unverified:
  whether a "Reject" vote in the workflow lands in Rejected or in Resolved
  (the workflow diagram suggested Resolved).
- **A state change does not update Last Modified** (confirmed for Set State):
  Ramya set the state on 2026-12-04, and the page still shows Created On and
  Last Modified as the same minute, 03/09/2026 02:43. Consequence: filtering
  by `LastModified` will miss lifecycle state changes. Change detection must
  also compare the state on each look, or use Windchill's event subscriptions
  (the EventMgmt domain). To verify the same for a state change made by the
  workflow, and read `LastModified` over REST to rule out a display effect.
- Number pattern here is TP001-PR-00036 (product prefix), a third pattern
  next to 00006 and ECR-RND-00028.

### Change tasks over REST (pasted by Ramya, 2026-12-07)

`ChangeMgmt/ChangeTasks` can be listed. The HLA task is soft type
`Designchangeactivity`, display name "HLA - Design Change Task". The three
boxes are `HighLevelAssemblyPartString`, `IsRequirementsGettingImpacted` and
`IsVerificationGettingImpacted` (all empty on the three old tasks returned).
A task carries `ChangeNoticeReference` (its parent change notice) and no
direct link to the change request. Details: `fixtures/windchill/change-task-sample.md`.

### Task → change notice → change request (read 2026-12-07)

`ChangeNotices('<ID>')/ProcessObjects` returns the change request a notice
carries out. With `ChangeNoticeReference` on each task this gives the full
path the IIM needs. A workflow-driven state change does update `LastModified`
on the change request; the admin "Set State" does not. The IIM compares
states on every look regardless. Details: `fixtures/windchill/change-task-sample.md`.

## Still to find out (next, in this order)

Questions for Saish:

1. Jira sandbox: access granted and Xray confirmed installed, 2026-12-04.
2. Who can create an Xray API key and a Jira API token for the Bridge's
   service account?
3. Does the `Epic Category` field exist in Jira yet (ADR-0010)? If not, who
   creates it?

For Saish / PDS Vision (from ADR-0015):

- At which workflow step are impacted HLAs recorded, and where on the change?

For Ramya on the Windchill test system:

4. Done: one record of each kind read; filtering by modified date works on
   change requests. A state change does not update `LastModified` (seen 2026-12-04, Set State).
7. Where-used read works (2026-12-04). Still: time it on a real, deep
   structure, and find how to ask for a parent's current released revision.
8. On made-up test records only: create and update a change request and a
   document, attach a file, move a lifecycle state.
5. Is the test Windchill at the same version as production?
6. Does modifying data need a CSRF token (`/PTC/GetCSRFToken()`)?
