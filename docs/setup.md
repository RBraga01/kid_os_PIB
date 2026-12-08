# Setup

Use Raspberry Pi OS 64-bit with an up-to-date Chromium for kiosk operation. Tailwind 4 needs Chromium 111 or newer. You can use the same app on a desktop for development. Install Node.js 26 LTS and Python 3.15.

## Backend

From the repository root on Linux:

```bash
cd backend
python3.15 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py set-pin
python -m uvicorn main:app --host 127.0.0.1 --port 8100 --no-access-log
```

In Windows PowerShell:

```powershell
Set-Location backend
py -3.15 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py set-pin
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8100 --no-access-log
```

Start with a fresh database. Choose four digits for the PIN. To recover it, run `set-pin` on the device. Active session tokens become invalid as soon as the new PIN is saved. Close and reopen any parent panel already on screen.

## Frontend

Open a second terminal at the repository root:

```bash
cd frontend
npm ci
npm run build
npm start
```

Open `http://127.0.0.1:3100` on the same device. On Raspberry Pi OS, open it from the desktop session with `chromium --kiosk http://127.0.0.1:3100`. Use `npm run dev` in place of build and start when developing. The UI uses port `3100` and the API uses `8100`.

Tap the forehead to open the activities. Tap the character's left eye three times and hold its mouth for two seconds to reach the PIN screen.

## Optional local voice

Install Piper and FFmpeg on the device and obtain a pt-PT Piper model and its matching configuration from the publisher. Read the model's licence. If you are upgrading an existing installation, follow the [audio upgrade guide](audio-upgrade.md) first. Generate the generic clips from the repository root before building:

```bash
bash scripts/gen_audio.sh /path/to/voice.onnx
bash scripts/gen_animals_audio.sh /path/to/voice.onnx
```

The commands write generic clips to `frontend/public/generic-audio/`. For custom phrase synthesis, set `KIDOS_PIPER_MODEL` to the model's path in the backend process environment and add `piper` to its `PATH`. Preview new clips in the parent panel. The kiosk activities work with or without audio.

See [privacy and reset steps](../PRIVACY.md). Keep both processes on loopback under an unprivileged device account.
