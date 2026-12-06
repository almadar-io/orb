## What this file is for
Lines: 1-25
This file defines StateGraph, a molecule that draws a state machine built by a player. The header says all state lives in the .lolo state machine: which transitions exist, the pending from selection and test results. The molecule only renders and reports clicks. It delegates the drawing to AvlStateMachine, imported from the avl molecules folder, and uses the TraitLevelData type from lib/avl-schema-parser.

StateGraphTransition has from, to, an event string and an optional guardHint. The long comment on event gives a design reason: the field is deliberately a plain string and not EventKey, because EventKey would tag the list as an event list and validate the player's invented vocabulary against the orbital's events. The real bus outlet is nodeClickEvent.

```mermaid
flowchart LR
A[StateGraph] --> B[TraitLevelData]
B --> C[AvlStateMachine]
D[nodeClickEvent] --> C
```

## The props
Lines: 27-47
StateGraphProps extends the aria attributes minus A11yProps and A11yProps. Fields are states (node labels), transitions, currentState, selectedState, addingFrom (pick a target mode), initialState, width, height, nodeClickEvent typed as EventEmit with a stateId payload, and className.

## The component
Lines: 49-95
The function gives defaults of an empty transitions list and a 500 by 400 area. A useMemo builds a TraitLevelData value from the props, typed through the generic argument of useMemo. It has a fixed name, an empty linked entity, states mapped from names with the initial flag where the name equals initialState and no terminal flag, and transitions mapped with from, to, event, the guard hint or null, empty effects and the index. The emitted and listened event lists are empty. The memo depends on the three inputs, so the drawing is rebuilt only when they change.

The component renders a Box with a border, scrolling, padding and a fixed size, holding AvlStateMachine. The active, selected and pending source state props are passed as undefined when empty strings, by the or operator. The click event is forwarded and the header is hidden.

```mermaid
sequenceDiagram
Organism->>StateGraph: states and transitions
StateGraph->>AvlStateMachine: TraitLevelData
AvlStateMachine-->>StateGraph: node click
StateGraph->>EventBus: nodeClickEvent with stateId
```

## How the crate uses it
Lines: 95-95
The file has no displayName and no default export. A .lolo organism, defined elsewhere, owns the entity and passes the lists in. The conversion shows that a player-built machine is drawn with the same renderer as real traits.
