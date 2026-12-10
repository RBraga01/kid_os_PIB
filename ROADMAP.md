# Kid OS PIB roadmap

Kid OS PIB is designed for brief, supervised sessions that end with a suggestion for playing away from the screen. This roadmap separates the working prototype from the next release goal and ideas to explore later. [Project history](docs/history.md).

## Available now

The local single-device kiosk defaults to European Portuguese (`pt-PT`) and can also run in English. The touchscreen character responds to touch and goes to sleep after idle. Children can choose one of five short activities and get a prompt for offline play. Adults can open a PIN-protected panel to see local activity summaries, choose the language, change the PIN, adjust audio and edit phrases. Optional voice clips can be generated locally with Piper.

The browser flow and automated tests have been verified. Audio playback, touch response and kiosk startup still need release checks on the target Raspberry Pi setup.

## English language validation

A family can choose English and complete the same supervised play session in that language. The choice persists in the kiosk browser profile and sets the page language. Menus, activities and offline-play suggestions use the selected language. Separate Piper clip sets allow both languages to work offline after setup. If clips are unavailable, touch and text remain usable.

On 10 December 2026, desktop Chromium retained English after restarting and completed all five activities through the offline-play suggestion in both languages, with and without the optional clips. The English kiosk requested and played English clips only. Existing custom phrases keep their saved text and audio for preview in the parent panel.

**Remaining release check.** Repeat the bilingual session, including restart, physical touch and speaker playback, on the Raspberry Pi with and without the optional clips. Follow the [device checklist](docs/release-readiness.md#on-device-checks).

## Later — ideas to validate

- Improve installation and kiosk startup on the physical prototype, based on what the device checks reveal.
- Explore short stories or simple family routines when they give families something useful to do together away from the screen.
- Add motors to the two neck axes so PIB can move its head while reacting and playing. A few simple movements would give the character more expression and make it feel a little more alive.
- Add a camera so PIB can recognise objects shown to it. This could let it respond when a child brings something it asked for, opening up more ways to play, learn and explore with real objects.

Future additions should preserve short sessions, adult supervision, local data and no rewards for spending more time on the device.
