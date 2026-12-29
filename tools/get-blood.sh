#!/usr/bin/env bash
# For the checks on GitHub: fetches the Blood that this version needs, and makes sure that it is the right file.
set -euo pipefail
version=0.0.26
case "$(uname -s)-$(uname -m)" in
  Linux-x86_64) file=blood-$version-linux-x86_64.tar.gz; sum=48d8559540831112ae35d5699db990eec5176566eee8e3ac29505fd34e62c1e6 ;;
  Darwin-arm64) file=blood-$version-macos-arm64.tar.gz; sum=d057a989731a975d68da322a5cee546b72dff5a0553ae9a7df0bf3cdbe2bf028 ;;
  *) echo "No Blood for this machine here. See its releases." >&2; exit 1 ;;
esac
to=${RUNNER_TEMP:-$HOME}/blood; mkdir -p "$to"
curl -fsSL -o "$to/$file" "https://github.com/anomalyco/blood/releases/download/v$version/$file"
echo "$sum  $to/$file" | shasum -a 256 -c -
tar xzf "$to/$file" -C "$to"
bin=$(dirname "$(find "$to" -type f -name blood | head -1)")
[ -z "${GITHUB_PATH:-}" ] || echo "$bin" >> "$GITHUB_PATH"
"$bin/blood" --version
