## What this file is for
Lines: 1-9

This file has one function that routes inputs from outside clients into the kernel. The header says both the server runtime and the in-process host, such as a browser extension's worker, route outside-client inputs through it. The kernel says whether an input is declared. An undeclared one is refused identically everywhere, and a declared one becomes an ordinary event addressed to its trait.

The imports are types only: ExternalInputRequest, EventRequest and EventResponse from the core package, and KernelEngine from the kernel engine file, defined elsewhere.

## The dispatcher
Lines: 10-26

dispatchDeclaredInput is async. Its first parameter is typed Pick of KernelEngine with the key findExternalInput, which asks for only that one method of the engine and lets tests pass a small object. Its other parameters are the orbital name, the request and a send function that takes an orbital name and an EventRequest and returns a promise of an EventResponse. Injecting send means the same function works over HTTP or in process.

It asks the contract whether the input is declared for the orbital, the target trait and the event. If not, it returns a failure EventResponse with success false, no transition, empty states and emitted events, an error text naming the event, orbital and trait, and a rejections array with the code not-an-external-input. Returning a typed answer, and not throwing, keeps the refusal shape the same for every host.

## The declared case
Lines: 27-33

For a declared input it calls send with an event request built from the event, the payload defaulting to an empty object with the nullish operator, and the target trait. The entity id is added only when defined, using a conditional spread so the key is absent otherwise.

```mermaid
sequenceDiagram
participant Outside
participant dispatchDeclaredInput
participant Kernel
participant send
Outside->>dispatchDeclaredInput: input request
dispatchDeclaredInput->>Kernel: findExternalInput
Kernel->>dispatchDeclaredInput: declared or not
dispatchDeclaredInput->>send: event request
```

The browser host in the web renderer passes it when answering declared inputs, and the server runtime does the same. The kernel engine's lookup is defined elsewhere.
