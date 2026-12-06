## What this file is for
Lines: 1-160
This module is the one place in orbital-core's base crate where wire codecs live: percent encoders, base64, hashes, HMAC, compression and signature code. The doc comment says the http request builder and the std operators all read from here, so a program that hashes, encodes or compresses a value reaches these functions and no other copy. The file sits under wire in the base crate and is plain functions plus a few small enums, with no state.

The top of the file shows conditional compilation. The cfg attribute with not(feature = "std") pulls in the std prelude only when the crate is built without its std feature. Cfg attributes decide at compile time which items exist, which is how one crate serves both hosted and constrained builds.

The URL encoders come first. push_escaped writes a percent sign and two upper-case hex digits for one byte, using char::from_digit and map_or as a fallback. encode_uri_component mirrors JavaScript encodeURIComponent: it walks the bytes of the string and keeps alphanumerics and a fixed set of punctuation. decode_uri_component returns Result with a String error, and holds an inner function flush that validates collected bytes as UTF-8, because a run of percent escapes may spell one multi-byte character. form_urlencode_value turns a space into a plus sign, form_urlencode joins pairs with an ampersand, and encode_rfc3986 escapes everything but the unreserved set. Each of these is a different standard, so each is its own function.

Base64 follows. base64_encode, base64url_encode, base64url_decode and base64_decode wrap the base64 crate's Engine trait, using the STANDARD and URL_SAFE_NO_PAD engines. Errors are converted to String with map_err, which is how this file keeps error types simple at the boundary. Then sha256, sha512, sha384, sha1 and md5 all call the Digest trait's digest function and convert the result with into, turning a generic array into a fixed-size byte array. A fixed-size array return type means the length is part of the type.

```mermaid
flowchart LR
A[URL encoders] --> B[Base64]
B --> C[Hashes]
C --> D[HMAC]
D --> E[Gzip and brotli]
E --> F[Signatures]
```

## Key derivation, HMAC and gzip
Lines: 143-352
The scrypt constants fix the cost used by the auth package's key hashing: SCRYPT_LOG_N, SCRYPT_R, SCRYPT_P and SCRYPT_KEYLEN. scrypt_api_key builds a Params value, creates a zeroed output array of that length and fills it, returning a Result. hex_decode returns Option rather than Result: it refuses empty input, odd length and non-ASCII text, then maps each pair of characters through to_digit and collects into an Option of Vec. Collecting an iterator of Option values into one Option is a standard Rust idiom: the first None makes the whole result None.

pbkdf2_hmac_sha256 derives bytes with a minimum of one iteration. The four HMAC functions, hmac_sha256, hmac_sha1, hmac_sha384 and hmac_sha512, share one shape. Each imports Hmac and Mac inside the function body, builds the MAC from the key with new_from_slice, feeds the data with update and finalizes. They call expect on key construction, with a message saying HMAC accepts a key of any length, which states the invariant that makes the panic unreachable.

CodecFailure is a Copy enum with one variant per way gzip or brotli can fail: Magic, Method, Flags, HeaderCrc, Truncated, Block, Crc, Size, Trailing and OutputLimit. It derives serde Serialize with kebab-case renaming, and its code method returns a static string for each variant through an exhaustive match. CodecDecoded holds the data and an optional CRC. CodecResult is a type alias for Result of that pair or a CodecFailure.

gzip_compress calls gzip_compress_level at level 6. That function writes a fixed ten-byte header, the raw deflate stream from miniz_oxide, then the CRC-32 and the length as little-endian bytes. gzip_decode loops over members, so concatenated gzip streams decode as one. It checks the magic, method, flags, optional extra field, names and header CRC, then inflates in 8192-byte steps with a streaming InflateState. Every step compares the produced bytes against a max limit, using subtraction on the output length, so a decompression bomb ends in OutputLimit. The question mark operator and ok_or turn missing slices into Truncated. gzip_decompress wraps the structured decoder and converts the failure into its code string.

Brotli is gated by cfg feature std. brotli_compress uses quality 11 and window 22, brotli_compress_options takes both, and brotli_decode reads through the Read trait in chunks, mapping an UnexpectedEof error to Truncated and any other to Block.

```mermaid
stateDiagram-v2
[*] --> Header
Header --> Inflate : flags ok
Inflate --> Trailer : stream end
Trailer --> Header : more data
Trailer --> [*] : all consumed
```

## Signatures, encryption and key exchange
Lines: 354-662
The Ed25519 functions take a 32-byte seed by reference to a fixed array. ed25519_public_key and ed25519_sign derive the signing key from the seed. ed25519_verify returns a bool and uses a let-else to return false when the key bytes are not a valid curve point.

RsaVerdict and EcdsaVerdict are enums whose variants name the closed reasons a check can end: Valid, Mismatch and the refusal reasons. Each has an as_str method. This is error handling by closed enumeration: a verification never fails with free text, so callers can match exhaustively. RSA_MIN_MODULUS_BYTES sets a 2048-bit floor, and SHA256_DIGEST_INFO is the constant prefix of a PKCS#1 block.

rsa_pkcs1_sha256_verify does the arithmetic by hand with BigUint: it checks key size and signature length, raises the signature to the exponent modulo the modulus with modpow, and compares the recovered block to the expected padded block byte for byte. ecdsa_p256_sha256_verify and ecdsa_p384_sha384_verify repeat one structure over two curves: check lengths, reject zero r or s, build an affine point from coordinates with from_encoded_point, check both halves are valid scalars, then verify. The two P functions are separate because the curve crates define distinct types, and Rust generics cannot cheaply abstract over them here. rsa_pss_sha256_verify uses the rsa crate's pss module instead.

The signing side adds SignFailure, with a single Key variant, and four functions. ecdsa_p256_sha256_sign and ecdsa_p384_sha384_sign parse a PKCS#8 PEM key through the DecodePrivateKey trait and sign with a deterministic nonce. rsa_pkcs1_sha256_sign and rsa_pss_sha256_sign take a seed and build a ChaCha20Rng from it with SeedableRng, so the entropy comes from the caller and not from the OS. EcdhExchange holds a public key and a shared secret, and ecdh_p256_ephemeral returns Option of it. aes128_gcm_seal and aes128_gcm_open return Option and check key and nonce length first, passing associated data through a Payload struct.

```mermaid
classDiagram
RsaVerdict <|-- Valid
RsaVerdict <|-- Mismatch
RsaVerdict <|-- KeySize
EcdsaVerdict <|-- Range
EcdsaVerdict <|-- Point
```

## Tar archives
Lines: 664-794
TarFile holds a path, bytes and an executable flag. TarFailure lists the closed refusal codes: Truncated, HeaderChecksum, Number, Path, Duplicate, Type, Pax and EntryLimit. It has a code method and a Display impl that writes the code, so the failure works with format macros through the core::fmt traits.

tar_path_safe is a private function, with no pub, so only this module sees it. It requires a relative path whose components are all normal: no empty parts, dots, backslashes or NUL. pax_path parses the length-prefixed records of a pax extended header and returns Result of Option of String.

tar_files reads a ustar archive into a vector, up to max_entries. It defines three nested helper functions, field, octal and text, which borrow slices and return slices with elided lifetimes, so the returned string points into the archive and copies nothing. The main loop reads 512-byte headers, treats an all-zero block as the end, recomputes the checksum treating the checksum field as spaces, then slices the entry data with checked_add and filter to avoid overflow. A match on the type byte handles regular files, directories, pax global headers, pax path headers and GNU long names, and every other kind returns Type. A BTreeSet detects duplicates, and a pax or GNU path is checked with the same safety function as a header path. The hex function at the end writes lower-case hex by formatting each byte.

```mermaid
flowchart LR
A[Read header] --> B[Check checksum]
B --> C[Slice data]
C --> D[Match type]
D --> E[Push TarFile]
```

## Tests for crypto and codecs
Lines: 796-986
The file ends in three cfg(test) modules. Each starts with use super::star, which imports the parent module's items, including private ones, because a child module can see its parent's private names.

key_exchange_tests checks that the ephemeral exchange derives the same secret the peer derives, that the same seed gives the same result, that a different seed changes the public key, and that bad points return None. A comment ties it to a rule named EXEC-CRYPTO-2: sealed operators take entropy from the kernel, never from the program. A second test does the same for AES-GCM, rejecting a wrong aad, wrong key, wrong sizes and a forged tag.

structured_codec_tests compares gzip output to the flate2 crate byte for byte at several levels, then walks every gzip refusal code by editing a valid stream. It checks brotli limits and the RFC 8032 Ed25519 vector. The helpers tar_entry and tar_of build tar bytes by hand, and the tar tests cover truncation, bad checksums, unsafe paths, links, duplicates, the entry limit, pax paths, GNU long names and global headers. A final test checks SHA-512 against the standard vector.

## Signature tests and how the crate uses this file
Lines: 988-1079
signature_verification_tests holds a real RS256 key and signature and a real ES256 key and signature as base64 constants, plus the P-256 field prime and group order. Helper functions bytes, flip_last_bit, rsa and ec shorten each assertion. The tests show a real signature verifies, a flipped bit gives Mismatch, and malformed keys or signatures give each closed refusal code: KeySize, SignatureLength, SignatureRange, Length, Range and Point.

The rest of the crate treats this as the shared codec layer. The doc comment names the http request builder and the std operators as readers. Other files in the wire folder, such as http_wire, are defined elsewhere and are not shown in this file, so how each calls these functions is not visible here.
