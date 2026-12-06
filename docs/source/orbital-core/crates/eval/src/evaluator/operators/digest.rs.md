## What this file is for
Lines: 1-102
This file holds the encoding, digest, compression and cryptography operators of the evaluator: URI components, base64, SHA hashes, HMAC, PBKDF2, scrypt, gzip, brotli, tar, signing and verifying, and AES-GCM. The header says every byte-level step is delegated to the codec module of orbital_core_base, so this file only adapts values to and from those functions. It lives in the operators module of the eval crate.

The imports show two ideas. A cfg attribute loads the std prelude only when the std feature is off. Then use declarations bring in the macros, the parent module, the codec module and SegmentEncode from the base crate's os module.

encode_digest maps an encoding name to a string, hex or base64, with a match that returns Option, so an unknown encoding is None. digest_text turns that None into an InvalidArgument error with ok_or_else, while digest_or_null turns it into Value::Null with map_or. The same distinction runs through the whole file: some operators refuse bad input with an error, others answer null so a program can route the failure.

string_of reads a Value as text and copies it into a String, using the question mark operator to forward the type error. The URI and base64 operators are unit structs implementing StrictOperator, whose apply receives already evaluated argument references. They check arity with the require_arity macro and call codec functions. decode_base64_text chains base64 decoding and UTF-8 decoding and uses map_err to turn the UTF-8 error into a string. Base64DecodeOp answers null on failure and Base64ValidOp answers a boolean, and the URI decode and valid operators follow the same pattern.

```mermaid
flowchart LR
A[string of] --> B[URI operators]
A --> C[base64 operators]
D[encode digest] --> E[digest text]
D --> F[digest or null]
```

## Hashing and credential operators
Lines: 103-250
HashShaOp uses the owning_operator macro and the OwningOperator trait, whose apply_owned receives a mutable slice so the message can be moved out with mem::take. It takes the bit count, the message, the encoding and an optional input kind. A local const OP names the operator once for error messages. message_bytes picks the data: text hashes the UTF-8 of a string, bytes decodes base64 once. The bit count is compared as a float against 256, 512, 384 and 1 and each calls the matching codec function, with any other count answering null.

HashMd5Op hashes decoded bytes. HashScryptOp and HashPbkdf2Op take a credential name rather than a password. ctx.secret looks the value up in the binding context, where the kernel placed it, so the secret never becomes program data. A null result when no credential is held lets the program route the failure. In HashPbkdf2Op a closure named count wraps whole_in and a tuple let else gathers four optional values at once, returning Null if any is missing.

HashMd5CredentialOp appends a suffix to the credential value before hashing, the first step of a Postgres login. CredentialByteLengthOp measures the credential, optionally after a segment encoding chosen by SegmentEncode::from_name, whose NAMES list is joined into the error message.

## Helpers, options and compression
Lines: 251-470
bytes_of reads a bytes operand and returns None for non canonical base64, and message_bytes and whole_in follow. codec_options validates an optional options object: a result key must be a boolean and any key not in the allowed list makes the whole call answer null. codec_setting reads an integer option with a default and a range. codec_answer builds either a plain bytes value or, when the option result is true, an object with ok, data, crc and code. The code builds that object by turning an array of pairs into an iterator and collecting it into a map, a common Rust way to build maps.

compress and decompress share logic between gzip and brotli, chosen by comparing the operator name. Gzip level and brotli quality and window are clamped by codec_setting. The gzip CRC is read from the trailer with try_into on a slice, which converts it into a fixed size array, and expect states that the trailer must exist. decompress requires an explicit maximum output size, so there is no implicit limit.

Four functions are defined twice under cfg(feature = std) and cfg(not(feature = std)). With std, they call the codec; without it, brotli returns an InvalidArgument error saying brotli is unavailable on a bare-metal host. This is conditional compilation choosing between two bodies with the same signature.

```mermaid
flowchart LR
A[compress] --> B[codec options]
A --> C[codec setting]
A --> D[codec answer]
E[decompress] --> B
E --> D
```

## Archives and message authentication
Lines: 471-619
GzipCompressOp, GzipDecompressOp, BrotliCompressOp and BrotliDecompressOp are thin StrictOperator wrappers that call compress or decompress with their name. TarEntriesOp reads the regular files of a ustar archive and builds an array of objects with path, data and executable. With the result option it returns ok, entries and code, otherwise the failure becomes null.

credential_of returns Option of a borrowed str with the lifetime a tying it to the binding context. require_at_most is a generic function over a slice of any element type T, so it works for both owned and borrowed argument lists.

HmacShaOp is the longest operator here. A key form of credential or bytes decides where the key comes from. The credential form can prepend a literal prefix to the secret, which is how a signing chain such as AWS SigV4 begins, and the bytes form refuses a prefix. It computes the MAC with the codec function for the chosen bit count, returning null for other counts, and encodes with digest_text.

## Signing, encryption and verification
Lines: 620-900
EcdsaP256SignOp, EcdsaP384SignOp and Ed25519SignOp read a private key from a credential and return null if it is missing or malformed. Ed25519SignOp converts the decoded bytes into a fixed array of 32 bytes with try_from. RsaSignOp and RsaPssSignOp call ctx.sealed, passing the operator name, the inputs and a closure that receives a seed. The seed comes from the kernel's sealed entropy stream, so the journal records the result and a replay returns the same value. EcdhP256EphemeralOp does the same to generate an ephemeral key inside the operator and return public and shared byte values.

gcm is a shared function for AES-128-GCM seal and open, with a boolean choosing the direction. The verify operators RsaVerifyOp, EcdsaP256VerifyOp, RsaPssVerifyOp, EcdsaP384VerifyOp and Ed25519VerifyOp decode their operands and return a verdict string, using as_str on a codec verdict type. A non canonical base64 operand answers invalid, and Ed25519VerifyOp answers length when the key is not 32 bytes or the signature not 64, using array try_from, and valid or mismatch otherwise.

The tests module starts at line 850 with helpers eval, pbkdf2_hex and sha256 and the first SHA-256 test constant.

```mermaid
sequenceDiagram
participant Op as RsaSignOp
participant C as BindingContext
participant K as codec
Op->>C: secret for name
C-->>Op: PEM key
Op->>C: sealed with closure
C->>K: sign with seed
K-->>Op: signature bytes
```

## Tests for hashing and compression
Lines: 901-1204
The first tests check SHA-256 with the bytes input, the control text reading and the refusals for wrong kinds. Constants hold command line produced gzip and brotli vectors. compression_cases is a helper that takes the algorithm name and runs the same checks for both formats: round trip, reading the vector, empty input, a size limit, corrupt and non compressed data, a bad maximum, and refusal of a missing limit. Separate tests check that the two formats do not read each other and that structured results keep failure codes such as output-limit.

The PBKDF2 tests use RFC vectors, then check bad iteration counts and lengths answer null and that an evaluation holding no credential never derives from the name. Tests for md5-credential and byte-length check UTF-8 byte counts and the base64, uri and form encodings.

## Verification and HMAC tests
Lines: 1205-1470
Long constants hold an RSA public key, signatures, EC coordinates and PEM private keys. Helper functions build contexts: held makes a context with a secret and a sealed output source, seeded builds a SealedOutputs value from a closure with a fixed seed, direct calls CredentialByteLengthOp.evaluate directly, and eval_in evaluates in a given context.

The tests check the verdict codes for rsa/verify and ecdsa/p256-verify, refusal of non canonical base64 and null operands, and the hmac/sha credential and bytes forms, including that a held credential named like the key text is never read by the bytes form. They check the RFC 4231 vectors, the AWS style prefix chain, and error cases for a bad key form or a prefix with a bytes key. The ECDSA test matches an RFC 6979 vector.

## Sealed operators, AES-GCM and proof tests
Lines: 1471-1644
Further tests check that rsa/sign is deterministic and matches OpenSSL, needs a sealed entropy source, and answers null for a wrong key type. The ecdh test checks that one seed gives one ephemeral key and another seed gives another. The AES-GCM test matches a NIST vector, refuses a forged tag and a changed associated data, and refuses short keys and nonces.

The remaining tests confirm that bytes values are accepted wherever base64 text is, that gzip results carry an integer CRC and bytes data, and then a group named for gap codes 108 to 112. Those tests pin SHA-384 and SHA-1, HMAC vectors at every bit count in both key forms, ECDSA P-384 verification, Ed25519 verification against an RFC 8032 vector, and RSA-PSS verification, plus a control showing that rsa/verify accepts only PKCS#1 version 1.5.

The registry that maps operator names such as hash/sha and hmac/sha to these structs is defined elsewhere in the operators module, and the codec functions are defined in orbital_core_base.
