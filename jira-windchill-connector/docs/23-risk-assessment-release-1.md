# 23 — Risk assessment, Release 1

**Status:** Draft 1 by Claude (2026-12-07) for Ramya's review, then Saish's.
Required by Article 18 and by IPL-QP-30 (the Validation Plan must identify the
risk the software poses to data). Scope: Release 1 only
(`22-release-1-plan.md`) — the IIM reads Windchill and writes Jira.

## How risks are rated

- **Severity** — High: a wrong or missing design-control record could go
  unnoticed. Medium: a record is wrong or late but is noticed in normal work.
  Low: inconvenience only.
- **Likelihood** — after the controls listed: Low, Medium or High.
- Every High-severity risk needs at least one control that is proven by a
  test in the validation.

## What Release 1 can and cannot affect

| System | What the IIM does | Worst case |
|---|---|---|
| Windchill | Reads change requests, change tasks, change notices | None to the data: it cannot write. Load from reading. |
| Jira | Creates and updates High-Level Objectives in ECR; sets planning Yes/No fields | Wrong, duplicate or missing change records; plans started that were not wanted |

Windchill remains the controlled record and the only place of approval. A
wrong Jira record misleads people's work; it does not alter an approved record.

## Risks

| # | What could go wrong | Sev. | Control | Proof | Likelihood after |
|---|---|---|---|---|---|
| R1 | The IIM changes or deletes data in Windchill | High | The Windchill client can only read; its login is an ordinary read-only user | D12; login rights checked at installation | Low |
| R2 | The IIM deletes a Jira record | High | No delete call exists in the software; the Jira user has no delete permission | D12; permission checked at installation | Low |
| R3 | A change gets two Jira records | Medium | Link memory, plus search by tracking number before creating | D2, D8, D10 | Low |
| R4 | A change in Windchill gets no Jira record, and nobody notices | High | Held and failed changes are reported every look and written to the history; a daily summary is read by the owner | D7, D11; operating procedure | Medium until the summary routine exists |
| R5 | The Jira record shows a wrong status or title | Medium | Values are only translated through agreed tables; unknown values are held, not guessed; every look re-compares | A5, A7, R3, D3, D4 | Low |
| R6 | A plan is started in Jira that was not wanted (a Yes set wrongly) | Medium | A box is set only from an HLA task's own answers through the matching table; unknown assemblies are held | C1–C9, D5, D6 | Low |
| R7 | A person's answer or notes in Jira are overwritten | Medium | Answered boxes are never touched; only the synced block of the description is replaced | C6, C7, D4, D5 | Low |
| R8 | A state change in Windchill is missed | High | The IIM compares the state on every look and does not rely on the modified date | D3; finding of 2026-12-06 | Low |
| R9 | An access key leaks | High | Keys live only in the server's environment, never in the repository, settings, history or output | D13; installation checklist | Low |
| R10 | The history is altered to hide an action | High | Each line carries the fingerprint of the one before; the software refuses to start on a broken chain | D10 | Low |
| R11 | A wrong setting causes many wrong updates at once | Medium | Every settings change is first shown in a trial run; a real run needs two locks | D9; Art. 17 | Low |
| R12 | Jira or Windchill is unavailable or refuses a call | Low | The failure is recorded; nothing is half-reported as done; the next look retries | D11 | Medium |
| R13 | Jira's own rules or field names are changed, so a box no longer exists | Medium | Before sending anything for a change, the IIM checks that every box it will write exists exactly once; if not, it stops for that change and names the box | D14 | Low |
| R14 | The server is lost, with the links and history | Medium | Backup of the data folder; links can be rebuilt from tracking numbers | D8; backup to prove in Rehearsal | Medium until backup is proven |
| R15 | The software itself is changed without control | High | Git history, independent review, Saish's approval, re-validation per release | SDLC plan | Low |
| R16 | Reading puts too much load on Windchill | Low | Three list calls per look; look interval is a setting | Measure in Rehearsal | Low |

## Open items from this assessment

1. R4: every run now ends with a "NEEDS A PERSON" list (2026-12-08). Still to decide: who reads it daily, and how it reaches them.
2. R13: done 2026-12-08 (check D14).
3. R14: decide where the data folder is backed up.
4. R1, R2: confirm the rights of the two logins at installation, and of the
   two service accounts before Real.
