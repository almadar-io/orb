## What this file is for
Lines: 1-58

LikertScale is a React molecule in the web renderer of the TypeScript shell. It is a rating scale for survey questions, such as strongly disagree to strongly agree, drawn either as radio buttons with labels or as a row of segmented buttons. It reports the chosen value through a callback and an event on the event bus.

LikertScaleSize and LikertScaleVariant are string literal unions. LikertOption has a value that is a number or a string, and a label. The doc comment above the props carries tags such as role radiogroup, the design tokens used, a contrast pairing and a motion note, which other tools read. LikertScaleProps extends A11yProps with a question, an options list, a controlled value, onChange, a changeEvent, disabled, size, variant and className. The change event is typed EventEmit of an object with a value that is a number or a string.

DEFAULT_LIKERT_OPTION_KEYS is an exported readonly array of values paired with translation keys, giving a five point scale. Storing keys and not text means the labels are translated when used.

```mermaid
classDiagram
LikertScaleProps --> LikertOption : options
LikertScaleProps --> LikertScaleSize : size
LikertScaleProps --> LikertScaleVariant : variant
```

## Size tables
Lines: 59-76

radioSizes, buttonSizes and questionSizes are Record constants keyed by the size union. radioSizes maps each size to an object with a label class and a gap class, and the other two map to a class string. Because they are Records over a union, the compiler requires an entry for each size.

## The component and its handler
Lines: 77-109

LikertScale is created with React.forwardRef, so a parent can reach the root element. The render function destructures its props with defaults: no value, medium size, the radios variant, not disabled. It creates a group id with React.useId, and reads the event bus and translation.

The options are the caller's list or the default keys mapped to translated labels, using the nullish coalescing operator. handleSelect is wrapped in useCallback. It ignores a click while disabled, calls onChange, and emits UI followed by the change event with the chosen value.

## Rendering the two variants
Lines: 110-218

The root is a Box with the radiogroup role and a label from the caller, the question or a translation. When disabled it gets a faded look. An optional question shows above in a size class.

The buttons variant draws one bordered row. Each option is a Button with the radio role and aria-checked, where selected is true when the value is not null or undefined and equals the option's value. Each flexes equally, drops its own rounding and shadow, and draws a left border except the first. The selected button uses the primary colors.

The radios variant draws a flex row with one column per option. Each column holds a Radio, whose id combines the group id and the option value, and a Label whose htmlFor points to that id. All radios share one name, which makes them a group, and selecting one calls handleSelect from the radio's onChange. The label is bold and dark when selected, and muted when not.

The file sets displayName. Survey and form pages in the renderer use this scale. The Radio, Label, Button and Box atoms are defined in the renderer core.

```mermaid
flowchart LR
A[options] --> B[Buttons variant]
A --> C[Radios variant]
B --> D[handleSelect]
C --> D
D --> E[onChange and event bus]
```
