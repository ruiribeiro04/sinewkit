# Contributing to SinewKit

Start with the [quick start](README.md#quick-start). Work on a branch and keep a change small enough to review against a single behavior.

1. Add a failing test beside the affected package. For motion, check the next ordinary draw as well as the fast frame.
2. Run `bash tools/check.sh` from the checkout. The command resets generated files to Hello.
3. Inspect `git diff` and include deliberate generator changes with their outputs.
4. For platform work, state the OS, device, ABI and what you could verify. Label simulations and recordings separately.

Keep platform bindings in the host or bone. Put reusable motion helpers in sinewkit.
Preserve attribution and identify the origin and license of new assets. Contributions are accepted under MIT.
See [security guidance](SECURITY.md) for sensitive reports.
