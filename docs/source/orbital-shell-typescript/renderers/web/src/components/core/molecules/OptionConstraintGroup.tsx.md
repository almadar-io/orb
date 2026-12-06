## What this file is for
Lines: 1-35

This file defines OptionConstraintGroup, a form control that shows a list of options as radio buttons or checkboxes and checks the selection against a rule. The header says it is generic, and it is built from the Typography, Label, Radio, Checkbox and Box atoms. It sits in the web renderer's molecules folder.

Two exported types describe the data. OptionConstraintOption is an object type with an id, a label and optional priceDelta, disabled and outOfStock. OptionConstraint is a discriminated union: one member has type single and an optional required flag, the other has type multi with optional min and max. A discriminated union has a shared field whose literal value tells the compiler which member it is looking at, so checking constraint.type narrows the type.

## Props and pure helpers
Lines: 36-94

OptionConstraintGroupProps extends A11yProps and has groupId, title, description, options, constraint, selected, onChange and changeEvent, plus size and className. A comment explains constraint is optional because the generic factory cannot author a union value, so it defaults to single select.

formatPriceDelta turns a number into a signed dollar string with two decimals, using the sign and Math.abs.

constraintHint returns a hint string. It takes a TranslateFunction type from core, so all text goes through translation. For single it picks required or optional text. For multi it destructures min and max and picks exact, range, at least, up to or optional. The if checks use truthiness, so a min of zero counts as no min, which is fine for a hint.

validateSelection returns a string or undefined, which makes the absence of an error explicit. For single it reports a missing required pick or more than one pick. For multi it compares with undefined, so zero bounds are honored, and computes how many more or fewer options are needed, passing the count to the translation.

```mermaid
flowchart LR
A[OptionConstraint] --> B[constraintHint]
A --> C[validateSelection]
C --> D[error]
B --> E[hint]
```

## The component and its state changes
Lines: 95-135

The component is a React.FC with destructured defaults, including a default constraint of single. It reads the event bus and translation, then computes hint and error directly during render. These are derived values, not state, so they cannot go out of sync with the selection.

emitChange is a useCallback that calls onChange if present and, when changeEvent is set, emits UI: plus the event name with the new selected list. toggle handles one option: for single it replaces the selection with the one id or empties it; for multi it adds the id unless already included, or filters it out. It never mutates the array, it builds a new one with a spread or filter, which is how React state stays predictable.

```mermaid
sequenceDiagram
Radio->>toggle: onChange
toggle->>emitChange: next selection
emitChange->>eventBus: emit UI event
```

## Rendering
Lines: 136-240

The root is a Box rendered as a fieldset, with aria-describedby built from the passed value and the hint id; the array is filtered with Boolean to drop undefined and joined with spaces. The legend holds the title, and the hint text turns red only for a required single constraint.

Options are mapped to Label elements. Each uses a ternary on constraint.type to render a Radio or a Checkbox, with the same id, name, value, checked and disabled props, and an onChange that calls toggle with the event's checked value. aria-invalid uses a double negation to turn the error string into a boolean. Out of stock options show a strike-through label and a badge. A price delta is shown only when it is defined and not zero.

At the end, an error, when present, renders inside a Box with role alert so screen readers announce it. The group is exported by name with a displayName. Callers are defined elsewhere; this file shows that it is controlled, since selected comes in through props and every change goes out through onChange or the event bus.
