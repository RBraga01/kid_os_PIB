# Security

Use the current code on `main` as a local, single device kiosk. Run both services as an unprivileged user, keep the API on loopback and choose the parent PIN on the device. Network hosting needs a separate security design.

Report vulnerabilities through [GitHub private vulnerability reporting](https://github.com/RBraga01/kid_os_PIB/security/advisories/new) when available. Include the revision, affected component and a description using synthetic data. Keep household information, recordings, databases, credentials and device addresses out of reports.

Pull request CI checks the frontend runtime dependency audit, tests, lint and build, and the backend tests. A separate weekly workflow runs the full npm audit. The development dependency tree currently has an open [picomatch advisory](https://github.com/advisories/GHSA-fc5q-39xc-vjpf).
