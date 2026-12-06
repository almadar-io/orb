## What this file is for
Lines: 1-91
Select is the dropdown atom. It has two implementations behind one exported component: a native select element for the simple case, and a rich custom dropdown for multiple selection, search or a clear button. The imports are many: Icon, Button, Label, Typography, the event bus, translation, useDialogBehavior, useFieldDraft and domPassthrough.

SelectOption has value, label, disabled and three fields used only in rich mode: icon, secondaryLabel and dir. SelectOptionGroup has a label and options. SelectProps extends the native select attributes minus children, onChange, multiple and the A11yProps keys. Its onChange and onValueChange are unions of a function and an EventEmit, so each accepts either a callback or a declarative event name.

dispatchValueChange takes the handler, the bus and the value. When the handler is a string it emits on the bus, and otherwise calls it, with optional call syntax. flatOptions merges flat options and grouped ones into one array, using flatMap and spread.

```mermaid
flowchart LR
A[Select] -->|plain| B[NativeSelect]
A -->|multiple search clear| C[RichSelect]
B --> D[eventBus]
C --> D
```

## NativeSelect
Lines: 93-179
NativeSelect takes SelectProps with the three rich flags omitted. It computes whether the change is declarative, and calls useFieldDraft with that flag. It builds ids with useId, so the label and error text link to the control through aria-describedby.

handleChange records the draft value, then either emits for a string onChange or calls the function, dispatches onValueChange, and emits action. The markup is a label, a select with an optional disabled placeholder option, options and optgroups for groups, a chevron icon and an error line.

## RichSelect state and derived data
Lines: 181-284
RichSelect keeps open, search and activeIndex in state, and refs to the container and trigger button. domPassthrough gives a safe set of attributes, from which it reads an id and a described-by value. selected is always an array: for multiple it normalises a string or array, and for single it wraps the one value.

matches filters options by the search text, case-insensitively. visible is the filtered list in display order, and indexOf is a Map from each option object to its position. useDialogBehavior, defined elsewhere, closes the list on Escape and returns focus to the trigger. emitValue mirrors the native path. toggle either flips membership for multiple or closes and selects for single. An effect adds a mousedown listener on the document to close when clicking outside, and its cleanup removes it.

## Keyboard navigation
Lines: 284-372
step walks from an index in a direction, skipping disabled options. firstEnabled and lastEnabled build on it. openList opens the list and sets the active index. scrollTo uses requestAnimationFrame to scroll the active option into view, and typeAhead jumps to the first option whose label begins with the typed letter.

handleKeyDown is a switch on e.key. Arrow keys open or move, Home and End jump, Enter and space open or choose, and Tab closes. It ignores events with modifier keys. The default branch handles single characters for type-ahead. The activeId points to the highlighted option for aria-activedescendant.

## Rendering the rich dropdown
Lines: 374-516
renderOptions maps options to divs with role option and ARIA selected and disabled values. Each shows an optional icon, the label, a secondary label and a check mark when selected. The trigger is a button with role combobox, popup, expanded and controls attributes. A ghost Button clears the value. When open, a popup shows an optional search input and a listbox, either flat or split into role group sections whose labels are linked by id. Empty groups return null.

## The exported Select
Lines: 518-528
Select is a forwardRef component. It reads the three flags and renders RichSelect when any is set, otherwise NativeSelect. The ref parameter is named with an underscore and goes unused. Form molecules elsewhere in the crate use Select.
