# Fixture — two Problem Reports from the test Windchill (read 2026-12-04)

Source: `GET /odata/v8/ChangeMgmt/ProblemReports?$top=2&$format=json`.
Entity type `PTC.ChangeMgmt.Problemreport`, display name "IRILLIC Problem
Report", life cycle "IRILLIC Problem Report Life Cycle", team "Problem Report
Team". Base Windchill type `wt.change2.WTChangeIssue`.

| Property | Record 00005 "demo PR" | Record 00006 "Demo PR Change request" |
|---|---|---|
| ID | OR:wt.change2.WTChangeIssue:2122266 | OR:wt.change2.WTChangeIssue:2146180 |
| MasterID | …WTChangeIssueMaster:2122263 | …WTChangeIssueMaster:2146177 |
| State | RESOLVED | RESOLVED |
| IssuePriority | LOW | LOW |
| Category | COST_REDUCTION | DOCUMENTATION_ISSUE |
| Description | null | `<p>Need more Documentation</p>` (HTML) |
| NeedDate | null | `2026-03-17T00:00:00+05:30` |
| Requester | null | `wcadmin` |
| CreatedOn | 2026-03-03T23:42:54+05:30 | 2026-03-13T11:55:31+05:30 |
| ResolutionDate | 2026-03-03T23:50:16+05:30 | 2026-03-13T12:26:43+05:30 |
| FolderLocation | /Test Product | /Test Product |

Other properties: Identity, Name, Number, LastModified, Latest,
LatestRevision, Revision (empty), VersionID, CreatedBy, ModifiedBy,
ChangeAdminI, ReservedBy, DescriptionSummary, CabinetName, ObjectType.
The priority field is `IssuePriority` here, not `RequestPriority`.
