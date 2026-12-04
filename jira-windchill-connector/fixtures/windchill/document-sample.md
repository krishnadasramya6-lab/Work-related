# Fixture — one Document from the test Windchill (read 2026-11-30)

Source: `GET /Windchill/servlet/odata/v7/DocMgmt/Documents?$top=1`
(browser, default Atom XML). Host name removed. A system template document.

Entity type: `PTC.DocMgmt.Presentation` (a standard document subtype).

## Properties

| Property | Type | Sample value |
|---|---|---|
| ID | string | `OR:wt.doc.WTDocument:151511` |
| VersionID | string | `VR:wt.doc.WTDocument:151509` |
| MasterID | string | `OR:wt.doc.WTDocumentMaster:151507` |
| Number | string | `0000000001` |
| Name | string | `Presentation Template` |
| Title | string | null |
| Identity | string | `Presentation - 0000000001, Presentation Template, A.1` |
| ObjectType / DocTypeName | string | `Presentation` |
| Description | string | `Sample presentation template` |
| Revision | string | `A` |
| Version | string | `A.1` (revision.iteration) |
| Latest | Boolean | true |
| State | PTC.EnumType | Value `INWORK`, Display `In Work` |
| LifeCycleTemplateName | string | `Basic` |
| CheckoutState | string | `Checked in` |
| WorkInProgressState | PTC.WorkInProgressType | Value `c/i`, Display `Checked in` |
| CheckOutStatus | string | empty |
| ChangeStatus / GeneralStatus / ShareStatus | — | null |
| Comments | string | null |
| CreatedOn / LastModified | DateTimeOffset | `2026-01-30T18:24:37+05:30` |
| CreatedBy / ModifiedBy | string (display name) | `Site, Administrator` |
| FolderLocation | string | `/System` |
| CabinetName | string | `System` |

## Navigation links offered

PrimaryContent, Attachments, Revisions, Versions, Representations, Thumbnails,
SmallThumbnails, DocUsageLinks, Creator, Modifier, Context, Folder,
Organization, ReferencedByEngMatCatalogReferenceLink,
DescribesEngMatCatalogDescribeLink.
