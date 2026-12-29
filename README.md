<p align="center">
  <img src="assets/banner.webp" width="100%" alt="SinewKit — Native UI for Blood">
</p>

<p align="center">
  <img alt="Status · alpha" src="https://img.shields.io/badge/status-alpha-e04c29?style=flat-square">
  <img alt="Blood 0.0.25" src="https://img.shields.io/badge/Blood-0.0.25-262329?style=flat-square">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-262329?style=flat-square"></a>
</p>

<p align="center"><a href="https://ruiribeiro04.github.io/sinewkit/">Website &amp; components</a> · <a href="#quick-start">Quick start</a> · <a href="examples/hello/app.blood">Example</a> · <a href="docs/architecture.md">Architecture</a> · <a href="CONTRIBUTING.md">Contribute</a></p>

# SinewKit

Build native mobile interfaces in [Blood](https://github.com/anomalyco/blood). Describe a screen once, handle messages in a state update, and move existing views on a frame without rebuilding their layout.

SinewKit is an independent, Android-first extension of [Bone Native](https://github.com/tuancookiez-hub/bone-native). It grew out of work on a mobile app that needed interactive card tilt, reliable document storage and streaming responses. It works around current gaps in Blood's mobile tooling by keeping platform bindings and generated FFI declarations inside the framework.

<table>
<tr><td width="50%"><img width="100%" alt="A card tilts around two axes as its angles change" src="assets/pose.gif"></td><td width="50%"><img width="100%" alt="Tapping One more increments a counter" src="assets/counter.gif"></td></tr>
<tr><td><strong>Move an existing view</strong><br><a href="bone/pose_tests.blood">Frame and redraw tests</a></td><td><strong>Handle a message</strong><br><a href="examples/hello/app_tests.blood">Counter test</a></td></tr>
</table>

The GIFs capture the [WebAssembly previews](https://ruiribeiro04.github.io/sinewkit/#components). The [static version](assets/still.webp) shows both controls without motion.

## Start with a coding agent

Paste this into your coding agent from an empty project directory.

```text
Read https://raw.githubusercontent.com/ruiribeiro04/sinewkit/main/agent.txt
Set up SinewKit and create a barebones Android app in Blood that shows
a counter, a switch, a slider and a tilting card. Run the tests and
build the debug APK if the Android toolchain is available.
```

[Review the instructions](agent.txt) before running them.

## Components in WebAssembly

Try [Tilt](https://ruiribeiro04.github.io/sinewkit/#motion), [Button](https://ruiribeiro04.github.io/sinewkit/#button), [Switch](https://ruiribeiro04.github.io/sinewkit/#switch) and [Slider](https://ruiribeiro04.github.io/sinewkit/#slider). The [Blood module](web/web.blood) runs the pose math, framework view code and message handlers. The browser supplies the controls and paints the results. Native Android rendering and haptics require a device.

To rebuild locally, install Blood 0.0.25, Clang and wasm-ld on PATH. Use Node.js 20+ for the smoke test.

```sh
bash tools/web.sh
node tools/web_test.mjs
python3 -m http.server 8000 --directory docs
```

Open [localhost:8000](http://localhost:8000/). The checked-in module is served directly by GitHub Pages.

## Quick start

Use [Blood 0.0.25](https://github.com/anomalyco/blood/releases/tag/v0.0.25), Clang, Python 3.10+ and Bash. The host checks need no phone.

```sh
git clone https://github.com/ruiribeiro04/sinewkit.git
cd sinewkit
bash tools/check.sh
```

The check selects Hello, regenerates the workspace and FFI declarations, runs the Python tooling tests, checks Blood types and runs the framework and example tests. Switching apps rewrites generated files. Use a separate checkout for concurrent builds.

### Follow a tap

In [Hello](examples/hello/app.blood), the button sends `.Add`. The handler increments the count and requests light haptic feedback. The test drives the same view by its stable path.

```blood
test "a tap counts" {
    let t = bone.Test.open<State, Msg>(State {}, draw, on)
    t.tap("page/add")
    t.tap("page/add")
    assert t.text("page/count") == "2"
}
```

### Add motion

The [sinewkit package](sinewkit/tilt.blood) maps normalized coordinates to bounded rotations. The existing `bone` package still owns the view tree and native runtime. Both are local workspace packages.

```blood
let base = bone.Pose { opacity: 0.8 }
let p = sinewkit.tilt(base, 1.0, -0.5, 20.0, false)
assert p.rotate_y == 20.0 && p.rotate_x == 10.0
```

Pass the user's reduced-motion preference as the last argument to keep the original pose. See [integration notes](docs/architecture.md#using-tilt) before adding this to Hello.

## Build for a phone

| Target | Command | Scope |
| --- | --- | --- |
| Android ARM64 | `bash tools/android.sh examples/hello` | Primary target. Requires Android SDK build tools, platform, NDK, JDK and zip. |
| iOS simulator | `bash tools/iphone.sh sim examples/hello` | Inherited, experimental. Requires macOS and Xcode. Android extensions may lack equivalents. |

See the [Android toolchain guide](docs/architecture.md#android-toolchain) for compiler selection and signature verification. For Android set `ANDROID_HOME` and `ANDROID_NDK_HOME`. Install the debug build with `adb install -r build/android/Hello.apk`. Change the example application ID before distributing your own app.

To start a separate project, run `python3 tools/new.py ../my-app --no-run` and then `bash tools/android.sh ../my-app`. The generator stages external sources under `build/app`.

## What to explore

| Area | Implementation | Checks |
| --- | --- | --- |
| Per-frame transforms, opacity and lighting | [Poses](bone/pose.blood) | [Pose updates](bone/pose_tests.blood) |
| Android gradients, shadows and blur | [Paint](bone/paint_droid.blood) | [Paint tests](bone/paint_tests.blood) |
| Private documents with recovery | [Documents](bone/docs.blood) | [Read and write tests](bone/docs_tests.blood) |
| Streaming HTTP responses | [Streams](bone/stream.blood) | [Lifecycle tests](bone/stream_tests.blood) |
| Native input and hit testing | [Input](bone/input_droid.blood) | [Hit tests](bone/hit_tests.blood) |

## Status and origins

**Alpha.** Host tests cover model and protocol behavior. Device rendering, accessibility, lifecycle recovery and iOS parity still require device verification. OTA is experimental and excludes Paint and Light. Read the [validation checklist](docs/architecture.md#release-checks) and [security policy](SECURITY.md).

SinewKit builds on [Bone Native](https://github.com/tuancookiez-hub/bone-native) by tuancookiez-hub, itself derived in part from [Blood Native](https://github.com/erkamyaman/blood-native) by Erkam Yaman. The workspace uses the official Blood workspace and library scaffolds. The original source history is retained.

[MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Upstream revision](UPSTREAM) · [Changes](CHANGELOG.md)
