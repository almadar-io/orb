## The JwtAlg enum
Lines: 1-9
This tiny file names the JWT signing algorithms the kernel supports. It sits in the security module of the base crate and has no imports, because it refers to serde through full paths.

JwtAlg is an enum with two variants, Rs256 and Es256. It derives Debug, Clone, Copy, PartialEq, Eq, Serialize and Deserialize. Because it is Copy and has no data, it behaves like a small integer: passing it around never moves ownership. Each variant has a serde rename attribute so the Rust names follow Rust style while the wire text is the standard RS256 or ES256.

```mermaid
classDiagram
JwtAlg <|-- Rs256
JwtAlg <|-- Es256
```

## Parsing, naming and how the crate uses it
Lines: 10-26
The impl block has two methods. parse takes a name and returns Option<Self>, using match on string literals with a catch-all arm that returns None, so an unknown algorithm is absent instead of an error. name takes self by value (allowed because it is Copy) and returns a &'static str, a string slice that lives for the whole program.

The two methods mirror each other, so the text form and the enum stay in step. Code elsewhere in the crate that signs or verifies tokens, such as the credential and secrets modules, uses this enum to pick the algorithm. Those callers are defined outside this file.
