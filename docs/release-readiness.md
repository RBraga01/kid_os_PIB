# Public release readiness

**HOLD.** The repository is private. Visibility requires a separate decision from the maintainer after release review.

| Gate | Evidence or remaining work |
| --- | --- |
| Source history and secrets | Gitleaks and a targeted personal-data review covered the history reachable from local branches, tags and the remote branch and pull request heads on 18 November 2026. No credential or household record was identified. The scan included filenames, text blobs, commit email domains and the three binary images. Repeat it for the release candidate. |
| Media | The two JPEGs retain JFIF and a colour profile. The PNG contains only image chunks. Visual review found no person, personal label or address. A workshop background and a corner of another screen remain visible in both photos. The maintainer needs to confirm permission to publish the photos and accept the framing. |
| Audio and authentication | Custom audio is outside static assets and requires a parent session. Check the legacy upgrade, authenticated preview, PIN change, recovery and expiration on the release candidate. |
| Kiosk logging | Kiosk writes have format, duration, body-size, rate and storage limits. Parent-only history clearing covers all three logs. |
| Dependencies | Production npm audit found zero vulnerabilities on 18 November 2026. The development `picomatch` advisory below remains open. |
| Licence and attribution | The release licence is undecided. Commit `e7417c49` contains the original MIT notice, which remains in history. The maintainer needs to decide the release licence and review the historical notice and [third-party attribution](../THIRD_PARTY_NOTICES.md). |
| CI and device | Require the Backend and Frontend CI jobs to pass on the release candidate. On Raspberry Pi OS, verify touch input, generic playback, parent-only preview with Piper, recovery and history clearing. |
| GitHub | `main` requires a pull request and both CI checks. Force pushes and deletion are blocked. Dependabot alerts and security updates are enabled. Enable and verify private vulnerability reporting when GitHub makes it available for the repository. |
| Final review | The maintainer reviews the final history, media, licensing and device evidence before authorizing any visibility change. |

## Open development advisory

The lockfile resolves `picomatch` 2.3.2 through Tailwind's `chokidar` (`anymatch`, `readdirp`) and `micromatch`, and 4.0.7 through Vitest, Vite via `@vitejs/plugin-react`, and Vitest's `tinyglobby`/`fdir` chain. On 18 November 2026 the advisory listed releases through 4.0.7 as affected and had no patched release. These paths process project and test file globs during development and builds. Parent and kiosk input are processed at runtime and do not supply those globs. This advisory remains a release item until fixed or explicitly accepted by the maintainer. [GitHub advisory GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf)
