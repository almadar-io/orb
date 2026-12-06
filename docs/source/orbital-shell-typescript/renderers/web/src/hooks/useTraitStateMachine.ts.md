## What this file is for
Lines: 1-64
This file defines useTraitStateMachine, the React hook that runs a page's traits in the browser. The header calls it a thin adapter: the real logic of playing an event against an orbital lives in a Rust client-role kernel, reached through other modules. This hook composes small adapters from the circuit folder: useCircuitKernel builds the store, trait index and client kernel; useBusIngress turns bus keys into dispatches; useSlotFlush paints kernel effects into UI slots; useClientTicks runs ticks; and useEntityBindingSource gives the render-time binding surface. The header also notes that two functions, commitServerEntity and applyServerStates, were removed from the public result because the server's response is now folded in process with no bus round trip.

The long import list shows the hook's dependencies: React hooks, many types from core, the trace error types from shell-runtime, the event bus and translate hooks, registries for debugging and verification, and the circuit adapters. MOUNT_ERROR_SOURCE is a constant slot source name, and stateLog is a logger for state transitions.

## Result and options types
Lines: 66-114
TraitStateMachineResult is what callers receive: a Map of trait states, a getTraitState function, an entityBindingSource, an awaitingSkeletonSource, a circuit value that is pending until the kernel answers or failed, and an optional sessionTheme. UseTraitStateMachineOptions lists the page, callbacks for mount settled, event processed, navigate and navigateBack, an init payload, a mountKey, a route path, a crumb, the program's orbitals, metadata, a stamp, an optional transport, persistence stores, a callService function and debug settings. Doc comments tie several options to execution rules, such as EXEC-ENDPOINT-3 and EXEC-SEED-7, defined elsewhere.

## Composing the adapters
Lines: 116-177
The hook takes the UI slot manager, typed with ReturnType of the useUISlots hook, and the options. It builds an observer with useMemo whose onTransition calls the verification observer and then a tap read from a ref. The ref is reassigned each render, so the observer, created once, always sees the latest tap.

useCircuitKernel is called with an options object built with conditional spreads: each optional field is included only when it is not undefined, which keeps absent options absent, not set to undefined. It returns the kernel, store, trait index, app trait names, transport, client engine and circuit.

embeddedTraits is a Set made from the page's embeddedBy list when the circuit is ready. A comment says embedded traits paint in their parent's frame. useSlotFlush, useEntityBindingSource and useAwaitingSkeletonSource follow. A ref holds the names of the traits on the current page, so a late reply is judged against the page that is active when it lands.

## Registering debug and verification sources
Lines: 179-221
One effect registers, for each trait in the index, a debug source with registerTraitSource and a verification snapshot with registerTraitSnapshot. Each registered function is a closure read when the debugger asks, so it shows current data. The transitions list gets guards from the kernel's trait surface, with the program's surface as a fallback, and guards are turned to text with JSON.stringify. A helper builds the live frame of a trait under its entity's name. The effect returns a cleanup calling every unregister function.

```mermaid
flowchart LR
A[useCircuitKernel] --> E[useTraitStateMachine]
B[useBusIngress] --> E
C[useSlotFlush] --> E
D[useClientTicks] --> E
E --> F[TraitStateMachineResult]
```

## Dispatching and settling
Lines: 223-337
afterSettle calls the onEventProcessed option. settleOutcome records a verdict, picks which effects to paint, applies them through slotFlush, handles a later tick result when the promise resolves, republishes the kernel's emitted events on the bus with a dispatched flag in the source, logs and awaits afterSettle. The flag is what useUIEvents checks to avoid echo loops.

dispatchAndSettle calls kernel.dispatch with callbacks: onLocal paints at once and keeps a checkpoint, onServer paints when the server answers. A thrown error rolls the slots back to the checkpoint, records the verdict and rethrows. A failed response also rolls back. deliverAndSettle handles an emit that came from outside, choosing among three delivery paths with a nested conditional. settleFrame paints a whole kernel frame. useClientTicks is called with the frame callback and an optional scheduleFrame.

## Progress, push and mount
Lines: 339-455
progressAndSettle handles a live message from this tab's own running call. A ref pushRef holds the latest values so subscriptions held for the life of the view read the current page. Two effects subscribe to the transport: one for server-pushed events, which go to listeners or, when they come from this client's own call, to the progress path first; one for dispatches the host ran, which are folded in with foldHostDispatch only when the trait is in view.

mountAndSettle sends all entering seeds to kernel.dispatchMount in one trip, paints local and server answers, rolls back a failed mount, republishes emitted events, records verdicts and returns the first rejection whose code is effect-failed. useBusIngress is then wired, and getTraitState reads the store.

## Mounting pages and the result
Lines: 457-535
An alive ref is true until unmount, so a mount that settles late does not paint into a torn-down tree. Effects set the declared trait order and, on unmount, ask the kernel to leave, with a caught failure logged as a warning. A mount key combines the caller's key with a sorted JSON of the init payload, so identity churn does not remount.

The main effect, when the circuit is ready, calls kernelClient.enter, clears slots of traits that left, and either runs mountEntering for new seeds or reports settled. mountEntering clears prior errors, calls mountAndSettle and, on a failure or a thrown error, renders an error-state pattern into the main slot with a translated title and a test id. instanceof checks separate a TraitMountError and a TransportStatusError.

Last, useSyncExternalStore subscribes to the store's version so the component re-renders on each commit, trait states are memoized on the version, and the session theme is read from the kernel. The hook returns the result object. Page-level components elsewhere in the renderer call this hook.
