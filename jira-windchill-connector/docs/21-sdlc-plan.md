# 21 — SDLC plan for the Irillic Integration Manager

**Status:** Draft 1 (2026-12-06), written at Ramya's request. Not yet reviewed
by Saish. **SDLC** means software development life cycle: every step the
software goes through, from first idea to being switched off.

This plan says, for each step, who is responsible and what evidence it leaves
behind. `17-ways-of-working.md` describes the daily routine (six steps, three
places); this document is the wider frame around it.

**Open point that can change this plan:** if Irillic already has a procedure
for validating software used in the quality system (ISO 13485 clause 4.1.6),
that procedure wins, and this plan is adjusted to follow it.

## 1. The components

| # | Component | What is done | Responsible | Evidence it leaves | State today |
|---|---|---|---|---|---|
| 1 | Planning | Objectives, order of work | Ramya | `00-product-brief.md`, `12-roadmap.md` | In place; no dates |
| 2 | Requirements | What the software must do | Ramya agrees; Claude drafts | `CONSTITUTION.md`; one checklist per piece in `specs/` | In place per piece; master list missing |
| 3 | Risk assessment | What could go wrong, how bad, what prevents it | Ramya, reviewed by Saish | Risk assessment document | **Missing** |
| 4 | Design | How it is built | Claude drafts; Saish reviews | `docs/02` to `15`, `docs/adr/` | In place |
| 5 | Building | Code written against an agreed checklist | Claude | Git history on the working branch | Two pieces in Practice |
| 6 | Independent review | Someone other than the author reads the work | To be decided | Review record per piece | **Missing** |
| 7 | Testing | Automatic checks; Ramya's check | Claude builds; Ramya checks | `npm run report` output; "accepted" recorded in the spec | In place for Practice only |
| 8 | Traceability | Every requirement linked to its check and result | Claude | Trace table (requirement → check → result) | Partly: check numbers match checklist lines |
| 9 | Version control | Every change saved with history | Claude | Git repository | In place; no release version numbers |
| 10 | Release | Approve, install, be able to go back | Saish approves; Ramya installs | Release checklist, approval record, rollback steps | Rule exists (Art. 15, 17); documents missing |
| 11 | Validation | Evidence the software is fit for its use | Ramya, approved by Saish | Validation plan, test records, summary report | Rule exists (Art. 16); **not started** |
| 12 | Operation | Running it day to day | Ramya (Dilip later) | Day-to-day guide, backup and monitoring records | Not started |
| 13 | Change control | How the software itself is changed after release | Ramya; Saish approves releases | Change record per release | Routine exists; procedure not written |
| 14 | Retirement | Switching off, keeping the records | Ramya, Saish | Retirement plan | Not started; not urgent |

## 2. Order of work for the missing parts

1. **Risk assessment** (component 3). It decides how deep validation must go,
   so it comes first.
2. **Validation plan** (11). Written early so evidence is collected while
   building, not rebuilt afterwards. The checklists and reports are its raw
   material.
3. **Independent review** (6). Decide who reviews and what counts as reviewed.
4. **Trace table** (8) and **master requirements list** (2). Generated from
   the checklists.
5. **Release checklist and rollback** (10). Needed before the first install in
   Rehearsal.
6. **Day-to-day guide, backups, monitoring** (12) and the **change control
   procedure** (13). Needed before Real.

## 3. What must exist before each place

| Before work enters… | These must exist |
|---|---|
| Practice | Agreed checklist for the piece |
| Rehearsal (test Windchill and Jira sandbox) | Risk assessment; validation plan; release checklist; independent review of the pieces being installed; Saish's approval |
| Real | Validation completed and its report approved; day-to-day guide; backup and rollback proven in Rehearsal; change control procedure; Saish's approval |

## 4. Proposed amendment to the constitution

The constitution holds short rules that never bend; this plan is the "how" and
will change as we learn. So the plan is not copied into the constitution.
Instead one short article is proposed. **It is not in force until Saish
approves it.**

> **Article 18. The software follows a written life cycle.**
> The IIM is planned, built, reviewed, tested, released, run and changed
> according to a written life-cycle plan. No piece enters Rehearsal or Real
> unless the evidence that plan requires for it exists.

## 5. Open points

- Does Irillic have an existing software validation procedure to follow?
- Who is the independent reviewer?
- How formal must the risk assessment be (which template or method)?
