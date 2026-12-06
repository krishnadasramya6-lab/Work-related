# 21 — SDLC plan for the Irillic Integration Manager

**Status:** Draft 1 (2026-12-06), written at Ramya's request. Not yet reviewed
by Saish. **SDLC** means software development life cycle: every step the
software goes through, from first idea to being switched off.

This plan says, for each step, who is responsible and what evidence it leaves
behind. `17-ways-of-working.md` describes the daily routine (six steps, three
places); this document is the wider frame around it.

## 0. The Irillic procedure this plan follows

Read by Claude from the QMS folder on 2026-12-06, at Ramya's request, and
recorded here with her permission. The controlled documents stay where they
are; only their numbers and what they ask for are noted.

| Document | What it asks for |
|---|---|
| **IPL-QP-30 Computer Software Validation**, Ver 3.0 | Applies to software used in the QMS that is not part of the product ("NPSS"). Classify by process (Class A: design, manufacturing, quality control; B; C) and by construction (COTS, Custom, SaaS). Class A and Custom software need **complete validation**: a Validation Plan, then tests recorded with a conclusion. Re-validate periodically and when the software changes. |
| **IPL-MR-F-14** Categorisation of Software for Validation | The form recording the classification above. |
| **IPL-MR-F-19** Validation of Software used in QMS | The validation report: processes carried out, proof of configuration and operation, and for each function "outcome expected" against "outcome achieved", then a conclusion. |
| **IPL-MR-L-03** List of Software used in QMS | The register the IIM must be added to. |

Classification of the IIM, confirmed by Ramya on 2026-12-06:

- **NPSS**: used in the QMS, not part of a product.
- **Class A**: it serves the design process (design control trace, change
  management).
- **Custom**: the procedure words this as "made by a vendor"; built in-house
  is the closest fit and is to be stated on the form.
- So it needs **complete validation with a Validation Plan**. This matches
  Article 16.

The Validation Plan must identify: intended uses, the risk the software poses
to data protection, the inputs each process needs, and the outputs expected.
There is no separate risk template for QMS software; the risk part lives
inside the Validation Plan. There is no form number for the Validation Plan
itself. (IPL-QP-09 Risk Management is the product risk procedure.)

How this plan's evidence feeds the forms:

| IIM evidence | Feeds |
|---|---|
| Checklist line ("When… Then…") | F-19 "outcome expected" |
| Automatic check result and Ramya's check | F-19 "outcome achieved" |
| Installation record in Rehearsal and Real | F-19 "proof of configuration and operation" |
| Risk assessment (component 3) | Validation Plan, risk section |

## 1. The components

| # | Component | What is done | Responsible | Evidence it leaves | State today |
|---|---|---|---|---|---|
| 1 | Planning | Objectives, order of work | Ramya | `00-product-brief.md`, `12-roadmap.md` | In place; no dates |
| 2 | Requirements | What the software must do | Ramya agrees; Claude drafts | `CONSTITUTION.md`; one checklist per piece in `specs/` | In place per piece; master list missing |
| 3 | Risk assessment | What could go wrong, how bad, what prevents it | Ramya, reviewed by Saish | Risk assessment document | **Missing** |
| 4 | Design | How it is built | Claude drafts; Saish reviews | `docs/02` to `15`, `docs/adr/` | In place |
| 5 | Building | Code written against an agreed checklist | Claude | Git history on the working branch | Two pieces in Practice |
| 6 | Independent review | Someone other than the author reads the work | Saish (proposed by Ramya; to be confirmed) | Review record per piece | **Missing** |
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

- Saish to confirm he will be the independent reviewer.
- No form exists for the Validation Plan: write it as a project document
  following IPL-QP-30, or ask QA for a form number?
- IPL-QP-30 says re-validate "when changed". The IIM will change often, so the
  Validation Plan must say what counts as a change needing re-validation (a
  release) and what does not (a settings change by a named admin, already
  shown in a trial run).
- Windchill and Jira fall under the same procedure; their validation status is
  outside this plan, but the IIM's validation leans on it.
