## What this file is for
Lines: 1-47
FilterPill is a rounded tag atom used for filters. The body can be pressed to toggle the filter, and an optional small cross removes it. It is the first place in this batch where an atom talks to the event bus: clicks can be turned into named events that the runtime listens for.

The imports include useEventBus and useTranslate from the hooks folder, pressableProps from lib, and Icon with its IconInput type. Two literal union types define the variants and sizes. FilterPillProps extends the span attributes minus onClick and the A11yProps keys, plus A11yProps. Its fields include label, icon, onRemove, removable, selected, onClick, clickEvent, clickPayload and removeEvent. The event fields are typed EventEmit with a payload type, imported from the core package, so the declared payload shape is checked. Doc tags such as offByDefault and payloadFor are metadata read by tools elsewhere.

## Style tables
Lines: 49-88
Three Record constants map each variant, size and icon size to Tailwind class strings. Using Record with a union key forces completeness. Several variant entries use an array of strings joined with join, a way of splitting long class lists across lines.

```mermaid
flowchart LR
A[variantStyles] --> D[FilterPill]
B[sizeStyles] --> D
C[iconSizes] --> D
```

## The component and its handlers
Lines: 90-131
FilterPill uses React.forwardRef over an HTMLSpanElement and takes defaults of default variant and small size. A hyphenated prop, aria-pressed, is renamed in destructuring so it can be used as a variable.

The hooks give an event bus and a translate function. payloadLabel is the children when they are a string or number, otherwise the label prop. handleClick calls onClick, then if clickEvent is set emits the string UI colon event name with a payload built by spreading: the label only when defined, then clickPayload. handleRemove works the same way for removal. Both are memoized with useCallback and list their dependencies.

The icon resolves in two ways. A string icon becomes an Icon by name, and a component becomes an Icon by reference. pressable is the click handler only when onClick or clickEvent exists.

## Markup and use
Lines: 133-172
The outer span joins the variant, size and caller classes and spreads the remaining props. An inner span becomes keyboard and mouse pressable through pressableProps and exposes aria-pressed, taking the caller value first and the selected flag second. The remove button appears only when removable is true and a remove handler or event exists. It stops propagation so the body click does not fire, and its aria-label comes from the translation key aria.removeFilter.

Other components, such as filter bars, render pills from data; they are defined elsewhere.
