# Fixture — affected objects of change requests, test Windchill (read 2026-12-04)

Source: `GET /odata/v8/ChangeMgmt/ChangeRequests?$select=Number,Name&$expand=AffectedObjects&$format=json`
25 change requests; 15 have affected objects, 10 have none. People's names
that appeared in CreatedBy/ModifiedBy are deliberately not recorded here.

## Shape of one affected object

Properties: ID, MasterID, VersionID, Number, Name, ObjectType (display name),
Identity, Revision, Version, State, Location, LifeCycleTemplateName,
CreatedOn, LastModified, CreatedBy, ModifiedBy, Latest, ChangeStatus,
HasPendingChange, HasResultingChange, HasHangingChange, HasVariance, TypeIcon.
There is **no `@odata.type` and no `View` property**; the kind is told from
the ID prefix (`wt.part.WTPart`, `wt.doc.WTDocument`, `wt.epm.EPMDocument`),
and the view appears only inside the `Version` display string.

## Two worked examples

CR 00013 "Demo- U System" (RESOLVED):

| Kind | Number | Name | ObjectType | Rev | Version | State | ID tail | VersionID tail | MasterID tail |
|---|---|---|---|---|---|---|---|---|---|
| part | U SYSTEM | U System | Mechanical Part (End Item) | 1 | 1.9 (Design) | RELEASED | 8216258 | 7207881 | 7207879 |
| part | TESTING CHILD PART 1 | Testing Child Part 1 | Mechanical Part | 1 | 1.3 (Design) | RELEASED | 8216091 | 7207912 | 7207910 |
| part | WIRE | WIRE | Optics Part | 1 | 1.1 (Design) | RELEASED | 8216076 | 8216075 | 8216073 |
| doc | TP001-MFG-JVR-02 | (BOM report) | MFG Dataset | 1 | 1.1 | RELEASED | 7207998 | 7207997 | 7207995 |
| doc | TP001-MFG-T-06 | CV_WM_TEST_docx (2) | MFG Dataset | 2 | 2.1 | RELEASED | 8216942 | 8216941 | 7207962 |
| doc | TP001-MFG-DCA-02 | Tulip_xlsx | MFG Dataset | 1 | 1.1 | RELEASED | 7207982 | 7207981 | 7207979 |

CR 00020 "ECR-RND-0040" (IMPLEMENTATION) — the same three parts, one revision later:

| Kind | Number | ObjectType | Rev | Version | State | ID tail | VersionID tail | MasterID tail |
|---|---|---|---|---|---|---|---|---|
| part | U SYSTEM | Mechanical Part (End Item) | 2 | 2.2 (Design) | RELEASED | 9550681 | 8217487 | 7207879 |
| part | TESTING CHILD PART 1 | Mechanical Part | 2 | 2.2 (Design) | RELEASED | 9550598 | 8217486 | 7207910 |
| part | WIRE | Optics Part | 2 | 2.2 (Design) | RELEASED | 9550737 | 8217488 | 8216073 |

Across the two change requests: `MasterID` is identical, `VersionID` differs
per revision, `ID` differs again.

## Object types seen among affected objects

Parts: Mechanical Part, Optics Part, Purchase Part, Product Definition Part,
Miscellaneous Part. Documents: RND Dataset, QA Dataset, MFG Dataset.
CAD: CAD Part (`wt.epm.EPMDocument`). States: DRAFT, INWORK, UNDERREVIEW,
RELEASED.
