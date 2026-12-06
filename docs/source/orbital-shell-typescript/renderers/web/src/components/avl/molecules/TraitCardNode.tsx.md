## What this file is for
Lines: 1-23

This file defines TraitCardNode, a React Flow node for the trait-expanded view level: one card per trait, with its state machine drawn by AvlStateMachine. The header says a transition click drills into level four through TraitCardSelectionContext, a played scene in the same context lights the machine with its active state, fired transition and path, the left handles are the trait's listens and the right handles are its emits. It is in the avl molecules folder of the web renderer.

The imports are React hooks and createContext, Handle, Position and NodeProps from xyflow, the OrbitalSchema type from the core package, UI primitives, AvlStateMachine, parseTraitLevel, stateMachinePlayback and the AvlPlayStep type, useTranslate and the PreviewNodeData type.

## The selection context
Lines: 24-46

TraitCardTransitionClick describes a click: orbital name, trait name, event, from state, to state and index. TraitCardSelectionContextValue has a selectTransition function and an optional scene, which holds readonly played steps and a cursor index. The context is created with a default whose selectTransition is a function that does nothing, with a comment saying FlowCanvas wraps the consumers. A default value makes the context safe to use without a provider.

## The node
Lines: 51-135

CARD_WIDTH is 540. TraitCardNodeInner is a React.FC of NodeProps. As in other node files, props.data is cast to PreviewNodeData. It reads the context, and takes values from the data with nullish defaults: an empty string for the trait and entity, empty arrays for emits and listens, and the full schema cast to OrbitalSchema or undefined.

Two useMemo calls compute derived values. traitLevelData is null without a schema, or parseTraitLevel for the orbital and trait. playback is null unless there is trait data and a scene, and otherwise stateMachinePlayback of the data, orbital, steps and cursor, whose result supplies the active state, the active transition and the visited states.

The card renders one target Handle per listened event on the left and one source Handle per emitted event on the right. Each handle has an id made from the event name and a top position computed as a fraction of the height, so n handles spread evenly: index plus one over count plus one, as a percentage. They have aria labels from translations.

Inside, a vertical stack shows the trait name and, if present, a Badge with the linked entity, then either the AvlStateMachine or a muted message. The machine gets showHeader false, the playback values, which may be undefined through optional chaining, and an onTransitionClick callback that calls selectTransition with the full click description. It is wrapped in a Box with the classes nodrag, nopan and nowheel, which, as the comment says, make xyflow skip drag, pan and wheel so label clicks reach the machine.

```mermaid
flowchart LR
A[PreviewNodeData] --> B[parseTraitLevel]
B --> C[AvlStateMachine]
D[scene] --> E[stateMachinePlayback]
E --> C
C -->|transition click| F[selectTransition]
```

## How the crate uses it
Lines: 134-135

TraitCardNode is the inner component wrapped in React.memo and given a display name. The context and its types are exported. The FlowCanvas, which the context comment names, is expected to provide the context and register the node; that lives in another file.
