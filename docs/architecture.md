# How a frame reaches Android

The framework has two paths. A normal draw describes the complete view tree. A pose updates the appearance of an existing slot. Use a draw when content, hierarchy or layout changes.

```mermaid
flowchart TD
    E[Android event] --> H[Host.event_pose]
    H --> U[app.on]
    U --> F{Eligible frame?}
    F -->|Yes| P[app.pose]
    F -->|No| D[app.draw]
    P -->|No applicable pose| D
    P --> W[Pose operations]
    D --> T[Tree diff]
    T --> A[Android views]
    W --> A
```

Start at [the Android entry point](../droid/droid.blood), then follow [the runtime](../bone/runtime.blood) and [the pose protocol](../bone/pose.blood).
The [regression test](../bone/pose_tests.blood) checks a frame with one pose and zero tree changes, then checks consistency with an ordinary draw. This is a protocol assertion. Frame time depends on the device and scene.

## Using tilt

For an app under examples/hello, add this entry beside the existing bone dependency in the app's package.blood.

```blood
Dep { name: "sinewkit", source: .Path { path: "../../sinewkit" }, allow_ffi: true }
```

Use a stable view path. Map pointer coordinates to −1 through +1 around the view center, and supply the same base style in draw and pose. For a card at the top level, the frame callback can use the following shape once State contains the three referenced fields.

```blood
pub fn pose(s: State, mut p: bone.Poses) {
    p.set("card", sinewkit.tilt(bone.Pose {}, s.x, s.y, 20.0, s.reduced))
}
```

Register frame messages through `on_frame` while motion is active. The Hello app supplies an empty pose callback because its counter needs only ordinary updates. A nested card needs its full path. In a separate external project, adjust the dependency path to the checkout and use the dependency formatting above so the generator can rewrite the staged path.

## Reviewing changes

The import point is recorded in [UPSTREAM](../UPSTREAM). Inspect the platform changes separately from the documentation and gallery.

```sh
base=$(sed -n '2p' UPSTREAM)
git diff --stat "$base" HEAD -- bone droid sinewkit
git diff "$base" HEAD -- droid/droid.blood bone/runtime.blood
git log --oneline "$base"..HEAD
```

To track future fixes, add the original repository once using `git remote add upstream https://github.com/tuancookiez-hub/bone-native.git`. Run `git fetch upstream --no-tags` and review `git log "$base"..upstream/main` before applying changes on a branch. Keep the upstream and downstream release lines distinct.

## Release checks

- Start from a clean clone. Run `bash tools/check.sh` and confirm `git diff --exit-code`.
- Build Hello and a separate app. On Android verify launch, repeated taps, haptics, backgrounding and process restart.
- For motion changes, exercise a physical device with reduced motion enabled and disabled. Check hit targets, orientation and TalkBack.
- Test offline recovery and interrupted writes before relying on streaming or document persistence.
- Record device model, OS, SDK, compiler and ABI with results. Verify iOS separately before advertising parity.
- Review signing and update configuration, generated files, attribution and release notes before tagging.
