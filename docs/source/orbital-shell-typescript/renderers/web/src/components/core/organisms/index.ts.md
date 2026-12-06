## What this file is for
Lines: 1-37

This is the public index of the organisms folder. It has no logic: it re-exports the names that the rest of the renderer and outside users may import. The first comment says the shared types are the base props contract for all entity-display organisms.

The first export line passes through DisplayStateProps and the payload types for sort, paginate, search, filter and select from the local types file. EntityDisplayEvents is listed without the type keyword, so it is a runtime value, while the others use the inline type keyword and vanish at compile time.

Then come StatCard, DetailPanel with its field and section types, Form, and the state machine view with its two older alias names. Empty comment headings, such as Dialog organisms or Orbital visualization, are left where the components moved elsewhere. The line export star from layout re-exports everything in the layout index, which is a wildcard re-export.

```mermaid
flowchart LR
A[index.ts] --> B[StatCard]
A --> C[UISlotRenderer]
A --> D[layout index]
A --> E[game molecules]
A --> F[6 more groups]
```

## Slots, patterns and debug
Lines: 39-102

The game molecules are re-exported with a star export from a path outside this folder. The slot system exports UISlotRenderer, UISlotComponent, SlotContentRenderer and renderPatternValue with the props types, plus ModalSlot, DrawerSlot and ToastSlot.

Timeline and MediaGallery follow, then the debug organisms RuntimeDebugger and MachinePanel from the debug index. The generative UI parts CodeRunnerPanel and SegmentRenderer come next. The last block exports the agent-trace organisms: ChatBar, two names from the trace-edit-focus file, and SubagentTracePanel with its props and the disclosure level type. A comment says these were promoted from the builder app and own no transport.

The final comment says some organisms moved to molecules because they have no entity binding, or are expressed in std render-ui because they are domain-shaped.

How the crate uses it: code that imports from the organisms folder as a whole gets this surface. Some organisms registered in the component registry, such as MachinePanel's siblings, are imported there by direct path instead, so the index and the registry are not the same list.
