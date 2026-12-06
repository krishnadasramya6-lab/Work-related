# Constitution — Irillic Integration Manager

**Status:** Version 1.1 — Article 18 added on 2026-12-06 (Ramya agreed, Saish
approved, relayed by Ramya). Version 1.0 was accepted by Ramya and approved by Saish on 2026-11-30
(approval relayed by Ramya). In force. Article 17 was amended the same day at
Saish's direction, and he confirmed the new wording (relayed by Ramya).

The Irillic Integration Manager (IIM) lets Irillic's software systems talk to
each other in a controlled way. It starts with Jira and Windchill. It is built
so other systems can be added later (GitHub and the build server, Odoo, Zoho
CRM, a learning management system, demo management software).

These are the rules the software must never break. Every plan and every piece
of built work is checked against them.

## Part 1 — Protecting the records

**Article 1. One owner for every piece of information.**
Each piece of information has exactly one system that owns it. The IIM copies
and links information. It never becomes the place where the truth lives.

**Article 2. The IIM never deletes.**
It never deletes anything in a connected system. If something is removed at
the source, the IIM marks it and tells a person. A mistake in settings can
then cause noise, but never lost records.

**Article 3. The IIM never signs or approves.**
Approvals and electronic signatures stay in the system that owns them. For
design control records, that is Windchill. The IIM may submit a document for
approval. A person approves it.

**Article 4. Jira is the working space. Windchill holds the approved record.**
Requirements and test results are worked on in Jira and Xray. At agreed
points they are published to Windchill as controlled documents and approved
there.

**Article 5. A link remembers the version it was made against.**
When a requirement is linked to a Windchill document or part, the IIM records
which revision. If that revision changes, the requirement can no longer show
as "passed" until someone re-checks it.

## Part 2 — Behaving safely

**Article 6. Nothing is lost or guessed silently.**
If the IIM cannot pass something on correctly, it holds it for a person to
decide. It never drops it and never fills in a guess.

**Article 7. Safe to repeat.**
Running the same step twice gives the same result as running it once. The IIM
never creates duplicates.

**Article 8. No endless loops.**
A change the IIM made itself is never treated as new news. If a record starts
bouncing back and forth, the IIM pauses that record and alerts a person.

**Article 9. Everything is recorded.**
Every action the IIM takes is written to a history that cannot be edited or
erased. The history shows what changed, when, and on whose behalf.

**Article 10. Official doors only.**
The IIM talks to each system only through that system's supported interface.
It never writes directly into another system's database.

**Article 11. Secrets stay secret.**
Passwords and access keys are never written in code, documents or chat. They
are stored only in the protected secret store on the server.

## Part 3 — Built to grow

**Article 12. Every system connects through its own plug.**
Each system is connected by a separate part called a connector. The central
part of the IIM knows nothing about any one system. Adding a new system means
adding a new connector, not rebuilding the IIM.

**Article 13. Rules are settings, not code.**
Which field matches which field, and which status matches which status, are
kept as settings. Changing a setting never requires rewriting the software.

## Part 4 — How it is built and released

**Article 14. Every rule here has an automatic check.**
For each article above there is at least one automatic test. A piece of work
is not finished while any of these tests fails.

**Article 15. Practice, then Rehearsal, then Real.**
All work is tried first on pretend systems, then on the test Windchill and
Jira sandbox, and only then on the real systems. No stage is skipped.

**Article 16. Validated before real use.**
The IIM is formally validated (IQ/OQ/PQ) under Irillic's quality system
before it touches real Jira or Windchill. Each release keeps a trail from
requirement to test result.

**Article 17. Saish approves every deployment. Named admins change settings.**
Nothing is installed on the real systems without Saish's approval. Settings
are changed only by people Saish has named as admins. Each settings change is
first shown in a trial run that changes nothing, and is recorded in the
history.

**Article 18. The software follows a written life cycle.**
The IIM is planned, built, reviewed, tested, released, run and changed
according to a written life-cycle plan. No piece enters Rehearsal or Real
unless the evidence that plan requires for it exists.

## Changing this constitution

An article may be changed only if Ramya agrees and Saish approves. The change
is written down with its date and its reason. The earlier wording is kept.

### Amendments

| Date | Article | Change | Reason |
|---|---|---|---|
| 2026-11-30 | 17 | Was: "Saish approves every deployment and every settings change. Nothing is installed on the real systems, and no rule is changed there, without his approval. Each settings change is first shown in a trial run that changes nothing." Now: admins named by Saish change settings without per-change approval; deployments still need his approval. | Saish's review: admins should be able to change settings; he decides who has admin access. |
| 2026-12-06 | 18 | New article: "The software follows a written life cycle." No earlier wording. | Ramya asked for the software's own life cycle (SDLC) to be governed; the plan is `docs/21-sdlc-plan.md` and follows IPL-QP-30. Saish approved and agreed to be the independent reviewer. |

## Day-to-day owner

Ramya watches the IIM day to day until it is running smoothly. Dilip will be
trained to share this later. (Decided 2026-11-30.)

## Where each article comes from

| Article | Detail in |
|---|---|
| 1, 4 | `docs/00-product-brief.md`, ADR-0008 |
| 2 | ADR-0002 |
| 3 | `docs/14-baseline-and-publish.md` (INV-B3) |
| 5 | `docs/13-traceability-model.md` (INV-T1, INV-T2) |
| 6 | `docs/07-reliability-observability.md` (quarantine) |
| 7, 8 | `docs/06-sync-engine.md`, ADR-0007 |
| 9, 11, 16 | `docs/08-security-compliance.md` |
| 10 | `docs/04-integration-contracts.md` |
| 12 | ADR-0001, ADR-0013 |
| 13 | ADR-0006 |
| 14 | `docs/11-testing-strategy.md` |
| 15, 17 | `docs/17-ways-of-working.md` |
| 18 | `docs/21-sdlc-plan.md` |
