## What this file is for
Lines: 1-25

This file implements AES GCM, the other authenticated cipher of the kernel's TLS provider, for both TLS 1.3 and TLS 1.2 and for two key sizes. Instead of writing the code four times, it writes it once in a macro and invokes the macro twice. The header notes that the code is adapted from the rustls-rustcrypto project.

The imports are close to the ChaCha20 file: AeadCore, AeadInPlace, KeyInit and KeySizeUser from RustCrypto, plus Unsigned from the generic_array type numbers, and the rustls cipher traits and payload types. The two buffer adapters come from the parent module.

Three constants describe the record layout. TLS12_EXPLICIT_NONCE_LEN is eight, TAG_LEN is sixteen, and TLS12_OVERHEAD is their sum, computed in a const expression at compile time. key_of is a generic function with a type parameter A bounded by KeyInit. It builds any cipher from the key bytes and uses expect, since rustls guarantees the key length.

## The gcm macro and the TLS 1.3 half
Lines: 26-95

The gcm macro takes six fragments: five identifiers and one type, the AEAD cipher. A macro_rules macro pastes these into a template, so one definition yields a whole family of items. The identifier fragments name a public TLS 1.3 algorithm struct, its cipher struct, a TLS 1.2 algorithm struct, and its encrypter and decrypter structs.

The first half defines a unit struct and implements Tls13AeadAlgorithm for it. The encrypter and decrypter build the cipher struct with key_of using the type fragment, and key_len reads the key size from the KeySizeUser trait with a fully qualified path. Then the cipher struct holds the AEAD and an IV, and implements MessageEncrypter and MessageDecrypter. Encryption appends the plaintext and the content type, builds a nonce from the IV and sequence number, and encrypts in place through an EncryptBufferAdapter. Decryption mirrors that and strips the padding. The payload length adds one byte plus the tag.

## The TLS 1.2 half
Lines: 97-200

For TLS 1.2 the macro defines a second unit struct that implements Tls12AeadAlgorithm. Its encrypter joins the four byte write IV and the eight byte explicit part into a twelve byte array with copy_from_slice on two sub-slices. Its decrypter keeps only the four byte fixed part. key_block_shape reports the key length, a fixed IV of four bytes, and the explicit nonce length.

The encrypter struct holds the AEAD and a twelve byte IV. Its encrypt method writes the explicit nonce first, then the plaintext, and encrypts only the part after the nonce using encrypt_in_place_detached, which returns the tag separately. The tag is then appended. This differs from TLS 1.3, where the tag is added by the in-place call itself.

The decrypter struct holds the AEAD and the four fixed bytes. It first rejects a record shorter than the overhead, because slicing would otherwise go out of range. It rebuilds the nonce from the fixed part and the explicit bytes at the front of the payload, splits the body into message and tag with split_at_mut, and decrypts in detached mode. split_at_mut returns two non-overlapping mutable slices, which is how Rust allows two mutable views of one buffer. Then rotate_left moves the explicit nonce to the end and truncate drops it with the tag, leaving the plaintext.

```mermaid
flowchart LR
A[gcm macro] --> B[Tls13 algorithm]
A --> C[Tls12 algorithm]
B --> D[cipher struct]
C --> E[encrypter]
C --> F[decrypter]
```

## The two invocations
Lines: 202-219

The macro is invoked twice. The first call defines Tls13Aes128Gcm, Tls12Aes128Gcm and their helper structs, with aes_gcm::Aes128Gcm as the cipher type. The second defines the 256 bit family with aes_gcm::Aes256Gcm. Since the macro is expanded in the same module, the generated structs are private except for the two algorithm structs per call, which are public.

The provider module in the parent directory names these four public types when it builds the TLS 1.2 and TLS 1.3 cipher suites for AES 128 and AES 256 GCM. The expansion happens at compile time, so there is no runtime cost for the sharing.
