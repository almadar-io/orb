<!-- Generated from the Orb site docs (/docs/reference/behaviors/net) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Networking

28 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-app-route`

the HTTP door to apps hosted by the central host (std-program-host ProgramApps). A request std-http-router handed off (its externalPrefixes name prefix) whose method is POST and whose path is <prefix><app>/api/orbitals/<Orbital>/events is an events request for the app <app>: its body is the EventRequest std-http-dispatch accepts ({ event, targetTrait, entityId, payload, clientId, locale, traits, mount, route, delivery, dispatchLog, entityByTrait, framesSince }) and it is emitted as APP_REQUEST { key, app, address, payload, options } with the address <Orbital>.<targetTrait>.<event>, the key the request id as text and the options of a wire dispatch (wire: true), for ProgramApps. APP_ANSWERED under that key answers 200 with the result, the EventResponse wire, as the JSON body; APP_FAILED answers 502 { error, code: APP_FAILED }; a request carrying an authorization header first presents it to the hosted app as APP_REQUEST { key: <requestId>-auth, address: BEARER_PRESENT, payload: { requestId, authorization, clientId }, options: { reply } }, whose answer waits for the app's sign-in outcome for that requestId (program/dispatch reply, up to identityTimeoutMs), and sends the real APP_REQUEST only once that is answered with IDENTITY_BOUND or IDENTITY_ANONYMOUS; IDENTITY_REFUSED answers 401 { error: Unauthorized, code: UNAUTHORIZED } as std-http-dispatch does, and a failed or unanswered wait answers its failure (the status and code it names, else 502 APP_FAILED) and the request is never sent (G-CROSS-659); a body that is not JSON answers 400 text/plain; POST <prefix><app>/api/events/ticket?clientId=<c> mints a stream ticket (APP_TICKET_MINT { requestId, clientId } for std-stream-ticket, a bearer presented first as BEARER_PRESENT under <requestId>-mintauth, whose refusal answers 401 and whose failed wait answers its failure, minting nothing) and answers 200 { ticket } or 503; GET <prefix><app>/api/events?ticket=<t> spends it (APP_STREAM_TAKE { requestId, ticket }; no ticket or a refused one answers 401), asks ProgramApps for the app guest (APP_GUEST { key: <requestId>-guest, app }) and on APP_GUEST_ANSWERED opens the stream (SSE_OPEN, then APP_STREAM_AUTHORIZED { requestId, clientId, guest } for std-live-feed), a failed guest answers 502; POST <prefix><app>/api/hooks/<name> delivers the body and headers to the app's inbound hook <name> (APP_REQUEST whose address is { inbound, body, headers }, no bearer presented, as std-http-dispatch delivers hooks) and answers the handler's status and body, 502 when the app fails; any other path under the prefix answers 404 { error, code: NOT_FOUND }. It names no app: the app is the path's. Every app request is its own keyed row of AppRouteRequest (id app-<requestId>, the AppRoute trait) holding its parsed path and whatever its answer needs, never an entry in a list the door scans: the row hears std-http-router's ROUTE_EXTERNAL, which carries the request, keeps a path under prefix (parsed into the row with its own APP_OPEN, then routed with APP_ROUTE, so the request and its route come from one sender and arrive in order), and REQUEST_ANSWERED, STREAM_CLOSED, TICKET_MINTED and TICKET_REFUSED (a mint) reach the row of their requestId, APP_ANSWERED, APP_FAILED and APP_GUEST_ANSWERED the row of the request their key names (the key is <requestId>, <requestId>-auth, <requestId>-mintauth or <requestId>-guest); the row is dropped as soon as it is answered. A stream request waiting for its ticket to be spent also has a one-field forwarding row of AppRouteTicketWait (id atkt-<ticket>, the AppRouteTicket trait), because TICKET_TAKEN and TICKET_REFUSED name the ticket and not the request.

```clojure
uses AppRoute from "std/behaviors/std-app-route"
```

Entity: `AppRouteRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `AppRouteTicket` | `TICKET_WAIT`, `TICKET_WAIT_DROP`, `TICKET_TAKEN`, `TICKET_REFUSED` | `TICKET_SPENT`, `TICKET_DENIED` |
| `AppRoute` | `ROUTE_EXTERNAL`, `APP_OPEN`, `APP_ROUTE`, `APP_ANSWERED`, `APP_FAILED`, `TICKET_MINTED`, `TICKET_REFUSED`, `TICKET_DENIED`, `TICKET_SPENT`, `APP_GUEST_ANSWERED`, `STREAM_CLOSED`, `REQUEST_ANSWERED` | `APP_OPEN`, `APP_ROUTE`, `RESPOND`, `APP_REQUEST`, `APP_GUEST`, `APP_TICKET_MINT`, `APP_STREAM_TAKE`, `SSE_OPEN`, `APP_STREAM_AUTHORIZED`, `TICKET_WAIT`, `TICKET_WAIT_DROP` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `AppRoute` | `identityTimeoutMs` | `number` | Sign-in wait |
| `AppRoute` | `prefix` | `string` | App prefix |

### `std-app-session`

a browser program's own session with an app hosted on a central host (std-app-route, std-program-host ProgramApps): the visitor gets a session of their own there, keyed by a client id kept in the browser, so whatever that app keeps per session (a conversation, a tool loop, a quota row) is the visitor's alone. SESSION_OPEN reads the client id from the browser (AppSessionVisitor, stored in the browser), or makes one (two random nine-digit numbers) and keeps it, mounts the route for that session (an EventRequest { mount, route, clientId } whose mount is each of mountTraits with INIT), mints a stream ticket (POST <app path>/api/events/ticket?clientId=<id>) and opens the live stream (GET <app path>/api/events?ticket=<t>, server-sent events) on the sibling fetch trait SessionStream, then answers SESSION_OPENED { clientId }. SESSION_SEND { event, trait, payload } posts the EventRequest { event, targetTrait, payload, clientId, route } to <app path>/api/orbitals/<orbital>/events on SessionCalls (route mounts the app's page for this session on its first request). Every event the app emits for this session is answered as SESSION_HEARD { event, payload }, in order: the events of a request's own answer, then every bus frame the live stream delivers (an app's later answers, such as a model's reply, arrive this way). A request answered 409 (the host ended a quiet session) mounts the route again and sends that request once more. A request answered with another status, a ticket that is not { ticket }, or a failed call answers SESSION_FAILED { error, status }. When the live stream ends (a host restart ends it) it is opened again with a new ticket, as a page reconnects. The app path is /apps/<appName>; the composer sets the origin knob of SessionStream and SessionCalls to the central host's origin and declares it in egress. Opening is the composer's call: nothing connects until SESSION_OPEN.

```clojure
uses AppSession from "std/behaviors/std-app-session"
```

Entity: `AppSessionRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `SessionStream` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `SessionStreamFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `SessionCalls` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |
| `AppSession` | `SESSION_OPEN`, `SESSION_SEND`, `VisitorRead`, `VisitorUnread`, `VisitorKept`, `CallReplied`, `CallFailed`, `StreamFrame`, `StreamEnded`, `StreamFailed`, `SESSION_RELAY` | `SESSION_OPENED`, `SESSION_HEARD`, `SESSION_FAILED`, `SESSION_CALL_SEND`, `SESSION_STREAM_SEND`, `SESSION_RELAY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SessionStream` | `credentialHeaders` | `[string]` | Credential headers |
| `SessionStream` | `framingHeaders` | `[string]` | Framing headers |
| `SessionStream` | `maxBody` | `number` | Largest body |
| `SessionStream` | `origin` | `url` | Origin |
| `SessionStream` | `recvBytes` | `number` | Read size |
| `SessionStream` | `streams` | `[string]` | Streams |
| `SessionStream` | `targetPattern` | `string` | Target |
| `SessionStream` | `timeoutMs` | `number` | Timeout |
| `SessionStream` | `tokenPattern` | `string` | Token |
| `SessionStream` | `valuePattern` | `string` | Header value |
| `SessionCalls` | `credentialHeaders` | `[string]` | Credential headers |
| `SessionCalls` | `framingHeaders` | `[string]` | Framing headers |
| `SessionCalls` | `maxBody` | `number` | Largest body |
| `SessionCalls` | `origin` | `url` | Origin |
| `SessionCalls` | `recvBytes` | `number` | Read size |
| `SessionCalls` | `streams` | `[string]` | Streams |
| `SessionCalls` | `targetPattern` | `string` | Target |
| `SessionCalls` | `timeoutMs` | `number` | Timeout |
| `SessionCalls` | `tokenPattern` | `string` | Token |
| `SessionCalls` | `valuePattern` | `string` | Header value |
| `AppSession` | `appName` | `string` | Hosted app |
| `AppSession` | `mountTraits` | `[string]` | Traits to mount |
| `AppSession` | `orbitalName` | `string` | Orbital |
| `AppSession` | `route` | `string` | Route |

### `std-cdp`

a Chrome DevTools Protocol client over one composed std-ws-client connection, a generic typed transport. CDP_CONNECT {} reads GET /json/version on the debugging port (composed std-http-client, the host and port knobs), takes the path of its webSocketDebuggerUrl and opens it, answering CDP_CONNECTED { browser }; a port that does not answer 200, a body that is not the declared version document or a socket that does not open answers CDP_FAILED { error, kind }. CDP_COMMAND { key, method, sessionId?, paramsJson } writes one text frame {"id":N,"method":M,"sessionId":S,"params":P} by string assembly, N the next id and P the caller's own params serialized once with json/stringify (a paramsJson that is not valid JSON answers CDP_ERROR code bad-params and writes nothing), and answers CDP_REPLY { key, method, frame } with the raw reply frame text for the caller to parse under the result type it declares for that method; a reply that carries an error answers CDP_ERROR { key, method, code, message } with the protocol code as text. std-cdp parses an incoming frame only under the small envelope type CdpEnvelope { id?, method?, sessionId?, error? } and routes by it: a frame with a method and no id answers CDP_EVENT { method, sessionId, frame }. Commands may be in flight together and each reply goes to its own key. Each command has its own deadline, a keyed wait of the composed std-delay: a reply that does not arrive within timeoutMs answers CDP_ERROR code timeout and the command is forgotten. CDP_DISCONNECT closes the socket; a closed or failed connection answers CDP_ERROR code disconnected for every pending command, oldest first, and then CDP_DISCONNECTED { reason }. A command while no connection is open answers CDP_ERROR code not-connected. A frame that is binary, is not the envelope, carries an id no command is waiting for (an answer that came after its timeout) or has neither id nor method is not routed: it is announced as the internal CDP_STRAY { reason, frame }. The net grant for the debugging port is the composer's: the host and port knobs of the composed std-http-client and std-ws-client name it.

```clojure
uses Cdp from "std/behaviors/std-cdp"
```

Entity: `CdpConnection` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CdpHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `CdpHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `CdpWs` | `WC_SOCK_CLOSED`, `WC_IO_FAILED`, `WC_SENT`, `WC_READ`, `WC_MASKED`, `WC_RANDOM_FAILED`, `WC_KEYED`, `WS_CLOSE`, `WS_SEND`, `WS_OPEN`, `WC_CONNECTED`, `WC_WANT`, `WC_ADVANCE`, `WC_HEAD`, `WC_HEADER`, `WC_FRAME`, `WC_MESSAGE` | `WS_OPENED`, `WS_MESSAGE`, `WS_CLOSED`, `WS_FAILED`, `WC_RANDOM_FAILED`, `WC_KEYED`, `WC_MASKED`, `WC_CONNECTED`, `WC_SENT`, `WC_READ`, `WC_IO_FAILED`, `WC_SOCK_CLOSED`, `WC_ADVANCE`, `WC_WANT`, `WC_HEAD`, `WC_HEADER`, `WC_FRAME`, `WC_MESSAGE` |
| `CdpDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `Cdp` | `CDP_CONNECT`, `CDP_COMMAND`, `CDP_DISCONNECT`, `CDP_DRAIN`, `CDP_TIMEOUT`, `CDP_WS_OPENED`, `CDP_WS_MESSAGE`, `CDP_WS_CLOSED`, `CDP_WS_FAILED`, `CDP_VERSION`, `CDP_CONNECT_FAILED`, `CDP_PROBED` | `CDP_CONNECTED`, `CDP_REPLY`, `CDP_ERROR`, `CDP_EVENT`, `CDP_DISCONNECTED`, `CDP_FAILED`, `CDP_STRAY`, `CDP_HTTP_SEND`, `CDP_WS_OPEN`, `CDP_WS_SEND`, `CDP_WS_CLOSE`, `CDP_TIMER_ARM`, `CDP_TIMER_CANCEL`, `CDP_PROBED`, `CDP_CONNECT_FAILED`, `CDP_DRAIN` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CdpHttp` | `alpn` | `[string]` | ALPN |
| `CdpHttp` | `bodyMethods` | `[string]` | Body methods |
| `CdpHttp` | `chunkSizePattern` | `string` | Chunk size |
| `CdpHttp` | `credential` | `secret` | Credential |
| `CdpHttp` | `credentialEncode` | `string` | Credential encode |
| `CdpHttp` | `credentialHeader` | `string` | Credential header |
| `CdpHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `CdpHttp` | `credentialIn` | `string` | Credential placement |
| `CdpHttp` | `credentialName` | `string` | Credential name |
| `CdpHttp` | `credentialOptional` | `boolean` | Credential optional |
| `CdpHttp` | `credentialPrefix` | `string` | Credential prefix |
| `CdpHttp` | `credentialScope` | `string` | Credential scope |
| `CdpHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `CdpHttp` | `framingHeaders` | `[string]` | Framing headers |
| `CdpHttp` | `hexDigits` | `string` | Hex digits |
| `CdpHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `CdpHttp` | `keepAlive` | `boolean` | Keep the connection |
| `CdpHttp` | `lengthPattern` | `string` | Content length |
| `CdpHttp` | `maxBody` | `number` | Largest body |
| `CdpHttp` | `maxHead` | `number` | Largest head |
| `CdpHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `CdpHttp` | `pool` | `string` | Connection pool |
| `CdpHttp` | `poolUses` | `number` | Calls per pooled socket |
| `CdpHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `CdpHttp` | `recvBytes` | `number` | Read size |
| `CdpHttp` | `serverName` | `string` | Server name |
| `CdpHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `CdpHttp` | `statusLinePattern` | `string` | Status line |
| `CdpHttp` | `stepOwner` | `string` |  |
| `CdpHttp` | `streams` | `[string]` | Streams |
| `CdpHttp` | `targetPattern` | `string` | Target |
| `CdpHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `CdpHttp` | `tokenPattern` | `string` | Token |
| `CdpHttp` | `valuePattern` | `string` | Header value |
| `CdpWs` | `acceptGuid` | `string` | Accept GUID |
| `CdpWs` | `alpn` | `[string]` | ALPN |
| `CdpWs` | `dynamicHost` | `boolean` | Dynamic host |
| `CdpWs` | `host` | `string` | Host |
| `CdpWs` | `hostPattern` | `string` | Host |
| `CdpWs` | `maxHead` | `number` | Largest head |
| `CdpWs` | `maxMessage` | `number` | Largest message |
| `CdpWs` | `pathPattern` | `string` | Path |
| `CdpWs` | `port` | `number` | Port |
| `CdpWs` | `recvBytes` | `number` | Read size |
| `CdpWs` | `reservedHeaders` | `[string]` | Reserved headers |
| `CdpWs` | `serverName` | `string` | Server name |
| `CdpWs` | `statusLinePattern` | `string` | Status line |
| `CdpWs` | `tls` | `boolean` | TLS |
| `CdpWs` | `tokenPattern` | `string` | Token |
| `CdpWs` | `valuePattern` | `string` | Header value |
| `CdpDelay` | `delayMs` | `number` | Delay (ms) |
| `Cdp` | `timeoutMs` | `number` | Command timeout (ms) |

### `std-cdp-profile`

measures what a browser page costs, over its own Chrome DevTools Protocol connection (a composed std-cdp; the debugging port is the composed ProfileCdpHttp and ProfileCdpWs knobs). CDP_PROFILE_CONNECT { targetId } connects, attaches to that page target with a flat session (Target.attachToTarget; std-chrome's CHROME_READY names the target), enables Performance and answers CDP_PROFILE_READY. CDP_PROFILE_TRACE_START { label } starts a trace (Tracing.start, the categories knob, events reported as they are collected) and answers CDP_PROFILE_TRACING { label }. CDP_PROFILE_TRACE_STOP { label } forces a garbage collection (HeapProfiler.collectGarbage), reads the page's metrics (Performance.getMetrics), ends the trace and keeps every Tracing.dataCollected event until Tracing.tracingComplete, then answers CDP_PROFILE_PAGE { label, metrics, mainBusyMs, longTasks, events }: metrics the page's JS heap used and total, DOM nodes, layout and style recalculation counts and the seconds Chrome spent in tasks, scripts, layout and style; mainBusyMs the time the renderer's main thread (the CrRendererMain thread) spent in tasks; longTasks each main-thread task of at least longTaskMs, longest first, with the time its top-level activities took grouped by the groups knob (an activity no group names is other; time no activity covers is unattributed); events the number of trace events read. A command Chrome refuses, or a reply that is not the expected shape, answers CDP_PROFILE_FAILED { label, code, error } and the trace stays as it is. Subject-agnostic: it knows nothing of the page measured.

```clojure
uses CdpProfile from "std/behaviors/std-cdp-profile"
```

Entity: `CdpProfileRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ProfileCdp` | `CDP_CONNECT`, `CDP_COMMAND`, `CDP_DISCONNECT`, `CDP_DRAIN`, `CDP_TIMEOUT`, `CDP_WS_OPENED`, `CDP_WS_MESSAGE`, `CDP_WS_CLOSED`, `CDP_WS_FAILED`, `CDP_VERSION`, `CDP_CONNECT_FAILED`, `CDP_PROBED` | `CDP_CONNECTED`, `CDP_REPLY`, `CDP_ERROR`, `CDP_EVENT`, `CDP_DISCONNECTED`, `CDP_FAILED`, `CDP_STRAY`, `CDP_HTTP_SEND`, `CDP_WS_OPEN`, `CDP_WS_SEND`, `CDP_WS_CLOSE`, `CDP_TIMER_ARM`, `CDP_TIMER_CANCEL`, `CDP_PROBED`, `CDP_CONNECT_FAILED`, `CDP_DRAIN` |
| `ProfileCdpHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ProfileCdpWs` | `WC_SOCK_CLOSED`, `WC_IO_FAILED`, `WC_SENT`, `WC_READ`, `WC_MASKED`, `WC_RANDOM_FAILED`, `WC_KEYED`, `WS_CLOSE`, `WS_SEND`, `WS_OPEN`, `WC_CONNECTED`, `WC_WANT`, `WC_ADVANCE`, `WC_HEAD`, `WC_HEADER`, `WC_FRAME`, `WC_MESSAGE` | `WS_OPENED`, `WS_MESSAGE`, `WS_CLOSED`, `WS_FAILED`, `WC_RANDOM_FAILED`, `WC_KEYED`, `WC_MASKED`, `WC_CONNECTED`, `WC_SENT`, `WC_READ`, `WC_IO_FAILED`, `WC_SOCK_CLOSED`, `WC_ADVANCE`, `WC_WANT`, `WC_HEAD`, `WC_HEADER`, `WC_FRAME`, `WC_MESSAGE` |
| `ProfileCdpDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CdpProfile` | `CDP_PROFILE_CONNECT`, `CDP_PROFILE_TRACE_START`, `CDP_PROFILE_TRACE_STOP`, `CDP_PROFILE_EVALUATE`, `CDP_PROFILE_CLICK`, `PROFILE_CDP_CONNECTED`, `PROFILE_CDP_REPLY`, `PROFILE_CDP_ERROR`, `PROFILE_CDP_FAILED`, `PROFILE_CDP_EVENT` | `CDP_PROFILE_READY`, `CDP_PROFILE_TRACING`, `CDP_PROFILE_PAGE`, `CDP_PROFILE_HEAP`, `CDP_PROFILE_CPU`, `CDP_PROFILE_CLICKED`, `CDP_PROFILE_EVALUATED`, `CDP_PROFILE_FAILED`, `CDP_CONNECT`, `CDP_COMMAND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ProfileCdp` | `timeoutMs` | `number` | Command timeout (ms) |
| `ProfileCdpHttp` | `alpn` | `[string]` | ALPN |
| `ProfileCdpHttp` | `bodyMethods` | `[string]` | Body methods |
| `ProfileCdpHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ProfileCdpHttp` | `credential` | `secret` | Credential |
| `ProfileCdpHttp` | `credentialEncode` | `string` | Credential encode |
| `ProfileCdpHttp` | `credentialHeader` | `string` | Credential header |
| `ProfileCdpHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ProfileCdpHttp` | `credentialIn` | `string` | Credential placement |
| `ProfileCdpHttp` | `credentialName` | `string` | Credential name |
| `ProfileCdpHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ProfileCdpHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ProfileCdpHttp` | `credentialScope` | `string` | Credential scope |
| `ProfileCdpHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ProfileCdpHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ProfileCdpHttp` | `hexDigits` | `string` | Hex digits |
| `ProfileCdpHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ProfileCdpHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ProfileCdpHttp` | `lengthPattern` | `string` | Content length |
| `ProfileCdpHttp` | `maxBody` | `number` | Largest body |
| `ProfileCdpHttp` | `maxHead` | `number` | Largest head |
| `ProfileCdpHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ProfileCdpHttp` | `pool` | `string` | Connection pool |
| `ProfileCdpHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ProfileCdpHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `ProfileCdpHttp` | `recvBytes` | `number` | Read size |
| `ProfileCdpHttp` | `serverName` | `string` | Server name |
| `ProfileCdpHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ProfileCdpHttp` | `statusLinePattern` | `string` | Status line |
| `ProfileCdpHttp` | `stepOwner` | `string` |  |
| `ProfileCdpHttp` | `streams` | `[string]` | Streams |
| `ProfileCdpHttp` | `targetPattern` | `string` | Target |
| `ProfileCdpHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `ProfileCdpHttp` | `tokenPattern` | `string` | Token |
| `ProfileCdpHttp` | `valuePattern` | `string` | Header value |
| `ProfileCdpWs` | `acceptGuid` | `string` | Accept GUID |
| `ProfileCdpWs` | `alpn` | `[string]` | ALPN |
| `ProfileCdpWs` | `dynamicHost` | `boolean` | Dynamic host |
| `ProfileCdpWs` | `host` | `string` | Host |
| `ProfileCdpWs` | `hostPattern` | `string` | Host |
| `ProfileCdpWs` | `maxHead` | `number` | Largest head |
| `ProfileCdpWs` | `maxMessage` | `number` | Largest message |
| `ProfileCdpWs` | `pathPattern` | `string` | Path |
| `ProfileCdpWs` | `port` | `number` | Port |
| `ProfileCdpWs` | `recvBytes` | `number` | Read size |
| `ProfileCdpWs` | `reservedHeaders` | `[string]` | Reserved headers |
| `ProfileCdpWs` | `serverName` | `string` | Server name |
| `ProfileCdpWs` | `statusLinePattern` | `string` | Status line |
| `ProfileCdpWs` | `tls` | `boolean` | TLS |
| `ProfileCdpWs` | `tokenPattern` | `string` | Token |
| `ProfileCdpWs` | `valuePattern` | `string` | Header value |
| `ProfileCdpDelay` | `delayMs` | `number` | Delay (ms) |
| `CdpProfile` | `categories` | `string` | Trace categories |
| `CdpProfile` | `cpuIntervalUs` | `number` | CPU sampling interval |
| `CdpProfile` | `groups` | `Map<string,string>` | Activity groups |
| `CdpProfile` | `heapIntervalBytes` | `number` | Heap sampling interval |
| `CdpProfile` | `longTaskMs` | `number` | Long task |
| `CdpProfile` | `topSites` | `number` | Sites listed |

### `std-cdp-screencast`

films a browser page as it paints, over its own Chrome DevTools Protocol connection (a composed std-cdp; the debugging port is the composed ScreencastCdpHttp and ScreencastCdpWs knobs). SCREENCAST_CONNECT { targetId } connects, attaches to that page target with a flat session (Target.attachToTarget; std-chrome's CHROME_READY names the target), enables Page and answers SCREENCAST_READY. SCREENCAST_START { maxWidth, maxHeight } answers SCREENCAST_STARTED and takes the page's region maxWidth by maxHeight from its top left as a JPEG at the quality knob (Page.captureScreenshot, what the page shows now, not Page.startScreencast's damage frames, which can paint a stale picture of an idle page); each one answers SCREENCAST_FRAME { jpeg, atMs, ack } (atMs is when it was taken, in milliseconds; ack counts the frames) and the next is taken only after SCREENCAST_ACK { ack }, so the receiver sets the pace and no frame is dropped on the way. A shot with no JPEG data answers SCREENCAST_FAILED bad-frame. SCREENCAST_STOP stops taking frames and answers SCREENCAST_STOPPED { frames }. Refusals and protocol errors answer SCREENCAST_FAILED { code, error }.

```clojure
uses CdpScreencast from "std/behaviors/std-cdp-screencast"
```

Entity: `CdpScreencastRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ScreencastCdp` | `CDP_CONNECT`, `CDP_COMMAND`, `CDP_DISCONNECT`, `CDP_DRAIN`, `CDP_TIMEOUT`, `CDP_WS_OPENED`, `CDP_WS_MESSAGE`, `CDP_WS_CLOSED`, `CDP_WS_FAILED`, `CDP_VERSION`, `CDP_CONNECT_FAILED`, `CDP_PROBED` | `CDP_CONNECTED`, `CDP_REPLY`, `CDP_ERROR`, `CDP_EVENT`, `CDP_DISCONNECTED`, `CDP_FAILED`, `CDP_STRAY`, `CDP_HTTP_SEND`, `CDP_WS_OPEN`, `CDP_WS_SEND`, `CDP_WS_CLOSE`, `CDP_TIMER_ARM`, `CDP_TIMER_CANCEL`, `CDP_PROBED`, `CDP_CONNECT_FAILED`, `CDP_DRAIN` |
| `ScreencastCdpHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `ScreencastCdpWs` | `WC_SOCK_CLOSED`, `WC_IO_FAILED`, `WC_SENT`, `WC_READ`, `WC_MASKED`, `WC_RANDOM_FAILED`, `WC_KEYED`, `WS_CLOSE`, `WS_SEND`, `WS_OPEN`, `WC_CONNECTED`, `WC_WANT`, `WC_ADVANCE`, `WC_HEAD`, `WC_HEADER`, `WC_FRAME`, `WC_MESSAGE` | `WS_OPENED`, `WS_MESSAGE`, `WS_CLOSED`, `WS_FAILED`, `WC_RANDOM_FAILED`, `WC_KEYED`, `WC_MASKED`, `WC_CONNECTED`, `WC_SENT`, `WC_READ`, `WC_IO_FAILED`, `WC_SOCK_CLOSED`, `WC_ADVANCE`, `WC_WANT`, `WC_HEAD`, `WC_HEADER`, `WC_FRAME`, `WC_MESSAGE` |
| `ScreencastCdpDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `CdpScreencast` | `SCREENCAST_CONNECT`, `SCREENCAST_START`, `SCREENCAST_STOP`, `SCREENCAST_ACK`, `SCREENCAST_CDP_CONNECTED`, `SCREENCAST_CDP_REPLY`, `SCREENCAST_CDP_ERROR`, `SCREENCAST_CDP_FAILED` | `SCREENCAST_READY`, `SCREENCAST_STARTED`, `SCREENCAST_FRAME`, `SCREENCAST_STOPPED`, `SCREENCAST_FAILED`, `CDP_CONNECT`, `CDP_COMMAND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ScreencastCdp` | `timeoutMs` | `number` | Command timeout (ms) |
| `ScreencastCdpHttp` | `alpn` | `[string]` | ALPN |
| `ScreencastCdpHttp` | `bodyMethods` | `[string]` | Body methods |
| `ScreencastCdpHttp` | `chunkSizePattern` | `string` | Chunk size |
| `ScreencastCdpHttp` | `credential` | `secret` | Credential |
| `ScreencastCdpHttp` | `credentialEncode` | `string` | Credential encode |
| `ScreencastCdpHttp` | `credentialHeader` | `string` | Credential header |
| `ScreencastCdpHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `ScreencastCdpHttp` | `credentialIn` | `string` | Credential placement |
| `ScreencastCdpHttp` | `credentialName` | `string` | Credential name |
| `ScreencastCdpHttp` | `credentialOptional` | `boolean` | Credential optional |
| `ScreencastCdpHttp` | `credentialPrefix` | `string` | Credential prefix |
| `ScreencastCdpHttp` | `credentialScope` | `string` | Credential scope |
| `ScreencastCdpHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `ScreencastCdpHttp` | `framingHeaders` | `[string]` | Framing headers |
| `ScreencastCdpHttp` | `hexDigits` | `string` | Hex digits |
| `ScreencastCdpHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `ScreencastCdpHttp` | `keepAlive` | `boolean` | Keep the connection |
| `ScreencastCdpHttp` | `lengthPattern` | `string` | Content length |
| `ScreencastCdpHttp` | `maxBody` | `number` | Largest body |
| `ScreencastCdpHttp` | `maxHead` | `number` | Largest head |
| `ScreencastCdpHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `ScreencastCdpHttp` | `pool` | `string` | Connection pool |
| `ScreencastCdpHttp` | `poolUses` | `number` | Calls per pooled socket |
| `ScreencastCdpHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `ScreencastCdpHttp` | `recvBytes` | `number` | Read size |
| `ScreencastCdpHttp` | `serverName` | `string` | Server name |
| `ScreencastCdpHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `ScreencastCdpHttp` | `statusLinePattern` | `string` | Status line |
| `ScreencastCdpHttp` | `stepOwner` | `string` |  |
| `ScreencastCdpHttp` | `streams` | `[string]` | Streams |
| `ScreencastCdpHttp` | `targetPattern` | `string` | Target |
| `ScreencastCdpHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `ScreencastCdpHttp` | `tokenPattern` | `string` | Token |
| `ScreencastCdpHttp` | `valuePattern` | `string` | Header value |
| `ScreencastCdpWs` | `acceptGuid` | `string` | Accept GUID |
| `ScreencastCdpWs` | `alpn` | `[string]` | ALPN |
| `ScreencastCdpWs` | `dynamicHost` | `boolean` | Dynamic host |
| `ScreencastCdpWs` | `host` | `string` | Host |
| `ScreencastCdpWs` | `hostPattern` | `string` | Host |
| `ScreencastCdpWs` | `maxHead` | `number` | Largest head |
| `ScreencastCdpWs` | `maxMessage` | `number` | Largest message |
| `ScreencastCdpWs` | `pathPattern` | `string` | Path |
| `ScreencastCdpWs` | `port` | `number` | Port |
| `ScreencastCdpWs` | `recvBytes` | `number` | Read size |
| `ScreencastCdpWs` | `reservedHeaders` | `[string]` | Reserved headers |
| `ScreencastCdpWs` | `serverName` | `string` | Server name |
| `ScreencastCdpWs` | `statusLinePattern` | `string` | Status line |
| `ScreencastCdpWs` | `tls` | `boolean` | TLS |
| `ScreencastCdpWs` | `tokenPattern` | `string` | Token |
| `ScreencastCdpWs` | `valuePattern` | `string` | Header value |
| `ScreencastCdpDelay` | `delayMs` | `number` | Delay (ms) |
| `CdpScreencast` | `quality` | `number` | JPEG quality |

### `std-http-boot-gate`

the boot gate of the HTTP server program: what the orbital-server boot path does with boot_env_problems. At INIT it reads the declared variables one at a time with os/getenv (an unset one reads as blank) and, when the last is read, asks std-boot-env-check ENV_CHECK { env, production, mock }: production is NODE_ENV equal to production, mock is the mock knob or ALMADAR_INTEGRATIONS_MODE equal to mock. It hears ENV_CHECKED { problems, ok } and CORS_CONFIGURED; when it has heard both and the deployment is cleared it emits BOOT_CLEARED, which tells std-http1 to bind. Under production a non-empty problems list emits BOOT_REFUSED { problems } and the boot never clears; outside production it emits BOOT_WARNED { problems } and clears. A variable the grant does not let the gate read emits BOOT_REFUSED with the reason. With services called and integrations not mocked it asks credential-list and sends std-credential-admin CRED_ADMIN_BOOT_CHECK: the catalog is the registry services, held is the names the store holds plus the declared names the host environment sets (credential-list env). A required credential of a called service in neither is owed: under production the boot is refused naming it, elsewhere it warns. Bound to spec/net/http-boot-gate.lolo and spec/net/http-boot-gate.replay.goldens.json.

```clojure
uses HttpBootGate from "std/behaviors/std-http-boot-gate"
```

Entity: `BootRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `BootGate` | `READ_NODE_ENV`, `READ_AUTH_PROVIDER`, `READ_OIDC_ISSUER_URL`, `READ_OIDC_AUDIENCE`, `READ_FIREBASE_PROJECT_ID`, `READ_FIREBASE_SERVICE_ACCOUNT_PATH`, `READ_ALMADAR_INTEGRATIONS_MODE`, `ENV_COLLECTED`, `CRED_LISTED`, `CRED_UNLISTED`, `CRED_ADMIN_OWED`, `ENV_ASK`, `ENV_UNREAD`, `ENV_CHECKED`, `CORS_CONFIGURED`, `GATE_PID`, `GATE_ENDING`, `GATE_END_FAILED` | `READ_NODE_ENV`, `READ_AUTH_PROVIDER`, `READ_OIDC_ISSUER_URL`, `READ_OIDC_AUDIENCE`, `READ_FIREBASE_PROJECT_ID`, `READ_FIREBASE_SERVICE_ACCOUNT_PATH`, `READ_ALMADAR_INTEGRATIONS_MODE`, `ENV_COLLECTED`, `CRED_LISTED`, `CRED_UNLISTED`, `ENV_ASK`, `ENV_UNREAD`, `GATE_PID`, `GATE_ENDING`, `GATE_END_FAILED`, `ENV_CHECK`, `CRED_ADMIN_BOOT_CHECK`, `BOOT_CLEARED`, `BOOT_WARNED`, `BOOT_REFUSED` |
| `BootGateDemo` | `CATALOG_FAILED` | none |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `BootGate` | `calledServices` | `[string]` | Called services |
| `BootGate` | `mock` | `boolean` | Mock integrations |

### `std-http-client`

an HTTP/1.1 client in .lolo over os/tcp-connect, os/send, os/recv and os/close, bytes/* and str/*: one call per frame, the wire of the retired runtime drivers/http_request loop. HTTP_SEND { key, host, port, tls, serverName, method, target, headers, body, stream } opens a socket (tls true: the kernel runs the TLS handshake and offers http/1.1), writes the request with connection: close, reads the head (an interim 1xx head is skipped), then the body by the head (none, content-length, chunked with trailers skipped, or until the peer closes), and answers HTTP_REPLIED { key, status, headers, body } for any status. stream sse or jsonl answers each complete frame as HTTP_STREAM_EVENT { key, data, event, id } while the body is still arriving. The framing is std-http-frame, composed in this atom as the sibling trait ClientFrame: a program that asks for a stream composes ClientFrame beside this trait. A request the atom will not write answers HTTP_FAILED kind refused before any socket opens; a transport failure keeps kind denied, timeout or tls (a handshake or certificate failure), else io. HTTP_CANCEL { key } aborts the call in flight: its socket is closed, a connect that answers late is closed, a send or read that answers late is dropped, and nothing is answered. When a call ends its fields (key, request, head, buffers, body parts, status, headers and counters) return to their defaults, once its socket is closed or put back in the pool, or at once when it had none or keeps it idle; the idle, leased and parked sockets stay, so a keyed row (std-http-keyed) goes quiet and is dropped (EXEC-STEP-1b). A credential header (the credential, credentialHeader, credentialPrefix and credentialOptional knobs) is written after the host header as an os/send credential segment, so the value never enters program data; a credential that is not held fails the send as denied, or is skipped when credentialOptional. The credentialIn knob moves the credential to the query string (credentialName, uri-encoded by the host) or the last field of a form body (credentialName, form-encoded, content-length counting the encoded value); credentialEncode base64 with the prefix Basic writes a basic-auth header from one user:pass credential. A placement the atom cannot write answers HTTP_FAILED kind refused. Nothing follows a redirect. One call is in flight per frame; the store seam gives every ask its own frame (EXEC-STORE-4).

```clojure
uses HttpClient from "std/behaviors/std-http-client"
```

Entity: `HttpFlight` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ClientFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `HttpClient` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HttpClient` | `alpn` | `[string]` | ALPN |
| `HttpClient` | `bodyMethods` | `[string]` | Body methods |
| `HttpClient` | `chunkSizePattern` | `string` | Chunk size |
| `HttpClient` | `credential` | `secret` | Credential |
| `HttpClient` | `credentialEncode` | `string` | Credential encode |
| `HttpClient` | `credentialHeader` | `string` | Credential header |
| `HttpClient` | `credentialHeaders` | `[string]` | Credential headers |
| `HttpClient` | `credentialIn` | `string` | Credential placement |
| `HttpClient` | `credentialName` | `string` | Credential name |
| `HttpClient` | `credentialOptional` | `boolean` | Credential optional |
| `HttpClient` | `credentialPrefix` | `string` | Credential prefix |
| `HttpClient` | `credentialScope` | `string` | Credential scope |
| `HttpClient` | `dynamicHost` | `boolean` | Dynamic host |
| `HttpClient` | `framingHeaders` | `[string]` | Framing headers |
| `HttpClient` | `hexDigits` | `string` | Hex digits |
| `HttpClient` | `host` | `HttpHostPart` | Host |
| `HttpClient` | `keepAlive` | `boolean` | Keep the connection |
| `HttpClient` | `lengthPattern` | `string` | Content length |
| `HttpClient` | `maxBody` | `number` | Largest body |
| `HttpClient` | `maxHead` | `number` | Largest head |
| `HttpClient` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `HttpClient` | `pool` | `string` | Connection pool |
| `HttpClient` | `poolUses` | `number` | Calls per pooled socket |
| `HttpClient` | `port` | `HttpPortPart` | Port |
| `HttpClient` | `recvBytes` | `number` | Read size |
| `HttpClient` | `serverName` | `string` | Server name |
| `HttpClient` | `signatureHeaders` | `[string]` | Signature headers |
| `HttpClient` | `statusLinePattern` | `string` | Status line |
| `HttpClient` | `stepOwner` | `string` |  |
| `HttpClient` | `streams` | `[string]` | Streams |
| `HttpClient` | `targetPattern` | `string` | Target |
| `HttpClient` | `tls` | `HttpTlsPart` | TLS |
| `HttpClient` | `tokenPattern` | `string` | Token |
| `HttpClient` | `valuePattern` | `string` | Header value |

### `std-http-compress`

response compression for an HTTP server program, between the answer emitters (router, dispatch, static-files) and std-http1, bound to spec/net/http-compress.lolo. Each request is its own keyed row (entity CompressRequest, id cmp-<requestId>, trait HttpCompress): REQUEST_RECEIVED { requestId, method, path, headers } opens it with the request's method, path and headers, and ANSWER { requestId, status, headers, body } (the organism renames the emitters' RESPOND to ANSWER) and HTTP_DECIDED { requestId, compress } step the same row by a per clause on the request id, so no step scans or rewrites a list of requests. The row re-emits RESPOND { requestId, status, headers, body } for std-http1 to write. An answer passes through untouched when it has no recorded request, a 204 or 304 status, an empty body, or a content-encoding of its own. Any other answer asks the policy (HTTP_DECIDE with the real responseSize and responseType, answered HTTP_DECIDED { compress }): none, a preflight, an event stream and a body under the policy minimum send the identity body; br tries BROTLI and gzip tries GZIP. The row asks its encoder with its own key (GZIP { data, key } or BROTLI { data, key }), and the composer keys each encoder run to that key, so every request's encoding runs on its own row (EXEC-STEP-1a) and none waits for another's; the encoder's answer echoes the key and steps this row again (GZIP_ANSWERED, BROTLI_ANSWERED, GZIP_REFUSED, BROTLI_REFUSED). An encoding is applied only when the encoded body is strictly smaller than the original, then the answer carries content-encoding and vary: accept-encoding; anything that does not shrink, br included, sends identity, so serving never grows a body. A refused GZIP or BROTLI sends identity. Server-sent events do not pass through this atom: std-sse writes RESPOND_HEAD, RESPOND_CHUNK and RESPOND_END to std-http1 directly, and STREAM_CLOSED drops the request row of a stream.

```clojure
uses HttpCompress from "std/behaviors/std-http-compress"
```

Entity: `CompressRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HttpCompress` | `REQUEST_RECEIVED`, `STREAM_CLOSED`, `ANSWER`, `HTTP_DECIDED`, `GZIP_ANSWERED`, `BROTLI_ANSWERED`, `GZIP_REFUSED`, `BROTLI_REFUSED`, `CANDIDATE`, `ENCODE_REFUSED` | `RESPOND`, `HTTP_DECIDE`, `GZIP`, `BROTLI`, `CANDIDATE`, `ENCODE_REFUSED` |

### `std-http-dispatch`

the dispatch routes of the HTTP server program that replace orbital-server's events, inputs and hooks routes, bound to spec/net/server-dispatch.lolo. It listens to REQUEST_RECEIVED from std-http1 for paths under dispatchPrefix and hooksPrefix and answers RESPOND { requestId, status, headers, body }; set std-http-router's externalPrefix to dispatchPrefix so the router counts such a request and leaves it here. Routes: POST orbitals/:orbital/events and POST orbitals/:orbital/traits/:trait/entities/:id/events dispatch an EventRequest { event, targetTrait?, entityId?, payload?, clientId?, locale?, traits?, mount?, delivery?, dispatchLog? } through a program/dispatch keyed dispatch-<requestId> (so it runs after the request's dispatch commits and its answer is matched by that key) with the option wire: true and the request’s stream flag, which asks the host for the EventResponse itself (success, transitioned, states, emittedEvents, clientEffectsByTrait, rejections, guardFailed, ...) instead of the model outcome; the body of the answer IS that wire, 200, except a rejection not-an-external-input, inbound-only-event or not-client-sendable (an event no client can send, G-CROSS-959), which is 403 with the same body. A failed dispatch answers { error, code } with 404 ORBITAL_NOT_FOUND, 400 LOCALE_NOT_DECLARED or NO_TRAIT, else 500 EVENT_PROCESSING_ERROR. A request naming no trait (discovery), a traits list (declared) or a mount list is the host's to resolve: the atom passes targetTrait, entityId, traits, mount, clientId and locale as options and does not guess. POST orbitals/:orbital/inputs dispatches only a declared external input (the host refuses the rest as not-an-external-input, 403) and GET orbitals/inputs answers 200 { success: true, inputs } from program/inputs. ?stream=true or an Accept of text/event-stream answers the same dispatch as server-sent events through std-sse: the host’s ordered items unchanged, including their timestamps and terminal { type: complete, data: the response, timestamp }, and { type: error, data: { message } } on failure. Every dispatch route presents its bearer and the clientId of its body (BEARER_VERIFY, answered by std-identity-binding with IDENTITY_BOUND, IDENTITY_ANONYMOUS or IDENTITY_REFUSED { requestId, reason }): a verified one is admitted once std-identity-binding has signed the request's client session in (the request event then runs with @user the identity row; the dispatch carries no viewer, and a request naming no client session cannot carry an identity), a refused one is 401 { error: Unauthorized, code: UNAUTHORIZED }, and a request with no bearer runs anonymous, or is 401 when requireSignIn is on. When the client session has ended (EXEC-DIST-9), the kernel refuses a request that is not a mount and it is answered 409 { error, code: SESSION_ENDED }, so the client mounts again; the bearer binds an ended session like any other, so the mount that revives it runs as that viewer (EXEC-IDENTITY-3). POST hooks/:name, outside the guard, emits HOOK_DELIVERED { name, headers, body } and delivers the body text and headers to the program's inbound handler of that name with a keyed program/dispatch { inbound, body, headers }, which runs after the request's dispatch commits; the answer is the handler's { status, body } as application/json, which is 404 for a hook the program does not serve and 500 inbound-unanswered for a handler that answers nothing in its delivering dispatch, and a failed delivery is 500 { error, code: HOOK_DELIVERY_FAILED }. POST orbitals/resolve-rows reads { ref, clientId? }, emits RESOLVE_ROWS_REQUESTED and resolves that reference with (program/resolve-rows ref { clientId }), so the kernel applies that client session's identity, answering 200 { rows, total }, or the failure the host names (a malformed reference is its 400 INVALID_REQUEST) else 500 RESOLVE_ROWS_ERROR; malformed JSON answers 400. Any other path under dispatchPrefix is 404 { error, code: NOT_FOUND }. Requests are told apart by requestId, and each in-flight request is its own keyed row of DispatchRequest (id req-<requestId>) holding its route, body, answer headers and server-sent frames, reached by a listens per clause on requestId (std-http-server keys REQUEST_RECEIVED, ROUTE_EXTERNAL, REQUEST_ANSWERED and the IDENTITY_* answers that way); a row's own keyed program/dispatch, program/resolve-rows and program/inputs answers return to it, and it returns to its defaults, and is dropped, when its request is answered or its stream closed. No step scans a list of requests, and no request waits for another: the kernel's dispatch lane orders the program/dispatch asks in admission order.

```clojure
uses HttpDispatch from "std/behaviors/std-http-dispatch"
```

Entity: `DispatchRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ServerDispatch` | `ROUTE_EXTERNAL`, `REQUEST_ANSWERED`, `ROUTE_DISPATCH`, `HOOK_ANSWERED`, `HOOK_FAILED`, `IDENTITY_BOUND`, `IDENTITY_ANONYMOUS`, `IDENTITY_REFUSED`, `DISPATCH_ADMITTED`, `DISPATCH_QUEUED`, `DISPATCH_RUN`, `DISPATCH_PREPARED`, `RESOLVE_ROWS_REQUESTED`, `ROWS_ANSWERED`, `ROWS_FAILED`, `TRACE_ANSWERED`, `INPUTS_ANSWERED`, `DISPATCH_ANSWERED`, `FRAME_NEXT`, `DISPATCH_FAILED`, `INPUTS_FAILED`, `DISPATCH_DONE` | `ROWS_ANSWERED`, `ROWS_FAILED`, `RESPOND`, `SSE_OPEN`, `SSE_SEND`, `SSE_CLOSE`, `BEARER_VERIFY`, `REQUEST_UNAUTHORIZED`, `HOOK_DELIVERED`, `RESOLVE_ROWS_REQUESTED`, `ROUTE_DISPATCH`, `DISPATCH_ADMITTED`, `DISPATCH_QUEUED`, `FRAME_NEXT`, `DISPATCH_PREPARED`, `DISPATCH_ANSWERED`, `INPUTS_ANSWERED`, `TRACE_ANSWERED`, `DISPATCH_FAILED`, `INPUTS_FAILED`, `HOOK_ANSWERED`, `HOOK_FAILED`, `DISPATCH_RUN`, `DISPATCH_DONE`, `DISPATCH_REQUESTED`, `INPUT_REQUESTED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ServerDispatch` | `apiPrefix` | `string` | API prefix |
| `ServerDispatch` | `dispatchPrefix` | `string` | Dispatch prefix |
| `ServerDispatch` | `hooksPrefix` | `string` | Hooks prefix |
| `ServerDispatch` | `requireSignIn` | `boolean` | Require sign-in |
| `ServerDispatch` | `topology` | `string` | Topology |
| `ServerDispatch` | `traceSteps` | `number` | Trace steps |

### `std-http-fetch`

the HTTP client of a program that runs in a browser host, which has no sockets (spec/net/http-fetch.lolo). It answers the events std-http-client answers: HTTP_SEND { key, method, target, headers, body, stream } becomes one os/fetch of method, origin knob plus target, the headers and the body bytes (timeoutMs from the knob), and the host's raw status, headers and body come back as HTTP_REPLIED { key, status, headers, body } for any status (header names lower-cased, repeats joined with a comma and a space, as std-http-client). The origin knob must be declared in egress; the kernel answers an undeclared origin denied without asking the host. A request the atom will not write (method, header or target the patterns refuse, or a header naming framing or a credential) answers HTTP_FAILED kind refused, as std-http-client. A stream of sse or jsonl asks os/fetch with stream true: the host answers at the head, the body is read with os/recv on the handle (config.recvBytes at a time) and each complete frame is answered as HTTP_STREAM_EVENT { key, data, event, id } while the body is still arriving (the framing of std-http-client) The framing is std-http-frame, composed in this atom as the sibling trait FetchFrame: a program that asks for a stream composes FetchFrame beside this trait., then HTTP_REPLIED with an empty body when the body ends and the handle is closed. One stream is in flight per frame; a second HTTP_SEND meanwhile answers HTTP_FAILED kind refused. Any other stream answers HTTP_FAILED kind refused. A host failure keeps its kind denied or timeout, else io; a native host answers os/fetch unsupported, which is io here: a native program composes std-http-client instead. Nothing follows a redirect that the host's fetch does not.

```clojure
uses HttpFetch from "std/behaviors/std-http-fetch"
```

Entity: `HttpFetchFlight` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `FetchFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `HttpFetch` | `HTTP_SEND`, `HF_REPLIED`, `HF_FAILED`, `HF_CLOSED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_IO_FAILED`, `HF_READ`, `HF_FRAMED`, `HF_DRAINED`, `HF_FRAME_EVENT`, `HF_FRAME_FAILED`, `HF_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HF_HEAD`, `HF_HEAD_FAILED`, `HF_READ`, `HF_IO_FAILED`, `HF_FRAMED`, `HF_AFTER`, `HF_FRAME`, `HF_CLOSED`, `HF_REPLIED`, `HF_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HttpFetch` | `credentialHeaders` | `[string]` | Credential headers |
| `HttpFetch` | `framingHeaders` | `[string]` | Framing headers |
| `HttpFetch` | `maxBody` | `number` | Largest body |
| `HttpFetch` | `origin` | `url` | Origin |
| `HttpFetch` | `recvBytes` | `number` | Read size |
| `HttpFetch` | `streams` | `[string]` | Streams |
| `HttpFetch` | `targetPattern` | `string` | Target |
| `HttpFetch` | `timeoutMs` | `number` | Timeout |
| `HttpFetch` | `tokenPattern` | `string` | Token |
| `HttpFetch` | `valuePattern` | `string` | Header value |

### `std-http-frame`

the one stream framer of the HTTP clients (spec/net/http-frame.lolo): std-http-client and std-http-fetch each compose it beside their client trait. FRAME_RUN { key, stream, data, final } frames the unframed body bytes: sse cuts blocks at a blank line (LF LF or CRLF CRLF, whichever comes first), joins the data lines with LF, takes the last event and id line, skips comment lines and a block with no data line; jsonl cuts lines at LF and skips an empty line. Each complete frame answers FRAME_EVENT { key, data, event, id } in order, then FRAME_DRAINED { key, rest } answers the bytes not yet framed. A block or line that is not valid UTF-8 answers FRAME_FAILED { key, error, kind encoding } and nothing after it is framed. final true closes an unterminated tail with the stream's terminator so it is delivered once. The framer keeps nothing between calls; the caller owns the buffer.

```clojure
uses HttpFrame from "std/behaviors/std-http-frame"
```

Entity: `HttpFrameRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |

### `std-http-keyed`

concurrent HTTP calls by key (spec/net/http-keyed.lolo): one std-http-client trait (KeyedHttp) whose rows are addressed by the call key, and its one stream framer (KeyedFrame). A caller routes its HTTP_SEND { key, method, target, headers, body, stream } and HTTP_CANCEL { key } to HttpKeyed, which re-emits them and KeyedHttp hears each with `per @payload.key`; the kernel gives each key its own row of the client, so its own socket, head and body state, and creates it on first use (INIT runs once). The client's answers are keyed and unchanged: HTTP_REPLIED { key, status, headers, body }, HTTP_FAILED { key, error, kind } and, for a stream of sse or jsonl, HTTP_STREAM_EVENT { key, data, event, id }. The framer is stateless, so every row shares KeyedFrame, and the frames it answers return to their row by `per @payload.key`. A second HTTP_SEND on a key whose call is in flight answers HTTP_FAILED kind refused (std-http-client's one call per frame); a key that is not a non-empty string is refused by the `per` clause as DELIVERY_REJECTED (reason key-invalid) from HttpKeyed, which hears it and answers HTTP_FAILED with an empty key and kind refused itself (a refused HTTP_CANCEL has no answer, as a cancel never has one). A row returns to its defaults, and so is dropped, when its call ends and its socket is closed. Every key is one call, so KeyedHttp keeps no socket on its row (keepAlive false): a kept socket would hold the row and the socket for good with no later call to reuse it; a composer that wants connections reused sets keepAlive true with a pool, which parks each answered socket in the program-wide pool instead of on the row. No slot count or queue: the number of keys in flight is the caller's. The host, port, tls, serverName and credential knobs are set once on KeyedHttp (the net grant names that host); a call site that restates KeyedHttp's listens restates every `per` clause with it. The answers come from KeyedHttp.

```clojure
uses HttpKeyed from "std/behaviors/std-http-keyed"
```

Entity: `KeyedCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `KeyedFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `HttpKeyed` | `HTTP_SEND`, `HTTP_CANCEL`, `KEY_REFUSED` | `HTTP_FAILED`, `DELIVERY_REJECTED`, `KEYED_SEND`, `KEYED_CANCEL` |
| `KeyedHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HttpKeyed` | `stepOwner` | `string` |  |
| `KeyedHttp` | `alpn` | `[string]` | ALPN |
| `KeyedHttp` | `bodyMethods` | `[string]` | Body methods |
| `KeyedHttp` | `chunkSizePattern` | `string` | Chunk size |
| `KeyedHttp` | `credential` | `secret` | Credential |
| `KeyedHttp` | `credentialEncode` | `string` | Credential encode |
| `KeyedHttp` | `credentialHeader` | `string` | Credential header |
| `KeyedHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `KeyedHttp` | `credentialIn` | `string` | Credential placement |
| `KeyedHttp` | `credentialName` | `string` | Credential name |
| `KeyedHttp` | `credentialOptional` | `boolean` | Credential optional |
| `KeyedHttp` | `credentialPrefix` | `string` | Credential prefix |
| `KeyedHttp` | `credentialScope` | `string` | Credential scope |
| `KeyedHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `KeyedHttp` | `framingHeaders` | `[string]` | Framing headers |
| `KeyedHttp` | `hexDigits` | `string` | Hex digits |
| `KeyedHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `KeyedHttp` | `keepAlive` | `boolean` | Keep the connection |
| `KeyedHttp` | `lengthPattern` | `string` | Content length |
| `KeyedHttp` | `maxBody` | `number` | Largest body |
| `KeyedHttp` | `maxHead` | `number` | Largest head |
| `KeyedHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `KeyedHttp` | `pool` | `string` | Connection pool |
| `KeyedHttp` | `poolUses` | `number` | Calls per pooled socket |
| `KeyedHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `KeyedHttp` | `recvBytes` | `number` | Read size |
| `KeyedHttp` | `serverName` | `string` | Server name |
| `KeyedHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `KeyedHttp` | `statusLinePattern` | `string` | Status line |
| `KeyedHttp` | `stepOwner` | `string` |  |
| `KeyedHttp` | `streams` | `[string]` | Streams |
| `KeyedHttp` | `targetPattern` | `string` | Target |
| `KeyedHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `KeyedHttp` | `tokenPattern` | `string` | Token |
| `KeyedHttp` | `valuePattern` | `string` | Header value |

### `std-http-policy`

the HTTP policy a served app answers with, as one pure decision. HTTP_DECIDE { requestId, method, path, headers, contentLength, responseSize, responseType } answers HTTP_DECIDED { requestId (echoed), verdict, status, responseHeaders, compress }. Any OPTIONS request is a preflight: status 200 at once, CORS grant plus allow-methods and the mirrored request headers, nothing else applied. Otherwise a body over bodyLimitBytes is refused 413 (payload-too-large); else ok 200. An origin on corsOrigins (the knob, replaced at runtime by CONFIGURE { corsOrigins }, or, with the originsFromEnv knob on (the default), read at INIT from the CORS_ORIGIN environment variable as a comma list, trimmed, blanks dropped, the knob when it is blank, answering CORS_CONFIGURED { corsOrigins } or CORS_FAILED { error, kind }) is echoed in access-control-allow-origin with allow-credentials true (an entry with one * stands for exactly one DNS label: letters, digits, dash), an unlisted or absent one gets no grant. A path starting with apiPrefix also carries the securityHeaders set (the helmet 8 defaults); a page gets none. compress is br when accepted, else gzip, else none; none for a preflight, an event stream, or a response under minCompressBytes.

```clojure
uses HttpPolicy from "std/behaviors/std-http-policy"
```

Entity: `HttpExchange` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HttpPolicy` | `CONFIGURE`, `ORIGINS_READ`, `ORIGINS_UNREAD`, `HTTP_DECIDE` | `HTTP_DECIDED`, `CORS_CONFIGURED`, `CORS_FAILED`, `ORIGINS_READ`, `ORIGINS_UNREAD` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HttpPolicy` | `allowMethods` | `string` | Allowed methods |
| `HttpPolicy` | `apiPrefix` | `string` | API prefix |
| `HttpPolicy` | `bodyLimitBytes` | `number` | Body limit (bytes) |
| `HttpPolicy` | `corsOrigins` | `[string]` | CORS origins |
| `HttpPolicy` | `minCompressBytes` | `number` | Minimum compress size (bytes) |
| `HttpPolicy` | `originsFromEnv` | `boolean` | Origins from environment |
| `HttpPolicy` | `securityHeaders` | `[HttpHeader]` | Security headers |

### `std-http-request`

the request builder above std-http-client, the request-composition half of the retired runtime drivers/http_request (request.rs, retry and pagination of driver.rs). HTTP_REQUEST { key, method, path, query, headers, json, form, text, bytes, multipartKind, multipartBoundary, multipartParts, stream, retryMax, retryOn, retryOnFailure, retryDelaysMs, paginate, maxPages } becomes HTTP_SEND for the wire atom. The query is percent-encoded in map order (queryEncoding uri is encodeURIComponent, rfc3986 also escapes ! ' ( ) *); at most one body is given: json (text already serialised, application/json), form (a map, application/x-www-form-urlencoded; formEncoding html writes a space as +), text, bytes, or multipart (kind related or form-data, a boundary the caller declares, parts each with a header map and exactly one of text or bytes, written as --boundary CRLF headers CRLF CRLF content CRLF and closed by --boundary-- CRLF); a content-type the caller gave wins. Retry: a reply whose status is in retryOn, or a failure whose kind is in retryOnFailure, is sent again up to retryMax times after delaysMs[attempt] (the last entry repeats), the wait being std-delay composed here (RETRY_WAIT starts it, ELAPSED sends again). Pagination: paginate link-header follows the rel=next target of each reply's link header (its path and query on the same origin), paginate caller waits for HTTP_NEXT { key, query } or HTTP_STOP { key } after each page; both stop at maxPages. Each page answers HTTP_PAGE { key, page, status, headers, body }, the end HTTP_RESULT { key, status, headers, body, attempts, pages } (the last reply) after the last page, a transport failure HTTP_REQUEST_FAILED { key, error, kind }. A request that cannot be built answers HTTP_REQUEST_REFUSED { key, error } and sends nothing. Credentials are not built here: authorization, cookie and api-key headers are refused by the wire atom; a bearer or api-key credential is the wire atom's credential knobs, filled into the os/send by the host. Each attempt has a deadline (the timeoutMs knob, or the request's own timeoutMs; 0 sets none): when it passes the wire call is aborted with HTTP_CANCEL and the attempt counts as a failure of kind timeout (retried when retryOnFailure names it, else HTTP_REQUEST_FAILED). HTTP_REQUEST_CANCEL { key } aborts the request in flight (wire call aborted, timers disarmed, nothing answered). Basic, aws-sigv4, oauth and jwt arms are not carried.

```clojure
uses HttpRequest from "std/behaviors/std-http-request"
```

Entity: `HttpRequestFlight` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RequestDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `RequestDeadline` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `HttpRequest` | `HTTP_REQUEST_NEXT`, `HTTP_REQUEST_CANCEL`, `HTTP_REQUEST`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `HC_BUILD`, `HC_TIMER`, `TIMEOUT_ELAPSED`, `HTTP_REPLIED`, `HTTP_FAILED`, `HC_LINK`, `RETRY_ELAPSED`, `HTTP_NEXT`, `HTTP_STOP` | `HTTP_SEND`, `HTTP_REQUEST_REFUSED`, `HTTP_REQUEST_FAILED`, `HTTP_PAGE`, `HTTP_RESULT`, `HC_LINK`, `HC_TIMER`, `HTTP_REQUEST_NEXT`, `HTTP_REQUEST`, `HC_BUILD`, `HC_HOST_READ`, `HC_HOST_UNREAD`, `HC_PORT_READ`, `HC_PORT_UNREAD`, `HC_TLS_READ`, `HC_TLS_UNREAD`, `RETRY_WAIT`, `RETRY_STOP`, `TIMEOUT_START`, `TIMEOUT_STOP`, `HTTP_CANCEL` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RequestDelay` | `delayMs` | `number` | Delay (ms) |
| `RequestDeadline` | `delayMs` | `number` | Delay (ms) |
| `HttpRequest` | `boundaryPattern` | `string` | Multipart boundary |
| `HttpRequest` | `bytesType` | `string` | Bytes content type |
| `HttpRequest` | `formEncoding` | `string` | Form encoding |
| `HttpRequest` | `formType` | `string` | Form content type |
| `HttpRequest` | `hostEnv` | `string` | Host variable |
| `HttpRequest` | `jsonType` | `string` | JSON content type |
| `HttpRequest` | `multipartKinds` | `[string]` | Multipart kinds |
| `HttpRequest` | `nextMarkers` | `[string]` | Next markers |
| `HttpRequest` | `paginations` | `[string]` | Paginations |
| `HttpRequest` | `portEnv` | `string` | Port variable |
| `HttpRequest` | `queryEncoding` | `string` | Query encoding |
| `HttpRequest` | `textType` | `string` | Text content type |
| `HttpRequest` | `timeoutMs` | `number` | Request timeout |
| `HttpRequest` | `tlsEnv` | `string` | TLS variable |

### `std-http-router`

the request pipeline of an HTTP server program, between std-http1 and the policy and rate-limiter atoms. Each in-flight request is its own keyed row of the RouterRequest entity (id req-<requestId>, the HttpRouter trait), never an entry in a list the router scans: HttpRouterFront hears REQUEST_RECEIVED { requestId, method, path, query, headers, body, peer }, works out the client address (trustedProxyHops) and opens the row with ROUTE_OPEN, and the policy, rate-limiter, identity, bearer, ticket and stream answers reach only the row of their requestId, which is dropped as soon as the request is answered. A stream request that waits for its ticket to be spent also has a one-field forwarding row of RouterTicketWait (id tkt-<ticket>, the HttpRouterTicket trait), because TICKET_TAKEN and TICKET_REFUSED name the ticket and not the request; the singleton keeps only the VAPID key and the tick invoker read at INIT, which every row is opened with. The row asks HTTP_DECIDE of std-http-policy and hears HTTP_DECIDED: a preflight is answered at once with the policy status and headers and an empty body, payload-too-large is answered 413 { error, code } as application/json, and an ok request whose path starts with apiPrefix is counted first (RATE_REQUEST, answered ADMITTED or THROTTLED by std-rate-limiter) while any other goes straight to routing. A throttled request is answered 429 as text/plain with the plain body Too many requests, please try again later. and ratelimit-* headers built from the verdict; an admitted one carries the same headers onto its answer. A Content-Length that is not a number is answered 400 { error, code BAD_CONTENT_LENGTH }. Routing is by method and path: GET healthPath answers 200 { status, version } as application/json, GET vapidPath answers 200 { publicKey } from env VAPID_PUBLIC_KEY or 404 { error } when unset; POST tickPath answers 404 when ORB_TICK_INVOKER is unset, otherwise verifies the bearer (email equals the invoker and email_verified true, else 401), runs program/tick for the authorized invoker and answers 200 { ran } or 500 { error, code TICK_ERROR }; every other request answers 404 { error, code }. Every answer is RESPOND { requestId, status, headers, body } for std-http1 to write and REQUEST_ANSWERED for the program; the request's row then returns to its defaults and is dropped. Bound to spec/net/http-router.lolo; the other routes, the bearer guard, hooks, SSE and static files are not in this slice.

```clojure
uses HttpRouter from "std/behaviors/std-http-router"
```

Entity: `RouteRequest` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `HttpRouterFront` | `VAPID_READ`, `VAPID_UNREAD`, `INVOKER_READ`, `INVOKER_UNREAD`, `REQUEST_RECEIVED` | `ROUTE_OPEN`, `VAPID_READ`, `VAPID_UNREAD`, `INVOKER_READ`, `INVOKER_UNREAD` |
| `HttpRouterTicket` | `STREAM_WAIT`, `STREAM_WAIT_DROP`, `TICKET_TAKEN`, `TICKET_REFUSED` | `STREAM_TAKEN`, `STREAM_REFUSED` |
| `HttpRouter` | `ROUTE_OPEN`, `HTTP_DECIDED`, `ADMITTED`, `THROTTLED`, `ROUTE_REQUEST`, `IDENTITY_BOUND`, `IDENTITY_ANONYMOUS`, `IDENTITY_REFUSED`, `TICKET_MINTED`, `TICKET_REFUSED`, `STREAM_CLOSED`, `STREAM_TAKEN`, `STREAM_REFUSED`, `BEARER_VERIFIED`, `TICK_ANSWERED`, `TICK_FAILED`, `BEARER_ANONYMOUS`, `BEARER_REFUSED` | `TICK_ANSWERED`, `TICK_FAILED`, `RESPOND`, `REQUEST_ANSWERED`, `REQUEST_RATE_LIMITED`, `ROUTE_CLIENT`, `ROUTE_EXTERNAL`, `ROUTE_HEALTH`, `ROUTE_REFUSED`, `HTTP_DECIDE`, `RATE_REQUEST`, `STREAM_OPEN_REQUESTED`, `MINT_IDENTITY_REQUIRED`, `BEARER_VERIFY`, `MINT_REQUESTED`, `SSE_OPEN`, `STREAM_AUTHORIZED`, `ROUTE_REQUEST`, `STREAM_WAIT`, `STREAM_WAIT_DROP` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `HttpRouterFront` | `trustedProxyHops` | `number` | Trusted proxy hops |
| `HttpRouter` | `apiPrefix` | `string` | API prefix |
| `HttpRouter` | `clientFallback` | `boolean` | Client fallback |
| `HttpRouter` | `dispatchPrefix` | `string` | Dispatch prefix |
| `HttpRouter` | `externalPrefixes` | `[string]` | External prefixes |
| `HttpRouter` | `healthPath` | `string` | Health path |
| `HttpRouter` | `requireSignIn` | `boolean` | Require sign-in |
| `HttpRouter` | `streamPath` | `string` | Stream path |
| `HttpRouter` | `tickPath` | `string` | Tick path |
| `HttpRouter` | `ticketPath` | `string` | Ticket path |
| `HttpRouter` | `vapidPath` | `string` | VAPID key path |
| `HttpRouter` | `version` | `string` | Version |

### `std-http1`

HTTP/1.1 over a raw TCP listener, in .lolo over os/tcp-listen, os/recv, os/send, os/close, bytes/* and str/*. LISTEN binds the host and port knobs as one keyed stream; each accepted connection is read until its head ends in CRLF CRLF (the end found by bytes/index-of), then until content-length body bytes have arrived (a transfer-encoding: chunked body is decoded per RFC 7230 section 4.1: hex size lines, chunk extensions ignored, CRLF framing, the 0 last chunk, trailer fields read and discarded), and is delivered once as REQUEST_RECEIVED { requestId (the connection's socket id), method, path, query, headers (names lower-cased, repeats joined with a comma and a space), body (bytes, delivered intact), peer }. The atom never routes. It answers a connection it cannot deliver: 400 for a head with any byte of 0x80 or above (checked on the bytes, never decoded) and for a head that is not an HTTP/1.0 or 1.1 request line followed by name: value lines and for a content-length that is not a number or repeats with another value, 400 for a request with both content-length and transfer-encoding and for malformed chunk framing, 501 for a transfer-encoding other than chunked, 431 for a head with no end after maxHead bytes or more than maxHeaders headers, 413 for a content-length or a decoded chunked body over maxBody. SEND_RESPONSE { requestId, status, headers, body (bytes) } answers a delivered request once: the status line with the standard reason phrase, the given headers, content-length (not for 204 and 304) and a connection header, then the body; RESPONDED { requestId, bytes } follows. Connections are kept alive by HTTP/1.1 rules: the connection stays open for the next request unless the request said connection: close, was HTTP/1.0 without keep-alive, or maxRequestsPerConn requests have been served on it, in which case it is closed after the response. A response can also be streamed: RESPOND_HEAD { requestId, status, headers } sends the head (chunked transfer-encoding on HTTP/1.1) and HEAD_SENT follows, each RESPOND_CHUNK { requestId, body } sends a piece and CHUNK_SENT follows, and RESPOND_END { requestId } finishes it. Every send carries its own key, so concurrent sends on one connection never collide. A client that disconnects mid-stream, or stays silent past a read timeout, surfaces as STREAM_IDLE and STREAM_CLOSED { requestId, reason }. RESPOND_REFUSED { requestId, kind, error } refuses a response and leaves the request pending: invalid for a status outside 200-599, a header name that is not a token, a value with a control character, a content-length, transfer-encoding or connection header (the atom writes the framing), or a body on 204 and 304; closed when no pending request has the id. Connections are keyed rows: the Http1Listener trait owns the listener stream and hands each accepted connection to its row, one row of Http1 per connection (id conn-<socket id>) holding that connection's bytes read so far and what its head said, so no step reads or rewrites a list of connections; each row also holds its own read timer (waitUntil, the idle timeout or the stream heartbeat) as a deadline tick on the row (EXEC-TICK-9), so there is no shared timer list; a finished connection returns its row to its defaults and the kernel drops it. SEND_RESPONSE and RESPOND_* reach the row by a per clause on requestId, and the connection timer by a per clause on its key. Parity with the native listener is gated by http1_listen_parity.

```clojure
uses Http1 from "std/behaviors/std-http1"
```

Entity: `Http1Server` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Http1Listener` | `LISTEN`, `PORT_READ`, `PORT_UNREAD`, `LISTENING`, `LISTEN_FAILED`, `CONN_ACCEPTED`, `LISTEN_CLOSED` | `HTTP1_LISTENING`, `HTTP1_LISTEN_FAILED`, `CONN_OPEN`, `LISTEN_FAILED`, `PORT_READ`, `PORT_UNREAD`, `LISTENING`, `CONN_ACCEPTED` |
| `Http1` | `CONN_OPEN`, `CONN_DONE`, `CONN_TIMER_ELAPSED`, `CHUNK_READ`, `CONN_FAILED`, `CONN_SHUT`, `RESPONSE_SENT`, `RESPONSE_FAILED`, `HEAD_SENT`, `SEND_DONE`, `SEND_FAILED`, `SEND_RESPONSE`, `RESPOND_HEAD`, `RESPOND_CHUNK`, `RESPOND_END`, `CONN_ADVANCE`, `HEAD_SEARCHED`, `HEAD_PARSED`, `BODY_CHECK`, `BODY_DECODE`, `BODY_DECODED`, `WANT_MORE`, `DELIVER` | `REQUEST_RECEIVED`, `RESPONDED`, `RESPOND_REFUSED`, `SEND_RESPONSE`, `CONN_ADVANCE`, `HEAD_SEARCHED`, `HEAD_PARSED`, `BODY_CHECK`, `BODY_DECODE`, `BODY_DECODED`, `WANT_MORE`, `DELIVER`, `STREAM_OPENED`, `CHUNK_SENT`, `STREAM_CLOSED`, `STREAM_IDLE`, `HEAD_SENT`, `SEND_DONE`, `SEND_FAILED`, `CONN_WAIT`, `CONN_WAIT_DONE`, `CONN_SHUT`, `CHUNK_READ`, `CONN_FAILED`, `RESPONSE_SENT`, `RESPONSE_FAILED`, `CONN_TIMER_ELAPSED`, `CONN_DONE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Http1Listener` | `host` | `string` | Host |
| `Http1Listener` | `port` | `number` | Port |
| `Http1Listener` | `portFromEnv` | `boolean` | Port from environment |
| `Http1` | `asciiPattern` | `string` | ASCII bytes |
| `Http1` | `chunkSizePattern` | `string` | Chunk size |
| `Http1` | `framingHeaders` | `[string]` | Framing headers |
| `Http1` | `headEnd` | `string` | Head end |
| `Http1` | `headerLinePattern` | `string` | Header line |
| `Http1` | `hexDigits` | `string` | Hex digits |
| `Http1` | `hexPowers` | `[number]` | Hex place values |
| `Http1` | `idleTimeoutMs` | `number` | Idle read wait (ms) |
| `Http1` | `lengthPattern` | `string` | Content length |
| `Http1` | `lineEnd` | `string` | Line end |
| `Http1` | `maxBody` | `number` | Largest body |
| `Http1` | `maxChunkLine` | `number` | Longest chunk line |
| `Http1` | `maxChunks` | `number` | Most chunk steps |
| `Http1` | `maxHead` | `number` | Largest head |
| `Http1` | `maxHeaders` | `number` | Most headers |
| `Http1` | `maxRequestsPerConn` | `number` | Most requests per connection |
| `Http1` | `reasons` | `[Http1Reason]` | Reason phrases |
| `Http1` | `recvBytes` | `number` | Read size |
| `Http1` | `requestLinePattern` | `string` | Request line |
| `Http1` | `streamHeartbeatMs` | `number` | Stream heartbeat (ms) |
| `Http1` | `tokenPattern` | `string` | Token |
| `Http1` | `valuePattern` | `string` | Header value |

### `std-live-feed`

the live event fan-out of an HTTP server program, between std-http-router and std-sse: what orb serve's GET /api/events carries, so a change made in one tab reaches the others. STREAM_AUTHORIZED { requestId, clientId } subscribes the opened stream to the host's live broadcast with a keyed program/live { clientId } (key live-<requestId>, EXEC-QUEUE-13; a non-empty since, the id of the last frame the client applied, goes in as program/live { clientId, since }, so the host resumes after it and what was made while the client had no stream is still sent; when the stream carries a non-empty guest handle the call is program/live { clientId, guest } and follows that guest's live stream, EXEC-CONC-7): each item the connection would receive (a peer's row only when the viewer may read it, never the client's own) arrives as LIVE_ITEM and is written to the stream as SSE_SEND { requestId, id, data } whose id is the frame id the host numbered it with (<boot>-<n>, per client) and whose data is the item's text, the /api/events frame the kernel writes, in arrival order: { type: bus, event, payload?, source, timestamp }; for an item the host marks type dispatch (a dispatch it ran on its own, such as a deferred completion for the tab that deferred it, EXEC-QUEUE-10) { type: dispatch, orbitalName, request, response, timestamp }, which the client folds and never runs again; for a client that fell behind { type: resync, timestamp }. A list or record the item holds more than once is written once ($def), so an item that carries a program many times is sent at the size it is held. SSE_CLOSED from std-sse (the client went away or the server closed it) cancels the stream's key with cancel-call, so nothing more is written; a stream it never subscribed is left alone. Each subscribed stream is a keyed row of LiveStream (id live-<requestId>, the same key as its program/live, holding its requestId), reached by a per clause on requestId or on the item key, so one stream's item, failure or close touches only its row, no step reads or rewrites a list of streams, and a closed stream returns its row to its defaults and the kernel drops it. LIVE_FAILED (the host refused the subscription) closes the stream with SSE_CLOSE. Bound to spec/net/live-feed.lolo.

```clojure
uses LiveFeed from "std/behaviors/std-live-feed"
```

Entity: `LiveStream` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LiveFeed` | `STREAM_AUTHORIZED`, `LIVE_ITEM`, `LIVE_FAILED`, `SSE_CLOSED` | `SSE_SEND`, `SSE_CLOSE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LiveFeed` | `feedKind` | `string` |  |
| `LiveFeed` | `instance` | `string` |  |
| `LiveFeed` | `observedTraits` | `[string]` |  |
| `LiveFeed` | `seedEntityId` | `string` |  |

### `std-npm-lookup`

a read-only client of an npm-protocol registry (public npm or GitHub Packages; the origin is the registry knob and the bearer token is the token credential, both from config). GET only, never a write. One ask at a time; an ask during another answers NPM_LOOKUP_REFUSED npm_busy. NPM_LOOKUP { requestId, name, tag } reads the packument and answers NPM_LOOKED { requestId, name, versions (semver ascending), distTags, version } where version is the dist-tag tag points to (latest when tag is empty), empty when the package has no such tag, and tarballs maps each version to its tarball url, empty when the packument gives none or the url sits outside the registry origin; whether a version exists is its membership in versions. A reply is classified in NPM_LOOKUP_REFUSED.code: 401 and 403 are auth, 404 absent, 5xx unreachable, any other status unexpected; a transport failure is unreachable, an unset credential unconfigured.

```clojure
uses NpmLookup from "std/behaviors/std-npm-lookup"
```

Entity: `NpmLookupAsk` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LookupHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `LookupHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `LookupTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `NpmLookup` | `NPM_LOOKUP`, `NPM_LOOKUP_GET`, `NPM_LOOKUP_PACKUMENT`, `NPM_LOOKUP_UNREACHABLE` | `NPM_LOOKED`, `NPM_LOOKUP_REFUSED`, `NPM_LOOKUP_GET`, `NPM_LOOKUP_HTTP_SEND` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LookupHttp` | `alpn` | `[string]` | ALPN |
| `LookupHttp` | `bodyMethods` | `[string]` | Body methods |
| `LookupHttp` | `chunkSizePattern` | `string` | Chunk size |
| `LookupHttp` | `credential` | `secret` | Credential |
| `LookupHttp` | `credentialEncode` | `string` | Credential encode |
| `LookupHttp` | `credentialHeader` | `string` | Credential header |
| `LookupHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `LookupHttp` | `credentialIn` | `string` | Credential placement |
| `LookupHttp` | `credentialName` | `string` | Credential name |
| `LookupHttp` | `credentialOptional` | `boolean` | Credential optional |
| `LookupHttp` | `credentialPrefix` | `string` | Credential prefix |
| `LookupHttp` | `credentialScope` | `string` | Credential scope |
| `LookupHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `LookupHttp` | `framingHeaders` | `[string]` | Framing headers |
| `LookupHttp` | `hexDigits` | `string` | Hex digits |
| `LookupHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `LookupHttp` | `keepAlive` | `boolean` | Keep the connection |
| `LookupHttp` | `lengthPattern` | `string` | Content length |
| `LookupHttp` | `maxBody` | `number` | Largest body |
| `LookupHttp` | `maxHead` | `number` | Largest head |
| `LookupHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `LookupHttp` | `pool` | `string` | Connection pool |
| `LookupHttp` | `poolUses` | `number` | Calls per pooled socket |
| `LookupHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `LookupHttp` | `recvBytes` | `number` | Read size |
| `LookupHttp` | `serverName` | `string` | Server name |
| `LookupHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `LookupHttp` | `statusLinePattern` | `string` | Status line |
| `LookupHttp` | `stepOwner` | `string` |  |
| `LookupHttp` | `streams` | `[string]` | Streams |
| `LookupHttp` | `targetPattern` | `string` | Target |
| `LookupHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `LookupHttp` | `tokenPattern` | `string` | Token |
| `LookupHttp` | `valuePattern` | `string` | Header value |
| `LookupTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `LookupTimeout` | `stepOwner` | `string` |  |
| `LookupTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `NpmLookup` | `registry` | `url` | Registry origin |

### `std-npm-registry`

a client of an npm-protocol registry (public npm or GitHub Packages; the origin is the registry knob and the bearer token is the token credential, both from config). One ask at a time; an ask during another answers NPM_FAILED npm_busy. NPM_VERSIONS { name } answers NPM_VERSIONS_LISTED { name, versions (semver ascending), tags (dist-tags) } from the packument. NPM_NEXT_VERSION { name, current, bump, major } answers NPM_NEXT { name, current, next, skipped }: current bumped by patch, minor or major (a minor on a 0.x version is demoted to patch unless major is true, which cuts a major), then incremented by patch past every version already published; a package the registry does not know has none published. NPM_WAIT { name, version } polls the packument under std-retry backoff (every pollIntervalMs, up to 80 attempts) until the version is listed and its tarball downloads (one ranged byte, 200 or 206), then answers NPM_VISIBLE { name, version, attempts }; the attempts spent answer NPM_WAIT_TIMEOUT. NPM_AUTH_PROBE { name } reads one package and answers NPM_AUTH_OK. A reply is classified in NPM_FAILED.code: 401 and 403 are auth (never retried, the poll is cancelled), 404 absent, 5xx unreachable, any other status unexpected; a transport failure is unreachable, an unset credential unconfigured. The tarball url must sit under the registry origin. The poll cadence is std-retry's constant schedule: a changed pollIntervalMs needs the composing realization to restate WaitRetry's config.

```clojure
uses NpmRegistry from "std/behaviors/std-npm-registry"
```

Entity: `NpmRegistryAsk` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WaitRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `PackumentLookup` | `NPM_LOOKUP`, `NPM_LOOKUP_GET`, `NPM_LOOKUP_PACKUMENT`, `NPM_LOOKUP_UNREACHABLE` | `NPM_LOOKED`, `NPM_LOOKUP_REFUSED`, `NPM_LOOKUP_GET`, `NPM_LOOKUP_HTTP_SEND` |
| `RegHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `RegTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `NpmRegistry` | `NPM_VERSIONS`, `NPM_AUTH_PROBE`, `NPM_NEXT_VERSION`, `NPM_WAIT`, `NPM_GET`, `NPM_PACKUMENT_READ`, `NPM_PACKUMENT_REFUSED`, `NPM_WAIT_ATTEMPT`, `NPM_WAIT_TARBALL`, `NPM_WAIT_TARBALL_REPLIED`, `NPM_WAIT_UNREACHABLE`, `NPM_WAIT_DONE`, `NPM_WAIT_GAVE_UP` | `NPM_VERSIONS_LISTED`, `NPM_NEXT`, `NPM_VISIBLE`, `NPM_WAIT_TIMEOUT`, `NPM_AUTH_OK`, `NPM_FAILED`, `NPM_LOOKUP_ASK`, `NPM_PACKUMENT_READ`, `NPM_WAIT_HTTP_SEND`, `NPM_GET`, `NPM_WAIT_TARBALL`, `NPM_WAIT_RETRY_START`, `NPM_WAIT_RETRY_SUCCEEDED`, `NPM_WAIT_RETRY_FAILED`, `NPM_WAIT_RETRY_CANCEL` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WaitRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `WaitRetry` | `maxAttempts` | `number` | Maximum attempts |
| `WaitRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `WaitRetry` | `multiplier` | `number` | Backoff multiplier |
| `WaitRetry` | `stepOwner` | `string` |  |
| `PackumentLookup` | `registry` | `url` | Registry origin |
| `RegHttp` | `alpn` | `[string]` | ALPN |
| `RegHttp` | `bodyMethods` | `[string]` | Body methods |
| `RegHttp` | `chunkSizePattern` | `string` | Chunk size |
| `RegHttp` | `credential` | `secret` | Credential |
| `RegHttp` | `credentialEncode` | `string` | Credential encode |
| `RegHttp` | `credentialHeader` | `string` | Credential header |
| `RegHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `RegHttp` | `credentialIn` | `string` | Credential placement |
| `RegHttp` | `credentialName` | `string` | Credential name |
| `RegHttp` | `credentialOptional` | `boolean` | Credential optional |
| `RegHttp` | `credentialPrefix` | `string` | Credential prefix |
| `RegHttp` | `credentialScope` | `string` | Credential scope |
| `RegHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `RegHttp` | `framingHeaders` | `[string]` | Framing headers |
| `RegHttp` | `hexDigits` | `string` | Hex digits |
| `RegHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `RegHttp` | `keepAlive` | `boolean` | Keep the connection |
| `RegHttp` | `lengthPattern` | `string` | Content length |
| `RegHttp` | `maxBody` | `number` | Largest body |
| `RegHttp` | `maxHead` | `number` | Largest head |
| `RegHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `RegHttp` | `pool` | `string` | Connection pool |
| `RegHttp` | `poolUses` | `number` | Calls per pooled socket |
| `RegHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `RegHttp` | `recvBytes` | `number` | Read size |
| `RegHttp` | `serverName` | `string` | Server name |
| `RegHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `RegHttp` | `statusLinePattern` | `string` | Status line |
| `RegHttp` | `stepOwner` | `string` |  |
| `RegHttp` | `streams` | `[string]` | Streams |
| `RegHttp` | `targetPattern` | `string` | Target |
| `RegHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `RegHttp` | `tokenPattern` | `string` | Token |
| `RegHttp` | `valuePattern` | `string` | Header value |
| `RegTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `RegTimeout` | `stepOwner` | `string` |  |
| `RegTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `NpmRegistry` | `origin` | `url` |  |

### `std-rate-limiter`

std-rate-limiter as a Function: a fixed-window rate limiter split into a model and two views. RateBucketRateLimiterModel counts requests against the bucket, answers each with ADMITTED or THROTTLED, refuses a non-positive limit, reopens the window on its tick, and announces every change as RATE_SCENE { scene }. RateBucketRateLimiter draws the scene as the web card (title, status dot, requests and window stats, meter, progress bar, Request and Reset buttons); RateBucketRateLimiterRasm drives the Rasm kit atoms by id (status text, count text, window text, meter, throttled alert, Request pressable). Both views hand their presses back as REQUEST_PRESSED and RESET_PRESSED.

```clojure
uses RateLimiter from "std/behaviors/std-rate-limiter"
```

Entity: `RateBucket` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `ShieldIcon` | none | none |
| `RateBucketTitle` | none | none |
| `OpenStatusDot` | none | none |
| `ThrottledStatusDot` | none | none |
| `RateLimitAlert` | none | none |
| `RequestsStat` | none | none |
| `WindowStat` | none | none |
| `CountMeter` | none | none |
| `CountProgressBar` | none | none |
| `RequestButton` | none | `REQUEST` |
| `ResetButton` | none | `RESET` |
| `ResetPrimaryButton` | none | `RESET` |
| `RateBucketDivider` | none | none |
| `StatsGrid` | none | none |
| `RateBucketRateLimiterModel` | `REQUEST`, `RESET`, `WINDOW_ELAPSED`, `CONFIGURE` | `ADMITTED`, `CONFIGURE_REFUSED`, `THROTTLED`, `WINDOW_ELAPSED`, `RATE_SCENE` |
| `RateBucketRateLimiter` | `RATE_SCENE`, `REQUEST`, `RESET` | `REQUEST_PRESSED`, `RESET_PRESSED` |
| `RateBucketRateLimiterRasm` | `RATE_SCENE`, `RATE_REQUEST_PRESS`, `RATE_RESET_PRESS` | `RASM_TEXT_SET`, `RASM_PROGRESS_SET`, `RASM_STATE_SET`, `RASM_PRESS_SET`, `REQUEST_PRESSED`, `RESET_PRESSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `ShieldIcon` | `animation` | `string` | Animation |
| `ShieldIcon` | `ariaBusy` | `boolean` | Aria-busy |
| `ShieldIcon` | `ariaCurrent` | `string` | Aria-current |
| `ShieldIcon` | `ariaDescribedby` | `string` | Aria-describedby |
| `ShieldIcon` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ShieldIcon` | `ariaHidden` | `boolean` | Aria-hidden |
| `ShieldIcon` | `ariaLabel` | `string` | Aria-label |
| `ShieldIcon` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ShieldIcon` | `ariaLive` | `string` | Aria-live |
| `ShieldIcon` | `ariaPressed` | `string` | Aria-pressed |
| `ShieldIcon` | `ariaSelected` | `boolean` | Aria-selected |
| `ShieldIcon` | `className` | `string` | Class Name |
| `ShieldIcon` | `color` | `string` | Color |
| `ShieldIcon` | `dir` | `string` | Dir |
| `ShieldIcon` | `enter` | `string` | Enter |
| `ShieldIcon` | `enterDelay` | `number` | Enter Delay |
| `ShieldIcon` | `icon` | `icon` | Icon |
| `ShieldIcon` | `lang` | `string` | Lang |
| `ShieldIcon` | `name` | `string` | Name |
| `ShieldIcon` | `role` | `string` | Role |
| `ShieldIcon` | `size` | `string` | Size |
| `ShieldIcon` | `skeleton` | `string` | Skeleton |
| `ShieldIcon` | `strokeWidth` | `number` | Stroke Width |
| `ShieldIcon` | `style` | `Map<string,string>` | Style |
| `ShieldIcon` | `tabIndex` | `number` | Tab Index |
| `RateBucketTitle` | `align` | `string` | Align |
| `RateBucketTitle` | `ariaBusy` | `boolean` | Aria-busy |
| `RateBucketTitle` | `ariaCurrent` | `string` | Aria-current |
| `RateBucketTitle` | `ariaDescribedby` | `string` | Aria-describedby |
| `RateBucketTitle` | `ariaExpanded` | `boolean` | Aria-expanded |
| `RateBucketTitle` | `ariaHidden` | `boolean` | Aria-hidden |
| `RateBucketTitle` | `ariaLabel` | `string` | Aria-label |
| `RateBucketTitle` | `ariaLabelledby` | `string` | Aria-labelledby |
| `RateBucketTitle` | `ariaLive` | `string` | Aria-live |
| `RateBucketTitle` | `ariaPressed` | `string` | Aria-pressed |
| `RateBucketTitle` | `ariaSelected` | `boolean` | Aria-selected |
| `RateBucketTitle` | `asProp` | `string` | As |
| `RateBucketTitle` | `children` | `node` | Children |
| `RateBucketTitle` | `className` | `string` | Class Name |
| `RateBucketTitle` | `color` | `string` | Color |
| `RateBucketTitle` | `content` | `node` | Content |
| `RateBucketTitle` | `dir` | `string` | Dir |
| `RateBucketTitle` | `enter` | `string` | Enter |
| `RateBucketTitle` | `enterDelay` | `number` | Enter Delay |
| `RateBucketTitle` | `format` | `string` | Format |
| `RateBucketTitle` | `lang` | `string` | Lang |
| `RateBucketTitle` | `level` | `number` | Level |
| `RateBucketTitle` | `overflow` | `string` | Overflow |
| `RateBucketTitle` | `role` | `string` | Role |
| `RateBucketTitle` | `size` | `string` | Size |
| `RateBucketTitle` | `skeleton` | `string` | Skeleton |
| `RateBucketTitle` | `style` | `Map<string,string>` | Style |
| `RateBucketTitle` | `tabIndex` | `number` | Tab Index |
| `RateBucketTitle` | `truncate` | `boolean` | Truncate |
| `RateBucketTitle` | `variant` | `string` | Variant |
| `RateBucketTitle` | `weight` | `string` | Weight |
| `OpenStatusDot` | `ariaBusy` | `boolean` | Aria-busy |
| `OpenStatusDot` | `ariaCurrent` | `string` | Aria-current |
| `OpenStatusDot` | `ariaDescribedby` | `string` | Aria-describedby |
| `OpenStatusDot` | `ariaExpanded` | `boolean` | Aria-expanded |
| `OpenStatusDot` | `ariaHidden` | `boolean` | Aria-hidden |
| `OpenStatusDot` | `ariaLabel` | `string` | Aria-label |
| `OpenStatusDot` | `ariaLabelledby` | `string` | Aria-labelledby |
| `OpenStatusDot` | `ariaLive` | `string` | Aria-live |
| `OpenStatusDot` | `ariaPressed` | `string` | Aria-pressed |
| `OpenStatusDot` | `ariaSelected` | `boolean` | Aria-selected |
| `OpenStatusDot` | `className` | `string` | Class Name |
| `OpenStatusDot` | `dir` | `string` | Dir |
| `OpenStatusDot` | `enter` | `string` | Enter |
| `OpenStatusDot` | `enterDelay` | `number` | Enter Delay |
| `OpenStatusDot` | `label` | `string` | Label |
| `OpenStatusDot` | `lang` | `string` | Lang |
| `OpenStatusDot` | `pulse` | `boolean` | Pulse |
| `OpenStatusDot` | `role` | `string` | Role |
| `OpenStatusDot` | `size` | `string` | Size |
| `OpenStatusDot` | `skeleton` | `string` | Skeleton |
| `OpenStatusDot` | `status` | `string` | Status |
| `OpenStatusDot` | `tabIndex` | `number` | Tab Index |
| `ThrottledStatusDot` | `ariaBusy` | `boolean` | Aria-busy |
| `ThrottledStatusDot` | `ariaCurrent` | `string` | Aria-current |
| `ThrottledStatusDot` | `ariaDescribedby` | `string` | Aria-describedby |
| `ThrottledStatusDot` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ThrottledStatusDot` | `ariaHidden` | `boolean` | Aria-hidden |
| `ThrottledStatusDot` | `ariaLabel` | `string` | Aria-label |
| `ThrottledStatusDot` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ThrottledStatusDot` | `ariaLive` | `string` | Aria-live |
| `ThrottledStatusDot` | `ariaPressed` | `string` | Aria-pressed |
| `ThrottledStatusDot` | `ariaSelected` | `boolean` | Aria-selected |
| `ThrottledStatusDot` | `className` | `string` | Class Name |
| `ThrottledStatusDot` | `dir` | `string` | Dir |
| `ThrottledStatusDot` | `enter` | `string` | Enter |
| `ThrottledStatusDot` | `enterDelay` | `number` | Enter Delay |
| `ThrottledStatusDot` | `label` | `string` | Label |
| `ThrottledStatusDot` | `lang` | `string` | Lang |
| `ThrottledStatusDot` | `pulse` | `boolean` | Pulse |
| `ThrottledStatusDot` | `role` | `string` | Role |
| `ThrottledStatusDot` | `size` | `string` | Size |
| `ThrottledStatusDot` | `skeleton` | `string` | Skeleton |
| `ThrottledStatusDot` | `status` | `string` | Status |
| `ThrottledStatusDot` | `tabIndex` | `number` | Tab Index |
| `RateLimitAlert` | `actions` | `node` | Actions |
| `RateLimitAlert` | `ariaBusy` | `boolean` | Aria-busy |
| `RateLimitAlert` | `ariaCurrent` | `string` | Aria-current |
| `RateLimitAlert` | `ariaDescribedby` | `string` | Aria-describedby |
| `RateLimitAlert` | `ariaExpanded` | `boolean` | Aria-expanded |
| `RateLimitAlert` | `ariaHidden` | `boolean` | Aria-hidden |
| `RateLimitAlert` | `ariaLabel` | `string` | Aria-label |
| `RateLimitAlert` | `ariaLabelledby` | `string` | Aria-labelledby |
| `RateLimitAlert` | `ariaLive` | `string` | Aria-live |
| `RateLimitAlert` | `ariaPressed` | `string` | Aria-pressed |
| `RateLimitAlert` | `ariaSelected` | `boolean` | Aria-selected |
| `RateLimitAlert` | `children` | `node` | Children |
| `RateLimitAlert` | `className` | `string` | Class Name |
| `RateLimitAlert` | `dir` | `string` | Dir |
| `RateLimitAlert` | `dismissEvent` | `event` | Dismiss Event |
| `RateLimitAlert` | `dismissible` | `boolean` | Dismissible |
| `RateLimitAlert` | `enter` | `string` | Enter |
| `RateLimitAlert` | `enterDelay` | `number` | Enter Delay |
| `RateLimitAlert` | `icon` | `icon` | Icon |
| `RateLimitAlert` | `lang` | `string` | Lang |
| `RateLimitAlert` | `message` | `string` | Message |
| `RateLimitAlert` | `onClose` | `event` | On Close |
| `RateLimitAlert` | `onDismiss` | `event` | On Dismiss |
| `RateLimitAlert` | `role` | `string` | Role |
| `RateLimitAlert` | `skeleton` | `string` | Skeleton |
| `RateLimitAlert` | `tabIndex` | `number` | Tab Index |
| `RateLimitAlert` | `title` | `string` | Title |
| `RateLimitAlert` | `variant` | `string` | Variant |
| `RequestsStat` | `ariaBusy` | `boolean` | Aria-busy |
| `RequestsStat` | `ariaCurrent` | `string` | Aria-current |
| `RequestsStat` | `ariaDescribedby` | `string` | Aria-describedby |
| `RequestsStat` | `ariaExpanded` | `boolean` | Aria-expanded |
| `RequestsStat` | `ariaHidden` | `boolean` | Aria-hidden |
| `RequestsStat` | `ariaLabel` | `string` | Aria-label |
| `RequestsStat` | `ariaLabelledby` | `string` | Aria-labelledby |
| `RequestsStat` | `ariaLive` | `string` | Aria-live |
| `RequestsStat` | `ariaPressed` | `string` | Aria-pressed |
| `RequestsStat` | `ariaSelected` | `boolean` | Aria-selected |
| `RequestsStat` | `className` | `string` | Class Name |
| `RequestsStat` | `clickEvent` | `string` | Click Event |
| `RequestsStat` | `compact` | `boolean` | Compact |
| `RequestsStat` | `dir` | `string` | Dir |
| `RequestsStat` | `enter` | `string` | Enter |
| `RequestsStat` | `enterDelay` | `number` | Enter Delay |
| `RequestsStat` | `error` | `ui-stat-display::StatDisplayError` | Error |
| `RequestsStat` | `format` | `string` | Format |
| `RequestsStat` | `icon` | `icon` | Icon |
| `RequestsStat` | `iconBg` | `string` | Icon Bg |
| `RequestsStat` | `iconColor` | `string` | Icon Color |
| `RequestsStat` | `isLoading` | `boolean` | Is Loading |
| `RequestsStat` | `label` | `string` | Label |
| `RequestsStat` | `lang` | `string` | Lang |
| `RequestsStat` | `look` | `string` | Look |
| `RequestsStat` | `max` | `number` | Max |
| `RequestsStat` | `prefix` | `string` | Prefix |
| `RequestsStat` | `role` | `string` | Role |
| `RequestsStat` | `size` | `string` | Size |
| `RequestsStat` | `skeleton` | `string` | Skeleton |
| `RequestsStat` | `sparklineData` | `[number]` | Sparkline Data |
| `RequestsStat` | `suffix` | `string` | Suffix |
| `RequestsStat` | `surface` | `string` | Surface |
| `RequestsStat` | `tabIndex` | `number` | Tab Index |
| `RequestsStat` | `target` | `number` | Target |
| `RequestsStat` | `trend` | `number` | Trend |
| `RequestsStat` | `trendFormat` | `string` | Trend Format |
| `RequestsStat` | `trendPolarity` | `string` | Trend Polarity |
| `RequestsStat` | `value` | `ui-stat-display::StringOrNumber` | Value |
| `RequestsStat` | `variant` | `string` | Variant |
| `WindowStat` | `ariaBusy` | `boolean` | Aria-busy |
| `WindowStat` | `ariaCurrent` | `string` | Aria-current |
| `WindowStat` | `ariaDescribedby` | `string` | Aria-describedby |
| `WindowStat` | `ariaExpanded` | `boolean` | Aria-expanded |
| `WindowStat` | `ariaHidden` | `boolean` | Aria-hidden |
| `WindowStat` | `ariaLabel` | `string` | Aria-label |
| `WindowStat` | `ariaLabelledby` | `string` | Aria-labelledby |
| `WindowStat` | `ariaLive` | `string` | Aria-live |
| `WindowStat` | `ariaPressed` | `string` | Aria-pressed |
| `WindowStat` | `ariaSelected` | `boolean` | Aria-selected |
| `WindowStat` | `className` | `string` | Class Name |
| `WindowStat` | `clickEvent` | `string` | Click Event |
| `WindowStat` | `compact` | `boolean` | Compact |
| `WindowStat` | `dir` | `string` | Dir |
| `WindowStat` | `enter` | `string` | Enter |
| `WindowStat` | `enterDelay` | `number` | Enter Delay |
| `WindowStat` | `error` | `ui-stat-display::StatDisplayError` | Error |
| `WindowStat` | `format` | `string` | Format |
| `WindowStat` | `icon` | `icon` | Icon |
| `WindowStat` | `iconBg` | `string` | Icon Bg |
| `WindowStat` | `iconColor` | `string` | Icon Color |
| `WindowStat` | `isLoading` | `boolean` | Is Loading |
| `WindowStat` | `label` | `string` | Label |
| `WindowStat` | `lang` | `string` | Lang |
| `WindowStat` | `look` | `string` | Look |
| `WindowStat` | `max` | `number` | Max |
| `WindowStat` | `prefix` | `string` | Prefix |
| `WindowStat` | `role` | `string` | Role |
| `WindowStat` | `size` | `string` | Size |
| `WindowStat` | `skeleton` | `string` | Skeleton |
| `WindowStat` | `sparklineData` | `[number]` | Sparkline Data |
| `WindowStat` | `suffix` | `string` | Suffix |
| `WindowStat` | `surface` | `string` | Surface |
| `WindowStat` | `tabIndex` | `number` | Tab Index |
| `WindowStat` | `target` | `number` | Target |
| `WindowStat` | `trend` | `number` | Trend |
| `WindowStat` | `trendFormat` | `string` | Trend Format |
| `WindowStat` | `trendPolarity` | `string` | Trend Polarity |
| `WindowStat` | `value` | `ui-stat-display::StringOrNumber` | Value |
| `WindowStat` | `variant` | `string` | Variant |
| `CountMeter` | `actions` | `[ui-meter::MeterActionsItem]` | Actions |
| `CountMeter` | `ariaBusy` | `boolean` | Aria-busy |
| `CountMeter` | `ariaCurrent` | `string` | Aria-current |
| `CountMeter` | `ariaDescribedby` | `string` | Aria-describedby |
| `CountMeter` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CountMeter` | `ariaHidden` | `boolean` | Aria-hidden |
| `CountMeter` | `ariaLabel` | `string` | Aria-label |
| `CountMeter` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CountMeter` | `ariaLive` | `string` | Aria-live |
| `CountMeter` | `ariaPressed` | `string` | Aria-pressed |
| `CountMeter` | `ariaSelected` | `boolean` | Aria-selected |
| `CountMeter` | `className` | `string` | Class Name |
| `CountMeter` | `dir` | `string` | Dir |
| `CountMeter` | `enter` | `string` | Enter |
| `CountMeter` | `enterDelay` | `number` | Enter Delay |
| `CountMeter` | `error` | `ui-meter::MeterError` | Error |
| `CountMeter` | `isLoading` | `boolean` | Is Loading |
| `CountMeter` | `label` | `string` | Label |
| `CountMeter` | `lang` | `string` | Lang |
| `CountMeter` | `max` | `number` | Max |
| `CountMeter` | `min` | `number` | Min |
| `CountMeter` | `role` | `string` | Role |
| `CountMeter` | `segments` | `number` | Segments |
| `CountMeter` | `showValue` | `boolean` | Show Value |
| `CountMeter` | `size` | `string` | Size |
| `CountMeter` | `skeleton` | `string` | Skeleton |
| `CountMeter` | `tabIndex` | `number` | Tab Index |
| `CountMeter` | `thresholds` | `[ui-meter::MeterThresholdsItem]` | Thresholds |
| `CountMeter` | `unit` | `string` | Unit |
| `CountMeter` | `value` | `number` | Value |
| `CountMeter` | `variant` | `string` | Variant |
| `CountMeter` | `viewerRole` | `string` | Viewer's role |
| `CountProgressBar` | `ariaBusy` | `boolean` | Aria-busy |
| `CountProgressBar` | `ariaCurrent` | `string` | Aria-current |
| `CountProgressBar` | `ariaDescribedby` | `string` | Aria-describedby |
| `CountProgressBar` | `ariaExpanded` | `boolean` | Aria-expanded |
| `CountProgressBar` | `ariaHidden` | `boolean` | Aria-hidden |
| `CountProgressBar` | `ariaLabel` | `string` | Aria-label |
| `CountProgressBar` | `ariaLabelledby` | `string` | Aria-labelledby |
| `CountProgressBar` | `ariaLive` | `string` | Aria-live |
| `CountProgressBar` | `ariaPressed` | `string` | Aria-pressed |
| `CountProgressBar` | `ariaSelected` | `boolean` | Aria-selected |
| `CountProgressBar` | `className` | `string` | Class Name |
| `CountProgressBar` | `dir` | `string` | Dir |
| `CountProgressBar` | `enter` | `string` | Enter |
| `CountProgressBar` | `enterDelay` | `number` | Enter Delay |
| `CountProgressBar` | `label` | `string` | Label |
| `CountProgressBar` | `lang` | `string` | Lang |
| `CountProgressBar` | `max` | `number` | Max |
| `CountProgressBar` | `progressType` | `string` | Progress Type |
| `CountProgressBar` | `role` | `string` | Role |
| `CountProgressBar` | `showLabel` | `boolean` | Show Label |
| `CountProgressBar` | `showPercentage` | `boolean` | Show Percentage |
| `CountProgressBar` | `size` | `string` | Size |
| `CountProgressBar` | `skeleton` | `string` | Skeleton |
| `CountProgressBar` | `steps` | `number` | Steps |
| `CountProgressBar` | `tabIndex` | `number` | Tab Index |
| `CountProgressBar` | `value` | `number` | Value |
| `CountProgressBar` | `variant` | `string` | Variant |
| `RequestButton` | `action` | `event` | Action |
| `RequestButton` | `actionPayload` | `RequestPayload` | Action Payload |
| `RequestButton` | `ariaBusy` | `boolean` | Aria-busy |
| `RequestButton` | `ariaCurrent` | `string` | Aria-current |
| `RequestButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `RequestButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `RequestButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `RequestButton` | `ariaLabel` | `string` | Aria-label |
| `RequestButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `RequestButton` | `ariaLive` | `string` | Aria-live |
| `RequestButton` | `ariaPressed` | `string` | Aria-pressed |
| `RequestButton` | `ariaSelected` | `boolean` | Aria-selected |
| `RequestButton` | `className` | `string` | Class Name |
| `RequestButton` | `dir` | `string` | Dir |
| `RequestButton` | `disabled` | `boolean` | Disabled |
| `RequestButton` | `enter` | `string` | Enter |
| `RequestButton` | `enterDelay` | `number` | Enter Delay |
| `RequestButton` | `href` | `string` | Href |
| `RequestButton` | `htmlType` | `string` | HTML Type |
| `RequestButton` | `icon` | `icon` | Icon |
| `RequestButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `RequestButton` | `iconRight` | `icon` | Icon Right |
| `RequestButton` | `isLoading` | `boolean` | Is Loading |
| `RequestButton` | `label` | `string` | Label |
| `RequestButton` | `lang` | `string` | Lang |
| `RequestButton` | `role` | `string` | Role |
| `RequestButton` | `size` | `string` | Size |
| `RequestButton` | `skeleton` | `string` | Skeleton |
| `RequestButton` | `tabIndex` | `number` | Tab Index |
| `RequestButton` | `variant` | `string` | Variant |
| `ResetButton` | `action` | `event` | Action |
| `ResetButton` | `actionPayload` | `ResetPayload` | Action Payload |
| `ResetButton` | `ariaBusy` | `boolean` | Aria-busy |
| `ResetButton` | `ariaCurrent` | `string` | Aria-current |
| `ResetButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `ResetButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ResetButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `ResetButton` | `ariaLabel` | `string` | Aria-label |
| `ResetButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ResetButton` | `ariaLive` | `string` | Aria-live |
| `ResetButton` | `ariaPressed` | `string` | Aria-pressed |
| `ResetButton` | `ariaSelected` | `boolean` | Aria-selected |
| `ResetButton` | `className` | `string` | Class Name |
| `ResetButton` | `dir` | `string` | Dir |
| `ResetButton` | `disabled` | `boolean` | Disabled |
| `ResetButton` | `enter` | `string` | Enter |
| `ResetButton` | `enterDelay` | `number` | Enter Delay |
| `ResetButton` | `href` | `string` | Href |
| `ResetButton` | `htmlType` | `string` | HTML Type |
| `ResetButton` | `icon` | `icon` | Icon |
| `ResetButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `ResetButton` | `iconRight` | `icon` | Icon Right |
| `ResetButton` | `isLoading` | `boolean` | Is Loading |
| `ResetButton` | `label` | `string` | Label |
| `ResetButton` | `lang` | `string` | Lang |
| `ResetButton` | `role` | `string` | Role |
| `ResetButton` | `size` | `string` | Size |
| `ResetButton` | `skeleton` | `string` | Skeleton |
| `ResetButton` | `tabIndex` | `number` | Tab Index |
| `ResetButton` | `variant` | `string` | Variant |
| `ResetPrimaryButton` | `action` | `event` | Action |
| `ResetPrimaryButton` | `actionPayload` | `ResetPayload` | Action Payload |
| `ResetPrimaryButton` | `ariaBusy` | `boolean` | Aria-busy |
| `ResetPrimaryButton` | `ariaCurrent` | `string` | Aria-current |
| `ResetPrimaryButton` | `ariaDescribedby` | `string` | Aria-describedby |
| `ResetPrimaryButton` | `ariaExpanded` | `boolean` | Aria-expanded |
| `ResetPrimaryButton` | `ariaHidden` | `boolean` | Aria-hidden |
| `ResetPrimaryButton` | `ariaLabel` | `string` | Aria-label |
| `ResetPrimaryButton` | `ariaLabelledby` | `string` | Aria-labelledby |
| `ResetPrimaryButton` | `ariaLive` | `string` | Aria-live |
| `ResetPrimaryButton` | `ariaPressed` | `string` | Aria-pressed |
| `ResetPrimaryButton` | `ariaSelected` | `boolean` | Aria-selected |
| `ResetPrimaryButton` | `className` | `string` | Class Name |
| `ResetPrimaryButton` | `dir` | `string` | Dir |
| `ResetPrimaryButton` | `disabled` | `boolean` | Disabled |
| `ResetPrimaryButton` | `enter` | `string` | Enter |
| `ResetPrimaryButton` | `enterDelay` | `number` | Enter Delay |
| `ResetPrimaryButton` | `href` | `string` | Href |
| `ResetPrimaryButton` | `htmlType` | `string` | HTML Type |
| `ResetPrimaryButton` | `icon` | `icon` | Icon |
| `ResetPrimaryButton` | `iconAsset` | `ui-button::ButtonIconAsset` | Icon Asset |
| `ResetPrimaryButton` | `iconRight` | `icon` | Icon Right |
| `ResetPrimaryButton` | `isLoading` | `boolean` | Is Loading |
| `ResetPrimaryButton` | `label` | `string` | Label |
| `ResetPrimaryButton` | `lang` | `string` | Lang |
| `ResetPrimaryButton` | `role` | `string` | Role |
| `ResetPrimaryButton` | `size` | `string` | Size |
| `ResetPrimaryButton` | `skeleton` | `string` | Skeleton |
| `ResetPrimaryButton` | `tabIndex` | `number` | Tab Index |
| `ResetPrimaryButton` | `variant` | `string` | Variant |
| `RateBucketDivider` | `ariaBusy` | `boolean` | Aria-busy |
| `RateBucketDivider` | `ariaCurrent` | `string` | Aria-current |
| `RateBucketDivider` | `ariaDescribedby` | `string` | Aria-describedby |
| `RateBucketDivider` | `ariaExpanded` | `boolean` | Aria-expanded |
| `RateBucketDivider` | `ariaHidden` | `boolean` | Aria-hidden |
| `RateBucketDivider` | `ariaLabel` | `string` | Aria-label |
| `RateBucketDivider` | `ariaLabelledby` | `string` | Aria-labelledby |
| `RateBucketDivider` | `ariaLive` | `string` | Aria-live |
| `RateBucketDivider` | `ariaPressed` | `string` | Aria-pressed |
| `RateBucketDivider` | `ariaSelected` | `boolean` | Aria-selected |
| `RateBucketDivider` | `className` | `string` | Class Name |
| `RateBucketDivider` | `dir` | `string` | Dir |
| `RateBucketDivider` | `enter` | `string` | Enter |
| `RateBucketDivider` | `enterDelay` | `number` | Enter Delay |
| `RateBucketDivider` | `label` | `string` | Label |
| `RateBucketDivider` | `lang` | `string` | Lang |
| `RateBucketDivider` | `orientation` | `string` | Orientation |
| `RateBucketDivider` | `role` | `string` | Role |
| `RateBucketDivider` | `skeleton` | `string` | Skeleton |
| `RateBucketDivider` | `tabIndex` | `number` | Tab Index |
| `RateBucketDivider` | `variant` | `string` | Variant |
| `StatsGrid` | `ariaBusy` | `boolean` | Aria-busy |
| `StatsGrid` | `ariaCurrent` | `string` | Aria-current |
| `StatsGrid` | `ariaDescribedby` | `string` | Aria-describedby |
| `StatsGrid` | `ariaExpanded` | `boolean` | Aria-expanded |
| `StatsGrid` | `ariaHidden` | `boolean` | Aria-hidden |
| `StatsGrid` | `ariaLabel` | `string` | Aria-label |
| `StatsGrid` | `ariaLabelledby` | `string` | Aria-labelledby |
| `StatsGrid` | `ariaLive` | `string` | Aria-live |
| `StatsGrid` | `ariaPressed` | `string` | Aria-pressed |
| `StatsGrid` | `ariaSelected` | `boolean` | Aria-selected |
| `StatsGrid` | `children` | `node` | Children |
| `StatsGrid` | `className` | `string` | Class Name |
| `StatsGrid` | `cols` | `number` | Cols |
| `StatsGrid` | `dir` | `string` | Dir |
| `StatsGrid` | `enter` | `string` | Enter |
| `StatsGrid` | `enterDelay` | `number` | Enter Delay |
| `StatsGrid` | `gap` | `string` | Gap |
| `StatsGrid` | `lang` | `string` | Lang |
| `StatsGrid` | `maxCols` | `number` | Max Cols |
| `StatsGrid` | `minChildWidth` | `ui-simple-grid::StringOrNumber` | Min Child Width |
| `StatsGrid` | `role` | `string` | Role |
| `StatsGrid` | `skeleton` | `string` | Skeleton |
| `StatsGrid` | `tabIndex` | `number` | Tab Index |
| `RateBucketRateLimiterModel` | `enabled` | `boolean` | Enabled |
| `RateBucketRateLimiterModel` | `requestsPerMinute` | `number` | Requests per minute |
| `RateBucketRateLimiterModel` | `windowSeconds` | `number` | Window seconds |
| `RateBucketRateLimiter` | `statLook` | `string` | Stat display look |
| `RateBucketRateLimiterRasm` | `alertId` | `string` | Alert id |
| `RateBucketRateLimiterRasm` | `alertText` | `string` | Alert text |
| `RateBucketRateLimiterRasm` | `countId` | `string` | Count text id |
| `RateBucketRateLimiterRasm` | `meterId` | `string` | Meter id |
| `RateBucketRateLimiterRasm` | `openText` | `string` | Open text |
| `RateBucketRateLimiterRasm` | `requestId` | `string` | Request pressable id |
| `RateBucketRateLimiterRasm` | `statusId` | `string` | Status text id |
| `RateBucketRateLimiterRasm` | `throttledText` | `string` | Throttled text |
| `RateBucketRateLimiterRasm` | `windowId` | `string` | Window text id |

### `std-rate-limiter-ip`

the per-client fixed-window rate limiter of the HTTP server, mirroring orbital-server RateWindows. Each client address ip on REQUEST { requestId, ip } has its own window {count, windowStart, windowEnd}: the first request opens it, the count rises per request, admitted while count <= limit (exactly limit admissions), then THROTTLED until a request arrives at or after windowStart plus windowSeconds, which opens a new window at that request (lazy roll from the clock at request time, so the verdict never waits on the tick). ADMITTED { remaining = limit - count floored at 0, resetIn = floor((window ms - elapsed ms) / 1000) } ; THROTTLED carries the same resetIn. A request with no ip, or a disabled limiter, is admitted without counting and with counted false (the Rust layer sends no ratelimit headers then). Each client address is its own keyed row of RateClient (the composer keys REQUEST per ip, as std-http-server does with ip-<ip>), never an entry in a list every request scans: the row holds its count, windowStart and windowEnd, and a deadline tick at windowEnd (WINDOW_ENDED) writes them back to their defaults so the kernel drops the row; an uncounted request leaves its row at the defaults. The verdict echoes requestId, the asking request's key. Defaults 300 requests per 900 s. Bound to spec/net/rate-limiter-ip.lolo and spec/net/rate-limit.goldens.json.

```clojure
uses RateLimiterIp from "std/behaviors/std-rate-limiter-ip"
```

Entity: `RateClient` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `RateKeyRateLimiter` | `REQUEST`, `WINDOW_ENDED` | `ADMITTED`, `THROTTLED`, `WINDOW_ENDED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `RateKeyRateLimiter` | `enabled` | `boolean` | Enabled |
| `RateKeyRateLimiter` | `requestsPerMinute` | `number` | Requests per window |
| `RateKeyRateLimiter` | `windowSeconds` | `number` | Window seconds |

### `std-sidecar-fetch`

the network half of the sidecar store (spec/net/sidecar-fetch.lolo; golden: orbital-cli sidecar_fetch.rs). SIDECAR_RESOLVE { requestId, name, version, declared, pinned, sha256, bytes, url } answers SIDECAR_RESOLVED { requestId, path }: path is empty when declared is empty, declared as is when the lock does not pin it (pinned false), and ~/.almadar/sidecars/<sha256> when it does and that file exists (no fetch). A missing pinned file is fetched with one GET of url under the origin knob (std-http-client over TLS to the same host) (a url outside the origin is refused source). A fetched file is hashed as bytes by std-sha256 and stored (written to <sha256>.part under the cache, then renamed) only when its digest equals the pinned sha256; a different digest is refused hash-mismatch (ORB_SIDECAR_HASH_MISMATCH) and nothing is written; the hash runs interpreted, so it fits files of tens of kilobytes. A failed fetch is refused fetch-failed with an error naming the package, the file and the origin, never the url (the query holds the capability token). One ask at a time; an ask during another is refused busy.

```clojure
uses SidecarFetch from "std/behaviors/std-sidecar-fetch"
```

Entity: `SidecarAsk` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Digest` | `SHA256_DIGEST` | `SHA256_DIGESTED`, `SHA256_REFUSED` |
| `SidecarHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `SidecarHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `SidecarFetch` | `SIDECAR_RESOLVE`, `SIDECAR_PROBED`, `SIDECAR_PROBED_MISSING`, `SIDECAR_FETCHED`, `SIDECAR_FETCH_FAILED`, `SC_DIGESTED`, `SC_REFUSED`, `SC_DIR`, `SC_WROTE`, `SC_STORED`, `SC_STORE_FAILED` | `SIDECAR_RESOLVED`, `SIDECAR_REFUSED`, `SC_HASH`, `SC_DIR`, `SC_WROTE`, `SC_STORED`, `SC_STORE_FAILED`, `SIDECAR_PROBED`, `SIDECAR_PROBED_MISSING`, `SC_GET` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `SidecarHttp` | `alpn` | `[string]` | ALPN |
| `SidecarHttp` | `bodyMethods` | `[string]` | Body methods |
| `SidecarHttp` | `chunkSizePattern` | `string` | Chunk size |
| `SidecarHttp` | `credential` | `secret` | Credential |
| `SidecarHttp` | `credentialEncode` | `string` | Credential encode |
| `SidecarHttp` | `credentialHeader` | `string` | Credential header |
| `SidecarHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `SidecarHttp` | `credentialIn` | `string` | Credential placement |
| `SidecarHttp` | `credentialName` | `string` | Credential name |
| `SidecarHttp` | `credentialOptional` | `boolean` | Credential optional |
| `SidecarHttp` | `credentialPrefix` | `string` | Credential prefix |
| `SidecarHttp` | `credentialScope` | `string` | Credential scope |
| `SidecarHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `SidecarHttp` | `framingHeaders` | `[string]` | Framing headers |
| `SidecarHttp` | `hexDigits` | `string` | Hex digits |
| `SidecarHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `SidecarHttp` | `keepAlive` | `boolean` | Keep the connection |
| `SidecarHttp` | `lengthPattern` | `string` | Content length |
| `SidecarHttp` | `maxBody` | `number` | Largest body |
| `SidecarHttp` | `maxHead` | `number` | Largest head |
| `SidecarHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `SidecarHttp` | `pool` | `string` | Connection pool |
| `SidecarHttp` | `poolUses` | `number` | Calls per pooled socket |
| `SidecarHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `SidecarHttp` | `recvBytes` | `number` | Read size |
| `SidecarHttp` | `serverName` | `string` | Server name |
| `SidecarHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `SidecarHttp` | `statusLinePattern` | `string` | Status line |
| `SidecarHttp` | `stepOwner` | `string` |  |
| `SidecarHttp` | `streams` | `[string]` | Streams |
| `SidecarHttp` | `targetPattern` | `string` | Target |
| `SidecarHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `SidecarHttp` | `tokenPattern` | `string` | Token |
| `SidecarHttp` | `valuePattern` | `string` | Header value |
| `SidecarFetch` | `origin` | `url` | Sidecar origin |

### `std-sse`

server-sent events over std-http1's streamed replies. SSE_OPEN { requestId, headers? } opens the stream (RESPOND_HEAD 200 text/event-stream, cache-control no-cache, x-accel-buffering no, then the given headers, which carry the opener's decided policy headers such as the CORS grant) and writes retry: sseRetryMs; SSE_SEND { requestId, data, event?, id? } writes one frame (id: and event: lines when given, one data: line per line of data, a blank line); STREAM_IDLE from std-http1 writes the : hb comment every heartbeatEvery timeouts; SSE_CLOSE ends the stream; STREAM_CLOSED from std-http1 forgets it. SSE_CLOSED { requestId, reason } tells the fan-out to unsubscribe. Each open stream is a keyed row of SseStream (id sse-<requestId>, one flag: open), reached by a per clause on requestId, so opening, sending, heartbeats and closing one stream touch only its row, no step reads or rewrites a list of streams, and a closed stream returns its row to its defaults and the kernel drops it. SSE_REFUSED { requestId, kind, error } refuses a send: invalid for CR or LF in event or id, NUL in id, CR in data; closed for an id with no open stream.

```clojure
uses Sse from "std/behaviors/std-sse"
```

Entity: `SseStream` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `Sse` | `SSE_OPEN`, `SSE_SEND`, `STREAM_IDLE`, `SSE_CLOSE`, `STREAM_CLOSED` | `RESPOND_HEAD`, `RESPOND_CHUNK`, `RESPOND_END`, `SSE_CLOSED`, `SSE_REFUSED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `Sse` | `dataPattern` | `string` | Data |
| `Sse` | `heartbeatEvery` | `number` | Heartbeat cadence |
| `Sse` | `idPattern` | `string` | Event id |
| `Sse` | `linePattern` | `string` | Single line |
| `Sse` | `sseRetryMs` | `number` | Client retry |

### `std-static-files`

the client served beside the API of an HTTP server program, mirroring orbital-server static_files.rs. The router hands a request no API route owns as ROUTE_CLIENT { requestId, method, path, responseHeaders }; each request is its own keyed row of the StaticServe entity (id static-<requestId>, reached by a `per` clause on ROUTE_CLIENT's requestId) holding its candidate files, the one being tried and its ETag, so requests are served concurrently and the row's own os/stat and os/read-file answers complete on it; the row returns to its defaults and is dropped once the request is answered. The path is percent-decoded first; a malformed escape, a NUL or backslash, a path not starting with exactly one slash, or a .. segment is refused with an empty 404. Otherwise the candidates are tried in order across the roots (assetsDir before clientDir) with os/stat, then os/read-file of the first regular file: the file the path names, else the index.html of the directory it names; a path that names no file is answered the last root's app-shell.html when it exists, else its index.html, except under apiPrefix or hostingPrefix, which answer an empty 404. A served file answers 200 with the content type of its extension, a weak ETag from its size and modification time, and cache-control (a year immutable under the content-hashed directory, else no-cache); a request whose If-None-Match equals the ETag answers 304 with no body and no read; a miss, or a file that exists but cannot be read, answers an empty 404. Every answer is RESPOND for std-http1 and REQUEST_ANSWERED. The fs grant declared here covers the default clientDir only; a program that changes clientDir or sets assetsDir must declare the matching grant (read on that directory), which validate's grant check enforces. Bound to spec/net/static-files.lolo.

```clojure
uses StaticFiles from "std/behaviors/std-static-files"
```

Entity: `StaticServe` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StaticFiles` | `ROUTE_CLIENT`, `STATIC_PLAN`, `STATIC_TRY`, `STATIC_STAT`, `STATIC_MISS`, `STATIC_ADVANCE`, `STATIC_UNREAD`, `STATIC_MISSING`, `AUTH_ENV_PROVIDER`, `AUTH_ENV_ISSUER`, `AUTH_ENV_APP`, `AUTH_ENV_GOOGLE`, `AUTH_ENV_UNSET`, `STATIC_DONE`, `STATIC_GOT` | `RESPOND`, `REQUEST_ANSWERED`, `STATIC_PLAN`, `STATIC_TRY`, `STATIC_STAT`, `STATIC_MISS`, `STATIC_GOT`, `STATIC_UNREAD`, `STATIC_ADVANCE`, `STATIC_DONE`, `AUTH_ENV_PROVIDER`, `AUTH_ENV_ISSUER`, `AUTH_ENV_APP`, `AUTH_ENV_GOOGLE`, `STATIC_MISSING`, `AUTH_ENV_UNSET` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StaticFiles` | `apiPrefix` | `string` | API prefix |
| `StaticFiles` | `assetsDir` | `string` | Assets directory |
| `StaticFiles` | `authApp` | `string` | Auth app |
| `StaticFiles` | `authDeclaration` | `boolean` | Sign-in declaration |
| `StaticFiles` | `authIssuer` | `string` | Auth issuer |
| `StaticFiles` | `authPath` | `string` | Sign-in declaration path |
| `StaticFiles` | `clientAnchor` | `string` | Client anchor |
| `StaticFiles` | `clientDir` | `string` | Client directory |
| `StaticFiles` | `googleClientId` | `string` | Google client id |
| `StaticFiles` | `hostingPrefix` | `string` | Hosting prefix |
| `StaticFiles` | `immutableDir` | `string` | Content-hashed directory |

### `std-stream-ticket`

single-use tickets for a live-event stream, whose client (an EventSource) sends no Authorization header. MINT_TICKET { clientId } mints a std-opaque-token: 32 bytes from the host CSPRNG in base64url is the ticket, and only its SHA-256 is stored, as the row id, with the issuing client and an expiry ttlMs from now (60000 by default); it answers TICKET_MINTED { ticket, expiresAt }. TAKE_TICKET { ticket } spends it (single use): the issuing client is answered once in TICKET_TAKEN { ticket, clientId }. A forged, expired or already spent ticket answers TICKET_REFUSED (unknown, expired or used); a failed draw or write answers seed or store. Each request is its own row: a composer keys MINT_TICKET per its request (std-http-server: mint-<requestId>) and TAKE_TICKET per its ticket (take-<ticket>), the row asks the token store under its own key and hears the answer on that key, and once it has answered its fields are back at their defaults so the row ends (EXEC-STEP-1b); a presented forged ticket leaves nothing behind. A second request under a key already in flight is refused busy, never queued. The viewer is a typed Viewer record: the @user fields id, email, name, role and permissions.

```clojure
uses StreamTicket from "std/behaviors/std-stream-ticket"
```

Entity: `StreamTicketRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `StreamTicketer` | `MINT_TICKET`, `TAKE_TICKET`, `TOKEN_MINTED`, `TOKEN_REFUSED`, `TOKEN_RESOLVED` | `TICKET_MINTED`, `TICKET_TAKEN`, `TICKET_REFUSED`, `TICKET_TOKEN_MINT`, `TICKET_TOKEN_TAKE` |
| `TicketMint` | `MINT_TOKEN`, `TOKEN_DRAWN`, `TOKEN_DRAW_FAILED`, `TOKEN_SAVED`, `TOKEN_NOT_SAVED` | `TOKEN_MINTED`, `TOKEN_REFUSED`, `TOKEN_DRAWN`, `TOKEN_DRAW_FAILED`, `TOKEN_SAVED`, `TOKEN_NOT_SAVED` |
| `TicketTake` | `RESOLVE_TOKEN`, `TOKEN_WRITE_FAILED`, `TOKEN_ROW_ABSENT`, `TOKEN_ROW_FOUND`, `TOKEN_SPENT`, `TOKEN_NOT_SPENT`, `TOKEN_ROW_CLAIMED` | `TOKEN_RESOLVED`, `TOKEN_REFUSED`, `TOKEN_REVOKE_FAILED`, `TOKEN_WRITE_FAILED`, `TOKEN_ROW_FOUND`, `TOKEN_ROW_ABSENT`, `TOKEN_SPENT`, `TOKEN_ROW_CLAIMED`, `TOKEN_NOT_SPENT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `StreamTicketer` | `ttlMs` | `number` | Ticket lifetime |
| `TicketMint` | `expiresAtField` | `string` | Expiry field |
| `TicketMint` | `tokenEntity` | `entity` | Token rows |
| `TicketTake` | `expiresAtField` | `string` | Expiry field |
| `TicketTake` | `singleUse` | `boolean` | Single use |
| `TicketTake` | `tokenEntity` | `entity` | Token rows |

### `std-web-crawl`

a bounded breadth-first crawl of one site through page events, whatever Chrome the composer wires. CRAWL_START { key, startUrl, maxDepth?, maxPages? } takes the origin (scheme, host and port, lowercase) of startUrl, and when the start page loads, the origin of the url it landed on (after any redirect, such as to a www host) becomes the crawl's origin and that url counts as seen; maxDepth and maxPages default to the knobs. With respectRobots on, <origin>/robots.txt is loaded (PAGE_NAVIGATE then PAGE_TEXT) and the Allow and Disallow rules of the User-agent * group apply by the longest matching rule, * and a trailing $ as RFC 9309 defines them; a robots file that cannot be loaded allows everything and CRAWL_DONE says robots unreadable. Each page is PAGE_NAVIGATE, PAGE_LOADED, PAGE_LINKS, PAGE_LINKS_READ and answers CRAWL_PAGE { key, url, title, depth, links }; a page that fails to load answers CRAWL_PAGE with an error and the crawl goes on. A page whose lowercased title matches a regex of the interstitialPatterns knob is a bot-check interstitial: it is given interstitialWaitMs to clear (through the composed std-delay) and loaded again, at most interstitialRetries times, then answered as CRAWL_PAGE with links empty, an error and interstitial set to that title. Links are made of anchors only: the fragment is dropped, the origin must equal the start origin, the url must match an include pattern when the include knob is not empty and no exclude pattern, must not be blocked by robots and must not have been queued before. Links of pages at maxDepth are reported but not followed. An anchor with the download flag (std-chrome sets it from the download attribute or a download extension) is a document: recorded with its text and the page it came from, never navigated; documents are collected on the start origin only. delayMs separates two navigations through a composed std-delay. CRAWL_DONE { key, pages, documents, truncated, skipped, blocked, robots } ends the run: truncated is true when maxPages stopped it and skipped counts the urls left in the frontier; blocked counts the urls robots refused. A run while another is in flight answers CRAWL_FAILED code crawl_busy; a start url that is not http or https answers bad_start_url. Answers count only under this run's keys. The atom composes no browser; the composer wires the page events to std-chrome and grants nothing.

```clojure
uses WebCrawl from "std/behaviors/std-web-crawl"
```

Entity: `CrawlRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CrawlDelay` | `START`, `CANCEL`, `KEYED_DUE`, `TIMER_DUE` | `ELAPSED`, `TIMER_DUE`, `KEYED_DUE` |
| `WebCrawl` | `CRAWL_START`, `PAGE_LOADED`, `PAGE_FAILED`, `PAGE_TEXT_READ`, `CRAWL_ENQUEUE`, `CRAWL_NEXT`, `CRAWL_WAITED`, `PAGE_LINKS_READ` | `CRAWL_PAGE`, `CRAWL_DONE`, `CRAWL_FAILED`, `PAGE_NAVIGATE`, `PAGE_TEXT`, `PAGE_LINKS`, `CRAWL_ENQUEUE`, `CRAWL_NEXT`, `CRAWL_TIMER_ARM` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CrawlDelay` | `delayMs` | `number` | Delay (ms) |
| `WebCrawl` | `delayMs` | `number` | Delay (ms) |
| `WebCrawl` | `exclude` | `[string]` | Exclude patterns |
| `WebCrawl` | `include` | `[string]` | Include patterns |
| `WebCrawl` | `interstitialPatterns` | `[string]` | Bot-check titles |
| `WebCrawl` | `interstitialRetries` | `number` | Bot-check retries |
| `WebCrawl` | `interstitialWaitMs` | `number` | Bot-check wait (ms) |
| `WebCrawl` | `maxDepth` | `number` | Depth |
| `WebCrawl` | `maxPages` | `number` | Pages |
| `WebCrawl` | `respectRobots` | `boolean` | Respect robots.txt |

### `std-webhook`

a signed outbound webhook POST to the declared destination, or to a destination the delivery names. WEBHOOK_SEND carries the event name and the payload; the atom posts {event, payload, timestamp} as JSON to the `path` of the destination its sibling WebhookHttp trait declares (host, port, tls, serverName: literal knobs, so the net grant is static) with X-Almadar-Event, and when `signed` is on the signingSecret credential signs the exact body as X-Almadar-Signature: sha256=<hex HMAC-SHA256>, computed in .lolo over the credential slot (the signature is not the secret; the secret never enters program data). A signing secret is never a send value: only the credential's name is configured. A delivery may carry its own destination { host, path } (the callback address an external caller passes with a run): with the allowDynamicDestination knob on it goes to that host and path, with the knob off (the default) it is refused with WEBHOOK_FAILED code destination-not-allowed; a host that does not match the hostPattern knob (a DNS host name) or a path that does not match the pathPattern knob (a slash first, no space or control character) is refused with code destination-invalid before anything is sent. A delivery without a destination goes to the configured one. Per-delivery destinations need the composer to set dynamicHost: true on the sibling WebhookHttp trait and to grant a pattern net entry covering the hosts (a net entry such as *.example.test:443 with tcp, EXEC-GRANTS-1), and to set destinationHost to the host WebhookHttp declares, which a delivery without a destination is sent to as the call host. Signing, retries, the timeout and the body are the same for both kinds, and a retry goes to the destination its delivery named. Several fixed destinations still compose one webhook instance each. A reply below 500 answers WEBHOOK_RESULT {status, ok, durationMs} (a 4xx is a result, not a failure); a 5xx reply, an attempt past the sibling WebhookTimeout deadline or an unreachable endpoint is retried with exponential backoff by std-retry and, once the attempts are spent, answers WEBHOOK_FAILED. An empty event name answers WEBHOOK_FAILED before any attempt.

```clojure
uses Webhook from "std/behaviors/std-webhook"
```

Entity: `WebhookCall` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WebhookHttpFrame` | `FRAME_RUN`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` | `FRAME_EVENT`, `FRAME_DRAINED`, `FRAME_FAILED`, `FRAME_STEP`, `FRAME_BLOCK`, `FRAME_NOOP` |
| `WebhookHttp` | `HC_CLOSED`, `HTTP_CANCEL`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_POOL_LISTED`, `HC_POOL_FAILED`, `HC_POOL_TAKEN`, `HC_POOLED`, `HC_POOL_PUT_FAILED`, `HTTP_SEND`, `HTTP_CLOSE`, `HC_BUILT`, `HC_WANT`, `HC_ADVANCE`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_DRAINED`, `HC_FRAME_EVENT`, `HC_FRAME_FAILED`, `HC_AFTER` | `HTTP_REPLIED`, `HTTP_STREAM_EVENT`, `HTTP_FAILED`, `HC_BUILT`, `HC_AFTER`, `HC_ADVANCE`, `HC_WANT`, `HC_HEAD`, `HC_SIZE`, `HC_FRAMED`, `HC_FRAME`, `HC_CONNECTED`, `HC_SENT`, `HC_READ`, `HC_IO_FAILED`, `HC_CLOSED`, `HC_POOL_TAKEN`, `HC_POOL_FAILED`, `HC_POOLED`, `HC_POOL_PUT_FAILED` |
| `WebhookTimeout` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ASK_STARTED`, `COMPLETED`, `ASK_FAILED`, `TIMED_OUT`, `TIMER_DUE` |
| `WebhookRetry` | `START`, `SUCCEEDED`, `FAILED`, `CANCEL`, `TIMER_DUE` | `ATTEMPT`, `RETRY_SCHEDULED`, `COMPLETED`, `GAVE_UP`, `TIMER_DUE` |
| `WebhookClient` | `WEBHOOK_SEND`, `WEBHOOK_ATTEMPT`, `WEBHOOK_REPLIED`, `WEBHOOK_UNREACHABLE`, `WEBHOOK_SECRET_MISSING`, `WEBHOOK_GAVE_UP` | `WEBHOOK_SECRET_MISSING`, `WEBHOOK_RESULT`, `WEBHOOK_FAILED`, `WEBHOOK_HTTP_SEND`, `WEBHOOK_RETRY_START`, `WEBHOOK_RETRY_SUCCEEDED`, `WEBHOOK_RETRY_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WebhookHttp` | `alpn` | `[string]` | ALPN |
| `WebhookHttp` | `bodyMethods` | `[string]` | Body methods |
| `WebhookHttp` | `chunkSizePattern` | `string` | Chunk size |
| `WebhookHttp` | `credential` | `secret` | Credential |
| `WebhookHttp` | `credentialEncode` | `string` | Credential encode |
| `WebhookHttp` | `credentialHeader` | `string` | Credential header |
| `WebhookHttp` | `credentialHeaders` | `[string]` | Credential headers |
| `WebhookHttp` | `credentialIn` | `string` | Credential placement |
| `WebhookHttp` | `credentialName` | `string` | Credential name |
| `WebhookHttp` | `credentialOptional` | `boolean` | Credential optional |
| `WebhookHttp` | `credentialPrefix` | `string` | Credential prefix |
| `WebhookHttp` | `credentialScope` | `string` | Credential scope |
| `WebhookHttp` | `dynamicHost` | `boolean` | Dynamic host |
| `WebhookHttp` | `framingHeaders` | `[string]` | Framing headers |
| `WebhookHttp` | `hexDigits` | `string` | Hex digits |
| `WebhookHttp` | `host` | `std-http-client::HttpHostPart` | Host |
| `WebhookHttp` | `keepAlive` | `boolean` | Keep the connection |
| `WebhookHttp` | `lengthPattern` | `string` | Content length |
| `WebhookHttp` | `maxBody` | `number` | Largest body |
| `WebhookHttp` | `maxHead` | `number` | Largest head |
| `WebhookHttp` | `noBodyStatuses` | `[number]` | Statuses with no body |
| `WebhookHttp` | `pool` | `string` | Connection pool |
| `WebhookHttp` | `poolUses` | `number` | Calls per pooled socket |
| `WebhookHttp` | `port` | `std-http-client::HttpPortPart` | Port |
| `WebhookHttp` | `recvBytes` | `number` | Read size |
| `WebhookHttp` | `serverName` | `string` | Server name |
| `WebhookHttp` | `signatureHeaders` | `[string]` | Signature headers |
| `WebhookHttp` | `statusLinePattern` | `string` | Status line |
| `WebhookHttp` | `stepOwner` | `string` |  |
| `WebhookHttp` | `streams` | `[string]` | Streams |
| `WebhookHttp` | `targetPattern` | `string` | Target |
| `WebhookHttp` | `tls` | `std-http-client::HttpTlsPart` | TLS |
| `WebhookHttp` | `tokenPattern` | `string` | Token |
| `WebhookHttp` | `valuePattern` | `string` | Header value |
| `WebhookTimeout` | `cancelOnDeadline` | `boolean` | Cancel on deadline |
| `WebhookTimeout` | `stepOwner` | `string` |  |
| `WebhookTimeout` | `timeoutMs` | `number` | Deadline (ms) |
| `WebhookRetry` | `baseDelayMs` | `number` | First backoff (ms) |
| `WebhookRetry` | `maxAttempts` | `number` | Maximum attempts |
| `WebhookRetry` | `maxDelayMs` | `number` | Backoff ceiling (ms) |
| `WebhookRetry` | `multiplier` | `number` | Backoff multiplier |
| `WebhookRetry` | `stepOwner` | `string` |  |
| `WebhookClient` | `allowDynamicDestination` | `boolean` | Per-delivery destination (follows the orbital knob) |
| `WebhookClient` | `destinationHost` | `string` | Declared destination host |
| `WebhookClient` | `hostPattern` | `string` | Destination host |
| `WebhookClient` | `path` | `string` | Destination path |
| `WebhookClient` | `pathPattern` | `string` | Destination path |
| `WebhookClient` | `signed` | `boolean` | Sign with the configured secret |
| `WebhookClient` | `signingSecret` | `secret` | Signing secret |

### `std-ws-client`

one RFC 6455 WebSocket client connection in .lolo over os/tcp-connect, os/send, os/recv and os/close, bytes/*, bit/* and hash/sha. WS_OPEN { host, port, path, tls, headers? } draws a Sec-WebSocket-Key (random-bytes), connects (tls true: the kernel runs the TLS handshake and offers http/1.1), writes the Upgrade request and accepts only a 101 whose Sec-WebSocket-Accept is base64(SHA-1(key + 258EAFA5-E914-47DA-95CA-C5AB0DC85B11)), answering WS_OPENED { protocol }; anything else answers WS_FAILED kind handshake. Frame bytes that followed the reply head are the first frame bytes. While open a standing os/recv feeds the frame decoder: a text or binary message (continuation frames joined) answers WS_MESSAGE { text?, data?, binary }, a ping is answered with a pong carrying its payload, a close frame is answered with a close frame and ends in WS_CLOSED { code, reason }. WS_SEND { text } or { data } writes one frame, always masked with a fresh random-bytes 4 mask (the payload is masked in one bytes/xor); sends that arrive while a frame is being written are queued in order and never dropped. WS_CLOSE { code?, reason? } starts the close handshake and the connection ends in WS_CLOSED when the peer answers. A message longer than the maxMessage knob, a text message that is not valid UTF-8, a masked server frame, a reserved bit, an unknown opcode or a broken fragmentation fails the connection as WS_FAILED kind protocol and nothing is truncated. A request the atom will not write answers WS_FAILED kind refused before a socket opens; a transport failure keeps kind denied, timeout or tls, else io. The net grant for the host and port is the composer's: both arrive in the WS_OPEN payload.

```clojure
uses WsClient from "std/behaviors/std-ws-client"
```

Entity: `WsConnection` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `WsClient` | `WC_SOCK_CLOSED`, `WC_IO_FAILED`, `WC_SENT`, `WC_READ`, `WC_MASKED`, `WC_RANDOM_FAILED`, `WC_KEYED`, `WS_CLOSE`, `WS_SEND`, `WS_OPEN`, `WC_CONNECTED`, `WC_WANT`, `WC_ADVANCE`, `WC_HEAD`, `WC_HEADER`, `WC_FRAME`, `WC_MESSAGE` | `WS_OPENED`, `WS_MESSAGE`, `WS_CLOSED`, `WS_FAILED`, `WC_RANDOM_FAILED`, `WC_KEYED`, `WC_MASKED`, `WC_CONNECTED`, `WC_SENT`, `WC_READ`, `WC_IO_FAILED`, `WC_SOCK_CLOSED`, `WC_ADVANCE`, `WC_WANT`, `WC_HEAD`, `WC_HEADER`, `WC_FRAME`, `WC_MESSAGE` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `WsClient` | `acceptGuid` | `string` | Accept GUID |
| `WsClient` | `alpn` | `[string]` | ALPN |
| `WsClient` | `dynamicHost` | `boolean` | Dynamic host |
| `WsClient` | `host` | `string` | Host |
| `WsClient` | `hostPattern` | `string` | Host |
| `WsClient` | `maxHead` | `number` | Largest head |
| `WsClient` | `maxMessage` | `number` | Largest message |
| `WsClient` | `pathPattern` | `string` | Path |
| `WsClient` | `port` | `number` | Port |
| `WsClient` | `recvBytes` | `number` | Read size |
| `WsClient` | `reservedHeaders` | `[string]` | Reserved headers |
| `WsClient` | `serverName` | `string` | Server name |
| `WsClient` | `statusLinePattern` | `string` | Status line |
| `WsClient` | `tls` | `boolean` | TLS |
| `WsClient` | `tokenPattern` | `string` | Token |
| `WsClient` | `valuePattern` | `string` | Header value |

---

← [Agents](../../reference/behaviors/agent.md) · [Authentication](../../reference/behaviors/auth.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/net)
