# Spec 001 — Turn a Windchill change request into the Jira Epic it should become

**Status:** Agreed by Ramya and built 2026-11-30. All 15 checks pass in the
Practice stage. Checked and accepted by Ramya the same day. Code in `iim/`; run
`npm run report` there for the plain-language result.
**Stage:** Practice only. No real system is read or written.
**Governed by:** `CONSTITUTION.md` v1.0.

## What this piece does

Given one change request in the form Windchill really sends it
(`fixtures/windchill/change-request-sample.md`), the software works out the
Jira Epic it should become and shows the result. It does not send anything to
Jira. Sending comes in a later piece.

## Acceptance checklist

Each line is a check that must pass before this piece is called done.

| # | When… | Then… | Rule |
|---|---|---|---|
| A1 | the change request is number 00006, named "demo CR" | the Epic title is "[00006] demo CR" | — |
| A2 | any change request is read | the Epic carries its Windchill number and its Windchill ID in two dedicated fields | Art. 1, 7 |
| A3 | any change request is read | the Epic is marked `Epic Category = Change` | ADR-0010 |
| A4 | the priority is Low, Medium or High | the Epic gets the matching Jira priority from the settings table | Art. 13 |
| A5 | the priority is a value the settings table does not list | no Epic is produced; the record is held for a person with a clear reason | Art. 6 |
| A6 | the state is one the settings table lists | the Epic gets the matching Jira status | Art. 13 |
| A7 | the state is one the settings table does not list | the record is held for a person; nothing is guessed | Art. 6 |
| A8 | the description is empty | the Epic is still produced; its description holds only the "synced from Windchill" block | — |
| A9 | Category, Complexity or Department has a value | it is copied to the matching Epic field; an empty one stays empty | — |
| A10 | a need date is given | it becomes the Epic's due date, on the same calendar day (India time is not shifted to the day before) | — |
| A11 | the same change request is processed twice | the two results are identical | Art. 7 |
| A12 | the record is not an "IRILLIC Change Request" | it is held for a person, not processed | Art. 6 |
| A13 | the matching tables are changed in settings | the result changes without any change to the software | Art. 13 |
| A14 | the piece runs | nothing is written to, or deleted from, any real system | Art. 2, 15 |
| A15 | the central part of the software is inspected | it contains nothing specific to Windchill or Jira; that lives in the connectors | Art. 12 |

## Not in this piece

- Sending the Epic to Jira, or reading from the real Windchill.
- Epics per High Level Assembly (ADR-0015).
- People (assignee, reporter), attachments, comments.
- The Settings page. Settings are a file for now.

## Known placeholders

The real Jira priority and status names, and the full list of Windchill
states, are not known yet. The settings file starts with standard Jira names
and the two Windchill states seen so far (`INWORK`, `RESOLVED`). Because of
A13, replacing them later needs no rebuild.

## What Ramya will see when it is done

A plain-language report: each check above with pass or fail, and one worked
example showing "demo CR" going in and the resulting Epic coming out.

## Known limits of what was built (2026-11-30)

- Resolved 2026-11-30: the input is now the real JSON response from the test
  Windchill (`iim/test/fixtures/change-requests-response.json`, host name
  replaced). All checks pass against it unchanged.
- Resolved in part 2026-12-04: 25 real change requests show states
  `UNDERREVIEW`, `IMPLEMENTATION`, `RESOLVED` and priorities `LOW`, `HIGH`.
  The state map now uses these. `MEDIUM` is still assumed. `UNDERREVIEW` maps
  to `To Do` provisionally, because an Epic has no review status.
- Resolved 2026-12-04: Jira status names (`To Do`, `In Progress`, `DONE`) and
  priority names are the real ones from the sandbox's ECR project.
- A14 is a scan of the source for network and delete calls, not a proof.

---

# Revision 2 — the change record is a High-Level Objective

**Status:** Agreed by Ramya and built in Practice (2026-12-06). 20 of 20 checks pass. Waiting for Ramya's check.
**Why:** the Jira sandbox shows all existing change records are High-Level
Objectives titled "ECR-RND-25 - name" (docs/18, 2026-12-04). Checks A1 to A15
stay as they are unless replaced below. Only settings and the worked example
change, plus one new rule (R6).

| # | When… | Then… | Replaces |
|---|---|---|---|
| R1 | a change request is processed | the record produced is a **High-Level Objective**, not an Epic | A1 |
| R2 | its number is ECR-RND-00028 and its name is "New changes" | the title is "ECR-RND-00028 - New changes" | A1 |
| R3 | its Windchill state is Under Review / Implementation / Resolved / Canceled | the Jira status is Under Review / Implementation / Resolved / Canceled | A5, A6 |
| R4 | its Windchill state is Rejected | the Jira status is Canceled (a setting) | new |
| R5 | the record is produced | "QMS Tracking Number" holds the Windchill number | new |
| R6 | a field is not confirmed to exist on the Jira form (Windchill ID, category, complexity) | its value is kept in the synced block of the description, not sent as a field | A9 |
| R7 | "Project Name" and "Model Number" | are left empty; their Windchill source is not known, and nothing is guessed | new |

Known limits: the exact Windchill value for the cancelled state is not yet
seen. The record is still worked out from the change request; whether it is
first created when the Problem Report is accepted is wiring for a later piece.
The "Windchill Object" field on the Jira form has not been looked at yet.

Built 2026-12-06. Settings are now in
`iim/config/flows/change-request-to-change-record.yaml`. Both spellings
CANCELLED and CANCELED are matched to Canceled until the real value is seen.
