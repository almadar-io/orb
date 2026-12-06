## What this file is for
Lines: 1-16

EmptyState is a React molecule in the web renderer of the TypeScript shell. It shows what a screen looks like when there is nothing to show: an optional icon, a title, a description and an optional action button. It is also the contract that collection renderers share for empty tables, grids and lists.

The imports include EventEmit, EventKey, A11yProps and VisibleText types from the core package, and a runtime constant, EMPTY_STATE_MARKER, from the same package. The Icon atom is imported under the local name IconAtom, so it does not clash with the icon prop. LucideIcon is a type only import from the lucide-react library.

## Aliases and the shared empty contract
Lines: 17-55

ICON_NAME_ALIASES is a Record from string to string. It maps a few non canonical names, check, error and warning, to canonical kebab case icon names. The comment says the Icon atom handles canonical names directly.

EmptyStateAction is a small interface with a label and an optional event key. EmptyStateSlotProps is the contract named in the comment that every collection renderer takes. It holds emptyIcon, emptyTitle, emptyDescription and emptyAction. Because it is its own interface, DataTable, DataGrid and others can extend or reuse it without importing the component.

EmptyStateLook is a union of four looks. lookStyles is a Record keyed by that union, so each look must have a class string, and the compiler enforces it. The strings are arbitrary Tailwind variants that size or hide the child svg.

```mermaid
classDiagram
EmptyStateSlotProps --> EmptyStateAction : emptyAction
EmptyStateProps --> EmptyStateLook : look
EmptyStateProps --> IconInput : icon
```

## Props
Lines: 56-80

EmptyStateProps extends A11yProps. The icon is an IconInput, a type defined elsewhere that is either a string name or a component. The title is a VisibleText, with message kept as an alias for schema patterns. The other props are description, actionLabel, onAction, destructive, a semantic variant of five values, an actionEvent, and look. The comment says look is orthogonal to the variant, meaning one changes the shape and the other changes the color.

actionEvent is typed EventEmit of Record of string to never, which means an event with an empty payload. Record with never values only accepts an empty object.

## Resolving the icon and colors
Lines: 81-117

The component destructures its props, defaulting look to icon-only, and uses the event bus and translation hooks. handleAction emits the declarative event when set, then calls the optional onAction callback with the optional call operator.

The icon is split into two optional values. If the icon is a string, the alias map is applied and the result becomes iconName. Otherwise it is treated as a component. A string goes through a family aware resolver in the Icon atom, while a component bypasses it and fixes the icon family. hasIcon is a boolean from either one being set.

The color scheme comes from two booleans: destructive or the error variant, and the success variant. The display text falls back from title to message to a translated No items string, using the logical or operator.

## Rendering
Lines: 118-185

The outer Box uses the contents class so it adds no layout box, and it spreads an object with a computed key, EMPTY_STATE_MARKER, set to an empty string. That marks the element so other code in the crate can find empty states. Inside, a VStack centers the content with the look class added.

Nested conditional expressions choose error, success or muted classes for the icon background, the icon color and the title. The description is shown only when present. The action button is shown only when there is both a label and a way to act, and it is a danger button for destructive states.

EmptyState is used directly by components such as DocumentViewer, and through the slot props contract by every collection renderer. The Button, Typography and Icon atoms it uses are defined in the renderer core.
