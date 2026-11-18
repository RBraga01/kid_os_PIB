# Upgrade an installation with generated audio

Old installations could store generated speech in `frontend/public/audio/`, including custom speech under a generic filename. Stop both services and close the kiosk browser before upgrading. The new frontend refuses to start while that directory contains files. Trust only freshly generated generic clips for the public asset directory.

1. Move the entire `frontend/public/audio/` folder outside `frontend/public/`. An ignored directory such as `backend/legacy_audio/` is suitable if it is accessible only to the kiosk account. Keep the archive only for as long as you need it.
2. Keep the SQLite database if you want to keep phrase text and usage history. Follow [Optional local voice](setup.md#optional-local-voice) to regenerate the standard clips before building the new frontend.
3. Start both services. Open **Painel dos Pais → Frases**, then save each phrase you want to regenerate. With Piper configured, its WAV is created in `backend/private_audio/`, and preview requires an active parent session. The kiosk uses the newly generated standard clips.
4. Clear the old kiosk browser profile or its site data to remove cached audio. Remove obsolete audio archives and backups when you no longer need them.
