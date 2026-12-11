# 22 — Release 1 plan (target: end of December 2026)

**Status:** Proposed by Claude on 2026-12-07; work started the same day at
Ramya's direction. Saish approves the deployment (Art. 17).

## Scope

One flow, end to end, on the real systems. **Reads Windchill, writes Jira.
Nothing is written to Windchill.**

1. A change request exists in Windchill → the High-Level Objective is created
   in the Jira ECR project.
2. "HLA - Design Change Task" records appear → the planning Yes/No fields are
   set; Jira's automation rules create the plan Epics.
3. The Windchill state changes → the Jira status follows.

Not in Release 1: traceability links, baseline and publish, Xray results,
change impact, the screens, the risk-plan field, other connectors.

## Weeks

| Week | Work | Needs |
|---|---|---|
| 7–13 Dec | Connectors and cycle in Practice (done 7 Dec). Read real task and Problem Report records. Risk assessment and Validation Plan drafted. Access keys and the IIM's own Jira user. | Keys: Saish or Ramya. Reads: Ramya. |
| 14–20 Dec | Install on the server in Rehearsal. Trial runs, then real runs, against the test Windchill and the Jira sandbox. Scheduler. Fixes. | Ramya installs; server access. |
| 21–27 Dec | Validation tests run and recorded on IPL-MR-F-19. Independent review. | Ramya; Saish. |
| 28–31 Dec | Approval. Deployment to Real. Close watch of first real changes. | Saish; Ramya. |

## Gates that are not cut (Art. 15, 16, 18)

| Before… | Must exist |
|---|---|
| Rehearsal | Risk assessment; Validation Plan; release checklist; Saish's review of the code going in |
| Real | Validation report on IPL-MR-F-19; IIM added to IPL-MR-L-03; categorisation on IPL-MR-F-14; rollback proven in Rehearsal; Saish's approval |

## Risks to the date

1. Access keys late.
2. Saish's time for review and approval in the last two weeks.
3. Holidays.
4. Surprises on the real systems (one found in almost every look so far).

If 1 or 2 slips by more than a few days: Release 1 runs in Rehearsal by
31 December and goes to Real in early January.

## Progress

| Item | State |
|---|---|
| Change record rule (spec 001 rev 2) | Built, Practice |
| Planning boxes rule (spec 003) | Built, Practice; risk field not included |
| Full cycle with both clients (spec 004) | Built, Practice (2026-12-07) |
| Change-task read path and attribute names | Read and built in (2026-12-07) |
| Logins for Rehearsal | Ramya's own: Jira sandbox, and an ordinary (non-admin) test Windchill login, checked 2026-12-07 to read the change tasks. Ramya can create API tokens (checked 2026-12-08); the token is created on installation day. |
| Service accounts for Real | To ask Saish for |
| Risk assessment, Validation Plan | Draft 1 written (docs 23, 24); to review |
| Server installation, scheduler | Server is Windows, reached by Remote Desktop. Draft guide: `25-installation-windows.md`. From the server: test Windchill opens, Jira sandbox and GitHub do not (2026-12-11). **Blocked on IT** opening the way to Jira. A self-contained package needing no downloads is ready. |
