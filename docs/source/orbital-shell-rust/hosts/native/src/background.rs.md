## What this file is for
Lines: 1-35
This file runs a program's HTTP server in the background of a test or tool and hands back a handle with its address. It sits in the native host crate and uses the Host type from the parent module. BackgroundServer holds an Arc of Host, the bound address and the port. Arc is a shared, thread safe reference count, so the handle and the caller can both hold the host.

The impl block exposes port, base_url and runtime. base_url wraps the address in square brackets when it contains a colon, which marks an IPv6 address, then builds an http URL. runtime returns a reference to the Arc, so callers borrow it rather than clone it.

BackgroundServer implements Drop. When the handle goes out of scope, drop calls cancel_open_calls on the host, so the server stops without an explicit shutdown call.

## Reading the readiness event
Lines: 37-44
The function listening reads the payload of the HTTP1_LISTENING event. It gets a host string and a port number through get_path and the Value accessors, and turns a missing field into an error with ok_or_else and anyhow::anyhow. The port filter requires a finite whole number from 1 to the largest u16, so a bogus port is rejected before the cast with as u16.

```mermaid
flowchart LR
A[HTTP1_LISTENING payload] --> B[listening]
B --> C[address and port]
```

## Starting the server
Lines: 46-73
serve_background creates a channel with mpsc::channel, where one sender goes to each event handler and the receiver waits. It subscribes to the event bus for HTTP1_LISTENING, and for BOOT_REFUSED and LISTEN_FAILED. Each handler is a closure that moves its sender and sends either the parsed address or an error. The loop over the two failure names clones the sender per handler and the closure captures the name.

It then mounts the server side of the program with mount_init from the run module and waits up to five seconds for the first message with recv_timeout. and_then chains the two steps, so a failed mount skips the wait. The subscriptions are removed afterwards, whatever the outcome. On success it returns the handle. On failure it cancels open calls and returns the error, so nothing is left running.

```mermaid
sequenceDiagram
participant S as serve_background
participant B as event bus
participant H as Host
S->>B: subscribe events
S->>H: mount_init server
H->>B: HTTP1_LISTENING
B-->>S: address and port
```

## Test and use
Lines: 75-90
The test builds payload values and checks that listening accepts an IPv6 address with a good port and rejects zero, negative, fractional, too large and not a number ports. Tests and tools that need a program server on a free port call serve_background, which the native crate exposes as the module background.
