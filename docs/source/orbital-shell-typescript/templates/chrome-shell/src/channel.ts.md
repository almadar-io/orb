## What this file is for
Lines: 1-26

This module adapts a Chrome runtime port to the message channel that the Orbital web runtime expects, and holds the constants for keeping the worker alive. It imports two types from shell-web with import type: ChannelMessage and TransportChannel.

portChannel takes a chrome.runtime.Port and returns a TransportChannel, an object of three functions. post sends a message with port.postMessage. onMessage takes a listener, wraps it, registers the wrapper on the port, and returns a function that removes the same wrapper. Returning an unsubscribe function is a common closure idiom: the wrapper's identity is captured so removal targets the exact registration. onClose registers a listener on the port's disconnect event and returns its remover. The comment says the channel closes when the other end goes away, as when a worker is stopped.

## Keep alive
Lines: 19-26

VIEW_PORT is the port name almadar-view, which the worker checks when a connection arrives. KEEP_ALIVE is an object with the field almadarKeepAlive set to true, declared as const so its type is the exact literal. Chrome stops an extension worker after about thirty seconds without events, so a view sends this message more often. KEEP_ALIVE_MS is twenty thousand, written with a numeric separator underscore for readability.

```mermaid
flowchart LR
A[chrome Port] --> B[portChannel]
B --> C[post]
B --> D[onMessage]
B --> E[onClose]
```

## How the template uses it
Lines: 26-26

panel.tsx connects a port named VIEW_PORT, wraps it with portChannel and sends KEEP_ALIVE on a timer. worker.ts wraps each incoming port with portChannel and filters connections by VIEW_PORT.
