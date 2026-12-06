## What this file is for
Lines: 1-21
Breadcrumb.tsx defines the Breadcrumb molecule, a navigation trail with separators and optional icons. It is built from Button, Icon and Typography atoms and a Box. It can render a trail given by the caller, or the navigation stack of the current orbital through the useNavStack hook imported from the core barrel.

The type imports are EventKey, EventEmit and A11yProps from @almadar/core and IconInput from the core barrel. Imports with the type keyword leave no code in the compiled output.

## The item and props types
Lines: 22-94
BreadcrumbItem has a label, an href and a path alias for schema compatibility, an icon, an onClick, an isCurrent flag and an event of type EventKey. EventKey is a core type for the name of an event, so the compiler checks it where a plain string would not.

BreadcrumbProps extends A11yProps. items is optional: omit it together with fromNavStack to render the stack. The comment on fromNavStack says the stack is client-session state that both execution paths maintain and that outside a provider the component renders nothing. itemEvent is an EventEmit with a payload of label, an optional href and index, and the comment says a trait handles it with the navigate operator. separator, maxItems and className complete the props.

```mermaid
classDiagram
BreadcrumbProps --|> A11yProps
BreadcrumbProps --> BreadcrumbItem : items
BreadcrumbProps --> EventEmit : itemEvent
BreadcrumbItem --> EventKey : event
```

## Choosing the items
Lines: 96-130
The component destructures its props with defaults: fromNavStack false and separator chevron-right. It gets the event bus, translate function and nav stack. In stack mode, sourceItems is built from navStack.entries: each becomes an item with the entry label and the href stored in path. The comment explains path is used on purpose instead of href so that crumbs render as buttons for client navigation rather than anchors that reload the page. The last entry is current. In stack mode with no entries the component returns null.

A local type Crumb is a union of an item crumb with its index and a collapsed marker, a discriminated union tagged by kind. When maxItems is smaller than the item count, the list becomes the first crumb, a collapsed marker and the last maxItems minus one crumbs, using slice with a negative index. hasAuthoredCurrent is true when any item sets isCurrent, which then takes priority over the default of treating the last as current.

## Activating a crumb
Lines: 132-147
activate computes the href from path or href. If the item has an event it emits UI: plus the event with the label, the href only when defined, by a conditional spread, and the index. Otherwise, in stack mode with an href, it calls navStack.goTo. Then it calls onClick if given. The separatorIcon is a Box span hidden from assistive tools with aria-hidden, flipped on right to left layouts by the rtl variant class, and uses a name or an icon component depending on the type of separator.

```mermaid
sequenceDiagram
participant U as User
participant B as Breadcrumb
participant E as EventBus
participant N as NavStack
U->>B: click crumb
B->>E: emit UI:event with label href index
B->>N: goTo href when no event
```

## The rendered list
Lines: 149-201
The root is a nav element, using the Box as prop, with an aria-label taken from rest or a translated default. Inside is an ordered list. For each crumb, a collapsed marker renders an ellipsis and a separator. For an item, isCurrent is decided as described above. The icon is rendered by name or by component, the label is a truncating Typography, and a tone class separates current from other crumbs.

A current crumb is a span with aria-current set to page. A crumb with a plain href, no event and not in stack mode is a link-variant Button with href, so it is a real anchor. Any other crumb is a link-variant Button with an onClick that calls activate. A separator follows every crumb except the last. displayName is set at the end.

## How the rest of the crate uses it
Lines: 201-201
The Breadcrumb is used by page layouts and documentation components such as DocBreadcrumb, which has its own file in this folder. The NavStackProvider and the event bus are defined elsewhere.
