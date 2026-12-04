# 20 — The Change Request workflow configured in Windchill

Source: a screenshot of the workflow template "Change Request Workflow" on
the test Windchill, shared by Ramya on 2026-12-04. This is Claude's reading
of a dense diagram. Step names are as shown; the paths between them are
**read from arrows and need confirming** where marked.

## The path, in order

1. **Start.** A branch chooses *CREATE* (new request) or *REVISE* (returned
   to its author: "Reassign to Original Author").
2. **Submit Change Request.** The author submits.
3. **Set State Under Review**, then **Set Submit Date**.
4. **Analyze Change Request.** The change administrator decides one of:
   - **Fast-Track Approval**
   - **Full-Track Online Review** → *Conduct Online CRB Review* → Approve / Reject
   - **Full-Track Offline Review** → *Schedule CRB Review* → Approve / Reject / Clarify
   - **Reject** → "Change Request Rejected by Change Admin I"
   - **Clarify**, **Reassign**, **Modify Roles** (side loops back into review)
5. On any approval: a notification ("Change Request – Fast Track", "Change
   Request Approved", or "Change Request Approved by Online CRB"), then
   **Set State Implementation**.
6. A branch: **CREATE_CN** → task *Create New Change Notice*; or
   **AUTO_CREATED_CN** → the notice already exists.
7. **Synch on Change Notice Completion.** The request waits for its Change
   Notice to finish. Outcomes: **Resolved** or **Cancelled**.
8. **Resolved:** "Change Request Resolved" → Set Resolution Date → Lock
   Annotations → **Set State Resolve** → Force Close Associated Changes → End.
9. **Cancelled:** "Change Request Cancelled" → Set Resolution Date → Lock
   Annotations → **Set State Canceled** → End.

"Set PRAuthors" steps appear before several notifications; they gather the
authors of the related Problem Report(s) so they are informed.

## States the workflow sets

Under Review → Implementation → Resolved, or Canceled. This matches the
states seen in data (`UNDERREVIEW`, `IMPLEMENTATION`, `RESOLVED`) and adds a
cancelled state not yet seen in data. It also matches, name for name, the
Jira `High-Level Objective` workflow in the ECR project (Open, Under Review,
Implementation, Resolved, Canceled).

## What this settles

| Question | Answer from the workflow |
|---|---|
| When is a change request "approved"? | When it moves to **Implementation**, after Fast-Track Approval or a CRB approval. |
| Why is `Complexity` empty on requests under review? | Fast Track or Full Track is chosen at *Analyze Change Request*, after submission. Matches the data: every `UNDERREVIEW` record has no complexity. |
| Where does the engineering work happen? | Under the **Change Notice**. The request only waits for it. |
| Is there a cancelled state? | Yes, set at the end of the cancelled path. |

## To confirm (the diagram is not conclusive)

1. **Where do the three "rejected" paths end?** The arrows from "Rejected by
   Change Admin I", "Rejected by CRB" and "Rejected by Online CRB" appear to
   join the *Set Resolution Date → Set State Resolve* chain. If so, a rejected
   request and a completed one both end as `RESOLVED`, and the IIM cannot
   tell them apart by state alone. Check by reading a rejected request, or
   ask PDS Vision.
2. The exact spelling of the cancelled state value (`CANCELED`/`CANCELLED`).
3. The state before submission (probably an "Open" state).
4. This is the **Change Request** workflow. The **Problem Report** and
   **Change Notice** workflows are separate and not yet seen; ADR-0015
   trigger 1 ("Problem Report approved") is defined in the former.

## Consequences for the design

- ADR-0015 trigger 2 (Epics per HLA) most naturally fires when the request
  reaches **Implementation**, or when its Change Notice is created. Still
  Saish's decision.
- Jira work should feed the Change Notice's completion, since that is what
  resolves the request (objective O4, gate readiness).
- Spec 001's state map needs a cancelled entry once the value is known; an
  Epic has no cancelled status, a High-Level Objective has.
- Spec 002 is unaffected: it takes a change and its affected parts as input,
  whatever triggers it.
