## What this file is for
Lines: 1-31

FilterGroup is a React molecule in the web renderer of the TypeScript shell. It shows a panel of filter controls that narrow a collection by field values. The header ties it to the closed circuit idea of the runtime: the component updates a query singleton, emits a UI:FILTER event that trait state machines can handle, and lists then read the filtered data through the same query.

The imports include the control atoms, the event bus, useMediaQuery, a hook named useQuerySingleton from the renderer hooks folder, and types such as EntityFieldName from the core package. The query singleton itself is defined elsewhere.

## Types and styles
Lines: 32-133

FilterGroupLook is a union of five visual treatments. FilterDefinition describes one filter: a field name, a label, a filterType, an alias named type for schema compatibility, select options, and min, max and step for number ranges. The long union of filter type strings lists text, select, toggle, checkbox, date and the date and number range spellings with and without a hyphen. resolveFilterType is a one line arrow function that prefers filterType and falls back to type.

FilterGroupProps extends A11yProps and holds the entity name, the filter list, two optional callbacks, a variant of four layouts, an icon flag, a query binding string, a loading flag, a look, and two declarative event names typed with EventEmit and an object payload shape.

lookStyles is a Record keyed by the look union with Tailwind class strings. The comment explains that the selectors descend to the actual inputs, selects and buttons, because the wrappers have no visible chrome.

## State and the two emit paths
Lines: 134-244

FilterGroupControls is the main component. It reads the translate function, the event bus and the query singleton state. The selected values are a Record of field to string, initialized by a lazy function passed to useState, so the conversion from the query's filters runs only once. The conversion uses Object.entries, filter, map and Object.fromEntries to drop null values and turn everything into strings. A useEffect repeats the conversion when the query filters change.

handleFilterSelect is wrapped in useCallback. It updates local state with the functional setter form, treating null, an empty string and the word all as removal. Then it updates the query singleton, calls the optional callback, and emits events. The comment explains that all is sent as an empty string on the bus, to match the declared payload contract of a standard filter behavior, which treats an empty string as no filter. The configured event is emitted first when it differs from the canonical FILTER name, and then UI:FILTER always. handleClearAll follows the same pattern for clearing. activeFilterCount is the number of keys in the selection.

```mermaid
sequenceDiagram
Control->>FilterGroup: change value
FilterGroup->>QuerySingleton: setFilter
FilterGroup->>EventBus: UI event configured
FilterGroup->>EventBus: UI:FILTER
```

## Pills and vertical variants
Lines: 245-446

The component returns early for each variant, which is a switch by early returns. The pills variant shows, for each filter, a label and a row of toggle buttons, one for all and one per option, with aria-pressed to expose the state. A clear button shows only when something is active.

The vertical variant stacks the filters. Each filter shows a label and then a control chosen by a chain of conditional expressions on the resolved type: a date input, two date inputs for a range, two RangeSlider controls for a number range, a text input, or a select with an all option. Range values are stored under keys built with template strings, such as the field name followed by an underscore and from, to, min or max. The Select callback casts its value with as string.

## Compact and default variants
Lines: 447-760

The compact variant repeats the same chain of controls in a smaller form and also shows a badge per active filter that removes itself when clicked, plus a clear all button. The default variant is a toolbar row, with each label beside its control, and a row of removable pills under it. The pills are buttons with an aria-label from a translation that takes a label and a value. The clear all button shows only when more than one filter is active.

The control chain is written out four times, once per variant, with small class differences. That is duplication in this file, and a shared render function would remove it. The file ends this part by setting displayName on the controls.

```mermaid
flowchart LR
A[Variant] --> B[Pills]
A --> C[Vertical]
A --> D[Compact]
A --> E[Default]
```

## Popover wrapper and entry point
Lines: 761-825

FilterGroupPopover collapses the filters behind one trigger button. Its comment explains that an older version only hid the extra filters with CSS, which made them unreachable, and that this version reuses FilterGroupControls inside a panel, so there is one implementation of the controls. The trigger shows a badge with the active count, read from the query singleton, and the panel is shown while the open flag is true.

NARROW_QUERY is a media query string for widths under 768 pixels. FilterGroup, the exported component, calls useMediaQuery and decides: the popover is used when the look asks for it, or when the default toolbar is shown on a narrow screen, and the controls are used otherwise.

Pages and behaviors use FilterGroup as the filter pattern. The query singleton, the events it emits, and the lists that react to them are defined elsewhere in the crate.
