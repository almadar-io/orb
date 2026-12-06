## What this file is for
Lines: 1-63
Radio is the radio button atom. It can render one radio or a whole group built from an options array. The props type extends the native input attributes with type, size and the A11yProps keys omitted, plus A11yProps. Extra fields are options as a string array, value, an action typed EventEmit with a value payload, label, helperText, error and size.

Two constants, sizeClasses and dotSizeClasses, map sizes to classes. They end with as const, which makes the object read-only and gives each value a literal type.

## State and helpers
Lines: 65-134
Radio is a forwardRef over an input element. Destructuring takes the custom props and leaves the rest in props. useId makes a unique id for the radio, and baseId uses the caller id or that one. useEventBus supplies the bus.

The component keeps its own selected state, initialised from value, so a click shows feedback even when the caller does not drive it. An effect syncs the state whenever a controlled value changes. The pick function updates state, emits UI colon action with the chosen value when an action exists, and calls onChange.

control is a local function that returns the visual part: a wrapper holding the real input, which is hidden visually, and a label styled as the circle. Peer classes in Tailwind style the label based on the sibling input's focus. A dot appears when checked.

## Labels and helper text
Lines: 136-168
optionLabel builds the text label for an input id. describedBy joins any caller description id with the error id or helper id, using filter with Boolean to drop empties. helper is either null or a block with an error paragraph carrying role alert, or a helper paragraph. The error wins when both exist.

```mermaid
flowchart LR
A[options array] -->|group mode| B[radiogroup]
C[no options] -->|single mode| D[one radio]
B --> E[pick]
D --> E
```

## Group and single modes
Lines: 170-248
When options has entries, the component renders a div with role radiogroup, ARIA attributes, and one radio per option. The group name is the given name or the base id. Each option is checked when selected equals it, and its change handler calls pick with the option text.

Otherwise it renders a single radio. isChecked is the checked prop if given, or whether selected equals the value or the base id. The input carries the ref and the aria attributes, and the label shows only when a label prop exists. A fragment returns the radio and helper side by side. Form molecules elsewhere in the crate use this atom.
