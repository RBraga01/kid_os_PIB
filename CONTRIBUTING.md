# Contributing

Open an issue for a reproducible bug or a proposal. Include your platform and app revision. Use synthetic fixtures and redact device details before sharing logs or screenshots.

- Keep child-facing content in pt-PT and the core experience local.
- Preserve brief, touch-first interactions that lead to offline play.
- Keep household data, device diagnostics, generated audio, model files and credentials outside Git.

Run `python -m pytest backend/tests` from the repository root in the configured Python environment. From `frontend/`, run `npm test`, `npm run lint` and `npm run build`. For touch or audio changes, describe what you verified in Chromium or on a device.

Contributions to project code and documentation use the repository's [MIT licence](LICENSE). Include origin and licence notices with any redistributable third-party material.
