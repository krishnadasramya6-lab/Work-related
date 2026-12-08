# Spec 002 — Work out which High Level Assemblies a change affects, and the Epic each should get

**Status:** Agreed by Ramya and built in Practice (2026-12-04). 16 of 16 checks pass. Waiting for Ramya's check.
**Superseded in part (2026-12-04):** Jira's own rules create the plan Epics, started by Yes/No fields. Spec 003 replaces this piece's main rule; the upward walk here stays as a safety check.
**Stage:** Practice only. A pretend Windchill answers in the shapes recorded
from the test system (`fixtures/windchill/`). No real system is read or written.
**Governed by:** `CONSTITUTION.md` v1.0. Implements ADR-0015 trigger 2.

## What this piece does

Given a change request and the items it affects, the software walks upward
through "used by" from each affected part, finds the parts marked as High
Level Assemblies (HLAs), and works out one Epic per HLA, each for the Jira
project set for that HLA. It shows the result. It sends nothing to Jira.

## Settings this piece reads

| Setting | Default | Why it is a setting |
|---|---|---|
| `mode` | `nearest` | `nearest` or `all` — open question 3 for Saish |
| `view` | `Design` | The same part exists once per view |
| `maxLevels` | 6 | Stops runaway walks |
| `routing` | table: HLA → Jira project | Maintained on the Settings page later |
| target record type | `Epic` | Open question 1 for Saish |

## Acceptance checklist

| # | When… | Then… | Rule |
|---|---|---|---|
| B1 | an affected part is itself marked as an HLA | one Epic is produced for it | ADR-0015 |
| B2 | an affected part sits inside an HLA, one or more levels up | one Epic is produced for that HLA | ADR-0015 |
| B3 | several affected parts sit inside the same HLA | one Epic is produced for it, not several, and it lists all those parts | Art. 7 |
| B4 | Windchill returns a parent several times (one row per revision and per view) | the parent is counted once, and only rows in the set view are used | discovery 2026-12-04 |
| B5 | `mode` is `nearest` | the walk stops at the first HLA on each path | setting |
| B6 | `mode` is `all` | every HLA up to the top gets an Epic | setting |
| B7 | a part's HLA marker is "no" or empty | it is not treated as an HLA and the walk continues upward | discovery 2026-12-04 |
| B8 | the walk reaches the top without meeting any HLA | no Epic is produced; the change is held for a person with a clear reason | Art. 6 |
| B9 | an HLA has no Jira project in the routing table | no Epic is produced for the change; it is held, and the reason names the HLA | Art. 6 |
| B10 | the product structure loops back on itself | the walk still ends | INV-T4 |
| B11 | a path is longer than `maxLevels` and no HLA was met on it | the change is held, saying the limit was reached | Art. 6 |
| B12 | an Epic is produced | its title is "[change number] HLA name"; it is marked `Epic Category = Change`; it carries the change number, the HLA's number and revision, and the affected parts with the revision the change named | Art. 5 |
| B13 | the change also affects documents or CAD files | they are not walked; the result lists them as "not routed" so nothing is hidden | Art. 6 |
| B14 | the same change is processed twice | the two results are identical, in the same order | Art. 7 |
| B15 | the piece runs | nothing is written to or deleted from any real system, and the central part still contains nothing specific to Windchill or Jira | Art. 2, 12, 15 |

## Not in this piece

- Reading from the real Windchill or sending to Jira.
- The parent Epic in the ECR project (spec 001) and linking the two.
- Routing for documents and CAD files.
- Choosing the "current" revision of a parent: the walk groups by the part's
  permanent identity and reports the revision the change named.

## What Ramya will see when it is done

A plain report of each check with pass or fail, and one worked example built
from change request 00013's real shape: three affected parts going in, the
Epics coming out.

## Result (2026-12-04)

All checks B1 to B15 pass, plus one worked-example check. Run `npm run report`
in `iim/` to see them. The settings are in
`iim/config/flows/change-to-assembly-epics.yaml`.

Known limits, stated so nothing is hidden:

- The product structure in the worked example is made up (real part names, a
  pretend arrangement). The real structure has not been walked yet.
- The routes (which HLA goes to which Jira project) are examples.
- The Epic lists every revision of the HLA seen in the Design view. Choosing
  one "current" revision is not solved in this piece.
- A change that affects only documents or CAD files produces no Epic and is
  not held; the items are listed as "not routed". Whether that should be held
  for a person instead is a question for later.
- In `all` mode, reaching the level limit holds the change even if an HLA was
  already found lower down, because higher HLAs might have been missed.
