## What this file is for
Lines: 1-34
TraitFrame is a React component that shows the current frame of another trait inside a pattern tree. A trait is a state machine in an orbital, and each time it enters a state its render-ui effect produces a frame. When a pattern contains the binding @trait.X, this component looks up the frame trait X last rendered and displays it.

The header comment names the two paths that meet here. The interpreted path has a resolver in renderer/trait-binding-resolver.ts that swaps string children for this component at render time. The compiled path has the Rust shell generator in orbital-shell-typescript emit TraitFrame into generated JSX. Both paths therefore share one rendering primitive.

Embedding is passive: the referenced trait keeps running unchanged, and TraitFrame is a read-only lens. Events travel over the shared event bus, not through this component. The imports bring in React tools (Suspense, lazy, useEffect, useState), the useUISlots hook, the SlotContent type, TraitScopeProvider, an optional entity schema hook, an awaiting skeleton hook and SkeletonTree.

## The lazy import that breaks a cycle
Lines: 35-48
UISlotRenderer imports the trait binding resolver, which in turn embeds TraitFrame. A normal static import would form a cycle that fails when modules initialise. The code instead wraps a dynamic import in React.lazy. A dynamic import() returns a promise for the module and does not run it until first render, so the cycle is broken by construction.

The then callback maps the module's SlotContentRenderer export to an object with a default key, because lazy expects a module shaped that way. The comment adds that this is portable across loaders, unlike an earlier require call that only worked inside the compiled bundle.

```mermaid
flowchart LR
A[TraitFrame] -->|lazy import| B[UISlotRenderer]
B --> C[Trait binding resolver]
C --> A
```

## Props and the subscription hook
Lines: 50-92
TraitFrameProps is an exported interface. traitName is the trait to embed, and the compiler validates it at build time with the code ORB_BINDING_TRAIT_UNKNOWN. fallback is an optional React.ReactNode that defaults to null, so an unfulfilled reference disappears from a children array.

useTraitContent is a private custom hook, a function whose name starts with use and which calls other hooks. It gets the slot manager from useUISlots. It reads the initial content inside the useState initializer, a function form that runs once, so the first render is already correct. useEffect then re-reads on mount and subscribes with subscribeTrait. The callback sets the content, falling back to a fresh read when the update carries none. The effect returns the unsubscribe function, which React calls as cleanup, and the dependency array of slotManager and traitName makes it resubscribe when either changes.

```mermaid
sequenceDiagram
participant F as TraitFrame
participant S as UISlotManager
participant T as Embedded trait
F->>S: getTraitContent
F->>S: subscribeTrait
T->>S: render-ui frame
S->>F: new content
```

## The TraitFrame component
Lines: 94-153
TraitFrame takes traitName and fallback, with the default written in the destructuring, and returns React.ReactElement or null. It reads the content from the hook and a skeleton from useAwaitingSkeleton. It then asks the optional entity schema hook for the orbital that owns the trait, using orbitalsByTrait.get, which returns undefined when absent.

The long comment explains why scope matters. Without a scope provider, a bare event such as UI:CLEAR from a button inside embedded content would be qualified with the parent layout's orbital and trait, so the atom's own state machine would never receive it. Wrapping in TraitScopeProvider for the owning pair fixes the qualification.

When there is no content, the component returns a SkeletonTree if an awaiting skeleton exists, otherwise the fallback inside a fragment. With content, it renders the lazily loaded renderer inside Suspense, which shows the fallback while the chunk loads. onDismiss is an empty callback by design. If no orbital was found it returns the plain element, otherwise it wraps it in the scope provider.

## How the rest of the crate uses it
Lines: 153-153
The file ends by setting displayName. The atoms index re-exports TraitFrame and TraitFrameProps, and the resolver and the generated shell code use it as described above. UISlotRenderer, UISlotManager and the scope provider are defined elsewhere.
