# 24 — Validation Plan, Release 1

**Status:** Draft 1 by Claude (2026-12-07) for Ramya's review, then Saish's.
Written as a project document following IPL-QP-30 (there is no form for the
plan). The report will be recorded on IPL-MR-F-19.

## 1. The software

| | |
|---|---|
| Name | Irillic Integration Manager (IIM), Release 1 |
| Category (IPL-MR-F-14) | NPSS; Class A (design process); Custom (built in-house) |
| Therefore | Complete validation with this plan |
| Version under validation | The Git commit installed in Rehearsal, recorded in the report |

## 2. Intended use

To keep the Jira change record of each Windchill change request in step with
Windchill, so that engineers plan requirement, design and verification work
in Jira against the right change:

1. For each IRILLIC Change Request in Windchill, one High-Level Objective
   exists in the Jira ECR project, with matching title, tracking number,
   priority and status.
2. For each "HLA - Design Change Task" under the change's notice, the matching
   planning Yes/No fields on that record are set to Yes.

Not intended: approving anything, writing to Windchill, deleting anywhere,
replacing Windchill as the controlled record.

## 3. Risk to data

See `23-risk-assessment-release-1.md`. Every High-severity risk has a control
that is tested below.

## 4. Inputs and outputs

| Process | Inputs | Outputs expected |
|---|---|---|
| Change record | Windchill change request: number, name, state, priority, need date, category, complexity, department, description | One Jira High-Level Objective with title "number - name", QMS Tracking Number, priority, status, synced description block |
| Planning fields | Windchill HLA change tasks: assembly, two true/false answers; the matching table | The matched Jira fields set to Yes; answered fields untouched |
| Every look | Settings; link memory | History lines for everything done, held or failed |

## 5. How validation is carried out

| Stage | What is shown | Where | Evidence |
|---|---|---|---|
| Installation | The agreed version is installed; logins have only the rights intended; keys are not in any file | Server, Rehearsal | Installation record |
| Operation | Each function below gives the expected outcome | Test Windchill and Jira sandbox | F-19 "expected / achieved" table |
| Performance | Runs unattended on its schedule for an agreed number of days with no unexplained held or failed change | Rehearsal | History extract and daily summaries |

The automatic checks (currently 64, run in Practice on every change to the
software) are supporting evidence. The validation tests themselves are run on
the test systems by Ramya and recorded by hand.

## 6. Validation tests (operation)

Each uses made-up change records on the test Windchill.

| # | Function | Steps | Expected outcome | Covers |
|---|---|---|---|---|
| V1 | Trial run | Run without "send" | Lists what would be done; Jira unchanged | D9, R11 |
| V2 | Create | New change request in Windchill; run | One High-Level Objective with the right title, tracking number, priority, status | D1, R5 |
| V3 | No repeat | Run again | Nothing sent; still one record | D2, R3 |
| V4 | Status follows | Move the change through its workflow; run after each step | Jira status matches each time | D3, R8 |
| V5 | Set State | Change state by admin Set State; run | Jira status still follows | R8 |
| V6 | Rename | Rename in Windchill; add notes in Jira; run | Title follows; notes kept | D4, R7 |
| V7 | Planning fields | Create an HLA task with answers; run | Only the matched fields are Yes; Jira's rule creates the plan Epic | D1, C1–C4, R6 |
| V8 | Person's answer kept | Set a field to No in Jira; run | Field stays No | D5, R7 |
| V9 | Unknown assembly | HLA task naming an assembly not in the table; run | No field set; reported as held | C8, D7, R6 |
| V10 | Unknown value | A change with a state or priority not in the tables | Reported as held; nothing guessed | A5, A7 |
| V11 | Other type | A standard-type change request | Reported as held; no Jira record | A12 |
| V12 | Lost memory | Remove the link memory (copy kept); run | No second record; links rebuilt | D8, R3, R14 |
| V13 | Jira refuses | Use a login without edit permission; run | Reported as failed; succeeds once permission is back | D11, R12 |
| V14 | History | Inspect the history; alter one line in a copy | Every action present; the altered copy is rejected | D10, R10 |
| V15 | No keys on show | Search history, output and settings for the keys | Not found | D13, R9 |
| V16 | Windchill untouched | Compare the test change's Windchill history before and after | No change by the IIM's login | D12, R1 |
| V17 | No delete | Confirm the Jira login cannot delete; search the Jira audit log | No deletion by the IIM | D12, R2 |

## 7. Acceptance

All tests pass, or each failure is recorded with its fix and re-test. The
report on IPL-MR-F-19 is prepared by Ramya, reviewed by Saish and approved as
the form requires. The IIM is added to IPL-MR-L-03.

## 8. Re-validation

- A **new release** of the software: re-run the tests touched by the change,
  plus V1–V3, and record it.
- A **settings change** by a named admin: shown first in a trial run and
  recorded in the history; no re-validation.
- A change to **Jira's fields, rules or workflow**, or a **Windchill upgrade**:
  re-run V1–V7.
- Periodic review: once a year, with the list of software.

## 9. Open points

- How many days the performance stage runs.
- Where the F-19 record and its evidence are filed.
- The re-validation rule above is Claude's proposal and needs QA's agreement.
