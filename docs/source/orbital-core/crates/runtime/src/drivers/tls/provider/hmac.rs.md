## What this file is for
Lines: 1-10

This file supplies the HMAC functions that the kernel's TLS provider needs for key derivation. HMAC is a keyed hash, and TLS uses it in its pseudo-random function for version 1.2 and in HKDF for version 1.3. rustls asks a provider through the Hmac and Key traits, and this file answers them with the hmac and sha2 crates. The header says the code is adapted from the rustls-rustcrypto project.

The imports are the Mac trait from the hmac crate, the rustls Hmac, Key and Tag items, and Digest, Sha256 and Sha384 from sha2.

## The hmac_alg macro
Lines: 11-47

The macro hmac_alg takes four fragments: a constant name, two struct identifiers and a hash type. It defines a unit struct for the algorithm and a tuple struct that holds a ready keyed hmac::Hmac of that hash type.

The unit struct implements the rustls Hmac trait. with_key builds the keyed state from a byte slice using new_from_slice and boxes it as a dyn Key. The code calls expect with the message that HMAC accepts a key of any length. That is true by definition of HMAC, so the failure case cannot happen, and expect documents that. hash_output_len reads the digest size from the Digest trait.

The key struct implements the rustls Key trait. sign_concat takes three inputs: a first slice, a slice of slices for the middle, and a last slice. It clones the keyed state, which leaves the stored key untouched for the next call, then feeds the parts in order and finalizes. The finalize call returns an output that is turned into bytes and wrapped in a Tag. The loop over the middle parts avoids building one large concatenated buffer. tag_len gives the output size.

The macro ends with a public const that is a reference to the unit struct as a dyn Hmac.

```mermaid
flowchart LR
A[hmac_alg macro] --> B[HmacSha256]
A --> C[HmacSha384]
B --> D[HmacSha256Key]
C --> E[HmacSha384Key]
```

## The two invocations and their use
Lines: 49-50

The macro is invoked twice: SHA256 with HmacSha256 and HmacSha256Key over the Sha256 type, and SHA384 with the Sha384 types. The provider module in the parent directory uses hmac::SHA256 and hmac::SHA384 twice each. It passes them to PrfUsingHmac for the TLS 1.2 pseudo-random function and to HkdfUsingHmac for the TLS 1.3 key schedule. The unit structs and key structs stay private to this file.
