#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
dest=$PWD/docs/media
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp -R bone sinewkit web "$tmp/"
cp web/mirror.inc "$tmp/bone/web_mirror.blood"
cd "$tmp"
echo 'Workspace { members: ["bone", "sinewkit", "web"] }' > workspace.blood
blood pkg lock
blood build web --target wasm32-unknown-unknown --emit cdylib --release --opt=z -o sinewkit.wasm
install -m 644 sinewkit.wasm "$dest/sinewkit.wasm"
