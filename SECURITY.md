# Security

Use the current code on `main` as a local, single device kiosk. Run both services as an unprivileged user, bind both to loopback and use one API worker. The parent PIN gates settings, usage summaries and custom phrases in the app. This assumes the operator controls the operating system account, filesystem permissions and browser profile. A process running as the kiosk user or a system administrator can access those resources. Network hosting needs a separate security design.

The API allows five PIN attempts per minute using timestamps stored in SQLite. Only one parent session is active per API process. A token expires after ten minutes, and changing or recovering the PIN invalidates the previous token even when recovery runs from a separate terminal. A panel already open may still display data it fetched earlier. Close it after terminal recovery.

Kiosk writes accept known activity and suggestion identifiers and bounded durations. Write bodies are limited to 4 KiB, and the three kiosk log endpoints share a 60-write-per-minute limit in the API worker. The database caps new records at 10,000 per log. A parent can clear all three logs from the panel.

Report vulnerabilities through [GitHub private vulnerability reporting](https://github.com/RBraga01/kid_os_PIB/security/advisories/new) when available. Include the revision, affected component and a description using synthetic data. Keep household information, recordings, databases, credentials and device addresses out of reports.

Pull request CI checks the frontend runtime dependency audit, tests, lint and build, and the backend tests. A separate weekly workflow runs the full npm audit. The [release checks](docs/release-readiness.md) track the unresolved development dependency advisory and the evidence needed before publication.
