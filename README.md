<p align="center">
  <a href="https://ruiribeiro04.github.io/sinewkit/"><picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/etch.webp">
    <img width="100%" src="assets/etch.gif" alt="SinewKit — Native UI for Blood">
  </picture></a>
</p>

<p align="center">
  <a href="#status-and-origins"><img src="assets/badges/stage.svg" alt="stage Alpha"></a>
  <a href="https://github.com/anomalyco/blood/releases/tag/v0.0.26"><img src="assets/badges/blood.svg" alt="Blood 0.0.26"></a>
  <a href="#build-for-a-phone"><img src="assets/badges/android.svg" alt="Android ARM64"></a>
  <a href="https://ruiribeiro04.github.io/sinewkit/components.html"><img src="assets/badges/preview.svg" alt="preview Wasm"></a>
  <a href="LICENSE"><img src="assets/badges/license.svg" alt="license MIT"></a>
</p>

<p align="center">
  <a href="https://ruiribeiro04.github.io/sinewkit/">Website</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#start-with-a-coding-agent">Agent setup</a> ·
  <a href="docs/architecture.md">Architecture</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

# SinewKit

Build native Android interfaces in [Blood](https://blood-lang.org/). Describe the screen in `draw`, handle input in `on`, and use a **pose** to move an existing view without rebuilding its layout.

SinewKit extends [Bone Native](https://github.com/tuancookiez-hub/bone-native) with per-frame transforms, Android painting, document recovery and HTTP streaming. The framework handles the native bindings and generates the FFI declarations for your app.

## Components in WebAssembly

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://ruiribeiro04.github.io/sinewkit/components.html#motion"><picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="assets/pose.webp">
        <img width="100%" src="assets/pose.gif" alt="A card turning about two axes with its live angles">
      </picture></a><br>
      <a href="https://ruiribeiro04.github.io/sinewkit/components.html#motion"><strong>Try Tilt ↗</strong></a>
    </td>
    <td width="50%" align="center">
      <a href="https://ruiribeiro04.github.io/sinewkit/components.html#button"><picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="assets/counter.webp">
        <img width="100%" src="assets/counter.gif" alt="The counter increases with each tap and returns to zero">
      </picture></a><br>
      <a href="https://ruiribeiro04.github.io/sinewkit/components.html#button"><strong>Try Button ↗</strong></a>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://ruiribeiro04.github.io/sinewkit/components.html#switch"><picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="assets/switch.webp">
        <img width="100%" src="assets/switch.gif" alt="Light and dark samples follow a Boolean value">
      </picture></a><br>
      <a href="https://ruiribeiro04.github.io/sinewkit/components.html#switch"><strong>Try Switch ↗</strong></a>
    </td>
    <td width="50%" align="center">
      <a href="https://ruiribeiro04.github.io/sinewkit/components.html#slider"><picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="assets/slider.webp">
        <img width="100%" src="assets/slider.gif" alt="Amplitude changes as the slider moves">
      </picture></a><br>
      <a href="https://ruiribeiro04.github.io/sinewkit/components.html#slider"><strong>Try Slider ↗</strong></a>
    </td>
  </tr>
</table>

These recordings pair each control with its live output. The [compiled Blood module](web/web.blood) runs the tilt calculation and passes control events through the framework’s test host. The browser draws the previews. Run [Hello](examples/hello/app.blood) on Android to try native rendering and haptics.

[Open the component lab](https://ruiribeiro04.github.io/sinewkit/components.html) · [View stills](assets/still.webp) · [Inspect the Wasm tests](tools/web_test.mjs)

### Compose a collection

[Fan](https://ruiribeiro04.github.io/sinewkit/components.html#fan) positions items across a curved row.
[Flip](https://ruiribeiro04.github.io/sinewkit/components.html#flip) switches artwork at the midpoint.
[Inspect](https://ruiribeiro04.github.io/sinewkit/components.html#inspect) adds pointer-driven lighting to a resting pose.

```blood
let base = sinewkit.fan(slot, 120.0, 32.0, spread, reduced)
let pose = sinewkit.inspect(base, x, y, reduced)
```

Pass a slot and pointer coordinates in −1…1 and a spread in 0…1. With reduced motion, the row stays flat and inspection preserves the resting pose. The app supplies its own artwork, labels, state and gesture timing.

Use [Palette, panel and choice](sinewkit/collection.blood) for themed selections. The [view test](sinewkit/collection_tests.blood) shows how a tap updates the selected face.

Try the [review card](https://ruiribeiro04.github.io/sinewkit/components.html#review) with a selectable chip, progress bar, ring and custom hue. See [UPSTREAM](UPSTREAM) for the subset integrated from Bone Native.

Browse the [API index](https://ruiribeiro04.github.io/sinewkit/components.html#index) by family or collection. To regenerate it, run `python3 tools/catalog.py /path/to/blood-native` from a full clone. Both repositories need the snapshot commits pinned in the script.


<details>
<summary>Build the browser previews locally</summary>

To rebuild locally, install Blood 0.0.26, Clang and wasm-ld on PATH. Use Node.js 20+ for the smoke test.

```sh
bash tools/web.sh
node tools/web_test.mjs
python3 -m http.server 8000 --directory docs
```

Open [localhost:8000](http://localhost:8000/). The checked-in module is served directly by GitHub Pages.

</details>

## Study controls

Try the [16 interactive controls](https://ruiribeiro04.github.io/sinewkit/components.html#library). Select a capture to open that example. The browser uses the same Blood state transitions as the native controls and draws the results in HTML and CSS.

### Recall and practice

<table>
  <tr>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#cloze"><img width="100%" src="assets/study/cloze.webp" alt="Try Cloze"></a></td>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#hint_ladder"><img width="100%" src="assets/study/hint_ladder.webp" alt="Try Hint ladder"></a></td>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#sequence_lock"><img width="100%" src="assets/study/sequence_lock.webp" alt="Try Sequence lock"></a></td>
  </tr>
  <tr>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#recall_grade"><img width="100%" src="assets/study/recall_grade.webp" alt="Try Recall grade"></a></td>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#certainty"><img width="100%" src="assets/study/certainty.webp" alt="Try Certainty"></a></td>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#pair_match"><img width="100%" src="assets/study/pair_match.webp" alt="Try Pair match"></a></td>
  </tr>
</table>

### Reading and annotation

<table>
  <tr>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#passage_span"><img width="100%" src="assets/study/passage_span.webp" alt="Try Passage span"></a></td>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#line_lens"><img width="100%" src="assets/study/line_lens.webp" alt="Try Line lens"></a></td>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#margin_flag"><img width="100%" src="assets/study/margin_flag.webp" alt="Try Margin flag"></a></td>
  </tr>
  <tr>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#footnote"><img width="100%" src="assets/study/footnote.webp" alt="Try Footnote"></a></td>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#reading_edge"><img width="100%" src="assets/study/reading_edge.webp" alt="Try Reading edge"></a></td>
  </tr>
</table>

### Collections and spatial controls

<table>
  <tr>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#compare_pair"><img width="100%" src="assets/study/compare_pair.webp" alt="Try Compare pair"></a></td>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#draw_order"><img width="100%" src="assets/study/draw_order.webp" alt="Try Draw order"></a></td>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#opposite"><img width="100%" src="assets/study/opposite.webp" alt="Try Opposite"></a></td>
  </tr>
  <tr>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#orientation"><img width="100%" src="assets/study/orientation.webp" alt="Try Orientation"></a></td>
    <td width="33%"><a href="https://ruiribeiro04.github.io/sinewkit/components.html#layer_peel"><img width="100%" src="assets/study/layer_peel.webp" alt="Try Layer peel"></a></td>
  </tr>
</table>

### Wire a control into a Blood app

Keep one `sinewkit.Study {}` per control in your state. Route a zero-based slot index from your message handler to `advance`. The last argument assigns group IDs for Pair Match. Other controls ignore it.

```blood
// In on, when handling .Pick(i)
s.study = sinewkit.advance(.Cloze, s.study, i, [1,2,1,2])

// In draw
sinewkit.study_view(mut v, "phases", .Cloze, s.study,
    ["New", "Waxing", "Full", "Waning"],
    .Pick(0), .Pick(1), .Pick(2), .Pick(3), sinewkit.Palette {})
```

The [native renderer](sinewkit/study.blood) takes four labels and four messages. Use `mask` for selected slots and `value` for the control-specific result. The application owns the content, persistence and any scheduling. The recall intervals are example defaults. See the [host test](sinewkit/collection_tests.blood) for a complete tap and redraw.

## Quick start

Use [Blood 0.0.26](https://github.com/anomalyco/blood/releases/tag/v0.0.26), Clang, Python 3.10+ and Bash. The host checks need no phone.

```sh
git clone https://github.com/ruiribeiro04/sinewkit.git
cd sinewkit
bash tools/check.sh
```

The check selects Hello, regenerates the workspace and FFI declarations, runs the Python tooling tests, checks Blood types and runs the framework and example tests. Switching apps rewrites generated files. Use a separate checkout for concurrent builds.

## Start with a coding agent

Paste this into your coding agent from an empty project directory.

```text
Read https://raw.githubusercontent.com/ruiribeiro04/sinewkit/main/agent.txt
Set up SinewKit and create a barebones Android app in Blood that shows
a counter, a switch, a slider and a tilting card. Run the tests and
build the debug APK if the Android toolchain is available.
```

[Review the instructions](agent.txt) before running them.

## From a tap to a frame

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

The [frame regression test](bone/pose_tests.blood) checks that a moving card sends one pose update and zero tree changes. It also checks that the next full draw agrees with the frame. Use a full draw whenever the layout or content changes.

## Build for a phone

| Target | Command | Scope |
| --- | --- | --- |
| Android ARM64 | `bash tools/android.sh examples/hello` | Primary target. Requires Android SDK build tools, platform, NDK, JDK and zip. |
| iOS simulator | `bash tools/iphone.sh sim examples/hello` | Inherited, experimental. Requires macOS and Xcode. Android extensions may lack equivalents. |

See the [Android toolchain guide](docs/architecture.md#android-toolchain) for compiler selection and signature verification. For Android set `ANDROID_HOME` and `ANDROID_NDK_HOME`. Install the debug build with `adb install -r build/android/Hello.apk`. Change the example application ID before distributing your own app.

To start a separate project, run `python3 tools/new.py ../my-app --no-run` and then `bash tools/android.sh ../my-app`. The generator stages external sources under `build/app`.

## Source guide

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
