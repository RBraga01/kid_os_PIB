# Privacy

Kid OS PIB runs on a device that the operator controls. The app does not ask for a child's name, age, account or contact details. It does not request microphone or camera access, include analytics or upload app data. Optional speech synthesis runs on the device with a local voice model.

| Data | Purpose and location | Retention and deletion |
| --- | --- | --- |
| Activity identifiers, duration, completion, session time and suggestion identifiers | Local summaries in `backend/kidos.db`. Upgraded databases may retain the text of past suggestions. | History has no automatic expiry. Each log accepts up to 10,000 records. Use **Apagar histórico de utilização** in the parent panel to delete all usage records. |
| Parent PIN and recent attempt times | SQLite stores a salted hash and the timestamps needed to throttle PIN attempts. The active token is held in memory. | PIN recovery clears the attempt window and revokes the active session. A database reset removes the saved settings. |
| Custom phrases and generated clips | SQLite stores text. Optional WAVs are under `backend/private_audio/` and require a parent session in the app. | Delete a phrase in the parent panel. Follow the reset steps to remove both stores. |
| Volume, playback speed and interface language | Browser local storage on the kiosk origin | Clear site data in the kiosk browser. |

The parent session lasts up to ten minutes and closes when the panel is locked or the PIN changes. Generic kiosk clips are readable by local browser clients. A process or person with access to the device account or filesystem can still read the database and recordings. They are stored unencrypted. Speakers can be overheard. Backups and old browser caches can retain content after an in-app deletion.

Run the frontend and API on loopback under an unprivileged user. Installing packages and downloading a voice model can contact their publishers. Those setup downloads use their own privacy terms.

## Reset this installation

1. Close Chromium and stop both app processes.
2. Remove `backend/kidos.db` and any `kidos.db-wal`, `kidos.db-shm` and `kidos.db-journal` sidecars in the same directory. This clears local history, settings and custom phrase text.
3. Remove the local `backend/private_audio/` folder and any legacy audio archives. If upgrading, check for old files in `frontend/public/audio/`. Clear the kiosk site's data in the browser.
4. Remove backups you no longer intend to keep. Before reopening the parent panel, set a new PIN with `python manage.py set-pin` from `backend/`.

Start this edition with a new database and a clean browser profile. Use synthetic inputs in demos, screenshots, logs and issues. An operator who changes the deployment or collects data through it is responsible for explaining that use and handling access and deletion.
