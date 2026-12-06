## What this file is for
Lines: 1-60
This is the unit test file for the net family, declared in net.rs with a mod tests line, so it is a child module and its first line, use super::*, pulls in every private item of net.rs. That is how a child module in Rust tests private functions: privacy is by module tree, and a descendant sees its ancestors' items.

The helpers are small. s and n build string and number Values. grants builds an OsGrants with a list of NetGrant entries and fills the rest with Default through struct update syntax. with_host builds a default OsHandles and an OsHost, then runs a closure with a borrowed host, so the borrows never escape. ask calls the family answer function and unwraps the Option. field reads a named field of an object value, kind_of extracts the error kind, and tcp_grant grants one loopback port for TCP.

## Keyed receive and the listen stream
Lines: 62-222
The first test shows a keyed recv under a route. It defines a local Collect struct that implements the OsCompletionSink trait by sending each completion through an mpsc channel. A trait implementation on a local type is how the test plugs a fake sink in. A server thread delays two seconds-fraction before writing, recv_later returns within a hundred milliseconds, and the bytes arrive later through the channel. A control asserts that a second recv with a key already pending is refused.

collecting_sink, listen_site and id_of are shared helpers. Fired is a tuple type alias for a call site, key and outcome. The listen test, tagged EXEC-QUEUE-12, binds a listener with a Listen grant, checks the answer has an ephemeral port and address, checks the published emit contract covers every returned field, connects twice and sees each connection fire the message route, never success. It then sends and receives over the accepted socket, closes the listener and checks that the stream key is freed and that nothing is delivered afterwards. accept_one and outcome_of are helpers for the tests that follow: the second finds a completion for one key and skips others.

```mermaid
sequenceDiagram
participant T as test
participant H as os host
participant S as sink
T->>H: tcp-listen with key
H->>S: message per accept
T->>H: close listener
H->>S: nothing after close
```

## Accepted connections, ordered sends and close
Lines: 224-371
One test shows an accepted connection taking sends over time, reading a second request and reporting a client abort as eof or closed on a watching read. Another sends sixteen mebibytes under a key to a peer that never reads and asserts the dispatch returns in under half a second, with the completion later being a timeout or a full count.

The ordering test sends a two-mebibyte keyed message, a small keyed one, then an unkeyed one, with a reader thread draining the client. It asserts the bytes arrive as all the first, then the second and third, and that the completions fire in order s1 then s2. This is the proof of the WriteTurn design. The next test closes a socket with a pending keyed read and checks the client sees the end at once and the read ends with eof. The last test in this group covers the listen preconditions: no sink is unsupported, no key is invalid, no grant is denied, a live key is refused, and a cancelled key delivers nothing.

## Grants
Lines: 373-556
A test uses os_requirements from the core base crate to show a TcpListen call needs a Net requirement with the Listen kind, and that a tcp grant alone is denied while a listen grant alone is enough. The round-trip test connects, sends ping, reads pong and then gets eof. A test shows close removes the socket and later use is closed, and that closing an unknown id returns None.

The denial tests cover no grant, a wrong port, a wrong kind, a pattern grant like a wildcard host checked against the concrete host on every call, a granted port on another host and a name that resolves to loopback. That last case is refused as not a public address unless the grant names the IP.

## UDP, DNS, timeouts and bad arguments
Lines: 558-741
The UDP test binds a socket, sends to a peer, replies from the peer, receives, and checks a send to an ungranted port is denied and recv on a datagram socket is invalid. The DNS test checks a name grant is needed, family 4 filters out colons, family 5 is invalid, and an IP literal answers itself.

recv_times_out_instead_of_hanging sets a read timeout directly on the socket inside a slab with call, which shows the closure access pattern from mod.rs. The shutdown test and the last test in the group check unsupported for watching a port and invalid for out-of-range ports, empty hosts, wrong types and negative counts.

## Credential segments
Lines: 743-856
The os/send credential feature is tested through answer_os. A Held struct implements SecretSource with a name and a value. The test builds a request whose segments are objects with bytes and credential fields. It asserts the debug text of the request shows the credential name and never the secret, the bytes on the wire include the secret, the byte count counts the UTF-8 bytes, and the answer carries no value. Unheld, malformed, nameless, bare and sourceless segments are refused. PerViewer overrides secret_of so a user-scoped segment takes the viewer's token, an app segment ignores the viewer, a user segment without a viewer is denied and an unknown scope is invalid.

## Timeouts the host does not choose
Lines: 857-992
stream_timeouts reads the read and write timeouts from a stream held in the slab. Three tests, tied to the rule EXEC-HTTP-8, assert that a connected stream and an accepted stream have no read timeout while writes keep IO_TIMEOUT, and that closing a stream ends a pending keyed read with eof or an error, never data. The rest of the crate runs these tests with the net module; the file itself exports nothing.
