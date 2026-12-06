## What this file is for
Lines: 1-98
This is the host half of the kernel path in the TypeScript shell. The Rust kernel, compiled to WebAssembly, decides every execution step and stops whenever it needs something from outside; this file answers those asks with the runtime's own adapters. The header says persistence goes through the PersistenceAdapter, call-service through an injected provider, and substrate operators through the program host, and that nothing here decides an execution step.

The long import list pulls many schemas, types and error classes from the core package, the in-flight call registry, the on-device model helpers, the secret ports and the wire types defined in other files. Most imports use the type modifier so they vanish at build time. Two small helpers follow: callerViewer turns the caller the kernel carried on its ask into a viewer record, using a conditional spread so the role key appears only when set, and issuePayload copies a validation issue into an event payload field by field.

Near the top the port types begin. KernelCallService is a function type for call-service: it takes a service, an action, optional parameters and an optional context, and returns a promise of a payload or null. DeferredCallOutcome describes a follow-on step's outcome that will run later as a dispatch of its own, with optional heldPayload for a payload held in the kernel under a ticket. SubstrateStreamSource has a subscribe method that returns an unsubscribe function.

HostAudioAsk and AudioScheduleCommand are discriminated unions. Each member of HostAudioAsk has an op literal, so the compiler can tell the shapes apart by that field. An AudioScheduleCommand has exactly one key, start, stop or ramp, holding its fields. AudioClockAnswer holds the audio clock and the wall clock.

```mermaid
flowchart LR
A[KernelHostPorts] --> B[KernelCallService]
A --> C[DeferredCallOutcome]
A --> D[HostAudioAsk]
A --> E[3 more ports]
```

## Audio, sign-in and ask types
Lines: 100-295
parseAudioScheduleCommands checks the arguments of an audio/schedule ask and returns either the commands or an error text, a result-style union. It iterates entries with index, requires one record with exactly one key, and validates each field with isFiniteNumber, a type guard. Failing before the host is asked keeps bad data away from the audio device.

The HostSignInRequest union covers google, session, email, emailLink and customToken methods; HostSignInAnswer, HostConsentRequest and HostConsentAnswer describe the sign-in and consent shapes. HostAskFailureKind is a literal union of cancelled, denied, invalid and unavailable, and HostAskError extends Error with that kind as a parameter property. FilePickerRequest, PickedFile and HostPushSubscription describe file picking and push subscription.

KernelHostActions lists the optional functions a client host provides: audio, audioSchedule, audioClock, signOut, signIn, consent, openFilePicker, pushSubscribe and kv. A host that lacks one refuses the ask by name. KvHostOp and its guard isKvHostOp use a Set built from a union type to test membership. HostAskOutcome is either ok with an object or an error with a kind, and HostAskReturn names the event the answer dispatches.

KernelHostPorts is the big interface of everything the host wires in: persistence, callService, programEffect, inFlightCalls, servicePorts, deliverLive, deferCallOutcome and many optional ports such as secretPorts, onDevice, tabs, os, osCompletions, osTls and gpu. Optional members, marked with a question mark, mean a missing capability makes the matching ask fail in a declared way. HeldGpuCompletion, HeldGpuPort and KernelAnswerScope round out the types.

## Service calls and substrate operators
Lines: 296-495
programDocumentJson turns a program effect result into JSON. EventRequestParser is a function type returning Settled, an ok or error union, and kernelEventRequestParser builds one over the kernel module, so the parsing rule lives in Rust and is not copied. settle is a generic async helper that runs a function and returns an ok or error value instead of throwing. serviceParams and failureMessage are small guards.

callService answers a callService request. It builds the caller identity, a message function that delivers live messages, and a call closure that builds the context and calls ports.callService. For a follow-on site it calls startDeferredCall and answers serviceDeferred at once. Otherwise it runs inline, and a keyed call goes through InFlightCalls.run wrapped in untilAborted, so a cancel-call can abort it. Errors become a declared failure answer.

startDeferredCall starts the call without awaiting it, with void marking intentional ignoring, and later asks the kernel for the completion event and passes it to the defer sink. Rule EXEC-QUEUE-10 is cited for this.

Substrate operators come next. substrate handles operator asks that may be keyed. Without a key, site, sink or completion function it runs in place through substrateInPlace. With them it either subscribes to a stream source, wrapping the subscription in a Promise tied to the abort signal, or runs the operation as a keyed pending call. A second ask under a key already in flight is refused. Both paths answer serviceDeferred and deliver completion events later.

performHostAsk handles audio and sign-out asks. It checks argument counts and types before calling the host action and returns a Settled value. The audio branches build a HostAudioAsk, using AudioPlaySchema.safeParse, a schema call that returns success or error without throwing.

```mermaid
sequenceDiagram
Kernel->>answerRequest: substrate ask
answerRequest->>substrate: request
substrate->>InFlightCalls: run key
substrate->>Kernel: serviceDeferred
InFlightCalls->>substrate: outcome
```

## Parsing and performing host asks
Lines: 497-710
SIGN_IN_FIELDS maps each sign-in method to its allowed fields. parseSignInRequest rejects unknown fields and checks the arguments for each method, returning a request or an error. parseConsentRequest and consentFromRedirect do the same for consent; the redirect function reads code and state from a URL's search parameters and throws HostAskError otherwise.

performConsent, performAudioSchedule, performOpenFilePicker, performPushSubscribe, performReadFile and performAudioClock each parse arguments, check the host action exists, call it, and map any thrown error through hostFailure to a typed failure. performReadFile matches a base64 data URL with a regular expression and returns the bytes. performRelayedAsk handles program/host-ask, where a guest's client ask is relayed; it parses the text, refuses a nested relay and calls performHostAnswer on the inner ask.

performHostAnswer dispatches by operation name through a chain of checks and finally handles auth/sign-in, copying only the fields present into the answer.

## Delivering agent asks
Lines: 712-834
hostAskReturn builds the event a completed ask fires on its declared route, or undefined when none was declared. hostAction and unavailableAnswer produce answers for host actions and for asks the host cannot serve; the comment cites EXEC-STEP-7 and EXEC-DIST-13.

substrateInPlace routes an operation: auth operations that need a client host are refused on a server, audio goes to hostAction, program/live needs a key, and program/dispatch, program/inputs and program/resolve-rows go through deliverAgentAsk. Other program effects go through the injected program handler.

deliverAgentAsk returns a Delivered union. It validates arguments for resolve-rows with RowSetRefSchema, asks the host for a trace for inputs, and for dispatch handles an inbound delivery, an event request parsed by the kernel, or a qualified address split at its last two dots. The kernel checks and shapes; the host only delivers.

## Device model, tabs and page facts
Lines: 836-896
Two constants hold messages for a missing credential connect and missing secret ports. onDeviceModel answers prompt and embed requests with promptOnDevice or embedOnDevice, optionally under a key so a cancel-call aborts it. A thrown OnDeviceModelFailure becomes a typed failure with its kind. tab hands a raw browser tab ask to the tab port, which performs it; for a watch it dispatches each delivered element to the declared input through lent service ports, and a TabHostFailure maps to a typed error. pageFacts reads facts from the page, answering available false when none can be read.

```mermaid
flowchart LR
A[answerRequest] --> B[onDeviceModel]
A --> C[tab]
A --> D[pageFacts]
A --> E[callService]
```

## TLS completion and credential segments
Lines: 897-977
finishTls wraps completeTls in a Promise. completeTls is a loop written with a recursive step function: it gives a raw os outcome to the kernel's TLS state, and if the kernel needs more raw bytes it asks the os port and repeats. When no TLS state is installed the outcome returns as it stands. The comment cites EXEC-HTTP-7 and EXEC-QUEUE-10 and 13.

CANONICAL_BASE64 is a regular expression for standard base64 and SEGMENT_ENCODERS maps names to encoding functions. withCredentialSegments rewrites an os/send whose data is a list of segments into one bytes operand: each segment contributes its own bytes, then the value of a named credential read from the secret store, encoded as asked. A user scope needs a signed-in viewer. The comment says the value exists only in this call, never in program data or the journal, and that it mirrors a Rust function in orbital-core.

## The os and gpu asks
Lines: 978-1087
osAnswer hands a raw ask to the host's os port. It decides whether the ask is streaming or deferring from the optional ports and the kernel's completion rules, reserving a lease on the key with InFlightCalls.reserve. For streaming it starts os.stream with callbacks for messages, errors and the final outcome, each delivering a kernel-built completion event through the sink. For deferring it starts os.defer and finishes through completeTls. Otherwise it answers in place with os.answer. Abort listeners use the once option and are removed when the lease ends.

heldGpuAnswer passes a ticket to the kernel's own GPU answerer without ever seeing the data. A completion runs as a dispatch of its own naming the payload the kernel holds, and a cancelled key's completion is dropped.

## Secrets, credentials and random
Lines: 1088-1164
secret, secretSet, secretRotate, credentialStatus, credentialForget, credentialConnect and credentialEnvTails each read the matching port from ports.secretPorts, answer a named unavailable error when it is missing, and otherwise wrap the work with settle. random uses the ports' source or systemRandom and returns standard base64. credentialAdmin is a generic helper for the admin port. They all share a pattern: a missing port is a clear failure, never an empty success.

## Rows, capabilities and the request switch
Lines: 1165-1327
rowData checks that a value is an object. queryRows runs a pushed-down query through queryIds or queryPage, answering queryUnsupported when the adapter lacks the capability or declines with QueryDeclinedError. commitRows applies rows the kernel decided together, citing EXEC-STORE-5. writeRows uses writeBatch and maps WriteDeclinedError. declareCapabilities tells the kernel once what the adapter can push down for each entity type.

answerRequest is the entry point. It is a switch over request.kind, a discriminated union, with one case for each kind of ask: row reads, writes, deletes, call-service, cancelCall, substrate, pageFacts, prompt and embed, tab, secrets, random, os, gpu, clock, sealed, deliver, guest and every credential kind. Each case returns the matching typed answer. A thrown adapter error becomes the request's declared failure through settle. With no default branch the compiler can warn when a new kind is added without a case.

```mermaid
flowchart LR
A[answerRequest] --> B[persistence cases]
A --> C[osAnswer]
A --> D[secret cases]
A --> E[credential admin]
A --> F[12 more kinds]
```

The kernel engine in the sibling engine file calls answerRequest for every pending ask and calls declareCapabilities when it opens. The package index re-exports this file.
