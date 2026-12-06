## What this file is for
Lines: 1-28

EventFlowTab shows the stream of debug events, such as trait changes, ticks, guard checks, entity changes, events and state changes, in a scrolling list with filters. It is a tab of the runtime debugger and uses the existing atoms and molecules.

The imports bring in the DebugEvent type from a lib registry, UI parts such as Badge, Typography, ButtonGroup, Button and Checkbox, EmptyState and the translation hook. EventFlowTabProps holds the list of events.

TYPE_BADGES is a Record from a string to an object with a badge variant, typed as a union of string literals, and an icon text. Its keys are the six event types. Because the key type is a plain string, looking up an unknown type gives a value the compiler assumes exists, so the code later adds a fallback by hand.

## State and effects
Lines: 30-56

The component takes the translation function and the locale from useTranslate. It holds the active filter as a string, an autoScroll flag, and a ref to the list container.

An effect sets the container's scrollTop to its scrollHeight whenever the event count changes and auto scroll is on, which keeps the view at the newest event. A useMemo computes the filtered list from the events and the filter: all events for all, otherwise those whose type equals the filter. formatTime builds a time string with toLocaleTimeString in the locale, and adds the milliseconds by hand, padded to three digits with padStart, since that formatter does not offer them in this form.

## Early return and filter buttons
Lines: 58-106

When there are no events yet, an EmptyState is returned. The code does this after the hooks have run, so the order of hooks is the same in every render.

eventTypes keeps only the types from TYPE_BADGES that occur in the events, so a filter button exists only for types that are present. The ButtonGroup has an All button with the total and one button per type with an icon and a count. The active filter uses the primary variant, and the others the secondary variant. A checkbox lets the user turn the auto scroll off, and its onChange reads the checked flag from the event.

## The event list
Lines: 108-139

The list container carries the ref and has a maximum height with scrolling. It renders the last hundred of the filtered events, using slice with a negative start so only the newest are drawn. For each event it looks up the badge entry, falling back to a default variant and a dot for an unknown type. A row shows the time, the icon, a badge with the event's source, and the message. The key is the event id so React can match rows between renders. displayName is set at the end.

```mermaid
flowchart LR
A[events prop] --> B[filter state]
B --> C[filteredEvents]
C --> D[last 100 rows]
```

How the crate uses it: RuntimeDebugger places it in the events tab with the events that useDebugData collects from the debug registry.
