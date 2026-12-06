## What this file is for
Lines: 1-13

This is the barrel for the web renderer's runtime folder. It contains no logic and only re-exports names, so the rest of the package imports runtime pieces from one module.

The first block is a type-only export from the shell-runtime runtime types module: RuntimeEvent, EventListener, Unsubscribe, IEventBus, EffectHandlers, BindingContext, Effect, EffectResult, EvaluationContextExtensions, EntityRow and EventPayload. These types are defined there, not here. A type-only export is erased when the code is compiled.

## Event routing and evaluation exports
Lines: 15-25

The value eventRouteKey is taken from the shell-runtime events routing module. nativeMemoryPersistence comes from the sibling native-memory file. The local store exports createLocalStoreTransport, localStorePersistence, openLocalKernel and resolveLocalRows come from the local-store-transport file, with the LocalKernelOptions type, and a second export type line adds LocalStoreTransportOptions. createResidenceTransport and its options type come straight from the shell-runtime package. The browser store exports browserStoreName, openBrowserHost, openBrowserStore, openBrowserStoreTransport and openBundledBrowserStore come from browser-store-transport, together with the types BrowserHost, BrowserHostOptions, BrowserStoreTransportOptions and InputDispatchListener.

The local imports end in .js, the extension that TypeScript's ES module resolution expects for the compiled output.

```mermaid
flowchart LR
A[runtime index] --> B[shell-runtime types]
A --> C[native-memory]
A --> D[local-store-transport]
A --> E[browser-store-transport]
A --> F[ui index]
```

## The UI star export
Lines: 27-27

The file ends with export star from the ui index, which forwards every public name of that folder: the slot contract, perf primitives and verification bridge. Application and extension code imports the browser host openers and the UI contract helpers from this one barrel.
