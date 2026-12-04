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

## Still to find out (next, in this order)

Questions for Saish:

1. Jira sandbox: access granted 2026-12-04. Is Xray installed in it?
2. Who can create an Xray API key and a Jira API token for the Bridge's
   service account?
3. Does the `Epic Category` field exist in Jira yet (ADR-0010)? If not, who
   creates it?

For Saish / PDS Vision (from ADR-0015):

- At which workflow step are impacted HLAs recorded, and where on the change?

For Ramya on the Windchill test system:

4. Read one real record of each kind (a change request, a document, a part)
   to see its fields, then test filtering by modified date. Read-only.
7. Read a part's BOM and where-used parents; time it on a real structure.
8. On made-up test records only: create and update a change request and a
   document, attach a file, move a lifecycle state.
5. Is the test Windchill at the same version as production?
6. Does modifying data need a CSRF token (`/PTC/GetCSRFToken()`)?
