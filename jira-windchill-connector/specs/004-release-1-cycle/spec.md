# Spec 004 — One full look, from Windchill to Jira (Release 1)

**Status:** Built in Practice on 2026-12-07; 14 of 14 checks pass. Checklist
and build were done in one step at Ramya's request to move faster, so the
checklist below is for her check, not yet agreed line by line.
**Stage:** Practice only. The real client code runs against a pretend
Windchill and a pretend Jira that answer over the same calls. No real system
has been touched.
**Governed by:** `CONSTITUTION.md` v1.1. Joins specs 001 (revision 2) and 003.

## What this piece does

Each time it looks ("a cycle"): read the change requests from Windchill; for
each, work out what its Jira change record should be; compare with what is in
Jira; do only what is missing; write everything done to the history.

Windchill is only read. Jira is created in and updated, never deleted from.

## Acceptance checklist

| # | When… | Then… | Rule |
|---|---|---|---|
| D1 | a change has no Jira record | the record is created, moved to its status, and its planning boxes are set | ADR-0015 |
| D2 | nothing changed since the last look | nothing is sent to Jira | Art. 7 |
| D3 | the Windchill state changes | the Jira status moves and the synced text shows the new state; nothing else changes | Art. 4 |
| D4 | the name changes in Windchill | the title follows; text a person wrote in the description is kept | Art. 1 |
| D5 | a person already answered a planning box | it is never changed | Art. 1 |
| D6 | a new HLA task is added later | only the new boxes are set | Art. 7 |
| D7 | a change is held | nothing is sent for it, it is written to the history once, and the other changes still go through | Art. 6 |
| D8 | the software has lost its memory of links | it finds the Jira record by tracking number and makes no second one | Art. 7 |
| D9 | a trial run is asked for | it shows what would be done and sends nothing | Art. 17 |
| D10 | anything is done | it is written to a history that shows if a line was altered or removed | Art. 9 |
| D11 | Jira refuses one action | it is written down, other changes still go through, and it is tried again next look | Art. 6 |
| D12 | the piece runs | Windchill is only read; nothing can delete; the network has one door | Art. 2, 10 |
| D13 | an action fails or succeeds | the access keys never appear in the history or in any result | Art. 11 |
| D14 | a Jira box no longer exists, or two share a name | nothing is sent for that change, and the report names the box | Art. 6 |

Checks A14, B15 and C14 were reworded: the software now contains real network
code, so they no longer say "no network code exists". They now check that the
network is reached through one door only, that Windchill can only be read, and
that nothing can delete.

## Known limits

- The three Windchill read calls were each run by hand on the test system
  (2026-12-07) and return what the reader expects. The reader itself has not
  yet run against it.
- The Jira calls follow Atlassian's published interface but have not been run
  against the sandbox. To verify in Rehearsal: the search call, how option
  fields are written, and whether Jira changes the description text it is sent.
- The record is created when the change request is seen, not at the moment the
  Problem Report is accepted.
- If Jira offers no direct move to the wanted status, the change is reported
  as failed for a person to move; multi-step moves are not attempted.
- A real run needs two locks open: `dryRun: false` in the settings and
  `--send` on the command. Otherwise it is a trial run.
- No scheduler yet: one look per command.
