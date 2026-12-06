## What this file is for
Lines: 1-18
This file applies one frame of the kernel's tick clock to the view. The header explains the in-process kernel has already run the frame, so the result is folded locally through LocalFoldKernel and never through the server fold. The aggregate response is folded first, then each tick dispatch. Every post a dispatch owes goes through an injected FramePostPort, and answers settle off the frame, so a tick round trip never delays the next frame.

It imports the FrameWire and RoutedLeg types and the isFrameWire guard from the core kernel-wire module, a logger, the HeldValues type and two client types. A logger named almadar:shell-web:frame is created.

## Decoding a frame
Lines: 19-29
decodeFrame takes optional JSON text and a HeldValues. It returns undefined when no tick is due. Otherwise it reads the text through held.read, which resolves held leaves, and checks the result with the isFrameWire type guard, throwing when it fails. TickEffects is a Pick type, a utility that selects the clientEffectsByTrait field of EventResponse. FrameDispatch uses an indexed access type to name one element of the dispatches array.

## The post port and result
Lines: 31-60
FramePostPort is an interface with two async methods: postDispatch for server legs or the stateful leg, and sendBrowserLeg for a leg the kernel routed to the browser store. Both resolve to the effects the server added. FrameApplied lists what happened: the fired ticks, counts, outcomes and errors. NOTHING is a constant result for an empty frame.

settle takes a promise and attaches both handlers with then, giving explicit type arguments. A failure is logged as a warning and turned into undefined, so one failed post never rejects the frame.

```mermaid
classDiagram
FramePostPort --> TickEffects : resolves
FrameApplied --> ClientKernelOutcome : outcomes
FrameWire --> FrameApplied : applyFrame
```

## applyFrame
Lines: 62-98
applyFrame is async. It decodes the frame and returns NOTHING when absent, logs each frame error, and awaits the local fold of the aggregate response, then each dispatch in order, flagging the last one with a boolean. It builds the outcomes list starting with the aggregate response in hybridClientOnly mode.

When a post port exists, each browser leg is sent through settle and its outcome carries the unawaited tickSettled promise. Each dispatch with server legs or a stateful leg gets its post the same way; dispatches with neither push a plain outcome. The result sums the fired ticks with reduce and reports counts.

```mermaid
sequenceDiagram
Host->>applyFrame: frame json
applyFrame->>LocalFoldKernel: fold response
applyFrame->>LocalFoldKernel: fold dispatches
applyFrame->>FramePostPort: post legs
applyFrame->>Host: FrameApplied
```

## How the crate uses it
Lines: 98-98
The package index re-exports it. The browser transport, defined elsewhere, supplies the post port and calls applyFrame once per frame.
