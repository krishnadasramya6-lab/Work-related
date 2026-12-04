# Fixture — 15 parts on the test Windchill (read 2026-12-04)

Source: `GET /odata/v7/ProdMgmt/Parts?$select=Number,Name,Revision,State,View,MasterID&$top=15&$format=json`
Type "Part" means the row carried no `@odata.type` (the standard part type).

| Number | Name | Type | Rev | State | View | ID (…WTPart:) | MasterID (…WTPartMaster:) |
|---|---|---|---|---|---|---|---|
| 0000000002 | Test Packing Part | Packagingpart | A | INWORK | Design | 2096409 | 2096406 |
| 0000000004 | Test PDP | Productdefinitionpart | A | INWORK | Design | 2109962 | 2109959 |
| 0000000005 | Test PDP 01 | Productdefinitionpart | A | RELEASED | Design | 2119151 | 2119095 |
| 0000000005 | Test PDP 01 | Productdefinitionpart | B | RELEASED | Design | 2122234 | 2119095 |
| 0000000005 | Test PDP 01 | Productdefinitionpart | C | RELEASED | Design | 2122463 | 2119095 |
| TP001-DEMO PART 1243-0007 | Demo Part 1243 | Appearancepart | 1 | RELEASED | Design | 2157054 | 2157032 |
| 0000000009 | demopart1.prt | Part | A | RELEASED | Design | 2160555 | 2160551 |
| TP001-DEMOPART2.PRT-0010 | demopart2.prt | Irillicparts | 1 | RELEASED | Design | 2160786 | 2160782 |
| 0000000012 | 0000000004.prt | Part | A | RELEASED | Design | 2161166 | 2161160 |
| 0000000011 | sampleassembly.asm | Part | A | RELEASED | Design | 2161443 | 2161159 |
| TP001-DEMOPART2.PRT-0010 | demopart2.prt | Irillicparts | 1 | DRAFT | Manufacturing | 2161602 | 2160782 |
| 0000000011 | sampleassembly.asm | Part | A | INWORK | Manufacturing | 2161603 | 2161159 |
| 0000000009 | demopart1.prt | Part | A | INWORK | Manufacturing | 2161604 | 2160551 |
| 0000000012 | 0000000004.prt | Part | A | INWORK | Manufacturing | 2161605 | 2161160 |
| TP001-CHILD PART-0013 | CHild pArt | Electricalpart | 1 | DRAFT | Purchase part view | 2161834 | 2161820 |
