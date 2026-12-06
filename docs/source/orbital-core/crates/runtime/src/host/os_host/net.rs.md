## What this file is for
Lines: 1-52
This file is the net family of the native OS host: TCP, UDP and DNS. It sits next to the fs, process and sys modules under os_host and is reached from the dispatcher in mod.rs. The module comment sets out the rules in four groups. Grants: every target is checked with net_allows before any syscall, and a name is resolved and every address must be public before an outbound connect, while an IP literal is exactly what the grant names. Bounded I/O: a stream read waits as long as the program's own deadline allows, but writes and datagram reads time out after IO_TIMEOUT. Ordered writes: sends on one socket take turns in call order. And os/tcp-listen is a keyed stream that hands each accepted connection to a completion sink.

The constants set the limits: IO_TIMEOUT of five seconds, CONNECT_TIMEOUT of ten, MAX_RECV of 64 MiB, MAX_DATAGRAM of 65,535, and two accept timings, ACCEPT_POLL and ACCEPT_BACKOFF. The visibility modifiers differ on purpose: pub(crate) for what other modules in the crate need, pub(super) for what only the os_host parent sees. SockEntry is an enum with three variants, Stream, Listener and Datagram, each wrapping a std socket type. Matching on it is how every function checks it was handed the right kind of socket.

## The socket table and write turns
Lines: 53-146
NetTable holds an Arc around a HandleSlab of SockEntry, plus an Arc Mutex HashMap that remembers the last write turn per socket id. It derives Clone, so clones share the same slabs through the Arcs. The accept loops use that to add accepted connections from another thread.

The ordered-write design uses a small chain. take_turn creates a new Turn, inserts it in the map and gets the previous turn back. It returns a WriteTurn holding both. Turn has a Mutex around a TurnState and a Condvar. TurnState is an enum: Pending, Done, or Skipped carrying the prior turn, with Pending marked as the Default variant. Turn::wait loops on the state. Pending waits on the condition variable, Done returns, and Skipped drops the lock and then waits on the prior turn, so a write that never ran does not block anyone behind it.

WriteTurn::write waits for the prior turn, runs a closure, and marks itself as having run. The closure is a generic FnOnce, so the caller picks what happens inside the turn. The Drop implementation ends the turn as Done or Skipped. This is RAII: ending the turn happens when the value goes out of scope, even on an error path. The comment at the keyed send says the turn is dropped after the completion is delivered, so completions also follow write order.

```mermaid
stateDiagram-v2
[*] --> Pending
Pending --> Done : write ran
Pending --> Skipped : dropped unused
Skipped --> Done : prior turn ends
```

## Helpers: errors, arguments, grants and resolution
Lines: 148-291
err builds an OsError with the op name as a prefix. io_error maps std io::ErrorKind values onto OsErrorKind in one match: not found, denied, timeout for TimedOut and WouldBlock, closed for resets and broken pipes, exists, invalid, and io as the fallback. object is a const generic function: it takes an array of N key and value pairs and builds a Value object. host_arg, port_arg and count_arg read positional arguments through helpers in the args module, and use try_from so an out-of-range port or a negative count is an error rather than a wrap.

check_grant asks the grants for permission and answers a denied error. resolve uses the ToSocketAddrs trait on a name and port tuple. outbound is the policy function: an IP literal is returned as written, and a name is resolved and refused if any address is not public, using is_public_address from orbital_core_base. set_timeouts takes two closures for the read and write setters, which lets one helper serve both TCP-like and UDP sockets. stream_of and datagram_of look an id up in the slab and clone the socket handle with try_clone. A mismatch of kind is invalid, and a missing id is closed.

## Stream operations
Lines: 293-398
tcp_connect checks the grant, then walks each outbound address with connect_timeout and keeps the last error. On success it sets timeouts, inserts the stream and answers an object with the socket id. send takes a turn and writes in it. send_later does the same on a worker through Completions::spawn_later, passing the stream, the data and the turn into a closure by move, then delivering the outcome and dropping the turn afterwards.

recv_on allocates a buffer of the wanted size, does one read and answers the data plus an eof flag. later_error turns RunLaterError into an OsError. recv_later is the most subtle: on unix it asks a shared NetPoll to call the job when the socket is readable, then reads on a worker. If there is no poller, it falls back to Completions::run_later. The cfg attribute puts the poller path in only for unix builds. NetPoll itself lives in net_poll.rs.

## Datagram operations
Lines: 400-461
udp_bind checks a Udp grant, resolves, binds and sets timeouts. sendto checks the grant on the destination, finds the socket, and tries each outbound address in turn. recvfrom_on returns the bytes and the peer address as text. recvfrom clamps the wanted size by both MAX_RECV and MAX_DATAGRAM. recvfrom_later is the same call through run_later, without the poller, because datagram reads carry the timeout.

## Listening and the accept loop
Lines: 463-602
OnAccept is a type alias for a plain function pointer, so the listener code can be reused with a different accept handler. tcp_listen calls listen with deliver_connection, which inserts the accepted stream in the table and posts a message event with the socket and peer; if the message is refused, it removes the socket and returns false to end the stream.

listen does the setup: it needs a key and a call site, a completion sink, a grant, a resolved address, a raised file limit and a bind. It sets the listener nonblocking, takes a lease on the key and inserts the listener. It then starts a named thread running accept_loop, moving owned copies of the key and site into the closure. If the spawn fails, it cancels the lease and removes the socket. It answers the socket id, address and port.

accept_loop checks the lease each round and takes the listener from the table so closing the handle ends the loop. A match on the accept result handles a success, a would-block sleep, a transient error with a backoff, and a fatal error that is delivered on the failure route. Lifetimes are simple here: every reference points at Arcs cloned into the thread.

```mermaid
sequenceDiagram
participant P as program
participant L as listen
participant A as accept_loop
participant C as Completions
P->>L: os/tcp-listen
L->>A: spawn thread
A->>C: message per connection
```

## DNS, shutdown, close and the answer table
Lines: 604-706
dns_resolve checks an optional family of 4 or 6, then requires a Tcp or Udp grant on name with port 0. It collects unique addresses of the wanted family and answers them as an array. It reports private addresses too, since it does not connect. shutdown shuts down both directions of a stream. close removes the write-turn entry and the socket, shutting down a stream so a pending keyed read on a clone ends. Its return type is Option, where None means "not a socket", so mod.rs can answer closed.

answer is the family entry point: a match on the OsOp that calls each function, returns unsupported for TlsUpgrade, WatchPort and Fetch with reasons, and returns None for anything else.

## Transient accept errors and the file limit
Lines: 708-774
The tests module is declared in a separate file, tests.rs. accept_error_is_transient treats aborted or reset connections and out-of-memory as transient, plus a list of unix errno values such as EMFILE, matched through raw_os_error. raise_open_file_limit uses a static Once so the work happens a single time. Inside it, an unsafe block calls getrlimit and setrlimit from libc, with a SAFETY comment saying only the one local struct is read and written. The accept_tests module checks the transient classification and, on unix, that the soft limit was raised.

Elsewhere in the crate, mod.rs routes the net family here, and process.rs and the http transport reuse outbound and the error helpers.
