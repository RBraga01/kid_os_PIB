# Kid OS PIB

**An offline play companion for a Raspberry Pi touchscreen.**

[![CI](https://github.com/RBraga01/kid_os_PIB/actions/workflows/ci.yml/badge.svg)](https://github.com/RBraga01/kid_os_PIB/actions/workflows/ci.yml)
[![Interface: pt-PT and English](https://img.shields.io/badge/interface-pt--PT%20%2F%20English-525fb8)](#what-you-can-try)

![The physical Kid OS PIB prototype with its character awake on the touchscreen](docs/media/pib-awake.jpg)

Kid OS PIB is an experimental character for short, supervised play with young children. It reacts to touch, offers small games in European Portuguese and suggests things to do away from the screen.

## What you can try

| On the kiosk | In the parent panel |
| --- | --- |
| Tap the character for reactions or swipe through expressions | See today's local activity and session totals |
| Play colours, animals, bubbles, memory or counting | Change the PIN and adjust audio playback |
| Get a suggestion for offline play after a game | Clear usage history and preview custom phrases rendered with Piper |

The app works without an account, telemetry or an internet connection after setup. The interface defaults to European Portuguese. Choose English under **Idioma** in the parent panel. The kiosk remembers the choice, and audio is optional in both languages. [Roadmap](ROADMAP.md).

### Explore the interface

Tap the character's forehead to choose an activity.

![Activity picker with the five games: Cores, Animais, Bolhas, Memória and Contar](docs/media/screenshots/activity-picker.jpg)

| Colours | Animals |
| --- | --- |
| ![Colours game showing a colour to identify and four answer choices](docs/media/screenshots/colours.jpg) | ![Animals game showing an animal to identify and four answer choices](docs/media/screenshots/animals.jpg) |
| Match the colour to its name. | Recognise the pictured animal. |
| **Bubbles** | **Memory** |
| ![Bubbles game with coloured touch targets and a progress counter](docs/media/screenshots/bubble-pop.jpg) | ![Memory game with animal cards to match in pairs](docs/media/screenshots/memory-cards.jpg) |
| Tap to pop ten bubbles. | Turn cards over and find the pairs. |
| **Counting** | **Parent panel** |
| ![Counting game with blue dots and answers from one to five](docs/media/screenshots/counting.jpg) | ![Parent panel with local usage totals, voice settings and PIN controls](docs/media/screenshots/parent-dashboard.jpg) |
| Count the dots and choose the number. | View local usage, adjust playback and manage parent access. |

Captured from the application's UI in a desktop browser at 1024 × 600. The parent panel uses demonstration data.

## Quick start

Use Node.js 26 LTS and Python 3.15. In Raspberry Pi OS or another POSIX shell, start the local API:

```bash
git clone https://github.com/RBraga01/kid_os_PIB.git
cd kid_os_PIB/backend
python3.15 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py set-pin
python -m uvicorn main:app --host 127.0.0.1 --port 8100 --no-access-log
```

Open a second terminal at the repository root and run:

```bash
cd frontend
npm ci
npm run dev
```

Open **http://127.0.0.1:3100** on the same device. Access the parent panel by tapping the character's left eye three times and holding its mouth for two seconds. Enter the PIN you chose during setup.

## Architecture and status

| Path | Responsibility |
| --- | --- |
| [frontend/](frontend/) | Next.js kiosk, React activities, XState character and local audio playback |
| [backend/](backend/) | FastAPI service, local SQLite and PIN-protected parent operations |
| [scripts/](scripts/) | Generate optional voice clips from a local Piper model |
| [docs/](docs/) | Installation, kiosk setup and project history |

This is a development preview of a single device kiosk. The browser flow and automated tests form the current validation baseline. Check audio, touch and kiosk startup on your Raspberry Pi hardware and OS combination.

[Project history and prototype photos](docs/history.md) · [Roadmap](ROADMAP.md) · [Kiosk screenshot](docs/media/kiosk.png)

[Setup](docs/setup.md) · [Privacy and deletion](PRIVACY.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

Existing installations with generated audio need to follow the [audio upgrade guide](docs/audio-upgrade.md) before starting the frontend.

## Licensing

Kid OS PIB's project-owned source code is licensed under [GPL-3.0-only](LICENSE). The prototype photographs are included in the project documentation with the owner's permission and all rights reserved. See the [photograph rights, third-party licences and historical notice](THIRD_PARTY_NOTICES.md).
