## What this file is for
Lines: 1-37

CounterTemplate is a presentational template for counter features with increment, decrement and reset. It is purely visual: the count and the button state come in as entity data and the actions go out as callbacks or bus events.

The imports bring in A11yProps and EventKey from the core package, domPassthrough, cn, the Container molecule, layout atoms, Typography, Button, the translation hook and TemplateProps from the sibling types file. CounterSize and CounterVariant are unions of string literals.

CounterEntity is the shape of the data: an id, a count, optional flags that disable the two buttons, optional labels for them and an optional range text.

## Props and size styles
Lines: 39-69

CounterTemplateProps extends TemplateProps with CounterEntity filled in as the type parameter, which makes the entity prop accept that shape. A generic interface takes a type argument the way a function takes a value. It also extends the aria attributes. It declares callback props for the three actions and, beside each, a declarative event key of type EventKey, whose doc comment says it emits UI plus the event name through the bus. It also takes a title, a flag to show reset, a size and a variant.

sizeStyles is a Record from CounterSize to an object with a text size class and a button size. Typing the record's keys with the union makes the compiler require all three sizes.

## Three variants
Lines: 71-270

Three private function components share the same props type and each return React.JSX.Element or null. In each, the entity is narrowed by a check that it is an object and not an array, followed by a cast to CounterEntity, because the entity prop may also be an array or the generic row type. If the check fails the component returns null.

CounterMinimal shows a row with a decrement button, the count and an increment button. CounterStandard puts it in a Container with a title, a large count in the primary color, a pair of icon buttons and an optional reset button. CounterFull adds the range text under the count and labels on the buttons.

Each button gets both an action prop with the event key and an onClick callback, so the same button works in a declarative setup, where the Button emits the event, and in a plain React setup. Each component sets displayName. The three share a lot of markup, which is a repetition the file does not abstract.

## The template
Lines: 272-286

CounterTemplate is the exported component. It switches on props.variant: minimal and full pick their components and every other value, including undefined, picks the standard one through the default case. The props are spread to the chosen variant. displayName is set and the component is also the default export.

```mermaid
flowchart LR
A[CounterTemplate] -->|minimal| B[CounterMinimal]
A -->|full| C[CounterFull]
A -->|default| D[CounterStandard]
```

How the crate uses it: the templates index re-exports it with the size and variant types, and the generated component registry maps its name to it.
