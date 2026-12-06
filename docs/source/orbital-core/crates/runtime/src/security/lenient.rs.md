## What this file is for
Lines: 1-5
This file holds one function: a lenient base64 decoder that behaves like the JavaScript call Buffer.from(text, 'base64'). Providers that twin JavaScript behavior share it, so a token or key that is padded oddly or carries whitespace decodes the same way in Rust as in the JS original. It is a leaf module of the security group with no dependencies beyond the std prelude import used in no_std builds.

## base64_decode_lenient
Lines: 5-32
The function takes a string slice and returns an owned Vec of bytes. It never fails, so there is no Result: instead, bad input is filtered out. First it builds a cleaned String by running chars through filter, keeping ASCII letters and digits and the plus and slash characters, using the matches! macro for the pair. Then trim_end_matches removes trailing equals signs, which is why padding is optional.

The decoding loop is a bit accumulator. Each character maps to a six-bit value through a match with range patterns: A to Z give 0 to 25, a to z give 26 to 51, digits give 52 to 61, plus is 62 and anything else, which can only be slash here, is 63. Casting char to u32 gives the code point for the arithmetic. The accumulator shifts left six bits and adds the value. Whenever eight or more bits are held, the top byte is shifted out and pushed as u8, and a mask keeps only the leftover low bits. The output vector is created with with_capacity to avoid reallocation. Leftover bits less than eight at the end are dropped, matching Buffer behavior.

```mermaid
flowchart LR
A[text] -->|filter| B[cleaned]
B -->|trim padding| C[six bit loop]
C --> D[bytes]
```

## Tests and use
Lines: 34-51
The test module is compiled only under cfg(test) and imports the parent with use super. One test shows padding and whitespace are optional, decoding TWFu to the bytes of Man and several shorter forms to Ma. The other shows foreign characters are skipped and an empty string gives an empty result. The b prefix makes byte string literals, compared with the Vec through assert_eq.

The crate root declares this module under the security group and makes it public. The callers, the JS-twin providers, are defined elsewhere.
