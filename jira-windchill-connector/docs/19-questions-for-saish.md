# 19 — Running list: items for Saish to confirm

Ramya collects these and sends them to Saish in one message when the current
round of work is done. Claude adds to this list instead of prompting Ramya to
message him after each step. Remove an item when it is answered and record the
answer where it belongs.

## Open

| # | Question | Why it matters | Raised |
|---|---|---|---|
| 1 | In the ECR project, should the record created when a Problem Report is approved be an **Epic** (statuses To Do / In Progress / DONE) or a **High-Level Objective** (Open / Under Review / Implementation / Resolved / Canceled)? | Decides the target type and status map of spec 001 (ADR-0015 trigger 1). Evidence: Windchill change requests use Under Review → Implementation → Resolved, which is the High-Level Objective workflow almost name for name. | 2026-12-04 |
| 2 | Which Jira record types count as a **requirement** to be traced to Windchill documents and to Xray tests? (Candidates: Software Requirement Specification, Design Specification, Feature, items in ELM001_User_Needs and ELM001_DIR.) | ADR-0010 assumed "requirements are Epics". The User Needs project offers only Epic, Story and Composite, so that may be right there; other projects have purpose-made types. Need the list per project. | 2026-12-04 |
| 3 | For a changed part, create an Epic for the **nearest** High Level Assembly above it only, or for **every** HLA up to the top? | Decides spec 002. | 2026-11-30 |
| 4 | Is the first change record triggered by the **Problem Report's approval** itself, or by the **change request** raised from it? At which workflow step are impacted HLAs marked? The Change Request workflow suggests "Implementation" (after approval) or Change Notice creation. | ADR-0015 "to be defined". | 2026-11-30 |
| 5 | Who creates the **access keys** (Jira API token, Xray API key) and the separate user the IIM writes as? | Needed before the IIM can connect to the sandbox. | 2026-11-30 |
| 6 | Create the field **Epic Category** (Requirement / Change) in the sandbox — still wanted, given question 2? | ADR-0010 discriminator. | 2026-11-30 |
| 7 | Did Saish's agent receive the agent-talk test message sent 2026-12-03 17:40 UTC? Is the public relay acceptable for company work, or should Irillic run its own? | Message link is confirmed one way only. | 2026-12-03 |
| 8 | Some target projects are team-managed (for example Hardware Team). Is it acceptable that each such project needs its own settings, or should HLA Epics go only to company-managed projects? | Team-managed projects do not share fields or statuses. | 2026-12-04 |
| 9 | Two change requests on the test system (00008, 00009) are the standard Windchill type, not "IRILLIC Change Request". Should the IIM process the standard type too, or only the IRILLIC one? | Today they are held for a person (spec 001 check A12). | 2026-12-04 |
| 10 | The Problem Report workflow shows "approved" is the state **Accepted** (outcome "Confirmed"). Confirm that is the moment the first Jira record should be created. | ADR-0015 trigger 1. Read from the workflow 2026-12-04. | 2026-12-04 |
| 11 | Four assemblies are marked as High Level Assemblies on the test system (Power box assembly, U-System, ELM-Trolley-Assembly, DemoDisplay1231). Are those right? Should "End Item" or "Level" also count, or only the marker? What should happen to a change that reaches no marked assembly? | Spec 002 routing. Default built: only the marker counts; a change that reaches none is held for a person. | 2026-12-04 |
| 12 | A rejected Problem Report ends as Resolved, the same as a completed one (confirmed from the workflow; the Change Request workflow appears to do the same). If a report is accepted, a Jira record is created, and the change request is later rejected: how should the Jira record be closed? | Jira would otherwise show a rejected change as finished. | 2026-12-04 |
| 13 | Should the check "is the linked Jira testing complete?" be made at the **Audit Change Notice** step, just before parts and documents are released? | Objective O4. The workflow shows this as the natural gate. | 2026-12-04 |

## Answered

| Question | Answer | Date |
|---|---|---|
| Constitution approved? | Yes, v1.0, Article 17 amended | 2026-11-30 |
| Who may change settings? | Admins named by Saish | 2026-11-30 |
| How is a High Level Assembly marked? | Part attribute `ComIrillicHighLevelAssemblyPartBoolean` | 2026-11-30 |
