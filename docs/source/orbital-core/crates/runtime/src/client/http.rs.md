## What this file is for
Lines: 1-42

This file is the blocking HTTP transport that a client renderer posts events through, called SyncServerBridge and compiled only under the client-http feature. All server-side effects such as fetch, persist and call-service go through it. It also holds the error type every bridge returns, and the live feed that carries host-run dispatches back to a client.

Many items carry a cfg attribute for the client-http feature, which removes them from the build when the feature is off. BridgeError, the feed item types and the HostFeed trait stay available either way, because other code names them.

BridgeError is an enum that derives Debug and Error. The Error derive comes from the thiserror crate and writes the Display and Error trait implementations from the error attribute on each variant, so Network(String) prints as Network error followed by the text. The variants are Network, Parse, Server, InvalidRequest and SessionEnded, the last for a host that freed the client's session.

## Requests and feed item types
Lines: 44-107

build_event_request builds the canonical EventRequest from an event name, an optional entity id, an optional trait name and a payload. It defaults the entity id to singleton, fills traits for stateless addressing, and sends no payload for null, using struct update syntax with Default for the rest.

PushedDispatch holds a dispatch the host ran on its own, and FeedItem is an enum of that or a peer's emitted event. FeedFrame is a private enum for parsing stream frames. It uses serde's tag attribute so the type field picks the variant, and serde other makes any unknown type fall into Other instead of failing. FrameNumber and parse_frame_number read an id such as boot-12 by splitting at the last dash, so a reopened stream can resume after the last applied frame and drop replays.

```mermaid
classDiagram
FeedItem <|-- PushedDispatch
FeedItem <|-- EmittedEvent
HostFeed <|-- LiveFeed
LiveFeed --> FeedItem : drain
```

## The live feed
Lines: 109-201

LiveFeed holds a std::sync::mpsc Receiver of items and an Arc of AtomicBool as a stop flag. drain uses try_iter and collect to take what has arrived without blocking. HostFeed is a trait with the supertrait Send and a drain method, so the client can hold a boxed feed from any transport. Drop on LiveFeed sets the stop flag, which ends the reading thread at its next frame or reopen. That is how a background thread is cleaned up without join.

read_frames parses a server-sent events stream from anything that implements BufRead. It takes a deliver closure as impl FnMut, so the caller decides what to do with each item and can stop the loop by returning false. It accumulates data lines, tracks an id line, and at a blank line takes the buffered text with std::mem::take. A numbered frame that is not past the last seen one for the same boot is dropped as a replay. The text is parsed into a FeedFrame and matched into a dispatch, a peer emit, or skipped.

## SyncServerBridge
Lines: 203-412

SyncServerBridge holds a base url and a Bearer. Bearer is a type alias for an Arc of RwLock of Option of String, so every clone of a bridge shares one token that is read at each request. A sign-in, refresh or sign-out then takes hold on the next leg, ticket or stream reconnect. The core knows no provider and the host puts the token there.

refused turns a ureq result into a BridgeError. A 409 with the code SESSION_ENDED becomes SessionEnded, other statuses keep their body in Server, and transport failures become Network. authorized adds an Authorization header when a token is held. The methods are new, set_bearer, base_url, open_feed, health_check, send_event, send_event_for_entity, send_event_with_options, resolve_rows and send_request. open_feed makes a channel, clones what the thread needs and spawns a thread that loops calling stream_once and sleeps one second between connections until the stop flag is set. The send methods post JSON and parse the answer with the question mark operator and map_err.

```mermaid
sequenceDiagram
Client->>SyncServerBridge: send_request
SyncServerBridge->>Host: POST events with bearer
Host-->>SyncServerBridge: EventResponse JSON
SyncServerBridge-->>Client: Result
```

## Streaming and the builder
Lines: 414-474

stream_once is one connection of the stream. It defines a small struct Ticket inside the function, posts to the ticket route, opens the events stream with the ticket and the last seen frame, and passes the reader to read_frames with a closure that sends each item and returns false if the receiver is gone or the stop flag is set. ServerBridgeBuilder is a builder: url takes self by value and returns it, which allows chaining, and build_sync turns a missing url into an InvalidRequest error with ok_or_else.

## Tests and how the crate uses this file
Lines: 476-689

The tests are compiled only for the feature. They check the builder, and, with fake hosts built on TcpListener and threads, that a held bearer rides every leg, the ticket and the stream, that no bearer means none is sent, and that clearing it on a clone clears it for the original because the slot is shared. The feed tests check that a dispatch and a bus frame arrive in order for the right client id, that another client id sees nothing, that a bus frame becomes a peer emit with its payload and source, and that unknown frames are skipped. The bridge.rs file implements the ServerBridge trait for this type, and ClientKernel and ClientCore call it through that trait.
