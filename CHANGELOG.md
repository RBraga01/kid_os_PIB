# Changelog

## Release preparation

- Separated generic kiosk clips from authenticated custom audio previews. Follow the [audio upgrade guide](docs/audio-upgrade.md) on existing installations.
- Revoked parent sessions on PIN changes and terminal recovery. Stored the PIN attempt limit across restarts.
- Bounded usage logging and added parent-controlled history clearing.

## Public preview

- Animated touch character, five mini-activities and suggestions for offline play.
- Local parent panel with a setup PIN, local statistics and optional phrase synthesis.
- Loopback services, privacy and reset instructions, and automated checks.
