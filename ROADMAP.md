# Kid OS PIB roadmap

Kid OS PIB is designed for brief, supervised sessions that end with a suggestion for playing away from the screen. This roadmap separates the working prototype from the next release goal and ideas to explore later. [Project history](docs/history.md).

## Available now

The local single-device kiosk runs in European Portuguese (`pt-PT`). The touchscreen character responds to touch and goes to sleep after idle. Children can choose one of five short activities and get a prompt for offline play. Adults can open a PIN-protected panel to see local activity summaries, change the PIN, adjust audio and edit phrases. Optional voice clips can be generated locally with Piper.

The browser flow and automated tests have been verified. Audio playback, touch response and kiosk startup still need release checks on the target Raspberry Pi setup.

## Next phase — English as a language option

**Outcome.** A family can choose English and complete the same supervised play session in that language. European Portuguese remains available and stays the default for fresh installs.

- Add the language choice to the parent panel. Save it on the device and restore it after a restart.
- Translate the kiosk and parent interface, activity instructions and labels, character phrases and suggestions for offline play. Set the page language to match the selected option.
- Use language-specific audio clips where audio is configured. Keep the touch and text flows usable without voice, and define how existing custom phrases stay available in their original language.
- Reuse the same activities, PIN flow and local storage. Keep both languages usable offline after setup.

**Ready when** a full session works in either language, from choosing an activity to receiving a suggestion for offline play. Verify that the selection survives a restart, the parent panel uses the same language as the kiosk, and an English session does not unexpectedly play Portuguese clips. Test both options in Chromium and on the Raspberry Pi with audio enabled and disabled.

## Later — ideas to validate

- Improve installation and kiosk startup on the physical prototype, based on what the device checks reveal.
- Explore short stories or simple family routines when they give families something useful to do together away from the screen.
- Add motors to the two neck axes so PIB can move its head while reacting and playing. A few simple movements would give the character more expression and make it feel a little more alive.
- Add a camera so PIB can recognise objects shown to it. This could let it respond when a child brings something it asked for, opening up more ways to play, learn and explore with real objects.

Future additions should preserve short sessions, adult supervision, local data and no rewards for spending more time on the device.
