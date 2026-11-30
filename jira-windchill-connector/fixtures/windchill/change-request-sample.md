# Fixture — one Change Request from the test Windchill (read 2026-11-30)

Source: `GET /Windchill/servlet/odata/v8/ChangeMgmt/ChangeRequests?$top=1`
(browser, default Atom XML). Host name removed. Test data ("demo CR").

Entity type: `PTC.ChangeMgmt.ComIrillicChangeRequest` (custom soft type,
display name "IRILLIC Change Request").

## Properties

| Property | Type | Sample value |
|---|---|---|
| ID | string | `OR:wt.change2.WTChangeRequest2:2122362` |
| VersionID | string | `VR:wt.change2.WTChangeRequest2:2122361` |
| MasterID | string | `OR:wt.change2.WTChangeRequest2Master:2122359` |
| Number | string | `00006` |
| Name | string | `demo CR` |
| Identity | string | `IRILLIC Change Request - 00006` |
| ObjectType | string | `IRILLIC Change Request` |
| Description / DescriptionSummary | string | null |
| ProposedSolution / ProposedSolutionSummary | string | null |
| Category | PTC.EnumType | Value `COST_REDUCTION`, Display `Cost Reduction` |
| Complexity | PTC.EnumType | Value `SIMPLE`, Display `Fast Track` |
| RequestPriority | PTC.EnumType | Value `LOW`, Display `Low` |
| State | PTC.EnumType | Value `RESOLVED`, Display `Resolved` |
| LifeCycleTemplateName | string | `IRILLIC Change Request Life Cycle` |
| TeamTemplateName | string | `Change Request Team` |
| NeedDate | date | null |
| ResolutionDate | DateTimeOffset | `2026-03-03T23:50:15+05:30` |
| CreatedOn | DateTimeOffset | `2026-03-03T23:44:25+05:30` |
| LastModified | DateTimeOffset | `2026-08-31T09:19:06+05:30` |
| CreatedBy / ModifiedBy | string (display name) | `Site, Administrator` |
| ReservedBy | string | null |
| Revision / Version | string | empty / null |
| Latest / LatestRevision | Boolean | true |
| IsRemote | Boolean | false |
| FolderLocation | string | `/Test Product` |
| CabinetName | string | `Default` |
| ChangeAdminI | collection | `{DisplayName: Administrators, PrincipalID: wt.org.WTGroup:15}` |
| NonRecurringCost / RecurringCost | — | null |
| ComIrillicDepartment | custom attribute | null |

## Navigation links offered

ReferenceObjects, ReferenceLinks, AffectedObjects, AffectsLinks, CRAffectLinks,
ProcessObjects, ProcessLinks, Attachments, Versions, Revisions, Creator,
Modifier, ChangeAdministratorI, Context, Folder, Organization.
