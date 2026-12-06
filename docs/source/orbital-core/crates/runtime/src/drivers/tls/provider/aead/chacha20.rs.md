## What this file is for
Lines: 1-26

This file implements the ChaCha20 Poly1305 cipher for the kernel's TLS provider, for both TLS 1.3 and TLS 1.2. It is adapted from the rustls-rustcrypto project, as the header comment says. It wraps the chacha20poly1305 crate and implements the rustls cipher traits for it, so rustls can use it without knowing anything about RustCrypto.

The imports show the two sides. From RustCrypto come AeadInPlace, KeyInit and KeySizeUser, and the ChaCha20Poly1305 cipher. From rustls come AeadKey, Iv, the message encrypter and decrypter traits, the algorithm traits Tls12AeadAlgorithm and Tls13AeadAlgorithm, and the payload types. The two buffer adapters come from the parent module through super.

OVERHEAD is a constant of sixteen bytes, the size of the authentication tag. Chacha20Poly1305, with a lower-case p and a different spelling from the library type, is a unit struct that stands for the algorithm. cipher_of builds a cipher from a key with new_from_slice. It calls expect, because rustls always hands over a key of the right length, so a failure there is a bug and not a runtime condition.

## The algorithm traits
Lines: 27-74

The unit struct implements two traits. Tls13AeadAlgorithm needs an encrypter, a decrypter, a key length and an extract_keys method. The first two return a Box of a trait object: they build a Tls13Cipher and hand it back as a dyn MessageEncrypter or dyn MessageDecrypter. A boxed trait object lets rustls hold any cipher behind one type, and the box moves it to the heap with a single owner.

Tls12AeadAlgorithm has the same shape with a few differences. The IV arrives as a byte slice and is copied into an Iv with Iv::copy. The key_block_shape method describes how the key material is split: a 32 byte key, a 12 byte fixed IV and no explicit nonce. In both traits extract_keys returns an UnsupportedOperationError, because the kernel never hands its keys to QUIC or kernel TLS offload.

## The TLS 1.3 cipher
Lines: 76-119

Tls13Cipher is a tuple struct holding the cipher and the IV. It implements MessageEncrypter and MessageDecrypter. Encrypting builds a PrefixedPayload with the right capacity, appends the plaintext chunks and then the content type byte, which TLS 1.3 hides inside the encrypted data. It derives the nonce from the IV and the sequence number, builds the associated data with make_tls13_aad, and calls encrypt_in_place through an EncryptBufferAdapter. A failure maps to rustls::Error::EncryptError with map_err and the question mark operator. The result is an outbound record that always claims to be application data of protocol version TLS 1.2, which is the TLS 1.3 wire convention.

encrypted_payload_len adds one byte for the content type and sixteen for the tag. The decrypt method takes a record with lifetime a and returns a plain message with the same lifetime, so the output can borrow from the input without copying. It decrypts in place through a DecryptBufferAdapter and then strips the padding with into_tls13_unpadded_message.

```mermaid
sequenceDiagram
participant R as rustls
participant C as Tls13Cipher
participant A as EncryptBufferAdapter
R->>C: encrypt
C->>A: encrypt_in_place
A-->>C: payload with tag
C-->>R: OutboundOpaqueMessage
```

## The TLS 1.2 cipher
Lines: 121-166

Tls12Cipher has the same shape but follows the TLS 1.2 record layout. Its encrypt method does not append a content type byte, and its associated data comes from make_tls12_aad, which includes the sequence number, the content type and the version. The output keeps the original content type and version. The encrypted length is the payload plus sixteen.

Its decrypt method first rejects a record shorter than the tag, returning a DecryptError, because subtracting would otherwise underflow. It then computes the nonce and the associated data from the length minus the tag, decrypts in place, and returns into_plain_message. The explicit length check before arithmetic is the file's main guard against malformed input.

The provider module in the parent directory refers to Chacha20Poly1305 as the aead algorithm in two TLS 1.2 suites and one TLS 1.3 suite. No other file uses the private cipher structs.
