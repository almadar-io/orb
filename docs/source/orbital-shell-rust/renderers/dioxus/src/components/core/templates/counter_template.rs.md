## What this file is for
Lines: 1-27
This file is the Dioxus renderer for the counter-template pattern. Its doc comment says it composes the web's minimal, standard and full counter over layout and button patterns. It sits in the templates folder of the core components in the Dioxus renderer of the Rust shell.

CounterTemplateRenderer is a unit struct with an associated NAME constant. The helper s wraps a string slice in a Value. count_text reads the count field of the entity as a number and prints it, or returns an empty string, with a match on an Option.

```mermaid
flowchart LR
A[CounterTemplateRenderer] --> B[button]
A --> C[text]
A --> D[count_text]
B --> E[pattern_spec]
```

## The button and text builders
Lines: 29-77
button builds a button spec with nine parameters: the entity, the props, a variant, a size, the name of the prop that holds the event, the name of the entity field that holds the disabled flag, an optional label key, an icon and an optional fallback label. The event comes from props. A match on the event key picks the name of a callback prop: onDecrement, onIncrement or onReset, whose value is passed along as onClick when present. The disabled flag comes from the entity. The label is looked up in the entity by the label key and falls back to the given default through or_else.

This function shows Option chaining: and_then, map and or_else combine lookups without nested ifs. text builds a typography spec with an optional class and colour.

## The render method and the minimal variant
Lines: 79-154
The render method picks the entity from the entity prop or the argument. The filter calls keep only an object, and a let-else returns an empty element when there is none. The size prop selects the display class and button size in a match that returns a tuple. It reads reset, variant and title, and starts the root field list from dom_passthrough, which copies the DOM attributes from props.

A match on the variant string decides the layout. For the minimal variant the root is an hstack with the gap, alignment and justification, holding a decrement button, the count in a big heading and an increment button. The match has a first arm on Some of minimal and a second arm that binds anything else to other, so the same value can be tested again inside it.

## The standard and full variants
Lines: 155-254
The other arm covers the standard and full variants. The full flag is true when the variant is full. The column starts with a muted title, then the count, which in the full variant sits in a vstack with an optional range text from the entity. The label keys are passed to the buttons only in the full variant, through a tuple of Options, so the standard variant shows icon-only buttons.

A row holds the decrement button and the increment button. An optional ghost reset button follows, with the text Reset or Reset to 0. The result is a container spec with padding, a class if given, and a vstack of the column. At the end the spec, whichever arm produced it, is rendered through the registry. Both arms produce a Value, so the match has one type.

The crate's register.rs registers this renderer in the templates group. The button, typography, container, hstack and vstack patterns are defined elsewhere in the crate.

```mermaid
flowchart LR
A[variant] -->|minimal| B[hstack]
A -->|standard or full| C[container]
B --> D[render_spec]
C --> D
```
