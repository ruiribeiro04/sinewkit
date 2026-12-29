#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 tools/names.py examples/hello
python3 tools/bone_test.py
python3 tools/pages_test.py
python3 tools/ota_test.py
blood check
blood test bone sinewkit examples/hello
