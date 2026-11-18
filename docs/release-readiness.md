# Public release readiness

**HOLD.** The repository is private. Visibility requires a separate decision from the maintainer after release review.

| Gate | Evidence or remaining work |
| --- | --- |
| Source history and secrets | Gitleaks and a targeted personal-data review covered the history reachable from local branches, tags and the remote branch and pull request heads on 18 November 2026. No credential or household record was identified. The scan included filenames, text blobs, commit email domains and the three binary images. Repeat it for the release candidate. |
| Media | The maintainer owns both prototype photos, reserves all rights and authorises their use in the project documentation. The JPEGs retain JFIF and a colour profile. The PNG contains only image chunks. Visual review found no person, personal label or address. A workshop background and a corner of another screen are visible in both photos. |
| Audio and authentication | Custom audio is outside static assets and requires a parent session. Automated checks cover the legacy directory guard, PIN change, recovery and expiration. A desktop Chromium smoke test confirmed the parent gesture, PIN entry and authenticated preview with a synthetic WAV. The same endpoint returned 401 without a parent session. |
| Kiosk logging | Automated tests cover identifier, duration, body-size, rate and storage limits. The desktop smoke test cleared a synthetic usage record through the parent panel and verified that the screen-time total returned to zero. |
| Dependencies | Both the full and production npm audits reported zero vulnerabilities after GitHub withdrew the `picomatch` advisory on 18 November 2026. See the dependency review below. |
| Licence and attribution | The maintainer selected [GPL-3.0-only](../LICENSE) for the project-owned source code. The original MIT notice from `e7417c49`, third-party licences and the separate photograph rights are recorded in the [copyright and licence notices](../THIRD_PARTY_NOTICES.md). |
| CI and device | The hardening merge `f9cd883` passed Backend and Frontend CI. Keep both checks required on the release candidate. The SD test bundle is ready. Native Raspberry Pi execution, physical touch and audible playback are pending. |
| GitHub | `main` requires a pull request and both CI checks. Force pushes and deletion are blocked. Dependabot alerts and security updates are enabled. Enable and verify private vulnerability reporting when GitHub makes it available for the repository. |
| Final review | The maintainer reviews the final history, media, licensing and device evidence before authorizing any visibility change. |

## Dependency review

GitHub withdrew [GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf) on 18 November 2026. The advisory had listed versions through 4.0.7. The lockfile resolves 2.3.2 through Tailwind's `chokidar` (`anymatch`, `readdirp`) and `micromatch`, and 4.0.7 through Vitest, Vite and Vitest's `tinyglobby`/`fdir` chain. These paths consume project and test file globs. The production dependency tree contains no `picomatch`, and app input does not supply those globs.

At the time of review, repository Dependabot alert #1 still showed as open. Its advisory has been withdrawn and both npm audits pass without a dependency change or a risk exception. Keep alerts enabled and check the alert again at release review.

## Raspberry Pi validation

### Preparation on 18 November 2026

- Prepared the test bundle from revision `545e516` on the existing Raspberry Pi OS card. The boot partition passed a read-only filesystem check, and the bundle files matched their SHA-256 checksums after copying. The existing boot configuration was preserved. Booting the Pi and running the test remain pending.
- In an isolated Windows test of the same revision, Piper with the `pt_PT-tugão-medium` voice generated a 22,050 Hz WAV with a nonzero signal through the app's custom phrase API. The parent session could fetch it with `Cache-Control: no-store`. The endpoint returned HTTP 401 without a parent session.
- The Windows result verifies synthesis and access control. Raspberry Pi OS, Chromium, the physical touchscreen and both audible playback paths still need device verification.

### On-device checks

Use a clean clone, a fresh database and synthetic content on Raspberry Pi OS. Record the commit, OS and Chromium versions with the result.

1. Start both loopback services and open Chromium in kiosk mode. Check wake, touch zones, one activity and the parent gesture on the physical screen.
2. Generate the generic clips and verify that they play. Configure Piper and preview a synthetic custom phrase in the parent panel.
3. Recover the PIN from a second device terminal while the panel is open. Verify that the old session loses API access. Unlock with the new PIN and clear the synthetic activity history.
