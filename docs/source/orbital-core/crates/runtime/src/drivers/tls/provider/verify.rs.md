## What this file is for
Lines: 1-12

This file supplies the signature verification algorithms that the kernel's TLS client uses to check a server certificate and handshake signatures. rustls asks for them through the SignatureVerificationAlgorithm trait and the WebPkiSupportedAlgorithms table, and this file builds both from RustCrypto crates: p256, p384, rsa and sha2. The header says the code is adapted from the rustls-rustcrypto project.

The imports are the rustls pki_types items, which are AlgorithmIdentifier, InvalidSignature and SignatureVerificationAlgorithm, together with the alg_id constants, the SignatureScheme enum, and the Digest trait with the three SHA 2 hashes.

## The ecdsa macro
Lines: 13-78

The ecdsa macro takes six fragments: a constant name, a struct name, two algorithm identifiers, a curve crate name and a hash type. It defines a unit struct deriving Debug and implements SignatureVerificationAlgorithm for it. The two id methods return the public key and signature algorithm identifiers given to the macro.

verify_signature is the real work. It parses the DER signature, parses the public key from SEC1 bytes, hashes the message with the chosen hash, and verifies the prehash. Each step maps its own error to InvalidSignature, using map_err and the question mark operator, so a caller sees one error for every kind of failure. The curve is passed as an identifier, so the same text works for the p256 and p384 crates, and a use declaration inside the method brings the PrehashVerifier trait into scope.

The macro ends with a private const that is a reference to the unit struct as a trait object. Four invocations cover the combinations of the P 256 and P 384 curves with SHA 256 and SHA 384.

## The rsa_alg macro
Lines: 80-156

The rsa_alg macro has the same shape with five fragments: the constant, the struct, the signature algorithm identifier, a verifying key type and a signature type. The public key algorithm is always RSA encryption. verify_signature parses a PKCS 1 DER public key, converts the signature bytes with try_from, builds the verifying key with new, and calls verify from the Verifier trait.

Six invocations cover RSA PKCS 1 version 1.5 and RSA PSS, each with SHA 256, SHA 384 and SHA 512. The macro parameter takes types, such as a verifying key generic over a hash, so one template handles both signature styles.

```mermaid
flowchart LR
A[ecdsa macro] --> C[4 ECDSA algorithms]
B[rsa_alg macro] --> D[6 RSA algorithms]
C --> E[ALGORITHMS]
D --> E
```

## The ALGORITHMS table
Lines: 158-187

ALGORITHMS is a public static of type WebPkiSupportedAlgorithms. Its all field lists all ten algorithms as a static slice of trait object references. Its mapping field links each SignatureScheme to the algorithms that may verify it, as a slice of pairs. For example, the ECDSA NISTP384 SHA384 scheme maps to the P 384 SHA 384 algorithm first and the P 256 SHA 384 one second, since the scheme does not pin down the curve of a certificate key in every case. The RSA schemes map one to one.

The provider function in the parent module sets signature_verification_algorithms to this table. rustls and its webpki code then use it for every certificate check. The individual structs are private, so only ALGORITHMS is the file's public surface.
