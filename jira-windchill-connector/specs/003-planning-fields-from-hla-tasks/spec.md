# Spec 003 — Set the planning Yes/No fields in Jira from the Windchill HLA change tasks

**Status:** Agreed by Ramya and built in Practice (2026-12-06). 15 of 15 checks pass. Waiting for Ramya's check.
**Stage:** Practice only. A pretend Windchill and a pretend Jira record. No
real system is read or written.
**Governed by:** `CONSTITUTION.md` v1.0. Replaces the main rule of spec 002
(ADR-0015 trigger 2); spec 002's upward walk is kept as a safety check (C11).
**Depends on Saish agreeing** to the division of work (docs/19, item 14).

## What this piece does

Under a Change Notice, people create one "HLA - Design Change Task" per
impacted High Level Assembly. Each names its HLA and answers two questions:
are requirements impacted, is verification impacted. This piece reads those
tasks and works out which Yes/No fields on the Jira change record should be
set to **Yes**. Jira's own automation rules then create the plans. The piece
shows the result; it sends nothing.

## Settings this piece reads

| Setting | Example | Why it is a setting |
|---|---|---|
| task type that counts | HLA - Design Change Task | Other task types are ignored |
| matching table: HLA → Jira fields | `U SYSTEM` → Step 4 fields 1.1 and 1.2; Step 5 fields 1.1 and 1.2 | One HLA can mean several Jira modules |
| which answer drives which fields | requirements impacted → Step 4; verification impacted → Step 5 | Claude's reading; Saish may change it |

## Acceptance checklist

| # | When… | Then… | Rule |
|---|---|---|---|
| C1 | an HLA task says requirements are impacted | the Step 4 fields matched to its HLA are to be set to Yes | docs/18 |
| C2 | an HLA task says verification is impacted | the Step 5 fields matched to its HLA are to be set to Yes | docs/18 |
| C3 | an HLA task answers No to one of the two | the fields of that step are left alone | Art. 6 |
| C4 | one HLA is matched to several Jira fields (U-System has two configurations) | all of them are set | setting |
| C5 | two tasks name the same HLA | each field appears once in the result | Art. 7 |
| C6 | a field on the Jira record already holds Yes or No | it is not touched, and the result says so | Art. 1 |
| C7 | whatever happens | no field is ever set to No, and none is cleared | Art. 2 |
| C8 | a task names an HLA that is not in the matching table | nothing is set for the change; it is held, and the reason names the HLA | Art. 6 |
| C9 | an HLA task has no HLA filled in | the change is held with a clear reason | Art. 6 |
| C10 | a task is of another type (Generic, Risk, Process Engineering) | it is ignored and listed as "not used" | Art. 6 |
| C11 | an affected part sits inside a marked HLA (found by the upward walk of spec 002) that has no HLA task | the result carries a warning naming that HLA; nothing is set for it | Art. 6 |
| C12 | the same change is processed twice | the two results are identical; after the fields are set, a further run has nothing left to do | Art. 7 |
| C13 | the matching table is changed in settings | the result changes without changing the software | Art. 13 |
| C14 | the piece runs | nothing is written to or deleted from any real system, and the central part still contains nothing specific to Windchill or Jira | Art. 2, 12, 15 |

## Not in this piece

- Reading the real Windchill or writing to the real Jira.
- The software-module fields (CCU - CM, Light Unit - TDI and so on): they are
  not HLAs in Windchill, so people keep answering them.
- The Step 3 risk plan field.
- At which task state the fields are set (a setting for later).
- The internal names of the three task attributes (to be read over REST).

## What Ramya will see when it is done

A pass or fail line per check, and one worked example shaped like the real
change ECR-RND-00028: its five tasks going in, and the list of Jira fields to
be set to Yes coming out.

## Result (2026-12-06)

Checks C1 to C14 pass, plus one worked-example check. Run `npm run report` in
`iim/`. Settings: `iim/config/flows/hla-tasks-to-planning-fields.yaml`.

Known limits:

- The three Windchill attribute names in the settings are placeholders; the
  real internal names have not been read yet.
- The matching table holds two example HLAs (U SYSTEM, TROLLEY). The value
  "TROLLEY" is assumed; only "U SYSTEM" was seen on a real task.
- The task answers and the product structure in the worked example are made up.
- The warning (C11) compares the walked assembly's part number with the
  `assembly` entry in the matching table.
