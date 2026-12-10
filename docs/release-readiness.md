# Public release readiness

**Source publication approved as a development preview.** On 7 December 2026 the maintainer requested public visibility after resolving open pull requests and removing their branches. Complete the release candidate checks and repository cleanup before changing visibility. Physical Raspberry Pi validation remains pending.

| Gate | Evidence or remaining work |
| --- | --- |
| Source history and secrets | The 7 December 2026 targeted review covered 73 commits, 56 distinct trees and 242 distinct blobs across `main` and all 33 pull request histories; there were no tags. It inspected the 116 current files and historical text variants, filenames and commit metadata. No credential or household record was identified. Existing public Git authorship metadata remains in the history. This was a targeted review; the earlier Gitleaks run remains the 18 November evidence. |
| Media | The maintainer owns both prototype photos, reserves all rights and authorises their use in the project documentation. The JPEGs retain JFIF and a colour profile. The PNG contains only image chunks. Visual review found no person, personal label or address. A workshop background and a corner of another screen are visible in both photos. |
| Audio and authentication | Custom audio is outside static assets and requires a parent session. Automated checks cover the legacy directory guard, PIN change, recovery and expiration. A desktop Chromium smoke test confirmed the parent gesture, PIN entry and authenticated preview with a synthetic WAV. The same endpoint returned 401 without a parent session. |
| Kiosk logging | Automated tests cover identifier, duration, body-size, rate and storage limits. The desktop smoke test cleared a synthetic usage record through the parent panel and verified that the screen-time total returned to zero. |
| Dependencies | The 8 December maintenance update brings the frontend, backend and runtimes up to date, with the ESLint compatibility exception described below. Both required CI jobs audit dependencies. The weekly audit now covers both components. |
| Licence and attribution | The maintainer selected [GPL-3.0-only](../LICENSE) for the project-owned source code. The original MIT notice from `e7417c49`, third-party licences and the separate photograph rights are recorded in the [copyright and licence notices](../THIRD_PARTY_NOTICES.md). |
| CI and device | `main` requires passing Backend and Frontend checks on an up-to-date pull request, including for administrators. Keep these protections for the combined maintenance candidate. The SD test bundle is ready. Native Raspberry Pi execution, physical touch and audible playback are pending. |
| GitHub | `main` requires a pull request and both CI checks. Force pushes and deletion are blocked. Dependabot alerts and security updates are enabled. Enable and verify private vulnerability reporting when GitHub makes it available for the repository. |
| Final review | Publication was authorised by the maintainer on 7 December 2026. Resolve the reviewed dependency proposals, verify the combined candidate, retain only `main` and confirm public visibility. The README continues to identify a development preview. |

## Dependency maintenance — 8 December 2026

Updated Next.js to 16.5.1, React to 19.3.1, Tailwind to 4.3.5, the native TypeScript compiler to 7.0.2, FastAPI to 0.165.2 and Uvicorn to 0.56.0. The remaining direct dependencies were checked against their latest stable releases. Node.js 26 LTS and Python 3.15 are now used by CI and the setup instructions.

Tailwind's PostCSS plugin and CSS configuration were migrated together. The existing colours and focus styles are preserved. Use an up-to-date Chromium; Tailwind 4 requires Chromium 111 or newer.

TypeScript 7 checks the project through `npm run typecheck`, which also runs before every production build. Next.js and the lint plugins still need the TypeScript 6 JavaScript API, so the `typescript` package name points to [Microsoft's `@typescript/typescript6` compatibility package](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/). The native compiler is installed as `typescript-native` and called by its explicit path. Next.js also performs its own type check; neither check is disabled.

ESLint 9.39.5 is the only direct dependency below the latest major release. ESLint 10.16.0 is available, but the React, JSX accessibility and import plugins used by the latest Next.js lint configuration still declare support only through ESLint 9. ESLint 9 has reached end of life, so this exception needs revisiting when those plugins support ESLint 10. Dependabot temporarily skips routine ESLint major updates to avoid repeatedly proposing the incompatible change. Remove that rule when the plugins support ESLint 10. The rule uses only `update-types`, which [Dependabot skips for security updates](https://github.com/dependabot/dependabot-core/blob/main/common/lib/dependabot/config/ignore_condition.rb). No peer-dependency checks or lint rules were disabled.

Dependabot now groups routine updates monthly for the frontend, backend and GitHub Actions, with at most one routine PR open per component. Security updates have separate groups and remain active. The weekly full dependency audit remains in place and now also checks the backend using `pip-audit`. The backend auditor has its own pinned requirements file, which Dependabot also tracks.

Local verification passed 106 frontend tests, lint, both TypeScript checks and the production build. The backend passed all 57 tests on Python 3.14.10 and 3.15.2, dependency consistency checks and a real loopback server smoke test. Both full dependency audits reported zero known vulnerabilities. Compatible Python 3.15 wheels are available for the 64-bit Raspberry Pi dependencies; running this revision on the physical Pi remains pending.

The authenticated GitHub Dependabot page showed zero open alerts on 8 December. Alert #2 for `minimatch` was already marked fixed on 7 December. The earlier failed weekly audit predates that fix.

## Dependency maintenance decisions — 7 December 2026

The compatible updates are integrated together so the required checks cover the complete dependency set.

| Pull request | Decision and reason |
| --- | --- |
| [#26](https://github.com/RBraga01/kid_os_PIB/pull/26) | Integrate `@testing-library/user-event` 14.6.13; targeted patch update with passing checks. |
| [#27](https://github.com/RBraga01/kid_os_PIB/pull/27) | Integrate `httpx` 0.29.0; the existing backend tests pass with the supported Python runtime. |
| [#28](https://github.com/RBraga01/kid_os_PIB/pull/28) | Integrate `uvicorn` 0.55.0; compatible with the documented Python 3.14 setup and passing checks. |
| [#29](https://github.com/RBraga01/kid_os_PIB/pull/29) | Defer TypeScript 7: the current typescript-eslint toolchain rejects it during lint. |
| [#30](https://github.com/RBraga01/kid_os_PIB/pull/30) | Defer Node 26 type declarations: the documented and CI-tested runtime is Node 24 LTS. |
| [#31](https://github.com/RBraga01/kid_os_PIB/pull/31) | Defer ESLint 10: installation overrides the unsupported peer ranges of the import, JSX accessibility and React plugins. Retain ESLint 9. |
| [#32](https://github.com/RBraga01/kid_os_PIB/pull/32) | Defer Tailwind 4: a coordinated PostCSS/CSS migration is required; the version-only change fails the layout test. |
| [#33](https://github.com/RBraga01/kid_os_PIB/pull/33) | Integrate `minimatch` 11.0.10; targeted security update with passing checks. |

The additional `cross-spawn` 7.1.2 lockfile update satisfies ESLint's existing `^7.0.6` range. Its tarball integrity and dependency metadata match the [maintainer's lockfile](https://github.com/moxystudio/node-cross-spawn/blob/767569ce22b7fae6b08b018990e2219a7ecb95ea/package-lock.json). See the [security advisory](https://github.com/moxystudio/node-cross-spawn/security/advisories/GHSA-w3gc-668g-rf8f) and [7.1.2 release](https://github.com/moxystudio/node-cross-spawn/releases/tag/v7.1.2).

Automatic deletion of merged head branches was enabled for repository housekeeping. Dependabot and security alerts remain active; future updates still require review.

## Dependency review — 18 November 2026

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
4. Choose English in the parent panel and restart the kiosk with the same browser profile. Complete an activity, listen to the voice and its offline-play suggestion, and check that all spoken kiosk clips are English. Repeat in European Portuguese, then repeat both flows in a clean test installation without the optional clips.

## English language verification — 10 December 2026

- Desktop Chromium opened in European Portuguese on a fresh profile and retained English after the browser was closed and reopened. The parent panel and document language followed the setting.
- All five games reached an offline-play suggestion in each language with external browser requests blocked. The English run requested 40 English WAVs and recorded 38 playback starts. It requested and played zero Portuguese WAVs. Both local Piper runs generated 51 valid clips for their respective language.
- All five games also reached the prompt in both languages with WAV requests blocked. No voice clip started and the English run made no requests for Portuguese clips.
- The desktop checks do not verify physical touchscreen or speaker behaviour. The bilingual Raspberry Pi checks are pending.
