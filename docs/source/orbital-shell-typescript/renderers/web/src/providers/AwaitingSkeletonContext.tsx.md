## What this file is for
Lines: 1-16
This file defines the context for the awaiting-server skeleton: what an empty slot or embedded frame shows while a trait's server round trip is in flight. The header says the source joins the kernel's awaiting registry, which records which trait waits on which transition, with that transition's compiler-predicted awaitRender entries. With no provider, as in the compiled shell and static renders, nothing is ever awaiting, and the compiled View passes the skeleton to UISlotComponent directly. It imports React context tools and the SkeletonNode type from core.

## The source interface and context
Lines: 18-27
AwaitingSkeletonSource has four members: forSlot, which gives the predicted skeleton of a top-level slot from a non-embedded awaiting render, forTrait, which does the same for an embedded trait's frame, and subscribe and getVersion, which together form an external store that React can follow. Each lookup returns a SkeletonNode or undefined. AwaitingSkeletonContext is created with a default of null, meaning no provider.

```mermaid
classDiagram
AwaitingSkeletonSource --> SkeletonNode : forSlot
AwaitingSkeletonSource --> SkeletonNode : forTrait
```

## useAwaitingSkeleton
Lines: 29-37
Two constants stand in when there is no source: a subscribe function that returns a no-op unsubscribe, and a function that returns zero. The hook takes a target that is either an object with a slot or an object with a trait, a union of two object types. It reads the context and calls useSyncExternalStore with the source's subscribe and getVersion, or the stand-ins, so the component re-renders when the version changes. The third argument supplies the version for server rendering. With no source it returns undefined. Otherwise the in operator narrows the target: a slot key calls forSlot, else forTrait. The hook must call useSyncExternalStore before any early return, to keep the order of hooks stable.

## How the crate uses it
Lines: 36-37
OrbPreview's TraitInitializer provides the context with the source from useTraitStateMachine, and slot and frame components call the hook to show the skeleton. Those components are defined elsewhere.

```mermaid
sequenceDiagram
participant Init as TraitInitializer
participant Ctx as AwaitingSkeletonContext
participant Slot as slot component
Init->>Ctx: provide source
Slot->>Ctx: useAwaitingSkeleton
Ctx-->>Slot: SkeletonNode or undefined
```
