# Changelog

## Unreleased · 0.1.0-alpha.1

- Update Blood to 0.0.26. Omit explicit full LTO on iOS pending verification of anomalyco/blood#11481.
- Port selected Bone Native controls and switch contrast while preserving the mobile bridge. See [UPSTREAM](UPSTREAM).
- Add 16 four-slot study controls with native views, shared Blood state transitions, interactive WebAssembly examples and a linked gallery.
First independent SinewKit preview, based on the [upstream snapshot](UPSTREAM).

- Adapted the Android host to pass the app pose callback to the runtime. Apps now supply a pose function, even when empty.
- Integrated changes to Android input, media, storage and streaming. See the [comparison guide](docs/architecture.md) for review commands.
- Added the sinewkit package with a bounded tilt helper and reduced-motion behavior.
- Restored standalone workspace generation and corrected JNI tests that depended on an embedding application's directory layout.
- Pinned Blood 0.0.25 in the workspace and the checkout action to a full commit.
- Selected Hello as the default app. Kept the bone namespace and host ABI for compatibility.
