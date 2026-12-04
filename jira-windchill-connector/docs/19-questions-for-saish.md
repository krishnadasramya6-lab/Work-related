# 19 — Running list: items for Saish to confirm

Ramya collects these and sends them to Saish in one message when the current
round of work is done. Claude adds to this list instead of prompting Ramya to
message him after each step. Remove an item when it is answered and record the
answer where it belongs.

## Open

| # | Question | Why it matters | Raised |
|---|---|---|---|
| 2 | Which Jira record types count as a **requirement** to be traced to Windchill documents and to Xray tests? (Candidates: Software Requirement Specification, Design Specification, Feature, items in ELM001_User_Needs and ELM001_DIR.) | ADR-0010 assumed "requirements are Epics". The User Needs project offers only Epic, Story and Composite, so that may be right there; other projects have purpose-made types. Need the list per project. | 2026-12-04 |
| 5 | Who creates the **access keys** (Jira API token, Xray API key) and the separate user the IIM writes as? | Needed before the IIM can connect to the sandbox. | 2026-11-30 |
| 7 | Did Saish's agent receive the agent-talk test message sent 2026-12-03 17:40 UTC? Is the public relay acceptable for company work, or should Irillic run its own? | Message link is confirmed one way only. | 2026-12-03 |
| 12 | A rejected Problem Report ends as Resolved, the same as a completed one (confirmed from the workflow; the Change Request workflow appears to do the same). If a report is accepted, a Jira record is created, and the change request is later rejected: how should the Jira record be closed? | Jira would otherwise show a rejected change as finished. | 2026-12-04 |
| 14 | Proposed division of work: the IIM creates the High-Level Objective in the ECR project and sets the "Do you wish to initiate a new … plan for <module>?" fields to Yes, from the Windchill HLA change tasks; your existing automation rules keep creating the plan Epics. Agreed? | Replaces "one Epic per HLA created by the IIM" (ADR-0015 trigger 2). Seen in rule Step 4.2.6. | 2026-12-04 |

## Parked or being checked without Saish

| Was # | Item | Status |
|---|---|---|
| 2, 12 | See Open | Ramya and Claude are checking these from screenshots and test records first; they stay Open until settled. |
| 13 | Check "is linked Jira testing complete?" at Audit Change Notice | Parked until the piece that builds this gate. |

## Answered

| Question | Answer | Date |
|---|---|---|
| Constitution approved? | Yes, v1.0, Article 17 amended | 2026-11-30 |
| Who may change settings? | Admins named by Saish | 2026-11-30 |
| How is a High Level Assembly marked? | Part attribute `ComIrillicHighLevelAssemblyPartBoolean` | 2026-11-30 |
| Team-managed target projects (was 8) | Technical choice, settled without Saish: each such project gets its own settings. | 2026-12-04 |
| Standard-type change requests 00008, 00009 (was 9) | Leftover test records (Ramya). Only the IRILLIC type is processed; others stay held for a person. | 2026-12-04 |
| When is the first Jira record created? (was 10) | Problem Report approved = state Accepted (Saish's message of 2026-11-30 plus the workflow). | 2026-12-04 |
| HLA markers (was 11) | DemoDisplay1231 is a leftover test record (Ramya). Only the marker counts; a change reaching no marked assembly is held for a person. | 2026-12-04 |
| Nearest HLA or every HLA? (was 3) | Not a software decision: people create one "HLA - Design Change Task" per impacted HLA under the change notice, and each names its HLA. One Epic per such task. Seen on ECR-RND-00028. | 2026-12-04 |
| Where are impacted HLAs recorded? (was 4) | On the "HLA - Design Change Task" under the change notice, attribute "High Level Assembly". First record: Problem Report Accepted. | 2026-12-04 |
| Epic or High-Level Objective in the ECR project? (was 1) | High-Level Objective: all 9 existing change records use it (seen in the sandbox). Spec 001 settings to be updated. | 2026-12-04 |
| Epic Category field still wanted? (was 6) | Not needed for change records: they are their own type. Field is not on the form. | 2026-12-04 |
