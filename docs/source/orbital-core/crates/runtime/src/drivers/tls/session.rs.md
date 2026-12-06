## What this file is for
Lines: 1-62

This file holds the sans-I/O TLS client: bytes go in and bytes come out, with no socket and no clock of its own. The module comment lists what the handshake needs from outside, and every item is an argument: the thirty-two byte seed of the random generator, the unix time, the server name and the trust roots. The output is a pure function of those and the inbound ciphertext. Tickets and resumption are off, so no state outlives the session.

The imports pull from rustls the unbuffered client connection, the verifier traits, and the config types. The VecDeque queue comes from std, the thiserror crate supplies the Error derive, and the provider and random modules come from the sibling directory.

TlsError is an enum with three variants: Tls with a message, UnexpectedEof, and Unsupported. It derives Error from thiserror, which writes the Display text from the error attributes, and also Debug, Clone and PartialEq. A From impl turns a rustls::Error into the Tls variant, which is what lets the question mark operator convert errors automatically. FixedTime wraps a u64 and implements TimeProvider, always answering with the same moment, so certificate checks use the time the caller passed and not the system clock.

## Client configurations
Lines: 51-160

web_roots builds a RootCertStore from the webpki_roots list. client_config calls client_config_alpn with no protocol names. client_config_alpn builds a ClientConfig through a builder chain: the crypto provider and the fixed time go in first, then the protocol versions TLS 1.3 and TLS 1.2, then the roots, then no client authentication. Each builder step returns the next stage, so the compiler enforces the order of calls. It disables resumption and sets the ALPN names, then returns the config in an Arc.

roots_from_pem takes PEM text and splits it on the certificate begin marker. For each block it takes the text before the end marker, removes whitespace, decodes base64, and adds the certificate to the store, mapping each failure to a TlsError. A counter makes sure at least one certificate was found. This is for servers signed by a private authority.

EncryptOnly is a tuple struct that wraps the supported algorithms and implements ServerCertVerifier. It accepts any certificate, but it still checks the handshake signatures through the rustls verify functions. The doc comment says to use it only where a protocol mode asks for encryption without authentication. encrypt_only_config uses the dangerous builder step, a rustls name that marks the unsafe choice at the call site.

```mermaid
flowchart LR
A[web_roots] --> B[client_config]
C[roots_from_pem] --> B
B --> D[client_config_alpn]
E[encrypt_only_config] --> F[EncryptOnly]
```

## Poll, Recorded and the TlsClient struct
Lines: 162-204

Recorded is an enum of what happened to the session, in order: Inbound bytes, Write bytes, Close, and Eof. Replaying them into a fresh session reproduces its output bytes. Poll is an enum of what the session needs next: Transmit ciphertext, Plaintext from the peer, NeedInbound, Idle and Closed.

TlsClient holds the rustls connection, an optional generator, the inbound buffer, an encoded buffer, a queue of pending writes, several flags, and an optional record of events. The peer_closed flag exists because rustls reports a close notify only once, and a live session and one rebuilt from a transcript must answer alike. A private Step enum has two variants, Return with a Poll and Continue, which tell the poll loop whether to stop.

## Constructors and inputs
Lines: 206-294

new and new_with_alpn build a config and call with_config. with_config parses the server name with ServerName::try_from and creates the generator with drbg. It then builds the connection inside an inner block that holds a random::Scope guard, so the generator is installed while rustls builds the connection and is given back when the block ends. The scope borrows rng mutably, so the struct can be built only after the borrow is over.

alpn_protocol returns the negotiated protocol, copying the slice into a Vec through a path expression used as a function. recording consumes self and returns it with a record list switched on, a builder style call. feed, feed_eof, write and close each append to the record if one exists and then update state: they add inbound bytes, mark end of input, queue a write, or request a close. The if let on a mutable reference to an Option is how the code records only when recording was turned on.

## poll and advance
Lines: 296-417

poll loops until advance returns a Step that carries a Poll. advance does one step of the connection. It destructures self into its fields with a pattern, which lets the code borrow several fields mutably at once. It enters a random Scope, asks rustls to process the inbound records, and matches on the connection state.

For EncodeTlsData it encodes into a buffer and grows the buffer when rustls reports an insufficient size, then continues. For TransmitTlsData it hands out the encoded bytes with std::mem::take. For a blocked handshake it reports NeedInbound, or an UnexpectedEof error when input has ended. For WriteTraffic it encrypts the next queued write, or reports Closed, or queues a close notify, or reports Idle. For ReadTraffic it collects the plaintext of each record. Closed states set peer_closed. Any other state is an Unsupported error. At the end it drains the consumed bytes from the inbound buffer.

```mermaid
stateDiagram-v2
[*] --> Handshake
Handshake --> Transmit : encode and send
Transmit --> Handshake : done
Handshake --> NeedInbound : blocked
Handshake --> Traffic : established
Traffic --> Closed : close notify
```

## Alerts, replay and how the crate uses the file
Lines: 419-490

take_alert collects the bytes rustls still owes the peer after a fatal error, by calling advance until it errors or returns something other than a transmit. replay rebuilds a session from its transcript and returns the client and the ciphertext it sent. replay_with_alpn does the work: it builds a recording client, settles the handshake, and feeds each recorded event back in, settling after each. settle polls until the session needs input, collecting transmitted and plaintext bytes. Replayed is a public struct with the client, the sent bytes and the plaintext.

Because the seed, time and events fully determine the bytes, replay gives the same output as the original run. The stream module, which re-exports TlsClient and Poll through the tls module root, builds on this file to run TLS over the kernel's journaled network asks.
