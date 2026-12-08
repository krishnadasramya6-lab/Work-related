# 20 — The change workflows configured in Windchill

Three workflow templates, read from screenshots shared by Ramya on
2026-12-04: Problem Report, Change Request, Change Notice. They are chained:
each one waits for the next to finish. Sections A and C were added after
section B.

## How the three connect

```
Problem Report ──accepted──► waits for ──► Change Request ──implementation──► waits for ──► Change Notice ──► waits for its Change Tasks
   Resolved  ◄─────────────────────────────  Resolved  ◄───────────────────────────────────  Released, Resolved
```

# B — Change Request workflow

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


# A — Problem Report workflow

This diagram is simple and the reading is confident.

1. **Start**; *CREATE* or *REVISE* (returned to its author).
2. **Submit Problem Report** → **Set State Under Review** → Set Submit Date.
3. **Analyze Problem Report.** Outcomes:
   - **Confirmed** → **Set State Accepted** → "Problem Report Confirmed" →
     Lock Annotations → **Synch on Change Request Completion** (waits).
   - **Not_Verified** → "Problem Report Rejected" → Lock Annotations.
   - **Clarification** → Clarify → back to analysis.
4. Both the *Resolved* outcome of the wait and the rejected path join, then:
   Set Resolution Date → **Set State Resolved** → Force Close Associated
   Changes → End.

States: Under Review → **Accepted** → Resolved.

- **"Problem Report approved" = the state `Accepted`**, reached on the
  *Confirmed* outcome. This is ADR-0015 trigger 1.
- **Confirmed: a rejected Problem Report also ends as `Resolved`.** State
  alone cannot tell "rejected" from "completed". A rejected report never
  passes through `Accepted`.

# C — Change Notice workflow

Read from two screenshots (left and right halves).

1. **Start**; *CREATE* or *REVISE*.
2. **Submit Change Notice** → **Set State Under Review** → Set Submit Date →
   Set Change Notice Roles → "Change Notice Submitted".
3. A readiness check: *NOT_READY* → "Assignee or Reviewer Conflicts" (loop);
   *PROCEED* → next.
4. A branch on complexity:
   - **SIMPLE** → Approve Redlines.
   - **COMPLEX** → **Schedule CIB Review** → *Approve* → Synch on Start
     Execution; *Amend* → Amend Change Notice Plan (back to submit);
     *Reject* → Reject Unincorporated Changes → "Change Notice Rejected".
5. On approval: **Set State Implementation** → "Change Notice Approved" →
   **Synch on CA Complete** (waits for all Change Tasks).
6. When the tasks are done: **Audit Change Notice** (one variant with
   revisioning enabled, one with it disabled). Outcomes: *Complete*,
   *Rework* → Rework Change Notice Task (back to waiting), *Revise* → Revise
   Change Notice.
7. On *Complete*: a readiness check (*NOT_READY* → Resolve Release
   Conflicts), then **Release Changeables** → Process Effectivities →
   **Set State Released** → Change Notice Complete Notification → Lock
   Annotations → Set Resolution Date → **Set State Resolved** → End.
8. Rejected path: Lock Annotations → Cancel Redlines → Set Resolution Date →
   **Set State Cancelled** → End.

States: Under Review → Implementation → Released → Resolved; or Cancelled.
Unlike the other two, a rejected Change Notice ends as **Cancelled**, not
Resolved.

## What the three workflows settle together

| Question | Answer |
|---|---|
| Which Problem Report state means "approved"? | `Accepted` (question 10 on Saish's list, answered by the workflow; exact stored value still to read). |
| Where is the natural gate for Jira verification evidence (objective O4)? | **Audit Change Notice**, the step just before *Release Changeables*. That is where gate readiness (`docs/13` §5) should be consulted. |
| What releases the parts and documents? | *Release Changeables* in the Change Notice workflow. |
| Where does engineering work happen? | In the Change Notice's **Change Tasks** ("CA"); the notice waits for them. |
| Are review boards involved? | Yes: CRB for change requests, CIB for complex change notices. |

## Consequences for the design (additions)

- Creating Jira records only on **approval** (`Accepted` for a Problem
  Report, `Implementation` for a Change Request) means a record rejected at
  analysis never produces a Jira record, which sidesteps most of the
  Resolved-means-two-things problem.
- One case remains: a Problem Report is accepted, a Jira record is created,
  and the Change Request is later rejected. The report then ends `Resolved`
  exactly as if the change had been made. The IIM must look at the Change
  Request's outcome, not only the Problem Report's state, before closing the
  Jira record as done.
- Per-HLA Epics (ADR-0015 trigger 2) fit the Change Notice's *Implementation*
  phase, alongside its Change Tasks. Still Saish's decision.
