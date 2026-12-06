## What this file is for
Lines: 1-43
This is the native host's implementation of the CredentialTransport trait, which the credential store (defined in credential_store, elsewhere) uses to talk to an OAuth token endpoint. It does one form POST to an https endpoint over the kernel's sans-I/O TLS stream layered on a plain TcpStream. The doc comment lists the safety rules: the endpoint's origin must be in the program's declared egress list, every address it resolves to must be public, a redirect is a failure, and no error text carries a header, a body or a token. One other request exists, a plain GET to the kernel's metadata token address.

EgressSource is a type alias for an Arc of a boxed Fn closure that is Send and Sync, so the list of declared origins is read at each POST, which matters because a program may register after the transport exists. TlsFormTransport is a struct holding that source, with a constructor. Target holds a host, a port and a path and derives PartialEq for tests. refuse builds a TransportError from anything convertible to a String, using impl Into<String>.

## Checking the target
Lines: 45-89
target_of returns Result<Target, TransportError>. It uses let else to bail out when split_url cannot parse the endpoint, requires the https scheme, calls origin_allowed against the egress list, normalizes the path to begin with a slash, and rejects paths holding a fragment mark, space or line breaks. public_addresses resolves the host through outbound (from os_host::net, elsewhere), then looks for any address for which is_public_address is false and refuses the whole host when one is found. Checking the resolved addresses, not just the name, stops a public looking name from pointing at an internal service.

```mermaid
flowchart LR
A[post_form] --> B[target_of]
B --> C[request_bytes]
C --> D[public_addresses]
D --> E[exchange]
```

## Building and parsing HTTP by hand
Lines: 91-217
request_bytes writes an HTTP/1.1 request as text: POST with a body or GET without, a Host line that omits the default port, caller headers validated with check_header, and a refusal for headers the transport owns (host, content-length, connection, transfer-encoding). It adds Content-Length and Connection: close and returns bytes. find searches for a byte needle using windows, a slice iterator over overlapping pieces.

decode_chunked walks chunked transfer encoding in a loop, parsing hex sizes with usize::from_str_radix and returning Ok(None) while data is incomplete, so Option inside Result separates "not yet" from "broken". parse_response looks for the end of the head, reads content length and chunked flags, and returns the status and body text once complete; the final transpose flips Option<Result> into Result<Option>. status_of checks the HTTP/1. prefix and refuses any 3xx status without naming a location.

## Answering the TLS driver
Lines: 219-317
io_failure maps a std io error kind to an OsErrorKind: timeouts, closed connections or generic io. The answer function matches on a DriverAsk, the asks the sans-I/O TLS machine makes of its host: Random fills bytes with getrandom into a Secret, Clock reads the system time as milliseconds, Os Send writes bytes to the stream, Os Recv reads up to a count and returns data and an eof flag, and Os Close shuts the stream down. Anything else is Unsupported. The pattern data @ (Value::String(_) | Value::Bytes(_)) binds a value while matching either of two variants.

settle loops on a TlsEvent: while the TLS stream wants an answer it passes the ask to answer and resumes, a Failed event becomes an error, and any other event is returned. This is the driver loop idea: the TLS code never touches a socket, and this host supplies raw I/O.

```mermaid
sequenceDiagram
settle->>TlsStream: resume with answer
TlsStream->>settle: Ask
settle->>TcpStream: send or recv
TlsStream->>settle: Connected or Data
```

## Exchanging and the trait impl
Lines: 319-451
exchange tries each address with connect_timeout until one connects, sets read and write timeouts, upgrades to TLS with the server name, checks the Connected and Sent events, then loops reading Data events into a buffer until parse_response yields a complete answer or Eof arrives. impl CredentialTransport for TlsFormTransport supplies post_form, which chains target_of, request_bytes, public_addresses and exchange, and metadata_get, which uses metadata_target to accept only the kernel's metadata token address, resolves the name with to_socket_addrs and uses plain_exchange, an unencrypted twin of exchange. The metadata path skips the public address rule because that address is deliberately private.

## Tests
Lines: 453-620
The tests build an egress closure with Arc::new(move || ...). They check that metadata_get refuses every other address before connecting, that the exact request bytes for a GET and a POST match, that http endpoints, undeclared origins, other ports, private literals and names resolving to loopback are refused, that owned or malformed headers are refused, that a redirect names no location, and that content length, chunked and incomplete responses parse as expected. The rest of the crate holds this type behind the CredentialTransport trait when it builds a native host.
