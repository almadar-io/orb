## What this file is for
Lines: 1-80

This file is the TLS byte stream that runs over a socket the program has already connected. It sits above the session module in the TLS directory and below the protocol drivers. It is a step machine on the shared Driver contract from the driver module: every call returns a TlsEvent, and when the event is an Ask, the host's answer is passed back through TlsStream::resume.

Upgrading a connected socket first asks for the journaled Random seed and the journaled clock. The handshake then moves ciphertext through the os send and os recv operations. A wrapper driver forwards answers to the stream while is_waiting is true and handles them itself otherwise.

RECV_BYTES is a constant of 16384 as an f64, the size of each receive ask. TlsEvent is a public enum of the outcomes: Ask with a DriverAsk, Connected, Sent, Data with bytes, Eof, Closed, TimedOut with an OsError, and Failed with a message. Two private enums, Awaiting and Goal, are small Copy enums that record which ask is outstanding and what the stream is trying to achieve. Both derive PartialEq so they can be compared with the equals operator.

TlsStream holds the host name, optional roots, ALPN names, the socket as a Value, the seed, an optional TlsClient, the awaiting and goal state, an inbox of plaintext, and flags. os_ask is a helper that builds an Os ask event with no key.

```mermaid
stateDiagram-v2
[*] --> Seed
Seed --> Clock : seed answered
Clock --> Handshake : client built
Handshake --> Idle : Connected
Idle --> Idle : send recv
Idle --> Closed : close
```

## Constructors and accessors
Lines: 82-224

upgrade builds a stream in the Seed state with no client yet and returns it with the first event, a Random ask for thirty-two bytes. Returning a tuple of the value and its first event is how a sans-I/O machine starts. upgrade_with calls upgrade and then overrides the roots and the ALPN names. recorded and surviving_timeouts consume self and return it with a flag set, a builder style.

established rebuilds a stream whose handshake is already done from a replayed session. It skips the plaintext the caller already took by computing a start offset with saturating_sub, which stops at zero and never underflows, and slices the plaintext from there with to_vec. A long list of small accessors follows: sock, seed, now_secs, transcript, alpn_protocol, eof_seen, undelivered, host_error and host. Several use Option::as_ref with and_then and a method path such as TlsClient::transcript, so the call needs no closure.

is_waiting says whether an ask is outstanding. unread pushes bytes back to the front of the inbox with splice on an empty range. withdraw_recv takes back a receive whose only effect so far is an outstanding raw receive ask, and returns a bool saying whether it did.

## send, recv and close
Lines: 226-271

Each of these three methods first refuses to start when another ask is outstanding, returning a Failed event. This protects the one-ask-at-a-time rule of the driver contract. send and close also require a connected client, found with a let-else. The let-else form binds a pattern or runs an else block that must diverge.

send writes the plaintext into the client, sets the goal to Send and calls pump. recv returns any plaintext already in the inbox right away, using std::mem::take to hand out the vector and leave an empty one. Otherwise it sets the goal to Recv and pumps. close asks the client for a close notify, sets the goal to Close and pumps.

## resume and received
Lines: 273-353

resume answers the outstanding ask. It first takes the awaiting value out of the Option, and if none is outstanding it returns a Failed event. Then it matches the pair of awaiting state and answer. A tuple match lets each combination have its own arm, and guard clauses add extra conditions.

The Seed arm converts the answer bytes into a fixed array of thirty-two with try_from, stores the seed, and asks for the clock. The Clock arm takes the roots out, converts milliseconds to seconds, builds the TlsClient with new_with_alpn, optionally turns on recording, and starts pumping. The Alert and Close arms finish a close. A Send answer pumps again, and a Recv answer goes to received. A receive timeout that the stream survives becomes TimedOut, and other send or receive errors are kept as host_error and failed. Anything else is an unexpected answer.

received checks that the reply is an object, reads its data field as bytes and feeds the client, and notes eof when the reply says so. The error cases all call fail with a message.

```mermaid
sequenceDiagram
participant W as Wrapper
participant S as TlsStream
participant H as Host
W->>S: send
S-->>W: Ask os send
W->>H: os send
H-->>W: answer
W->>S: resume
S-->>W: Sent
```

## pump, close_socket and fail
Lines: 355-462

pump is the loop that turns the client's Poll results into events. It polls the client and matches the pair of the poll and the stream's goal. A Transmit always becomes an os send ask with the socket and the bytes. Plaintext is returned as Data when the goal is a receive and stored in the inbox otherwise. An Idle client with a handshake goal means Connected, and with a send goal means Sent. NeedInbound, or Idle when waiting for input, becomes an os recv ask. A Closed client ends a receive with Eof or fails otherwise. If the peer ended the stream without a close notify while a receive waits, it fails.

close_socket sets the goal to Idle, stores the outcome, and asks the host to close the socket, so the outcome event is returned after the close is answered. fail does the same for errors, but first asks the client for any alert bytes it owes the peer through take_alert and sends them before closing. A stream with a Null socket skips the socket work.

The last part of the file implements Driver for TlsStream. Its resume calls the inherent method with the same name, the call being written with the type name to pick the inherent one, and maps each TlsEvent to a DriverStep. Connected, Sent, Eof and Closed finish with null, Data finishes with bytes, and the error events finish with an Err.

## The test server and host
Lines: 464-692

The test module is crate-visible, so other TLS tests can reuse its helpers. It embeds a test certificate and key with include_bytes, and builds a root store from the certificate. TestKey, TestSigner and TestKeys implement the rustls signing traits over a p256 key, so a fake server can sign its handshake. A time provider called At fixes the server clock.

FakeServer wraps an UnbufferedServerConnection with its own seeded generator and buffers. Its receive method mirrors the client's advance loop: it feeds in ciphertext, matches each connection state, and replies pong when it has read ping. Builder methods answering and closing change the answer and make it close after replying. app_received and take let a test read what the server saw and drain the server's output.

## The host simulation and the replay tests
Lines: 694-893

Host answers each IoRequest like a real host would: a send feeds the server, a receive takes bytes from the server, close and the random and clock asks return fixed values. PingPong is a small driver that wraps a TlsStream, sends ping after Connected, receives until it has pong, and then closes. It shows how a protocol driver is meant to wrap the stream.

live runs the driver in a loop. Each round replays the journal so far through run_step, collects the pending asks, answers them through the host, and adds them to the journal as Exchange values. The first test checks that a handshake and data exchange give the same sent bytes for the same seed and time, and that replaying the journal reproduces the result with no divergence and nothing pending. The second test is a control: a different seed changes the wire bytes, and a forged journal diverges.

```mermaid
flowchart LR
A[PingPong] --> B[TlsStream]
B --> C[TlsClient]
A --> D[drive]
D --> E[Host]
E --> F[FakeServer]
```

## Certificate, replay and ALPN tests
Lines: 895-1060

The next tests check that a certificate that is not yet valid fails the handshake, sends the alert, and closes the socket, with the fake server seeing a certificate expired alert. A control shows that a time inside the validity window connects.

The replay tests record a transcript of a live client and rebuild a second client from it, asserting the replayed bytes equal the sent bytes. Helpers exchange_until_answer and first_close_step show that a session whose peer closed behaves the same live and rebuilt, both on its first close step and on its end of stream. A control checks that a session whose peer did not close sends its own close notify on both sides.

The last test builds a client hello and checks that the ALPN protocol names offered appear in the bytes, using a small windows based search helper, with controls showing that none are offered when none are given. Elsewhere in the crate, protocol drivers wrap TlsStream the way PingPong does, and the session and provider modules supply the client and crypto underneath.
