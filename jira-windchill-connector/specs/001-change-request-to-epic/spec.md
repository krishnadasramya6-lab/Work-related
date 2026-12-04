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
