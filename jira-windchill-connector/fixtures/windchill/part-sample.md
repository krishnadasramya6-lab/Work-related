# Fixture — one Part from the test Windchill (read 2026-11-30)

Source: `GET /Windchill/servlet/odata/v7/ProdMgmt/Parts?$top=1`
(browser, default Atom XML). Host name removed. Test data.

Entity type: `PTC.ProdMgmt.Packagingpart` (soft type "Packaging Part").

## Standard properties

| Property | Type | Sample value |
|---|---|---|
| ID | string | `OR:wt.part.WTPart:2096409` |
| VersionID | string | `VR:wt.part.WTPart:2096408` |
| MasterID | string | `OR:wt.part.WTPartMaster:2096406` |
| Number | string | `0000000002` |
| Name / Translation_Name | string | `Test Packing Part` |
| Identity | string | `Packaging Part - 0000000002, Test Packing Part, A.1 (Design)` |
| ObjectType | string | `Packaging Part` |
| Revision | string | `A` |
| Version | string | `A.1 (Design)` |
| View | string | `Design` |
| Latest | Boolean | true |
| State | PTC.EnumType | Value `INWORK`, Display `In Work` |
| LifeCycleTemplateName | string | `IRILLIC - CAD - WTPART - DO NOT USE (SITE)` |
| CheckoutState | string | `Checked in` |
| WorkInProgressState | PTC.WorkInProgressType | Value `c/i`, Display `Checked in` |
| AssemblyMode | PTC.EnumType | `separable` / Separable |
| Source | PTC.EnumType | `make` / Make |
| DefaultUnit | PTC.EnumType | `ea` / each |
| DefaultTraceCode | PTC.EnumType | `0` / Untraced |
| ConfigurableModule | PTC.EnumType | `standard` / No |
| EndItem, GatheringPart, PhantomManufacturingPart | Boolean | false |
| BOMType, AlternateNumber, Supersedes, DocType | — | null |
| CreatedOn / LastModified | DateTimeOffset | `2026-02-23T23:36:21+05:30` |
| CreatedBy / ModifiedBy | string (display name) | `Site, Administrator` |
| FolderLocation / FolderName | string | `/Test Product/01-Part` / `01-Part` |

## Irillic custom attributes (`ComIrillic…`)

HighLevelAssemblyPartBoolean, Safety_Critical, Critical_Component, Level,
Material (`Metal`), Boundingbox (`2`), Mass, Surfacearea, Grade,
Appearance_Part, Description, DrawingNumber, DataSheet, Shelf_Life,
Manufacturersname, Manufacturerspartnumber, Vendor, Vendorlink,
Vendorordercode, IQCExempt, IQCTestProcedure,
AssemblyTestProcedureWithRevision, AssemblyWorkInstructionWithRevision,
Has_Design_Alternative_View, ApprovedDate, Approvedby, ReviewedBy,
ReviewedDate, ReleasedBy. All null in this record except Material and
Boundingbox.

## Navigation links offered

Uses, UsedBy, DescribedBy, References, PartDocAssociations, Alternates,
Substitutes, Effectivities, Revisions, Versions, Attachments, Representations,
ExtendedData, AssignedOptionSet, MadeFromLink, PartMadeFrom,
ModuleVariantInformationLinks, UpstreamEquivalanceLinks,
DownstreamEquivalanceLinks, Thumbnails, SmallThumbnails, Creator, Modifier,
Context, Folder, Organization.
