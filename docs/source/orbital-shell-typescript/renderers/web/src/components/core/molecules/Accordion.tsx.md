## What this file is for
Lines: 1-20
Accordion.tsx defines the Accordion molecule of the web renderer: a stack of headers that each expand to show content, with either one item open at a time or several. A molecule in this codebase is a component built from atoms, and the header comment names Button, Icon, Typography and Divider as the atoms it uses.

The imports show the shell's habits. Types come from @almadar/core with import type, which is erased at compile time: EventEmit, A11yProps and SurfaceMode. The Icon, Typography, cn, useEventBus, useContentSurface and domPassthrough values all come from the renderer's core barrel. cn merges class names, useEventBus gives access to the event bus, useContentSurface decides whether to paint a surface behind the block, and domPassthrough forwards only safe DOM attributes.

## The prop types
Lines: 21-95
AccordionItem is an exported interface with a required content and optional id, header, title, disabled and defaultOpen. The title field is documented as an alias of header for pattern compatibility, so two names reach the same slot.

AccordionProps extends A11yProps, so interface inheritance brings in the accessibility attributes. It offers items, multiple, three ways to set the open items (defaultOpenItems by id, defaultOpen by index, and openItems for the controlled case), an onItemToggle callback, a surface mode, a className and a toggleEvent. The toggleEvent type is EventEmit with a payload type, a generic type from core, so the emitted payload of itemId and isOpen is checked by the compiler. When the component emits it, the bus name is UI: followed by the event name.

```mermaid
classDiagram
AccordionProps --> AccordionItem : items
AccordionProps --|> A11yProps
AccordionProps --> EventEmit : toggleEvent
```

## Normalising items
Lines: 97-117
generateItemId returns the explicit id when present. Otherwise it reads the header or title, and if that is a string it lowercases it, replaces whitespace runs with hyphens using a regular expression, and appends the index, so ids stay unique even when two headers match. Non-string headers fall back to accordion-item plus the index.

normalizeItem spreads the item and sets id and header. Its return type is an intersection, AccordionItem & { id: string; header: React.ReactNode }, which says that after normalising those two fields are guaranteed present. The nullish operator ?? chooses the first value that is not null or undefined.

## State and the toggle logic
Lines: 119-178
Accordion is an arrow function component typed React.FC<AccordionProps>. Defaults sit in the destructuring, and the rest of the props are gathered with a rest element for later forwarding. It reads the surface and the event bus, normalises all items on each render, and resolves the starting open ids with a nested function that prefers ids, then indices (filtered to valid bounds), then each item's defaultOpen flag.

State is a Set<string> held in useState, created from the resolved list. If the openItems prop is given, the component is controlled and builds its set from the prop instead, so the prop wins over internal state.

handleToggle copies the set so state is never mutated in place, an important rule in React because it relies on reference changes. When closing, it deletes the id. When opening, it clears the set first unless multiple is true. Internal state is updated only when uncontrolled. Then it calls onItemToggle with optional chaining and emits the declarative event when one is set.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : toggle
Open --> Closed : toggle
Open --> Closed : another item opens
```

## The rendered markup
Lines: 180-243
The return value is passed to contentSurface.provide, which wraps the element so nested blocks know they already sit on a surface. The outer div spreads domPassthrough(rest), merges classes with cn and adds surface classes when the hook gave any.

Each item is a button with aria-expanded and aria-controls for assistive technology, a disabled flag, and Tailwind classes that highlight the open state. A string header is wrapped in a Typography atom, and other nodes render as they are. A chevron Icon rotates 180 degrees when open. The content panel mounts only when open, with an id that matches aria-controls. displayName is set at the end.

## How the rest of the crate uses it
Lines: 243-243
Accordion and its two prop types are consumed by the renderer's pattern registry and by other components that need collapsible sections. The registry and the core barrel are defined elsewhere, so this file only shows the component contract.
