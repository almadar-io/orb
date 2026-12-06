## What this file is for
Lines: 1-24
This file renders the radio pattern for the Dioxus host. As its doc comment says, it follows the web Radio component: the real radio inputs are hidden with a screen reader only class, and a styled label is the visible control. It supports a single radio or a group made from an options list.

RadioRenderer is a unit struct with a NAME constant. NEXT_RADIO_ID is a static AtomicUsize used to make unique ids. RadioBodyProps derives Props, Clone and PartialEq, and holds the pattern props as a Value and an optional EventSink. The trait implementation, which follows, renders a RadioBody component with a clone of the props and the sink.

## Class helper functions
Lines: 25-122
control_class, dot_class and label_class are plain functions that return a String built with the cn helper, which joins class names and skips empty ones. Each takes the size and a few booleans, and uses if expressions inside the array to add classes for error, checked and disabled states. Splitting these out keeps the component body readable, and they can be tested without rendering.

input_attrs takes passthrough_attrs and filters out role and several aria attributes, using into_iter, filter, the matches macro and collect. The component sets those attributes itself.

## The RadioBody component
Lines: 123-172
RadioBody reads its props: an id, falling back to a generated one made from the atomic counter in use_hook, an options list with get_string_array, the current value, a label, helper text, an error, the disabled and required flags, the size and the action name.

A signal named clicked remembers the last pick as a pair of the value it was made against and the picked text. selected uses it only when the base value is still the same as the incoming value, so a new value from the program wins over an old click. This is a small version of the draft idea in the field_draft file.

described_by joins an extra id with the error or helper id. pick is a move closure that stores the pick and sends the action with a value payload. It is cloned for each option row, which is possible because a closure that captures only cloneable values is itself cloneable.

## Helper text and the group
Lines: 173-247
helper_node holds the error, with role alert, or the helper text. With options, the component builds a radiogroup. A map over the options with enumerate makes one row per option with its own id, checked state and class. Each row is an input of type radio and a label that draws the circle and an inner dot, and a second label with the text. The rows are an iterator that rsx accepts in a for loop. The group has aria attributes for its label, invalidity, required state and description.

```mermaid
flowchart LR
A[props] --> B{options}
B -->|some| C[radiogroup rows]
B -->|none| D[single radio]
C --> E[helper text]
D --> E
```

## A single radio
Lines: 248-284
Without options, the component works out its own value, using the value prop or the id, and decides whether it is checked from the checked prop or from the selection. It renders one input and its label and text, followed by the helper text. The registry, defined elsewhere, uses this renderer under the name radio.
