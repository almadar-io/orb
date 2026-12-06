## What this file is for
Lines: 1-70
DateRangePicker is a molecule made of two date inputs and an optional row of preset buttons. It emits a from and to pair of ISO date strings whenever the range changes. The header gives the bus contract: the caller passes an event prop, and the molecule emits UI: plus that event with the range as payload, the same pattern as FilterGroup, MapView and DataGrid. Direct consumers can use a callback.

The imports are React hooks, the types EventEmit and A11yProps from @almadar/core, and cn, toDateInputValue, Button, Input, stacks, Typography and the bus and translation hooks from the core barrel. DateRange is a pair of strings. DateRangePickerPreset has a label, a stable value key and an optional range that is either a function returning a DateRange or a literal DateRange. The comment explains that functions cannot be expressed in declarative config data, so a declarative preset uses a literal or one of the built-in tokens 7d, 30d, month, quarter and ytd.

DateRangePickerProps extends A11yProps and has controlled from and to, an event of type EventEmit<{ from: string; to: string }>, an onChange callback, presets, labels and className.

```mermaid
classDiagram
DateRangePickerProps --|> A11yProps
DateRangePickerProps --> DateRangePickerPreset : presets
DateRangePickerPreset --> DateRange : range
DateRangePickerProps --> EventEmit : event
```

## Date helpers and built-in ranges
Lines: 72-112
startOfMonth, startOfQuarter, startOfYear and daysAgo build Date values. The quarter start uses integer division of the month by three, through Math.floor, and multiplies back. TOKEN_RANGES is a Record from token to a function returning a DateRange, so the dates are computed when the user clicks, not when the module loads, which keeps today correct if the page stays open past midnight. toDateInputValue, imported from core, formats a Date for a date input.

DEFAULT_PRESET_KEYS is a read-only array of value and translation key pairs. resolvePresetRange returns a range from a function preset by calling it, a literal range as it is, or a token range by lookup, using optional call syntax to return undefined and then null when the token is unknown.

## State and handlers
Lines: 114-171
DateRangePicker resolves its presets with useMemo: the caller's list or the default keys mapped to translated labels. State holds from and to, starting from the controlled props or empty strings, and the active preset.

emit is a useCallback that calls onChange and emits the bus event when set. handleFromChange stores the value, clears the active preset because a manual edit leaves the preset, and emits with the current to. handleToChange does the same for the other side. handlePreset resolves the range, returns if there is none, sets both dates, marks the preset active and emits. Each handler lists its dependencies, so the callbacks remain stable between renders.

## Rendering
Lines: 173-228
renderablePresets filters out presets that have neither a range nor a known token, with a comment that a preset with no resolvable range would be a dead button. presetButtons is a memoised list of Buttons, the active one in primary and the rest ghost. The root is a VStack with a row of two labelled date inputs, each a Typography caption above an Input of type date, and the preset row when any exist. Label texts fall back to translated defaults through the nullish operator. displayName is set at the end.

```mermaid
stateDiagram-v2
[*] --> Manual
Manual --> PresetActive : click preset
PresetActive --> Manual : edit a date
```

## How the rest of the crate uses it
Lines: 227-227
Dashboards and report screens use DateRangePicker when the user needs an arbitrary range. The DateRangeSelector in this folder is the lighter option with preset periods only. The Input atom and the bus are defined elsewhere.
