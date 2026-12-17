// Fastest Bulk IBAN Checksum Validator (make.fun, Node 22).
//
// One pass over the input bytes. Spaces are skipped and a-z is folded to
// A-Z as bytes arrive; nothing is decoded to a string and no line is
// materialised. The answer for each line is written straight into a
// preallocated output buffer.
//
// Checksum: an IBAN moves its first four characters (CC + two check
// digits, always six decimal digits once letters expand to 10-35) to the
// end, so the rearranged number is suffix * 10^6 + prefix. We accumulate
// the suffix (characters from position 4 on) as we scan, keep the prefix
// value aside, and combine at end of line with 10^6 mod 97 = 27. The
// running remainder is only reduced mod 97 after seven expanded digits,
// which keeps it inside int32 range and avoids a modulo per character
// (measured faster than reducing at twelve digits or at every character).
//
// The header (first four non-space characters) is parsed in its own loop
// so the suffix loop carries no position branches. As soon as a line is
// known invalid -- fewer than two leading letters, a broken pattern, or
// more than 34 characters -- the rest of the line is skipped with the
// buffer's native newline search instead of a byte loop.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inputDir)[0];
const buf = readFileSync(inputDir + '/' + name);
const len = buf.length;

// Answers are 9 ("CC VALID\n") or 11 ("CC INVALID\n") bytes. Half the
// input size covers ordinary lines; the buffer doubles if a file of
// mostly empty lines ever needs more.
let out = Buffer.allocUnsafe((len >> 1) + 4096);
let op = 0;

let i = 0;
while (i < len) {
  // Per-line state.
  let pos = 0; // non-space characters seen (header progress, then length)
  let cc1 = 88; // 'X'
  let cc2 = 88;
  let prefix = 0; // expanded value of the first four characters
  let rem = 0; // suffix value, reduced mod 97 in batches
  let digits = 0; // expanded digits since the last reduction
  let bad = 0; // 1 = pattern/length broken, 2 = fewer than 2 leading letters

  // Header: two ASCII letters, then two check digits.
  while (pos < 4) {
    if (i >= len) break;
    const c = buf[i++];
    if (c === 10) break; // line ended inside the header; pos says how far it got
    if (c === 32) continue; // spaces are stripped wherever they occur
    if (pos < 2) {
      let u = c;
      if (u >= 97 && u <= 122) u -= 32;
      if (u < 65 || u > 90) {
        bad = 2;
        break;
      }
      if (pos === 0) cc1 = u;
      else cc2 = u;
      prefix = prefix * 100 + (u - 55); // A=10 .. Z=35
    } else {
      if (c < 48 || c > 57) {
        bad = 1;
        break;
      }
      prefix = prefix * 10 + (c - 48);
    }
    pos++;
  }

  // Suffix: letters and digits only, folded into the remainder.
  if (pos === 4 && !bad) {
    for (;;) {
      if (i >= len) break;
      const c = buf[i++];
      if (c > 47 && c < 58) {
        rem = rem * 10 + (c - 48);
        digits++;
        pos++;
      } else if (c === 32) {
        continue;
      } else if (c === 10) {
        break;
      } else {
        let u = c;
        if (u >= 97 && u <= 122) u -= 32;
        if (u < 65 || u > 90) {
          bad = 1;
          break;
        }
        rem = rem * 100 + (u - 55);
        digits += 2;
        pos++;
      }
      if (pos > 34) {
        bad = 1; // too long: the answer is already known
        break;
      }
      if (digits >= 7) {
        rem %= 97;
        digits = 0;
      }
    }
  }

  if (bad) {
    // Skip whatever is left of this line.
    const nl = buf.indexOf(10, i);
    i = nl === -1 ? len : nl + 1;
    if (bad === 2 || pos < 2) {
      cc1 = 88;
      cc2 = 88;
    }
  } else if (pos < 2) {
    // Empty line, spaces only, or a single leading letter.
    cc1 = 88;
    cc2 = 88;
  }

  const valid =
    !bad && pos >= 15 && pos <= 34 && (rem * 27 + prefix) % 97 === 1;

  if (op + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2);
    out.copy(bigger);
    out = bigger;
  }
  out[op++] = cc1;
  out[op++] = cc2;
  out[op++] = 32;
  if (valid) {
    out[op++] = 86; // V
    out[op++] = 65; // A
    out[op++] = 76; // L
    out[op++] = 73; // I
    out[op++] = 68; // D
  } else {
    out[op++] = 73; // I
    out[op++] = 78; // N
    out[op++] = 86; // V
    out[op++] = 65; // A
    out[op++] = 76; // L
    out[op++] = 73; // I
    out[op++] = 68; // D
  }
  out[op++] = 10;
}

writeFileSync(outputDir + '/' + name.replace(/\.in$/, '.out'), out.subarray(0, op));
