# 17 — Ways of Working

How Ramya and Claude build, test and release the Bridge together.
Written in plain language on purpose. Ramya is new to software development.

## 1. Who does what

| Person | Job |
|---|---|
| **Ramya** — product and technical owner | Says what the software should do. Checks that it does it. Keeps Saish updated. Watches the running software day to day until things are streamlined. |
| **Claude** | Writes the code and the tests. Runs the tests. Explains everything in plain words. |
| **Dilip** — future operator | Will be trained later to help watch the running software. Not involved yet. |
| **Saish** — final approver | Approves Ramya's work before anything is deployed. Nothing goes live without his yes. |

## 2. The six steps (same every time)

1. **Tell** — Ramya describes what she wants in plain language.
2. **Agree** — Claude writes it back as a short checklist ("when X happens, Y
   should happen"). Ramya says yes or corrects it.
3. **Build** — Claude writes the code, one small piece at a time.
4. **Test** — Claude runs automatic checks and reports pass or fail in plain words.
5. **Check** — Ramya looks at the result or a demo and says "yes, this is what
   I meant" or "no".
6. **Approve and release** — Saish approves. Only then is a numbered version
   released.

## 3. The three places the software lives

| Place | What it is | Risk |
|---|---|---|
| **Practice** | Pretend copies of Jira and Windchill that Claude builds | None. Nothing real is touched. |
| **Rehearsal** | The Jira sandbox and the Windchill test system | Low. Test data only. |
| **Real** | Production Jira and Windchill | High. Only after validation (IQ/OQ/PQ) and Saish's approval. |

Work always moves Practice → Rehearsal → Real. It never skips a place.

## 4. Keeping Claude updated from the claude.ai chat Project

Claude Code cannot see the chat Project. The repository is the shared memory.

- After brainstorming in chat, ask chat-Claude: *"Write a handoff note:
  decisions made, what changed from before, open questions."*
- Paste that note into the Claude Code window. Claude updates the docs.
- A decision only counts once it is written in the repository.
- If Saish asks for a change, tell Claude the same way.

## 4a. End-of-day note for Donna

Donna is Ramya's personal-assistant agent in the Cowork desktop app. Claude
Code cannot reach her directly. At the end of each working day, Claude writes
a short status note (Done today, Waiting on others, My next actions, Links)
and Ramya pastes it into Donna's project.

## 5. Rules Claude follows with Ramya

- Explain simply. No unexplained technical words.
- One step at a time. Say what the next step is.
- Before anything risky or hard to undo, stop and ask.
- Never release or deploy without Saish's approval being confirmed by Ramya.
- Report honestly: say what passed, what failed, and what was not tested.

## 6. Small word list

| Word | Plain meaning |
|---|---|
| Repository (repo) | The project folder, stored online, with full history |
| Commit | A saved snapshot of the work, with a note saying what changed |
| Branch | A separate copy to work on safely, without touching the main one |
| Pull request | A request to merge finished work into the main copy, after review |
| Test | An automatic check that the software does what it should |
| Release | A numbered, finished version (for example 1.0) |
| Deploy | Installing a release where people actually use it |
| Sandbox | A safe practice copy of a real system |

## 7. Access (settled)

Ramya has access to the on-premise server and is a Windchill administrator.
She installs the Bridge on the company network and connects it to Windchill,
with Claude giving step-by-step instructions. Claude cannot reach the server
from the cloud, so Ramya runs the steps and reports back what she sees.

Passwords and keys are never pasted into chat. They are typed only into the
server or the secure form Claude opens for that purpose.
