# bulk-iban-checksum-validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/7tomars/bulk-iban-checksum-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/7tomars/bulk-iban-checksum-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Validates bulk IBAN candidates by the ISO 13616 mod-97 checksum in pure Node, built for least CPU time: one pass over the raw input bytes, spaces skipped and lower case folded as bytes arrive, no string decoding and no per-line allocation. The first four characters always expand to six decimal digits, so the rearranged number is `suffix * 10^6 + prefix` and the suffix remainder is only reduced mod 97 in batches; once a line is known invalid (bad pattern, fewer than two leading letters, or over 34 characters) the rest of it is skipped natively. Answers are written straight into a preallocated output buffer, one `CC VALID` / `CC INVALID` / `XX INVALID` line per input line.

## Run it

```sh
node main.ts
```

Reads the single `/input/<id>.in` file and writes `/output/<id>.out` (override the directories with `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=xs6hh474&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
