# ADR-0013 — The product is the Irillic Integration Manager, extensible by connector

**Status:** Accepted (2026-11-30, product owner direction)

## Context
The earlier documents called the product "the Bridge" and listed "not a
general-purpose iPaaS; two systems only" as a non-goal. The product owner has
now stated the intent: an in-house equivalent of OpsHub Integration Manager,
starting with Jira and Windchill, then extended to other Irillic systems.
Named candidates: GitHub and the build server, Odoo, Zoho CRM, a learning
management system, demo management software.

## Decision
- The product is named **Irillic Integration Manager (IIM)**. "The Bridge" in
  older documents means the same thing.
- The two-systems non-goal is replaced by: **the core is system-agnostic and
  every system connects through its own connector** (ADR-0001 port
  interfaces). Jira + Xray and Windchill are the first connectors.
- No connector beyond those is designed or built until Jira ⇄ Windchill is
  validated and in use. Extensibility is a property of the core, not a
  commitment to build more connectors now.
- Mapping rules are changed by asking Claude to update the settings files
  (config-as-code, ADR-0006). A self-service settings screen like OpsHub's is
  deferred.
- Full IQ/OQ/PQ validation is required before production use.

## Consequences
+ Later systems are added without touching the core.
+ The design-control rules (traceability, baselines) become one *flow type*
  on a general core, so business systems such as Odoo or Zoho can use plain
  field synchronisation without them.
− The core must stay free of Jira- or Windchill-specific logic; this needs a
  test that enforces it (Constitution Article 12).
− Each new connector to a quality-relevant system extends the validation scope.

## Addendum (2026-11-30) — OpsHub is a reference, not a specification

After reviewing OpsHub's Windchill–Jira demo transcript, the product owner
confirmed: where OpsHub's behaviour differs from decisions already made here,
our decisions stand. Specifically:

- Comment mirroring stays optional and off by default (`docs/05` §9).
- Images embedded inside description text are not carried over in the first
  version; text, lists and tables are.
- Requirements are authored in Jira and published to Windchill as controlled
  documents (ADR-0008), not authored in Windchill and copied to Jira.
