# The story of Kid OS PIB

Kid OS PIB began with an idea for short, supervised play. A character inside a small robot head would respond to touch, offer something to do together and then suggest a way to keep playing away from the screen.

Early sketches explored what that character could do, from reacting to a tap to guiding a story or a daily routine. The first build focused on the interactions that made sense on a small touchscreen. A child could touch the face, see it respond and return to it after a short activity. Adults had a separate place for settings and activity summaries.

## From sketches to the PIB prototype

The first recorded software prototype took shape in May 2026. A Raspberry Pi ran the kiosk inside the PIB head. The face responded to touch and could settle into a sleeping expression when left idle. The physical prototype shown below captures those two states on its touchscreen.

| Awake | Asleep after idle |
| --- | --- |
| ![Physical PIB prototype with its smiling character awake](media/pib-awake.jpg) | ![Physical PIB prototype showing the blue sleeping face](media/pib-asleep.jpg) |

The kiosk grew to include five short activities covering colours, animals, bubbles, matching pairs and counting. A completed activity can lead to a prompt for offline play. The parent panel added a PIN, local activity summaries, voice controls and editable phrases.

## The separate PIB edition

In November 2026, the project prepared a separate repository for the Raspberry Pi edition. It started from a clean source snapshot with a new history and a fresh local database. The app runs on the device, uses a PIN chosen during setup and has no child profile.

The interface and bundled prompts are currently in European Portuguese. The next phase will add English while preserving the same short, local play experience. [Read the roadmap](../ROADMAP.md).
