# 25 — Installing Release 1 on the Windows server (Rehearsal)

**Status:** Draft 1 (2026-12-08). To be corrected once the server has been
looked at. Ramya installs over Remote Desktop with Claude guiding; nothing
here is run by Claude. For Rehearsal only: test Windchill and Jira sandbox.

## Before installation day

| Check | Why |
|---|---|
| From a browser **on the server**: the Jira sandbox opens | The IIM must reach Jira from there |
| From a browser on the server: the test Windchill opens | The IIM must reach Windchill from there |
| From a browser on the server: github.com opens | Decides how the software is copied over |
| Whether the server reaches the internet through a proxy | The IIM may need to be told the proxy's address |
| Risk assessment and Validation Plan reviewed; Saish has reviewed the code going in | Article 18 gate for Rehearsal |

## Steps (outline)

1. **Install Node.js 22 (LTS)**, the program that runs the IIM, from nodejs.org.
2. **Copy the software** to a folder such as `C:\IIM`: download the branch as
   a zip from GitHub, or copy the zip over Remote Desktop if the server cannot
   reach GitHub. Record the commit number; it goes on the validation report.
3. In that folder's `iim` directory, run `npm ci` to fetch the parts it needs
   (needs the internet once; otherwise they are copied over as well).
4. **Run the automatic checks on the server**: `npm run report`. All must pass.
5. **Give the server the six settings.** They are stored in Windows for the
   one Windows account that runs the IIM, never in a file of the software:
   `IIM_WINDCHILL_ODATA_URL`, `IIM_WINDCHILL_USER`, `IIM_WINDCHILL_PASSWORD`,
   `IIM_JIRA_URL`, `IIM_JIRA_USER`, `IIM_JIRA_TOKEN`.
   The Jira token is created at this moment and typed straight in.
   Check twice that both addresses are the **test** ones.
6. **Trial run**: `npm run cycle`. It reads both systems and sends nothing.
   Read the list of what it would do.
7. **First real run**, only when the trial run looks right: set
   `dryRun: false` in `config/release-1.yaml` and run `npm run cycle -- --send`.
8. **Schedule it** with Windows Task Scheduler (for example every 15 minutes),
   sending its output to a dated log file.
9. **Back up** the `data` folder (links and history).

## Things that may need fixing on the day

- **Proxy.** If the server reaches the internet through a proxy, set the
  server settings `HTTPS_PROXY` (the proxy's address) and `NO_PROXY` (the
  Windchill host, so it is reached directly). The IIM then uses them
  (built 2026-12-11; not yet tried against a real proxy).
- **Certificates.** If the test Windchill uses a certificate issued by the
  company, Node must be pointed at the company's certificate file
  (`NODE_EXTRA_CA_CERTS`).
- **Windchill login.** The reads were done in a browser. If Windchill refuses
  the same login from a program, a different sign-in method will be needed.
- **Where the six settings live.** Windows stores account-level settings
  readable by that account and by administrators. To review against Article 11
  before Real; Windows Credential Manager is the stronger option.

## Going back

Rehearsal changes only the Jira sandbox. To stop: disable the scheduled task.
Nothing else needs undoing; the IIM never deletes, and records it created stay
in the sandbox for inspection.
