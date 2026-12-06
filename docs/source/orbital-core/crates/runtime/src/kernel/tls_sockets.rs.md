## What this file is for
Lines: 1-41
This file puts TLS on os sockets inside the kernel. The header cites rule EXEC-HTTP-7: the os/tls-upgrade operation, and the TLS argument of os/tcp-connect, run the client handshake through a TlsStream as a journaled sequence of raw os/send and os/recv asks. After that, the program's send, recv and close on the socket carry plaintext, and each becomes its own raw sequence. The host keeps only the raw socket, so it never sees plaintext.

The key design is that a socket's session is its recorded transcript: a seed, a clock, every inbound ciphertext, every write and the close. Each operation rebuilds the client from the transcript, drives the operation, and appends only the events it recorded when it ends. A dispatch step is replayed from its journal each time the host answers an ask, so changes are held in a per-pass overlay that is committed when the step ends and dropped when it parks.

The imports use a glob from the parent kernel module, plus the driver machinery, TLS session types, rustls RootCertStore and a Mutex from the base crate. TlsSockets derives Default and holds Mutex-guarded maps keyed by socket id: open sockets, parked operations, pending operations by key, overlays keyed by thread id, kept live sessions, and an atomic count of rebuilds. A test-only field is gated by cfg test.

## Session records and the overlay
Lines: 42-81
Live keeps a TlsStream together with the transcript length and consumed byte count it reflects, valid only while the transcript still matches. TlsSocket is Clone and holds host name, roots, ALPN list, a 32 byte seed, a clock value, the transcript of Recorded events and consumed. Parks holds the keys of one parked send and one parked recv. Delta holds the events and consumed bytes one pass added. Overlay holds what one pass opened, changed, closed and kept, kept per thread because owner kernels run passes on several threads at once.

These are plain structs with derive macros. Default gives empty values and Clone copies them; the transcript being plain data is what lets a replay rebuild a stream.

```mermaid
classDiagram
TlsSockets --> TlsSocket : open
TlsSockets --> Overlay : per thread
TlsSockets --> Live : kept sessions
Overlay --> Delta : deltas
```

## TlsSockets passes and bookkeeping
Lines: 83-317
begin_pass installs a fresh Overlay for the current thread and logs through tracing. end_pass removes it; only when the step completed does it commit: opened sockets are inserted, deltas are appended to transcripts, closed sockets are removed from open, parks and live, and the overlay's kept sessions are merged. A pass that parked is simply dropped, and the replay recreates the same overlay identically.

state computes the transcript length and consumed count as this pass sees them by combining the committed socket with the overlay delta. take_live hands back the kept stream only when its length and consumed count match exactly, otherwise the session is rebuilt from the transcript. keep stores an idle stream when its own transcript equals the socket's whole transcript. keep_withdrawn saves a receive abandoned at its raw ask so the replay can resume it. snapshot, contains, register, record and forget read and change the overlay when a pass is active and the committed maps otherwise. Matching on get_mut of the overlay map chooses between the two paths, and every lock guard is scoped so locks do not nest in conflicting order.

## Operations, completions and the TLS argument
Lines: 319-438
PendingTls records a parked operation: socket, TrafficOp, plaintext, an optional resumed stream and the delivered count it began from. TrafficOp is a Copy enum with Send, Recv and Close, carrying lengths in struct-like variants. TlsCompletion is a public enum: Ask asks the host for the next raw operation, Done ends with the program's outcome as a Result. TlsSpec holds server name, roots and ALPN.

fail builds an OsError with the operation name. sock_id reads an integer id from an optional Value. record builds an object Value from key and value pairs. parse_spec validates the TLS argument object: only serverName, ca and alpn are allowed, the server name must be nonempty and named by the net grant through grants.net_names_host, ca is PEM text or default web roots, and alpn is a list of nonempty names. The collect into Result stops at the first error, and let else keeps each refusal flat.

## The handshake as a driver
Lines: 440-562
Handshaken is the successful result: socket handle, stream and spec. HandshakeRun implements the Driver trait, a step machine in which resume takes an answer and returns the next step. first either asks for os/tcp-connect through DriverAsk::Os or begins with an existing socket. begin takes the spec out of its Option with take, calls TlsStream::upgrade_with, and keeps the recorded stream. event matches the TlsEvent: an Ask is passed on, Connected finishes with Handshaken, Failed prefers the host's own error, and anything else is an unexpected event error. resume first expects the tcp-connect answer, then forwards answers to the stream. The Driver trait lets the kernel run sans-I/O protocol code with the same loop as other drivers.

```mermaid
stateDiagram-v2
[*] --> Connecting
Connecting --> Handshaking : socket answered
Handshaking --> Handshaking : stream asks
Handshaking --> Connected : TlsEvent Connected
Handshaking --> Failed : TlsEvent Failed
```

## Traffic runs and advance
Lines: 564-708
TrafficRun is a second Driver over a stream for one send, recv or close, holding an Arc of the sockets, the start length and a done slot. advance is the central function: given a TlsEvent and the operation it matches the pair. An Ask becomes TlsCompletion::Ask. Sent finishes a send with the byte count. Data finishes a recv, taking up to count bytes, committing, and pushing the rest back with unread. Eof, Closed and TimedOut finish with results, Failed forgets the socket and returns the host error or a Tls error. A local closure named commit records only the events from start_len on, so appends are ordered by completion and a replay rebuilds the same session. traffic_of decodes the os arguments into a TrafficOp and the plaintext bytes.

## Kernel entry points
Lines: 710-824
The impl on RuntimeKernel begins with tls_os, the kernel's answer to an os ask: it returns an Option of Result, None meaning the host answers. Fetch goes to fetch_refusal, which checks the url's origin against the asking orbital program's egress list, or the union for an ask no orbital makes. TlsUpgrade and a tcp-connect with a TLS argument call tls_handshake; send, recv and close on a known TLS socket call tls_traffic.

tls_handshake builds the HandshakeRun, runs the shared drive function against the kernel's io, and returns an AWAITING_HOST error if the host has not answered yet. On success it registers a TlsSocket with the negotiated seed and clock, keeps the stream, and answers with the socket and the negotiated ALPN name.

```mermaid
flowchart LR
A[tls_os] -->|upgrade or connect| B[tls_handshake]
A -->|send recv close| C[tls_traffic]
A -->|fetch| D[fetch_refusal]
B --> E[HandshakeRun]
C --> F[TrafficRun]
```

## Sending and receiving through the stream
Lines: 826-1039
tls_traffic resolves credential segments, decodes the operation, claims the direction, takes the stream and starts it. If a key and a routed host ask exist and the host defers the raw read, the operation is parked as a PendingTls and the call returns Null; if the host suspended, a withdrawn recv is kept and AWAITING_HOST is returned; otherwise the answer is fed to a TrafficRun. resolve_segments fills credential segments before the plaintext is framed, so the journal holds names, the kernel asks again on replay, and the host sees only ciphertext. It uses a Cell flag set by inspect_err to notice an awaiting-host answer.

finish_traffic drives a run and keeps the stream on success. tls_claim allows one send and one recv outstanding per socket and refuses a second of the same direction unless it is the replay of the holder. tls_park and tls_unpark set the park keys. tls_stream returns a kept stream if the transcript matches, else counts a rebuild and replays the transcript through TlsClient::replay_with_alpn and wraps the result in TlsStream::established with the undelivered plaintext.

## Test hooks and tls_complete
Lines: 1041-1163
Several functions are compiled only under cfg test, such as tls_open_op_error and tls_rebuilds. begin_pass and end_pass are pub(super) forwarders so the dispatch code can bracket a step. tls_pending says whether a key names a parked operation. tls_complete is the public host entry: it removes the pending record for a key, returns None if there is none, and discards a resumed stream whose transcript moved. Otherwise it resumes the stream with the host's raw outcome through advance. An Ask completion is parked again; a Done completion unparks and keeps the session. The pattern destructuring of PendingTls in a let moves its fields out.

```mermaid
sequenceDiagram
participant H as Host
participant K as RuntimeKernel
participant S as TlsStream
H->>K: tls_complete key raw
K->>S: resume answer
S-->>K: TlsEvent
K-->>H: Ask or Done
```

## Test harness
Lines: 1165-1466
The test module builds a small world: a bare TlsSocket, a PEM certificate helper, JSON schema builders that make a Host trait with transitions for GO, CONNECTED, SENT, GOT and CLOSED, and a Wire struct that plays the host. Wire answers IoRequest values for randomness, clock, secrets and raw os operations against a FakeServer, and can defer recv. run and run_event drive an EmbeddedServer through ServerProgress until Done. Two early tests use std::thread::scope and Barrier to show that overlays on different threads do not disturb each other and that an abandoned pass commits nothing.

## What the tests prove
Lines: 1467-1990
These tests state the contracts. A connect, send, recv and close carry plaintext to the program and only ciphertext to the host, and the first raw bytes are a handshake record. A credential segment reaches the peer without the host or the journal seeing it, a user-scoped segment asks the dispatch's viewer and without one fails as denied, and a missing credential fails before any application byte. A plain socket is untouched. The same seed and clock give byte identical wire bytes. A server name no net grant names is denied before any raw ask, an untrusted certificate answers kind tls and closes the socket, and a bad TLS argument is invalid.

Several tests cover parking: a keyed recv the host defers completes in the kernel with decrypted data, a partial record asks for more raw bytes, a parked recv and a send run together, and a long recv stays parked while more sends go out with distinct sequence numbers.

```mermaid
flowchart LR
A[program send] --> B[kernel TLS]
B --> C[ciphertext]
C --> D[host socket]
B --> E[plaintext to program]
```

## Streaming, replay and how the crate uses the file
Lines: 1991-2200
The remaining tests check ALPN negotiation in both connect and upgrade answers, that several TLS operations in one replayed step each run once, that a long download keeps one session and delivers every byte in order with few rebuilds, that a deferred recv resumes its parked session and rebuilds nothing, and that a rebuilt session gives the same plaintext and wire bytes as a kept one. The last test shows OsOp::TlsUpgrade is kernel owned while the raw ops are the host's.

The rest of the kernel calls tls_os from its os dispatch, brackets each step with tls_begin_pass and tls_end_pass, and hosts call tls_complete when a deferred raw ask is answered. Those callers are defined elsewhere.
