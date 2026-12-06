## What this file is for
Lines: 1-33

EventDispatcherTab lets a developer fire events into the running state machines from the debug panel. As the header says, it lists the transitions available from each trait's current state, lets the user click an event to fire it, and shows a short log of recent transitions.

The imports include several types from the core package (Event, EventPayload, OrbitalSchema, PayloadField, StateMachine, Trait, TraitRef) and one runtime function, isInlineTrait. The trait debug types come from a lib registry. The file has a 'use client' directive placed after the header comment.

EventDispatcherTabProps has the list of traits and an optional schema. TransitionLogEntry is a private interface for a log line: trait name, event, the from and to states and a timestamp.

## Reading payload fields from the schema
Lines: 35-84

extractPayloadFields searches the schema for the declaration of one event and returns its payload fields as name and type pairs. It returns an empty list if there is no schema. It loops over orbitals, then over each trait reference, and skips references that are not inline traits. isInlineTrait is a type guard, so after the check the reference can be used as a Trait; the code assigns it to a local variable with the narrowed type. A trait reference in the schema can be either a full trait or a name pointing to one elsewhere, and only the inline one has a state machine to read. The first event with a matching name wins, and a missing type defaults to string through the nullish coalescing operator.

buildAutoPayload makes a minimal payload from those fields with a switch on the type: number-like types become 1, boolean becomes true, and everything else becomes the text test- followed by the field name. The payload variable has the type EventPayload, an object keyed by field name. It is a test aid, not real data.

## Available and unavailable events
Lines: 86-127

getAvailableEvents groups the transitions that can fire from a trait's current state. It builds a Map from event name to a record holding a Set of trait names and an array of transitions. A Set keeps names unique, so the same event on several traits is listed once. Transitions are spread into a new object with the trait name added. The result is made with Array.from on the map entries, mapping each entry into a plain object.

getAllEvents collects every event name from every transition of every trait, ignoring state, into a Set. Comparing it with the available list yields the events that cannot fire right now.

```mermaid
flowchart LR
A[TraitDebugInfo list] --> B[getAvailableEvents]
A --> C[getAllEvents]
B --> D[Available events]
C --> E[Other events]
```

## The component
Lines: 129-171

EventDispatcherTab gets the event bus, the translation function, a log in useState, and a useRef holding a Map of previous states. Refs keep a value across renders without causing a render when it changes.

An effect runs when the traits change. For each trait it compares the stored previous state with the current state. If they differ, it prepends a log entry to the list and slices the list to five items, using the functional state update. The event name is recorded as a question mark because only the states are known. The effect then stores the current state in the ref.

When there are no traits, an EmptyState appears. Otherwise it computes the available events and the unavailable ones, which are all events minus the available ones, by filtering with some.

handleFireEvent looks up the payload fields for the event and builds a test payload when there are any, then calls eventBus.emit with the event name prefixed by UI:. The comment says that is the convention useTraitStateMachine listens for, so this fires the event as if the user interface had.

## The rendered tab
Lines: 173-262

The tab shows four blocks. The first is a badge for each trait with its current state. The second is the list of available events, each a primary Button that fires the event, followed by its from and to states, and a warning Badge when any of its transitions has a guard. When none exist, an italic message says so. The third lists the other events as dimmed badges. The fourth shows the recent transitions log, with the trait name, the from state and the to state in different colors. displayName is set at the end.

How the crate uses it: the RuntimeDebugger places it in the dispatch tab, passing it the traits from useDebugData and the program schema, and the debug index re-exports it.
