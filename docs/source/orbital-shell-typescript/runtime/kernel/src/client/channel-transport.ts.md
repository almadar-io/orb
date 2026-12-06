## What this file is for
Lines: 1-30

This file builds an event transport over a message channel, for a program that runs in another browser context, such as an extension's service worker, a web worker or an iframe. The header splits it into two halves. The view half plays events and receives pushes. The host half serves any transport on the channel and pushes to its views. The channel is two functions, so any postMessage-style port fits behind it.

The imports are types: EmittedEvent, EventRequest, EventResponse and OrbitalSchema from the core package, and EventTransport, HostDispatchListener and PushTarget from the EventTransport file.

ChannelMessage is a discriminated union of six object types, each with a literal almadarChannel tag: register, registered, send, reply, push and dispatched. The tag lets code narrow the type by comparing one field. Register and registered carry an id and a schema name or a held flag. Send and reply carry an id plus the request or the response. Push and dispatched have no id because nothing waits for an answer.

TransportChannel is an interface with post, onMessage returning an unsubscribe function, and an optional onClose for a port that can close for good. A constant CLOSED holds the message for a closed channel, and ChannelTransportOptions has an optional hostsBrowserStore flag.

```mermaid
classDiagram
class ChannelMessage
class TransportChannel
class EventTransport
TransportChannel --> ChannelMessage : carries
EventTransport --> TransportChannel : built over
```

## The view half
Lines: 32-95

createChannelTransport takes a channel and options and returns an EventTransport. It keeps a counter next and a Map named pending from request id to a settle function. The channel's onMessage handler ignores anything but registered and reply messages, looks up the pending entry by id, removes it and settles it. This is the request and response correlation pattern over an unordered channel.

closedReply builds a reply message with a failure response carrying the closed text. When the channel reports close, the code sets a closed flag, settles every pending request with that reply, and clears the map, so no caller hangs forever. The helper request builds a Promise, takes a new id, resolves at once with a closed reply when already closed, and otherwise stores the resolver and posts the built message.

The returned transport sets hostsBrowserStore from the options. register sends a register message and reads the held flag from the registered reply, returning carriesCircuitState false. unregister clears the pending map. send posts a send message and returns the response, or a failure response if the reply was out of protocol. subscribe and subscribeHostDispatches register message listeners that filter for push and dispatched messages and pass their fields on.

## The host half
Lines: 97-128

ServedChannel has push, pushDispatch and stop. serveChannel takes a channel, a transport and the schema name. It listens for messages. A register message is answered with a registered message whose held flag compares the requested name with the served name. A send message is passed to transport.send, and the Promise's two handlers post a reply with the response, or a failure response with the error message. Passing two callbacks to then handles success and failure without a separate catch. The returned object posts push and dispatched messages and exposes the stop function that onMessage returned.

## Holding early messages
Lines: 130-158

holdUntilServed wraps a channel so messages arriving before a subscriber exists are kept. held starts as an empty array and listeners as an empty array. The wrapper listens immediately: while held is defined it pushes messages, and afterward it forwards to listeners. When the first listener subscribes, the early messages are taken, held becomes undefined, and each early message is delivered in order. The unsubscribe function removes the listener with splice. The conditional spread copies onClose, bound to the channel, only when it exists. This serves a host that is still starting, such as an extension worker waking up, without losing the view's first messages.

```mermaid
sequenceDiagram
participant View
participant Channel
participant Host
View->>Channel: send id orbital request
Channel->>Host: send message
Host->>Channel: reply id response
Channel->>View: settle pending id
```

Browser extensions and worker hosts use this file to connect a view's transport to a host's local transport. The channel implementations themselves are defined elsewhere.
