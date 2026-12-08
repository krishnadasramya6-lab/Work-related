# Fixture — revised documents on the test Windchill (read 2026-12-04)

Source: `GET /odata/v7/DocMgmt/Documents?$select=Number,Name,Revision,Version,State,MasterID,VersionID&$filter=Revision ne 'A'&$top=5&$format=json`
Soft type of all five: `PTC.DocMgmt.SLSDatasets`.

| Number | Name | Revision | Version | State | ID | VersionID | MasterID |
|---|---|---|---|---|---|---|---|
| 0000010008 | Demo | B | B.1 | APPROVEDNOTEFFECTIVE | OR:wt.doc.WTDocument:2104550 | VR:wt.doc.WTDocument:2104548 | OR:wt.doc.WTDocumentMaster:2096330 |
| 0000010008 | Demo | C | C.1 | APPROVEDNOTEFFECTIVE | OR:wt.doc.WTDocument:2107131 | VR:wt.doc.WTDocument:2107129 | OR:wt.doc.WTDocumentMaster:2096330 |
| 0000010002 | Test001 | B | B.1 | UNDERREVIEW | OR:wt.doc.WTDocument:2107899 | VR:wt.doc.WTDocument:2107898 | OR:wt.doc.WTDocumentMaster:2091920 |
| 0000010002 | Test001 | C | C.1 | APPROVEDNOTEFFECTIVE | OR:wt.doc.WTDocument:2108368 | VR:wt.doc.WTDocument:2108366 | OR:wt.doc.WTDocumentMaster:2091920 |
| 0000010002 | Test001 | D | D.1 | UNDERREVIEW | OR:wt.doc.WTDocument:2108908 | VR:wt.doc.WTDocument:2108906 | OR:wt.doc.WTDocumentMaster:2091920 |

Across revisions of one document, `Number` and `MasterID` stay the same;
`ID` and `VersionID` change.
