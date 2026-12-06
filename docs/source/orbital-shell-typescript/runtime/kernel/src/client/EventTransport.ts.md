## What this file is for
Lines: 1-61

This file defines the event transport port, the one place that owns how a client sends events to an orbital and hears pushes back. The header says it promoted an interface and an HTTP transport out of the UI package so there is one owner of the request and response leg and not two. The wire shapes are the core package's EventRequest and EventResponse, with no shadow types.

The imports are createLogger, blobs, FRAMED_MEDIA_TYPE and markHanded from the kernel blobs file, and several schemas and types from the core package. A logger named almadar:runtime:event-transport is created.

deriveCarriesCircuitState takes a ServerTopology or undefined and returns whether the topology is not the string stateful. True means the stateless topology, where every send must carry the trait and entity state because the server keeps none between requests. An absent topology counts as stateless, which the comment says is the UI's existing assumption carried over. EventTransportRegisterResult is an interface with a success flag and the computed carriesCircuitState, so callers do not derive it again.

## The port interface
Lines: 63-110

PushTarget is a union of peers, for another client's change, and origin, for this client's own running request. EventTransport is the port. register takes a schema and returns a promise of the register result. unregister returns a promise of void. send plays one event through the named orbital and returns an EventResponse. Three members are optional, marked with a question mark: resolveRows resolves a row-set reference for the signed-in viewer, subscribe hears server-pushed cascade events with a callback and optional query parameters and returns an unsubscribe function, and subscribeHostDispatches hears dispatches the host ran without any view asking. A readonly flag hostsBrowserStore says the host runs the whole program. Absent optional members describe transports that have no server to push from. HostDispatchListener is a function type for those dispatches.

```mermaid
classDiagram
class EventTransport
EventTransport : register
EventTransport : unregister
EventTransport : send
EventTransport : subscribe
EventTransport <|-- HttpTransport
EventTransport <|-- InProcessTransport
```

## Headers, URLs and push envelopes
Lines: 112-169

AccessTokenProvider is a function returning a promise of a string or undefined, resolved per request because tokens expire. authHeaders builds a record with a JSON content type and, when a token exists, a Bearer authorization header. deriveEventsUrl strips trailing slashes from the server URL with a regular expression, removes the last path segment, and appends events, so the stream URL is derived structurally from the API root.

ServerPushEnvelope is an interface with a type and optional event, payload, source, target, orbital name, request and response. The two type guard functions isBusPushEnvelope and isDispatchPushEnvelope have predicate return types using an intersection with literal fields, so after a check the compiler knows the required fields exist. SharedPushChannel holds the event source, a set of subscribers, closed and paused flags and an optional stop function.

## Presence and the shared push channel
Lines: 171-355

PushPresence has away and onChange. PresenceTarget is the part of a document it reads. pagePresence builds presence from a target: away is true while the visibility state is hidden, and onChange adds a listener and attaches one visibilitychange handler when the first listener arrives and removes it when the last leaves. documentPresence returns undefined where there is no document. AWAY_CLOSE_DELAY_MS is sixty seconds, because an open stream keeps the server awake and billed. Other constants fix the closed ready state and the reopen delays of one and thirty seconds.

pushChannels is a module-level Map, so there is one shared EventSource per events URL, fanned out to every subscriber. The comment says one connection per subscriber would exhaust the browser's per-host connection pool. Frame numbers are parsed from ids of the form boot dash number, and lastFrameByClient records the last numbered frame each tab applied so a reopened channel resumes and drops replays.

acquirePushChannel looks up or creates a channel. Its open function is async and guarded by an opening flag. It resolves the URL, which carries a single-use ticket, and on failure logs and retries with a delay that doubles up to the maximum. On success it creates the EventSource, parses each message as JSON, skips frames already seen, and calls every subscriber. On error, when the browser gave up, it clears the source and reopens after a delay. A presence handler starts a timer when the page is hidden and, when it fires, pauses the channel and closes the source. When the page returns it cancels the timer and reopens a paused channel. The function returns an unsubscribe closure that closes and removes the channel when the last subscriber leaves, a reference counting pattern.

```mermaid
stateDiagram-v2
[*] --> Open
Open --> Paused : page away for delay
Paused --> Open : page visible
Open --> Open : error then reopen
Open --> Closed : last subscriber leaves
```

## Errors and request encoding
Lines: 357-436

SessionEndedError extends Error and is thrown when the host freed the session after its stream dropped. TransportStatusError extends Error, holds the status and body text as readonly parameter properties, parses an optional refusal body with a code and error text, and sets its name. Parameter properties declare and assign fields in the constructor signature. parseRefusal returns undefined for empty text or invalid JSON.

HttpTransportOptions has the server URL, an optional token provider, an optional custom fetch typed as typeof fetch, a compressRequests flag and optional push presence. COMPRESSED_BODY_MIN_BYTES is thirty-two kibibytes. encodeJsonBody stringifies a value and, when compression is on, the text is large and CompressionStream exists, gzips it by piping a stream through a compression stream and reading the bytes. It returns the body and an optional encoding. jsonPost builds headers, adds an accept header and the content encoding when needed, and posts with the given fetch.

## The HTTP and in-process transports
Lines: 438-591

createHttpTransport returns an EventTransport. It takes the fetch option or a bound global fetch and remembers the registered schema's name as the behavior. openPushChannel opens a channel on the derived events URL, and builds a resume key from the client id. Because a browser EventSource cannot send headers and a token in a URL would leak into logs, the stream opens with a ticket minted by a POST carrying the bearer token. The ticket is spent by its connection, so each reopen mints a new one, and the resume position is added to the query.

register posts the schema, validates the answer with a schema safeParse, and returns the topology-derived flag. A network TypeError is logged as a warning and other failures as errors, and both return success false. unregister sends a DELETE and logs failures. send posts to the orbital's events path with the behavior added when missing, and accepts a framed media type or JSON. A framed answer is read with blobs.readFramed and marked handed. A 409 with the code SESSION_ENDED throws SessionEndedError, a non-2xx status other than 403 throws TransportStatusError, and otherwise the body is parsed as an EventResponse. resolveRows posts a reference and parses the page with a schema. subscribe and subscribeHostDispatches filter envelopes with the type guards.

OrbitalEvaluator is a function type. InProcessTransportOptions has optional register and unregister hooks, a carriesCircuitState flag defaulting to false, and resolveRows. createInProcessTransport takes an injected evaluator and returns a transport whose register calls the hook and reports success, whose send calls the evaluator, and which has no subscribe, since there is no server to push from.

```mermaid
sequenceDiagram
participant Client
participant HttpTransport
participant Server
Client->>HttpTransport: send orbital request
HttpTransport->>Server: POST events
Server->>HttpTransport: framed or JSON answer
HttpTransport->>Client: EventResponse
```

The ServerBridge provider and local kernel hosts build their transports from this file. Blob framing and the schemas are defined elsewhere.
