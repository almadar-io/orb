## What this file is for
Lines: 1-12

This is the module root of the kernel's TLS support. The comment says it provides a rustls CryptoProvider built over the RustCrypto primitives, plus a sans-I/O client stream that works over the host's raw tcp bytes. A session is a pure function of three inputs: a seed, the time, and the inbound ciphertext. The seed comes from a journaled Random ask, the time from the journaled clock, and no session is ever resumed. That makes a TLS session replayable from the journal.

The first lines use a cfg attribute to import the std prelude when the std feature is off. Then three pub mod lines declare the submodules provider, session and stream. A mod declaration makes the compiler load the file of the same name, and pub makes the module visible to code outside the crate path.

The last two lines are re-exports. pub use lifts Poll, TlsClient and TlsError from the session module, and TlsEvent and TlsStream from the stream module, up to the tls module itself. Callers can then write the short path and not know which file holds the type. This is an example of modules and visibility working together: the file layout stays private to the design while the public surface is flat.

```mermaid
flowchart LR
A[tls] --> B[provider]
A --> C[session]
A --> D[stream]
C -->|re-export| A
D -->|re-export| A
```

## How the crate uses it
Lines: 12-12

The driver code of the runtime reaches TLS through these re-exports. The stream module builds a TlsStream over the session module's TlsClient, and the provider module supplies the crypto that rustls uses. Those files are covered on their own, and this file only wires them together.
