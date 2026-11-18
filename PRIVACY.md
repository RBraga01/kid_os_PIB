# Privacy

Kid OS PIB runs on a device that the operator controls. The app does not ask for a child's name, age, account or contact details. It does not request microphone or camera access, include analytics or upload app data. Optional speech synthesis runs on the device with a local voice model.

| Data | Purpose and location | Retention and deletion |
| --- | --- | --- |
| Activity identifiers, duration, completion, session time and accepted suggestions | Local summaries in `backend/kidos.db` | No automatic expiry. Reset the database when history is no longer needed. |
| Parent PIN | The database stores a salted hash for unlocking the parent panel | Set or reset the PIN from the device terminal. A database reset removes it. |
| Custom phrases and optional generated clips | SQLite stores text. WAVs are under `frontend/public/audio/` | Delete a phrase in the parent panel. A full reset removes both stores. |
| Volume and playback speed | Browser local storage on the kiosk origin | Clear site data in the kiosk browser. |

The parent session lasts up to ten minutes and closes when the panel is locked. People with access to the device account or filesystem can access local data. Keep phrases generic because the character may speak them aloud.

Run the frontend and API on loopback under an unprivileged user. Installing packages and downloading a voice model can contact their publishers. Those setup downloads use their own privacy terms.

## Reset this installation

1. Close Chromium and stop both app processes.
2. Remove `backend/kidos.db` and any `kidos.db-wal`, `kidos.db-shm` and `kidos.db-journal` sidecars in the same directory. This clears local history, settings and custom phrase text.
3. Remove locally generated custom WAVs in `frontend/public/audio/` and clear the kiosk site's data in the browser. You can remove all generated WAVs and regenerate generic clips later.
4. Remove backups you no longer intend to keep. Before reopening the parent panel, set a new PIN with `python manage.py set-pin` from `backend/`.

Start this edition with a new database and a clean browser profile. Use synthetic inputs in demos, screenshots, logs and issues. An operator who changes the deployment or collects data through it is responsible for explaining that use and handling access and deletion.
