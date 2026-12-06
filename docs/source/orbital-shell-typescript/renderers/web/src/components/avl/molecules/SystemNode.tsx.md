## What this file is for
Lines: 1-22

This file holds the React Flow node components for the system map, which the header calls cosmic level one. SystemNode shows one orbital with its name, entity and size in traits, pages and fields. Hovering it shows a card with the live screen that the host renders for the orbital, with buttons to open traits, open code and preview. SystemBandNode heads the connected and standalone bands. The file also defines two dependency node components and a shared context.

The imports are React hooks and createContext, Handle, Position and the NodeProps type from the xyflow package, the EventEmit type from the core package, UI primitives, Popover, AvlGlyph, useTranslate, useEventBus and the PreviewNodeData type from lib/avl-preview-converter.

## The map context
Lines: 23-53

SystemMapContextValue is an interface of optional members, each with a doc comment. There are callbacks for React hosts, such as openTraits and renderPreview, and event names typed with EventEmit of an object holding an orbital, such as openTraitsEvent, openCodeEvent and previewEvent. There is a preview flag, a highlighted orbital and a selectDependency callback for the dependencies lens.

SystemMapContext is created with createContext and an empty object as the default, so a consumer outside a provider sees no members and everything is optional. Context lets distant components share a value without passing props down each level.

useOpenTraits takes the context value and returns a function that opens an orbital's traits the way the map declares: it calls the React callback with optional call syntax and, if an event name is declared, emits a UI event with the orbital on the event bus. HIDDEN_HANDLE is a style object that makes handles invisible.

## SystemNode
Lines: 55-142

SystemNodeInner is a React.FC of NodeProps. NodeProps data has a loose type, so the code casts it to PreviewNodeData with an assertion. It reads the context, builds the openTraits function and keeps an open flag for the hover card. highlighted is true when the context names this orbital.

The chip is a clickable Box with role button, handling Enter, and a ring class when highlighted. It holds two hidden handles that cannot be connected, an orbital glyph and three lines of text: the orbital name, the entity name and a translated count line using nullish defaults for trait, page and field counts.

If the context has no renderPreview, only the chip is returned. Otherwise the chip is wrapped in a hover Popover to the right, with controlled open state. Its content shows the name, the counts, the exchanged event names when wireEvents exist, the preview from map.renderPreview, and buttons. The primary button closes the card and opens traits. The secondary Open code and Preview buttons render only when their event names are declared, and they use the action and actionPayload props to emit the event with the orbital. SystemNode is the inner component wrapped in React.memo.

```mermaid
flowchart LR
A[SystemMapContext] --> B[SystemNode chip]
B --> C[openTraits]
B --> D[Popover card]
D --> E[renderPreview]
```

## Band and dependency nodes
Lines: 144-235

SystemBandNodeInner renders a label for a band, with the translation key chosen by band kind and a count. It is not interactive. DEPENDENCY_ROLE_CLASS is a Record keyed by the role type, with NonNullable removing null and undefined from the field's type and a none key added with a union. Each role maps to Tailwind classes. UNIT_STATUS_CLASS maps four statuses to background colors.

DependencyNodeInner renders a small clickable node for the dependencies lens. It has four hidden handles with ids, so wires can leave or arrive on the left or right side. Its text is the orbital name, or, if flow trait counts are known, the name plus a middle dot and a plus joined summary of trait and piece counts, built by filtering nulls out of an array, with singular and plural translation keys. A metric and a colored status dot follow when present. Clicking calls selectDependency from the context.

DependencyColumnNodeInner shows a column heading from a translation key built from the column name. All four components are exported wrapped in React.memo with display names.

## How the crate uses it
Lines: 234-234

The molecules index re-exports SystemNode, SystemBandNode, DependencyNode, DependencyColumnNode and the context. The FlowCanvas that registers them as node types is defined elsewhere.
