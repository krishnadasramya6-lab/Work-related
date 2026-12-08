# ADR-0015 — Change Epics are created at two Windchill workflow points, routed by High Level Assembly

**Status:** Accepted in outline (2026-11-30, Saish). Details marked "to be
defined" below are his to settle as the Windchill workflow is designed.

## Context
ADR-0010 said each Windchill ECR gets one Jira Epic (a Change Work Package).
Saish has now described the intended flow, which is more specific.

Certain Windchill parts will be marked as **High Level Assemblies (HLAs)** —
the major building blocks of a product. Software modules can be HLAs.

## Decision
Jira Epics for change work are created at two points in the Windchill change
workflow:

1. **Problem Report approved → one Epic in the Jira "ECR" project.**
   This is the parent record of the change on the Jira side.
2. **Impacted HLAs marked (later in the workflow, possibly at ECN) → one Epic
   per impacted HLA, each in that HLA's own Jira project.**

Routing is therefore a table **HLA → Jira project**, maintained on the
Settings page (ADR-0014), plus one fixed entry for the ECR project.

All these Epics carry `Epic Category = Change` (ADR-0010). The per-HLA Epics
are linked to the ECR-project Epic. Both link back to the Windchill record
(trace link T3).

## Confirmed
- **HLA marker:** the part attribute `ComIrillicHighLevelAssemblyPartBoolean`
  (found on the test system and confirmed by Saish via Ramya, 2026-11-30).

## To be defined
- The exact workflow step for trigger 2 (ECN, or another step) and how the
  impacted HLAs are recorded on the change object.
- Whether trigger 1 fires on the Problem Report's approved state itself or on
  the ECR created from it.
- An HLA with no project in the routing table: held for a person
  (Constitution Article 6), never guessed.

## Consequences
+ Work lands directly with the team that owns each building block.
+ Change impact (`docs/15`) gains a natural unit: impact is reported per HLA.
− The IIM must read Windchill workflow state and the impacted-HLA list, which
  depends on how PDS Vision models them. Add to discovery
  (`docs/18-discovery-findings.md`).
− Supersedes the "one Epic per ECR" reading of ADR-0010; the discriminator
  rule in ADR-0010 still stands.

## Amendment, 2026-12-06 — who creates the plan Epics

Agreed by Saish (relayed by Ramya), after the Jira sandbox and the test
Windchill were examined (`docs/18-discovery-findings.md`, 2026-12-04):

- Trigger 1 produces a **High-Level Objective** in the ECR project, not an Epic.
- Trigger 2 is the "HLA - Design Change Task" under the change notice. The IIM
  does **not** create one Epic per HLA. It sets the matching "Do you wish to
  initiate a new … plan for <module>?" fields on the change record to Yes, and
  the existing Jira automation rules create the plan Epics.
- The IIM never sets such a field to No and never overwrites a person's answer.
- The upward where-used walk is kept as a safety warning only.

Specs: `specs/001-change-request-to-epic` (revision 2) and
`specs/003-planning-fields-from-hla-tasks`.
