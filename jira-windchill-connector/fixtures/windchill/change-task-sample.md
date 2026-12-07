# Windchill test system — change tasks (read 2026-12-07)

Call: `ChangeMgmt/ChangeTasks?$top=3&$format=json` (service version v8).
Host name removed; people's names not recorded.

Three records came back, all of type "HLA - Design Change Task". Shape of one:

| Property | Value seen | Note |
|---|---|---|
| `@odata.type` | `#PTC.ChangeMgmt.Designchangeactivity` | the soft type |
| `ObjectType` | `HLA - Design Change Task` | the display name; what spec 003 matches on |
| `ID` | `OR:wt.change2.WTChangeActivity2:2121942` | |
| `MasterID` | `OR:wt.change2.WTChangeActivity2Master:2121939` | |
| `Number` | `00006` | newer tasks use five digits such as 10086 |
| `Name` | `IRILLIC Change Task` | |
| `Identity` | `HLA - Design Change Task - 00006` | |
| `State` | `{ Value: RESOLVED, Display: Resolved }` | |
| `LifeCycleTemplateName` | `IRILLIC Change Activity Life Cycle` | |
| `ChangeNoticeReference` | `{ Name, Identity, ResourceID }` | `ResourceID` ends in `ChangeNotices('OR:wt.change2.WTChangeOrder2:2121925')` — the parent change notice |
| `HighLevelAssemblyPartString` | `null` | **the "High Level Assembly" box** |
| `IsRequirementsGettingImpacted` | `null` | **"Is requirements getting impacted?"** |
| `IsVerificationGettingImpacted` | `null` | **"Is Verification getting impacted?"** |
| `LastModified`, `CreatedOn`, `ResolutionDate`, `ActualFinishDate` | date-times with +05:30 | |

Findings:

- The entity set `ChangeTasks` exists and can be listed.
- The three attributes are empty on these three old test tasks, so how a
  filled-in value arrives (text "Yes"/"No" or true/false; free text or a part
  number for the assembly) is still to be read from task 10086.
- A task points to its **change notice**, not to the change request. The link
  from change notice to change request is still to be read.
