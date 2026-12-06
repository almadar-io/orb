## What this file is for
Lines: 1-35

This module is a small codec library in the TypeScript core package. It holds hand-written base64, SHA-256, HMAC-SHA-256, hex and URI component encoders and decoders, so the shell does not depend on platform-specific functions that behave differently across hosts. The only import is md5 from the noble hashes library, used for the one hash the file does not implement itself.

DigestEncoding is a union of hex and base64, the two ways a digest can be written out. CodecError is a class that extends Error. It has a readonly reason field, passes a message with a fixed prefix to the parent through super, and sets its name so callers can recognize it. The readonly modifier means the field is assigned once in the constructor and cannot be changed afterwards.

Three constants follow: the base64 alphabet, a regular expression for the characters a URI component leaves unescaped, and the lowercase hex digits. assertWellFormed walks a string by UTF-16 code unit and throws a CodecError when it finds a high surrogate without a following low one, or a lone low surrogate. JavaScript strings can hold such broken pairs, and this check refuses them before encoding. utf8Bytes runs that check and then encodes with TextEncoder.

```mermaid
flowchart LR
A[utf8Bytes] --> B[assertWellFormed]
A --> C[TextEncoder]
B --> D[CodecError]
```

## Base64 and hex
Lines: 36-86

base64EncodeBytes processes bytes in groups of three. Each group becomes four characters picked from the alphabet by shifting and masking, and a missing byte is detected by comparing against undefined, which yields an equals sign of padding. The nullish coalescing operator supplies zero for missing bytes in the bit arithmetic.

base64DecodeBytes is strict, following the standard alphabet of RFC 4648. It requires a length that is a multiple of four, counts up to two padding characters, and allocates the output array. For each group it accumulates six bits per valid character, throws a CodecError for an invalid character, shifts the accumulator, and rejects non-canonical trailing bits by checking that the unused low bits are zero. It then extracts the produced bytes.

hex converts bytes to lowercase text by looking up the high and low halves of each byte. encodeDigest chooses between hex and base64 using a conditional expression.

## SHA-256
Lines: 87-137

K is a Uint32Array of the sixty-four round constants, and rotr rotates a 32-bit number right using unsigned and normal shifts. sha256Bytes follows the usual algorithm. It starts with the eight initial hash words, pads the message to a multiple of sixty-four bytes with a one bit, zeros and the length in bits written big-endian through a DataView, and processes each block. Per block it fills a sixty-four-word schedule, expands words with the small sigma functions, and runs sixty-four rounds of mixing with array destructuring in the declaration of the working variables. After each block the words are added back to the state. The result is written as thirty-two big-endian bytes.

Typed arrays such as Uint32Array wrap values to thirty-two bits automatically, and the bitwise or with zero keeps intermediate sums in the signed thirty-two-bit range.

```mermaid
flowchart LR
A[message bytes] --> B[pad to 64 bytes]
B --> C[word schedule]
C --> D[64 rounds]
D --> E[32 byte digest]
```

## MD5 and HMAC
Lines: 138-155

md5Bytes simply delegates to the imported md5 function. hmacSha256Bytes implements HMAC: a key longer than sixty-four bytes is hashed first, then an inner pad and an outer pad are built by xoring each key byte, treated as zero past its end, with the constants 0x36 and 0x5c. The data is copied after the inner pad, the inner pad is hashed, that digest is placed after the outer pad, and the outer pad is hashed to give the result.

## String level helpers
Lines: 156-204

encodeUriComponent walks the string by code point with for of, keeps characters that match the unreserved pattern, and otherwise writes each UTF-8 byte as a percent sign and two uppercase hex digits. decodeUriComponent wraps the built-in decodeURIComponent and converts its failure into a CodecError, using a catch clause without a binding.

encodeBase64 encodes the UTF-8 bytes of a string. decodeBase64 decodes strictly and then uses a TextDecoder with the fatal option so invalid UTF-8 raises a CodecError. hashSha256 and hmacSha256 convert strings to bytes and encode the digest in the chosen encoding. hashMd5 takes bytes already given as padded base64, decodes them and hashes them.

The rest of the crate imports these functions where operators or hosts need a digest or an encoding. Which callers use them is defined elsewhere. The file has no comment saying more.
