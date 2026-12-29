# Working on SinewKit

SinewKit is an Android-first native UI framework written in Blood. It extends Bone Native while retaining its public namespace and the host protocol. This guide applies to the whole checkout. Keep the example useful as a minimal consumer.

## Before editing

1. Read README.md and docs/architecture.md. Inspect `git status --short` before generating files. Preserve unrelated work.
2. Use Blood 0.0.26, Clang, Python 3.10+ and Bash. Check `blood --version`. On a fresh machine, tools/get-blood.sh downloads and verifies the pinned release on supported hosts. Use the printed installation path on PATH.
3. For unfamiliar language rules run `blood guide`, `blood guide std` and `blood guide list`. Check the actual signatures in this checkout before changing dependencies or ownership.
4. Identify the observable behavior, affected host and smallest regression test. Read the neighboring tests and the consumer before adding an API.

## Find the right layer

| Change | Start here | Check alongside it |
| --- | --- | --- |
| Bounded rotations | sinewkit/tilt.blood | Inline tests and docs/site.js |
| Button or message semantics | examples/hello/app.blood | examples/hello/app_tests.blood |
| Draw, frame or lifecycle | bone/runtime.blood, bone/pose.blood | bone/pose_tests.blood, bone/testing.blood |
| Android dispatch | droid/droid.blood, bone/droid.blood | bone/java.blood, bone/calls_tests.blood, bone/slots_tests.blood |
| Android paint and interaction | bone/paint_droid.blood, bone/input_droid.blood | paint, hit and input tests in bone/ |
| Private documents | bone/docs.blood, bone/docs_droid.blood | bone/docs_tests.blood |
| Streaming | bone/stream.blood, bone/stream_droid.blood | bone/stream_tests.blood |
| iOS entry | entry/ and phone-specific code in bone/ | Verify on macOS before claiming parity |
| Workspace and packaging | tools/names.py, tools/features.py | tools/check.sh, tools/android.sh, tools/iphone.sh |

## Build and test

Run commands from the repository root. Blood automatically synchronizes source changes.

```sh
python3 tools/names.py examples/hello
blood check
blood test sinewkit
blood test bone -k "a frame poses"
blood test examples/hello
```

For the complete host gate run the same command as GitHub Actions.

```sh
bash tools/check.sh
git diff --check
git status --short
```

The script selects Hello, runs the Python tool suites, type-checks the workspace and runs the Blood suites. CI also runs `git diff --exit-code` on a clean checkout. For a local patch, inspect the diff against the changes you intended. Report actual passed, failed, cached and skipped counts. A successful type check alone does not establish runtime behavior.

### Generated state

- tools/names.py writes workspace.blood, bone/parts.blood, bone/package.blood, droid/package.blood, entry/package.blood and the OTA style codec via tools/ota/style.py. Change generators or their source inputs first. Regenerate and review tracked output.
- Selecting an external app replaces build/app. Edit the original app, never its staged copy. Use separate checkouts for parallel app builds. Restore Hello after switching apps and run `blood pkg lock` if dependencies changed.
- Preserve explicit capability grants and the generated FFI symbol lists. Resolve missing symbols at their source. Keep build artifacts, credentials, signing files and local configuration out of Git.

### Android

Use the SDK, NDK, JDK and host compiler setup in docs/architecture.md. A host BLOOD_CC override can break Android linking. Build with `bash tools/android.sh examples/hello`. Check the resulting build/android/Hello.apk using apksigner and tools/pages.py. Test installation only on an authorized device.

For JNI changes check descriptors, return types, unique method slots and event numbers. Review both sides of any wire-format change, including the decoder. Keep existing codes stable. For permissions and optional features verify both enabled and disabled builds. Leave BONE_DEV_HTTP unset in distribution builds.

## Behavioral contracts

- Keep draw deterministic for a given state and environment. Update state through messages. Keep platform effects in commands or host adapters.
- A pose targets an existing view path. Use a full draw for structural changes. Check that the next ordinary draw agrees with the frame. Include hidden views, cancelled gestures, stale paths and reduced motion where relevant.
- Preserve the resting transform and opacity in helpers. Test neutral input, boundary values and overshoot. Call the compiled helper from the web preview.
- For streams, exercise cancellation, terminal events and foreground changes. For storage, include a missing file and a failed replacement. Use temporary data and deterministic fixtures.
- Paint and Light currently have no OTA encoding. Document any protocol change and test compatibility before claiming update support.

## Website and public documentation

GitHub Pages serves main from /docs. Preview with `python3 -m http.server 8000 --directory docs`. Keep file references relative so the /sinewkit/ project prefix works. docs/.nojekyll enables direct static serving. Keep source art in assets/ and refresh the copies under docs/media/ when branding changes.

Check narrow and desktop viewports, keyboard navigation, pointer drag, reset, reduced motion and copy fallback. Clearly label simulations. Link implementation claims to code or repeatable tests. Keep private app details, personal data and tokens out of examples, screenshots and logs.

## Preparing a change

Keep runtime work, generated outputs and tests together. Preserve LICENSE, THIRD_PARTY_NOTICES.md and UPSTREAM. Record user-visible changes in CHANGELOG.md. Compare downstream work using the pinned revision in UPSTREAM. Avoid importing upstream release automation or unrelated examples with a fix.

Describe the behavior changed, commands run, device and ABI if tested, and any unverified paths. Report host tests, APK verification and device execution separately. Coordinate release tags, deployment changes and publication with the maintainer.

### WebAssembly previews

The docs site loads docs/media/sinewkit.wasm. Its source is web/web.blood.
The web package has an isolated workspace created by tools/web.sh. Rebuild after changing web, sinewkit or relevant bone code with Blood 0.0.26, Clang and wasm-ld. Run `node tools/web_test.mjs` against the generated file and commit both source and binary. Do not replace failed Wasm loads with mock behavior.

Verify the four deep links, including #motion for existing links. With a mouse, start a drag on the title inside the card and release outside it. Check that the selection is empty and that surrounding code is selectable again. Try touch, keyboard and reduced motion. Keep agent.txt aligned with tools/new.py and the public package APIs.
