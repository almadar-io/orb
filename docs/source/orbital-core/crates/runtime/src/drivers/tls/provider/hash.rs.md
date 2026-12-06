## What this file is for
Lines: 1-9

This file gives the kernel's TLS provider its hash functions. rustls does not hash anything itself. It asks a provider through the Hash and Context traits, and this file answers with SHA 256 and SHA 384 from the sha2 crate. The header notes that the code is adapted from the rustls-rustcrypto project under an MIT or Apache license.

The imports name the rustls hash traits and types: Context, Hash, HashAlgorithm and Output. From sha2 they bring Digest, Sha256 and Sha384. The cfg attribute at the top imports the std prelude when the std feature is off.

## The sha macro
Lines: 10-53

A macro_rules macro called sha takes five fragments: a constant name, two struct identifiers, a type, and an expression for the algorithm. It defines a unit struct that stands for the hash and a tuple struct that wraps a running hash state of the given type. Because the macro is written once and used twice, the SHA 256 and SHA 384 code cannot drift apart.

The unit struct implements the rustls Hash trait. start creates a fresh context and returns it as a Box of a dyn Context, a trait object, so rustls can hold either hash behind one type. hash computes a one-shot digest and wraps it in an Output. output_len asks the Digest trait for the output size with a fully qualified path, written as the type cast to Digest. algorithm returns the HashAlgorithm expression given to the macro.

The context struct implements Context. update feeds more data into the running state. finish takes the box by value, written as self of type Box of Self, and consumes the state to produce the digest. Consuming self means the state cannot be used after finishing. fork returns a boxed clone of the running state and fork_finish clones the state and finalizes the clone, which lets TLS read a transcript hash without stopping the transcript.

The last line of the macro defines a public const that is a reference to the unit struct as a dyn Hash. A reference to a zero sized value in a const is a static reference, so no allocation happens.

```mermaid
classDiagram
Hash <|-- Sha256Hash
Hash <|-- Sha384Hash
Context <|-- Sha256Context
Context <|-- Sha384Context
Hash --> Context : start
```

## The two invocations and their use
Lines: 55-68

The macro is invoked for SHA256 with the Sha256 type and HashAlgorithm::SHA256, and for SHA384 with the Sha384 type and HashAlgorithm::SHA384. This produces two public constants named SHA256 and SHA384.

The provider module of the TLS directory refers to them as hash::SHA256 and hash::SHA384 in every cipher suite's hash provider field. The structs themselves are private to this file, and only the two constants are visible to the rest of the TLS code.
