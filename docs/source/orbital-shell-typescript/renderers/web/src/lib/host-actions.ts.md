## What this file is for
Lines: 1-21
This file is the web shell's answer to host asks: requests the kernel hands back to the host for things only the host can do, such as sign-in, consent, audio, kv storage, a file picker, trace streams and video decoding. A host answers with raw input and output, and this file wires each ask to a browser capability.

It imports core types, the logger, and, from the shell-runtime host module, HostAskError, hostAskReturn, performHostAnswer and the KernelHostActions type. It also imports the audio scheduler, the consent popup, the file picker and sibling files for audio in and out and video decode. Module-level let variables hold optional installed handlers for sign-out, sign-in, consent, kv and push subscription.

## Registering handlers
Lines: 22-72
Each register function stores a handler and returns a function that removes it, but only if the stored handler is still the same one. This identity check, for example kvHost equal to host, stops a stale cleanup from removing a newer installation. registerHostKv takes the shell's kv store. KV_FAILURE is a Record from OsErrorKind to HostAskFailureKind, so the compiler checks that every error kind has a mapping. kvHostAction turns a kv port into a host action: it awaits the port's answer, converts an error with the mapped kind, and accepts only a JSON object as success, since the answer must be a record. The other register functions cover push subscribe, sign-out, sign-in and consent.

## The web host actions object
Lines: 73-95
webHostActions is an object of type KernelHostActions. Plain members are fixed functions: audio, audioSchedule, audioClock and openFilePicker. The members signOut, signIn, pushSubscribe, kv and consent are getters, so each ask reads the currently installed handler instead of a value fixed at start. The consent getter falls back to the popup flow when no handler is installed and a window exists.

```mermaid
flowchart LR
A[register functions] --> B[module handler slots]
B --> C[webHostActions getters]
C --> D[performHostAnswer]
```

## Trace and audio streams
Lines: 96-151
HostAskDispatch is a function type that sends an event to a trait and returns a Promise of void. HostTraceSource opens a trace stream and returns a function to end it. traceStreams is a Map from key to stop function. streamTrace validates the arguments and refuses with a logged error and a failure event when the trait names are missing, the cost flag is not a boolean, no source or dispatch exists or the key is already open. Otherwise it stores the stop function returned by the source, which dispatches each item to the asking trait's route.

streamAudioIn does the same for a microphone: it requires a key, a route and a dispatch, reads sample rate and channels with defaults of 16000 and one, opens the stream, stores its stop function, and answers with the actual rate and channels or an error kind taken from a HostAskError. The then call with two handlers deals with both outcomes of the Promise.

## Video decode
Lines: 152-218
videoDecoders holds open decoders by key. fromBase64 decodes a base64 string into a Uint8Array inside try and catch, returning undefined for bad input. returnOutcome sends an answer back through hostAskReturn and dispatch and logs a failure. streamVideoDecode validates a config object with codec, description, codedWidth and codedHeight, opens the decoder, dispatches each frame, and answers with the size. feedVideo finds the open decoder by key, validates a sample of data, timestamp and key, and feeds it. cancelStreams takes a key or list of keys and stops any trace, audio or video stream under each.

## Answering an ask
Lines: 219-242
answerHostAsk is the entry point. It first routes the special ops: cancel-call, program/live with an onMessage route, os/audio-in, os/video-decode and os/video-feed. Everything else goes to performHostAnswer with webHostActions, which returns an outcome with either ok or error. An error is logged with the op, and if the ask declared a completion route, hostAskReturn builds the event to send. With no dispatch it logs an error; otherwise it awaits the dispatch to the asking trait. Hosts answer asks and report failures, but they do not decide what an answer means.

```mermaid
sequenceDiagram
participant K as Kernel
participant H as answerHostAsk
participant W as webHostActions
K->>H: op, args, completion
H->>W: performHostAnswer
W->>H: ok or error
H->>K: dispatch return event
```
