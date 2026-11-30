# ADR-0014 — A small Settings page for connections and project routing

**Status:** Proposed (2026-11-30). Requested by Saish in review of the
constitution and mock-up. Approval rule in "Open" below awaits his answer.

## Context
ADR-0013 deferred any self-service settings screen: rules are changed by
asking Claude to edit the settings files. Saish's review asks for the tool's
website to support configuration and debugging as well as monitoring:

1. Low level — Jira URL, the user name the IIM writes as, API token; Windchill
   URL and secret; so an admin can update them when they change.
2. Higher level — which Jira project receives which kind of record (for
   example, Epics for software modules in one project, Epics for change
   requests in another).
3. Further parameters will be discovered along the way; simple text-entry
   fields are enough.

## Decision
The admin UI gains a **Settings** area with three parts:

- **Connections** per endpoint: base URL, service user name, secret. Secrets
  are write-only (replace, never display) and go to the secret store
  (Constitution Article 11). A "Test connection" action.
- **Project routing**: record kind → target Jira project and issue type. This
  is the `routing` block of a flow's config (`docs/05`), surfaced on screen.
- **Other settings**: a small, growing list of named parameters (poll
  interval, comment mirroring, attachment size cap).

Field-by-field and state mapping stay in settings files maintained through
Claude (ADR-0006, ADR-0013). The page writes the same versioned config; it is
not a second source of settings.

## Open
- Constitution Article 17 says Saish approves every settings change. Proposed
  reading: routing and "other settings" changes are saved as *proposed*, shown
  in a trial run, and activated only on approval; replacing an expired secret
  or correcting a URL does not need approval but is recorded in the history.
  Needs Saish's decision, and an amendment to Article 17 if accepted.
- What creates a "software module" Epic (a Windchill object, or manual entry
  in Jira) is not yet known.

## Consequences
+ Routine changes no longer need a developer.
+ Debugging starts from the same screen: test connection, held items, history.
− More UI to build and validate before first release.
− The secret-handling path becomes user-facing and must be tested as GxP-critical.
