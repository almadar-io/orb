## What this file is for
Lines: 1-23

This file provides the key exchange groups of the kernel's TLS provider: X25519 and secp256r1. A key exchange lets the client and server derive a shared secret over an open connection. rustls asks the provider for each group through the SupportedKxGroup and ActiveKeyExchange traits. The header says the code is adapted from the rustls-rustcrypto project.

The imports bring the rustls traits and the NamedGroup enum, and with_rng from the sibling random module. That last import matters: all randomness in the kernel's TLS comes from the session's seeded generator, so each key exchange draws from it and never from the operating system.

no_randomness is a small function that returns the rustls error FailedToGetRandomBytes. It gives one name to the error used when no generator is installed.

## The X25519 group
Lines: 16-60

X25519 is a unit struct that derives Debug. X25519Exchange holds a StaticSecret and the matching PublicKey from the x25519_dalek crate. The SupportedKxGroup impl reports the group name, and its start method creates a thirty-two byte seed, fills it by calling with_rng with a closure, and maps any failure to no_randomness with the question mark operator. with_rng takes an FnOnce closure, a function that may be called once and may take ownership of what it captures. It then derives the secret and the public key and returns the exchange boxed as a dyn ActiveKeyExchange.

The ActiveKeyExchange impl completes the exchange. complete takes the box by value, so the secret is used once and then dropped. It converts the peer bytes into a thirty-two byte array with try_into and rejects a wrong length as an invalid key share. It computes the Diffie Hellman result and refuses one that was not contributory, which blocks the low-order point attack where a peer sends a weak key. pub_key returns the public bytes, and group returns the name.

## The secp256r1 group
Lines: 62-102

SecP256R1 follows the same pattern with the p256 crate. Its exchange struct holds an EphemeralSecret and the public key in SEC1 bytes as a Box of a byte slice. start draws the secret directly with EphemeralSecret::random using the seeded generator, which the closure receives as a mutable reference.

complete parses the peer's SEC1 bytes, mapping a parse failure to an invalid key share, and computes the shared secret from the raw secret bytes. pub_key and group return the stored values. Because both groups implement the same two traits, rustls can treat them alike, which is the point of a trait.

```mermaid
sequenceDiagram
participant R as rustls
participant G as SupportedKxGroup
participant E as ActiveKeyExchange
R->>G: start
G-->>R: boxed exchange
R->>E: complete with peer key
E-->>R: SharedSecret
```

## The group list and its use
Lines: 104-104

ALL_KX_GROUPS is a public constant slice of references to trait objects, holding X25519 first and then SecP256R1. A slice of references to unit structs in a const is built at compile time. The kx_groups function in the parent provider module copies it into a Vec with to_vec and gives it to the CryptoProvider. The two exchange structs stay private to this file.
