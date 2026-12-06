## What this file is for
Lines: 1-42

FormSectionHeader is a React molecule in the web renderer of the TypeScript shell. It is the header bar of a collapsible form section, with an icon, a title, a subtitle, a badge and a chevron. The header comment says it gives consistent styling and interaction to such headers.

The imports bring in the layout and display atoms, the IconInput type, pressableProps, and domPassthrough. FormSectionHeaderProps extends A11yProps with a required title, an optional subtitle, isCollapsed, an onToggle handler, a badge text and badge variant, an icon, and two status flags, hasErrors and isComplete. The doc comment on onToggle says that giving a handler is what makes the header clickable.

## Deriving state from the props
Lines: 43-71

The component destructures its props with defaults. isClickable is a boolean made from the handler with a double negation, which turns any value into true or false.

The effective badge variant is picked with nested conditional expressions. Errors force the danger variant, completion forces success, and otherwise the caller's variant is used. The status icon follows the same order and is either an alert icon, a check icon or null. So the flags override the caller's choices, in a fixed priority with errors first.

```mermaid
flowchart LR
A[hasErrors] --> B[Danger badge and alert icon]
C[isComplete] --> D[Success badge and check icon]
E[Neither] --> F[Caller variant and no icon]
```

## Rendering
Lines: 72-140

The outer Box carries the section styling with a heavy start border in the primary color, and extra hover classes only when clickable. pressableProps turns the Box into a button like element when onToggle is given, with keyboard support. The aria-expanded value is the opposite of isCollapsed when clickable, and otherwise whatever the caller passed in the rest props.

Inside, the left group holds the icon, the status icon, and a Box with the title and subtitle. The icon is rendered by testing typeof: a string goes to the name prop of Icon, and anything else to the icon prop. The right group holds the badge, and a chevron that rotates by minus ninety degrees when collapsed.

The component sets displayName and does not start with a use client directive. Form sections and wizards in the renderer use this header. FormSection, in a sibling file, has its own inline header and does not use it. pressableProps and the atoms are defined in the renderer core.

```mermaid
stateDiagram-v2
Open --> Closed : onToggle
Closed --> Open : onToggle
```
