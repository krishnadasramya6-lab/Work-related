# 25 — Installing Release 1 on the Windows server (Rehearsal)

**Status:** Draft 1 (2026-12-08). To be corrected once the server has been
looked at. Ramya installs over Remote Desktop with Claude guiding; nothing
here is run by Claude. For Rehearsal only: test Windchill and Jira sandbox.

## What the server can reach (checked by Ramya, 2026-12-11)

| From the server's browser | Result |
|---|---|
| Test Windchill | **Opens** |
| Jira sandbox | **Does not open**: "took too long to respond" (connection timed out) |
| github.com | Does not load (blank, still loading) |

So the server reaches the internal network but not the internet. A timeout,
with no company block page, points to a firewall rather than a proxy that
needs a login. **Rehearsal cannot start until the server can reach the Jira
sandbox.** Request to IT: allow outbound HTTPS (443) from the server to the
Jira sandbox host, or give the proxy address. For Real, the live Jira host
will need the same.

## Before installation day

| Check | Why |
|---|---|
| IT has opened the way to the Jira sandbox, or given a proxy address | The IIM must reach Jira from the server |
| Node.js 22 (LTS) installed by IT | Runs the IIM |
| Risk assessment and Validation Plan reviewed; Saish has reviewed the code going in | Article 18 gate for Rehearsal |

## Steps (outline)

The server does not need GitHub or any download site. Claude prepares one
package (`npm run build`, then the `release` folder: compiled software,
settings, and the two small libraries it uses; about 3 MB, no programs inside
other than plain JavaScript). Ramya copies it over Remote Desktop.

1. **Node.js 22 (LTS)** is installed by IT.
2. **Copy the package** to a folder such as `C:\IIM`. Record the commit number
   it was built from; it goes on the validation report.
3. **Give the server the six settings.** They are stored in Windows for the
   one Windows account that runs the IIM, never in a file of the software:
   `IIM_WINDCHILL_ODATA_URL`, `IIM_WINDCHILL_USER`, `IIM_WINDCHILL_PASSWORD`,
   `IIM_JIRA_URL`, `IIM_JIRA_USER`, `IIM_JIRA_TOKEN`.
   The Jira token is created at this moment and typed straight in.
   Check twice that both addresses are the **test** ones.
4. **Trial run**: `npm start`. It reads both systems and sends nothing.
   Read the list of what it would do.
5. **First real run**, only when the trial run looks right: set
   `dryRun: false` in `config/release-1.yaml` and run `npm start -- --send`.
6. **Schedule it** with Windows Task Scheduler (for example every 15 minutes),
   sending its output to a dated log file.
7. **Back up** the `data` folder (links and history).

The automatic checks are run by Claude on the exact commit before the package
is made, and their report is kept with the validation evidence; they are not
re-run on the server, which has no internet to fetch the test tools.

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
