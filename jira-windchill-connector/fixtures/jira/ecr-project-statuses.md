# Fixture — issue types and statuses in the ECR project (read 2026-12-04)

Source: `GET /rest/api/3/project/ECR/statuses` (browser). Site address removed.
Project `ECR` "Change Management" is company-managed.

| Issue type (id) | Statuses (id, category) |
|---|---|
| Epic (10004) | To Do (10000, new) · In Progress (10161, in progress) · DONE (10152, done) |
| Task (10001) | same three |
| Story (10000) | same three |
| Bug (10003) | same three |
| Sub-task (10002) | same three |
| Composite (10269) | same three |
| High-Level Objective (10367) | Open (10614, new) · Under Review (10615, in progress) · Implementation (10616, in progress) · Resolved (10184, done) · Canceled (10185, done) |

Notes: the done status is spelled `DONE` in capitals. There is no review or
cancelled status for Epics.

## EUN "ELM001_User_Needs" project (read 2026-12-04)

Source: `GET /rest/api/3/project/EUN/statuses`. Company-managed.

Issue types: Epic (10004), Story (10000), Task (10001), Bug (10003),
Sub-task (10002), Composite (10269). All share one workflow:
Backlog (10180, new) · Selected for Development (10181, new) ·
In Progress (10161, in progress) · DONE (10152, done).

There is no dedicated "User Need" issue type in this project.
