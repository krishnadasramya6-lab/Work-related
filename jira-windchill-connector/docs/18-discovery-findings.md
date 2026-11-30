# 18 — Discovery Findings (M0 log)

Facts confirmed about the real systems. Add to this file as each fact is
checked. `docs/04-integration-contracts.md` Part C is the full checklist.

## Confirmed

| Date | Fact | Source | What it means |
|---|---|---|---|
| 2026-11-30 | Windchill version is **13.1.2.10** | Ramya (Windchill admin) | Modern release. Windchill REST Services (the OData interface) ships with 13.x, so `restFirst` is the right default strategy. Still to check: which REST domains are enabled. |
| 2026-11-30 | Jira is **Cloud** | Ramya | Use Jira REST API v3 and ADF text format. Jira Cloud cannot reach the on-premise Bridge, so polling stays the primary change signal (ADR-0003). Xray is therefore expected to be Xray Cloud — to confirm. |
| 2026-11-30 | A **separate Windchill test system exists** | Ramya | The Rehearsal stage has a home. All discovery and write tests run there, never on production. Its address is held by Ramya and goes in deployment config, not in this repository. |
| 2026-11-30 | Ramya has on-premise server access and Windchill admin rights | Ramya | She installs the Bridge and runs discovery steps on the server. |
| 2026-11-30 | **Xray is installed** on the Jira Cloud site | Ramya | Confirms ADR-0009. Still to confirm it is Xray Cloud (expected, since Jira is Cloud) and who can create its API key. |
| 2026-11-30 | A **Jira sandbox exists** — details held by Saish | Ramya (to verify with Saish) | The Rehearsal stage has a Jira side too. Address, access and whether Xray is installed there are not yet known. |

## Still to find out (next, in this order)

Questions for Saish:

1. Jira sandbox: can Ramya get access, and is Xray installed in it?
2. Who can create an Xray API key and a Jira API token for the Bridge's
   service account?
3. Does the `Epic Category` field exist in Jira yet (ADR-0010)? If not, who
   creates it?

For Ramya on the Windchill test system:

4. Which Windchill REST domains are enabled
   (ProdMgmt, DocMgmt, ChangeMgmt, PrincipalMgmt)?
5. Is the test Windchill at the same version as production?
