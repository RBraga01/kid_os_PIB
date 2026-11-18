# Repository guidance

Kid OS PIB is a Next.js and FastAPI kiosk for Raspberry Pi. European Portuguese (pt-PT) is the current interface language and remains the default when the planned English option is added. See `ROADMAP.md` for the language scope. Keep runtime data on the device and both default service bindings on loopback.

- Backend: configure Python per `docs/setup.md`, then run `python -m pytest backend/tests`.
- Backend single test: `python -m pytest backend/tests/test_privacy_boundaries.py -k session`.
- Frontend: from `frontend/`, run `npm ci`, `npm test`, `npm run lint` and `npm run build`.
- Frontend single file: `npm test -- __tests__/FaceScreen.test.tsx`.

`frontend/app/page.tsx` selects the kiosk screen. XState manages the character through a Zustand bridge. The backend owns SQLite storage, browser origin checks and parent access. Keep custom phrase text behind the parent API. The kiosk only needs clip names for playback.

Use synthetic fixtures. Keep databases, diagnostics, generated audio, environment files and private history out of Git.
