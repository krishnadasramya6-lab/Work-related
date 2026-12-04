# Fixture — issue types in the Jira sandbox (read 2026-12-04)

Source: `GET /rest/api/3/issuetype` (browser). Site address removed.
"Global" types are shared by company-managed projects. Team-managed projects
carry their own copies (same names, different ids).

## Xray (installed)

| Name | Id | Notes |
|---|---|---|
| **Xray Test** | 10213 | Xray's test type. Named "Xray Test", not "Test". |
| Test Set | 10214 | |
| Test Plan | 10215 | |
| Test Execution | 10216 | |
| Sub Test Execution | 10218 | sub-task |
| Precondition | 10217 | |

## Global types, standard level

| Name | Id | Description given in Jira |
|---|---|---|
| Epic | 10004 | hierarchy level 1 |
| Story | 10000 | |
| Task | 10001 | |
| Bug | 10003 | |
| Improvement | 10200 | |
| New Feature | 10201 | |
| Feature | 10100 | Features potentially required in the product/component |
| Experiment | 10101 | Tasks/Features potentially needed for R&D |
| **Test** | 10103 | Irillic's own type: testing in terms of Verification or Experimentation. NOT Xray. |
| CAPA | 10202 | |
| Defect | 10287 | |
| Risk | 10212 | |
| Hazard Question | 10300 | |
| Design Specification | 10209 | A distinct design element that requires specification |
| Software Requirement Specification | 10286 | Major requirements, redirected to module specs |
| Sub-System | 10268 | System module requirements and specifications |
| Composite | 10269 | Module Specification information |
| Sub Module Description | 10270 | |
| Sw-ARCH | 10288 | Software Architecture |
| Sw-UNIT | 10289 | Software Units |
| Proposal | 10208 | |
| High-Level Objective | 10367 | |
| Document | 10334 | |
| Folder | 10335 | |
| DocumentReleaseEntry | 10400 | |
| [System] Incident / Service request / Service request with approvals | 10301–10303 | Service desk |

## Global sub-task types

Sub-task (10002), Optics (10211), Manufacturing (10105), Software (10107),
Electronics (10106), Classes (10271), Process Flow (10272).

## Project-scoped copies (team-managed projects)

Epic: 10284, 10298, 10274, 10500. Task, Story, Bug, Sub-task/Subtask: many,
one set per team-managed project.
