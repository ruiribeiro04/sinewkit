#!/usr/bin/env bash
# Builds an app for Android: tools/android.sh examples/hello
# An app that uses `cmds.alarm_set` says so in its Info.plist: <key>BoneAlarm</key><true/>. Only then does it get the permissions, the
# classes and the sound of the alarm.
# An app that uses `cmds.notify` says <key>BoneNotify</key><true/> in the same way.
# What else an app may ask for in this way is in tools/features.py. With BoneShop or BonePush, tools/libs.sh adds Google's own libraries.
# BONE_ABIS says for which processors: arm64-v8a, x86_64 or both. Without it arm64-v8a alone, so that the app does not grow. x86_64 is for
# emulators, which then need not translate. It needs a Blood that has the target android-x64, and 0.0.23 has not.
# Needs the Android SDK and NDK (ANDROID_HOME, ANDROID_NDK_HOME), Java for the signing tool, and Blood. The result is build/android/NAME.apk.
set -euo pipefail
app=$(cd "${1:-$(dirname "$0")/../examples/hello}" && pwd)   # from where you are, so it may be anywhere
cd "$(dirname "$0")/.."
short=$(basename "$app")
name="$(echo "${short:0:1}" | tr a-z A-Z)${short:1}"
tools=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
platform=$(ls -d "$ANDROID_HOME"/platforms/android-* | sort -V | tail -1)
out=build/android
python3 tools/names.py "$app"
blood pkg lock
rm -rf "$out/$name"
abis=${BONE_ABIS:-arm64-v8a}
for abi in ${abis//,/ }; do
  case "$abi" in
    arm64-v8a) target=android-arm64 ;;
    x86_64) target=android-x64
      # There is no target `none`, so Blood says which there are.
      if [[ "$(blood build droid --emit cdylib --target none 2>&1 || true)" != *android-x64* ]]; then
        echo "BONE_ABIS asks for x86_64, but this Blood has no target android-x64. Leave it out: emulators with Google's images translate arm64." >&2; exit 1
      fi ;;
    *) echo "BONE_ABIS knows arm64-v8a and x86_64, not $abi" >&2; exit 1 ;;
  esac
  mkdir -p "$out/$name/lib/$abi"
  # Built for size, like the iPhone app.
  blood build droid ${BONE_BUILD:---release --opt=${BONE_OPT:-z} --lto=full} --emit cdylib --target $target -o "$out/$name/lib/$abi/libapp.so"
done
# The few Java classes that Android wants to find in an app. Blood writes them too.
# That program runs here, so it needs a clang for this machine: the one of the NDK will do.
if ! command -v clang >/dev/null; then export BLOOD_CC=${BLOOD_CC:-$(ls "$ANDROID_NDK_HOME"/toolchains/llvm/prebuilt/*/bin/clang{,.exe} 2>/dev/null | head -1)}; fi
wants=" $(python3 tools/features.py classes "$app/Info.plist") "
libs=$(python3 tools/features.py libs "$app/Info.plist")
alarm=; notes=
if [[ "$wants" == *" alarm "* ]]; then alarm=alarm; fi
if [[ "$wants" == *" notes "* ]]; then notes=notes; fi
blood run tools/classes.blood -- "$out/$name/classes.dex" $wants
# The id and the name are in the app's Info.plist, for both phones.
plist() { python3 -c 'import plistlib,sys; p=plistlib.load(open(sys.argv[1],"rb")); print(p.get(sys.argv[2]) or p["CFBundleName"])' "$app/Info.plist" "$1"; }
sed -e "s/{id}/$(plist CFBundleIdentifier)/" -e "s/{name}/$(plist CFBundleDisplayName)/" tools/AndroidManifest.xml > "$out/$name/AndroidManifest.xml"
without() { sed -i.old "/<!-- $1/,/<!-- end of $1/d" "$out/$name/AndroidManifest.xml"; rm "$out/$name/AndroidManifest.xml.old"; }
[ -n "$notes" ] || without notes
[ -n "$alarm$notes" ] || without either
if [ -n "$alarm" ]; then
  mkdir -p "$out/$name.res/raw"; blood run tools/ring.blood -- "$out/$name.res/raw/ring.wav"
else
  without alarm
fi
python3 tools/features.py android "$app/Info.plist" "$out/$name/AndroidManifest.xml"
# Updates from this computer, for trying them: Android wants to know of an address without https.
if [ -n "${BONE_UPDATE_LOCAL:-}" ]; then
  sed -i.old 's/<application /<application android:usesCleartextTraffic="true" /' "$out/$name/AndroidManifest.xml"; rm "$out/$name/AndroidManifest.xml.old"
fi
# Pictures and fonts of the app, if it has any. Fonts belong in assets/fonts.
extra=(); if [ -d "$app/assets" ]; then extra=(-A "$app/assets"); fi
# The icon, when the app folder has an icon-192.png.
if [ -f "$app/icon-192.png" ]; then
  mkdir -p "$out/$name.res/mipmap-xxxhdpi"; cp "$app/icon-192.png" "$out/$name.res/mipmap-xxxhdpi/icon.png"
  sed -i.old 's/<application /<application android:icon="@mipmap\/icon" /' "$out/$name/AndroidManifest.xml"; rm "$out/$name/AndroidManifest.xml.old"
fi
if [ -d "$out/$name.res" ]; then
  "$tools/aapt2" compile --dir "$out/$name.res" -o "$out/$name.res.zip"; rm -r "$out/$name.res"
  if [ -n "$libs" ]; then extra+=(-R "$out/$name.res.zip"); else extra+=("$out/$name.res.zip"); fi
fi
# Of two resources with one name the last counts, so those of the app come after those of the libraries. aapt2 tells which classes the manifest names, and the number of each resource.
if [ -n "$libs" ]; then
  bash tools/libs.sh open "$libs" "$out/$name.libs" "$out/$name/AndroidManifest.xml" "$app"
  below=(); for flat in "$out/$name.libs/flat"/*.zip; do below+=(-R "$flat"); done
  extra=("${below[@]}" ${extra[@]+"${extra[@]}"} --auto-add-overlay --output-text-symbols "$out/$name.libs/R.txt" --proguard "$out/$name.libs/manifest.pro")
fi
"$tools/aapt2" link ${extra[@]+"${extra[@]}"} -I "$platform/android.jar" --manifest "$out/$name/AndroidManifest.xml" -o "$out/$name.raw"
if [ -n "$libs" ]; then bash tools/libs.sh dex "$out/$name.libs" "$out/$name"; fi
(cd "$out/$name" && zip -q0r "../$name.raw" . -x AndroidManifest.xml)
if [ -n "$libs" ]; then rm -r "$out/$name.libs"; fi
"$tools/zipalign" -f -P 16 4 "$out/$name.raw" "$out/$name.apk"
key=${BONE_KEY:-$out/debug.keystore}
[ -f "$key" ] || keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias bone -dname CN=debug -keyalg RSA -validity 10000 2>/dev/null
signer=$tools/apksigner; [ -f "$signer" ] || signer=$signer.bat   # as it is called on Windows
"$signer" sign --ks "$key" --ks-pass "pass:${BONE_KEY_PASS:-android}" "$out/$name.apk"
rm "$out/$name.raw"
# Newer phones have memory pages of 16 KB. An app whose libraries do not fit them is no good, so the build ends here.
python3 -I tools/pages.py "$out/$name.apk" || { rm "$out/$name.apk"; exit 1; }
ls -l "$out/$name.apk" "$out/$name"/lib/*/libapp.so
