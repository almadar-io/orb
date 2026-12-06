## What this file is for
Lines: 1-30

This file builds a rustls CryptoProvider over the RustCrypto crates. The header comments say it is adapted from the rustls-rustcrypto project under an MIT or Apache license, with notices in a third-party file at the orbital-core root. The module comment states two design points. Randomness comes from the session's seeded generator, so there is no ambient entropy. And there is no signing key, because the kernel is only ever a TLS client.

The file declares the private submodules aead, hash, hmac, kx and verify, and the public submodule random. Then it imports a long list of rustls types: CipherSuiteCommon, CryptoProvider, KeyExchangeAlgorithm, KeyProvider, SupportedKxGroup, the suite types for TLS 1.2 and 1.3, and the PRF and HKDF helpers.

## ClientOnly and the signature schemes
Lines: 30-56

ClientOnly is a unit struct that derives Debug and implements the rustls KeyProvider trait. A trait is a set of methods a type promises to have. Its only method, load_private_key, always returns an error saying the provider is client only and holds no private keys. The kernel never presents a certificate of its own, so refusing here is the safe default. The return type uses Arc of a dyn SigningKey, a shared trait object.

Two constants, TLS12_ECDSA_SCHEMES and TLS12_RSA_SCHEMES, list the signature schemes for TLS 1.2 suites as fixed-size arrays. The array length is part of the type, so the type of the first is an array of two schemes and the second is an array of six.

## The tls12_suite macro and the TLS 1.3 suites
Lines: 58-157

tls12_suite is a macro_rules macro. It takes six fragments: an identifier name, a suite identifier, and four expressions. It expands to a const of type SupportedCipherSuite built from a Tls12CipherSuite struct. A declarative macro matches its input against a pattern and pastes the pieces into a template, so six nearly identical definitions are written once.

Each suite names its hash provider, confidentiality limit, key exchange algorithm ECDHE, signature schemes, AEAD algorithm and PRF provider. Six invocations then define the ECDSA and RSA suites with AES 128 GCM, AES 256 GCM and ChaCha20 Poly1305. The aead, hash and hmac submodules supply the pieces.

The three TLS 1.3 suites are written out as public consts. Each uses a Tls13CipherSuite with an HkdfUsingHmac provider and an AEAD algorithm. The quic field is None, since the kernel does not use QUIC. They are constants referencing static data, so no allocation happens at startup.

```mermaid
flowchart LR
A[tls12_suite macro] --> B[6 TLS 1.2 suites]
C[TLS 1.3 consts] --> D[3 TLS 1.3 suites]
B --> E[cipher_suites]
D --> E
E --> F[provider]
```

## The provider function
Lines: 159-185

cipher_suites returns a Vec of all nine suites, with the TLS 1.3 suites first so they are preferred. kx_groups returns a Vec of static trait object references for the key exchange groups, copied from the ALL_KX_GROUPS slice in the kx module with to_vec.

provider builds the CryptoProvider struct. It fills the cipher suites, the key exchange groups, the signature verification algorithms from the verify module, a secure random source, and the ClientOnly key provider. The secure random field points at the SeededRandom type in the random module, which is how determinism enters. Each of these is a reference with a static lifetime to a unit-like value.

The whole file exists to give the session module a CryptoProvider to hand to rustls. How the session uses it is defined in session.rs, and the stream module sits on top of that.
