## What this file is for
Lines: 1-12
This file renders the date-range-selector pattern for the Dioxus renderer. It is a short row of buttons such as 1W, 1M, 3M and 1Y, where one is highlighted. DateRangeSelectorRenderer is a unit struct, and an impl block gives it an associated constant NAME. An associated constant belongs to the type and is read as Self::NAME.

The imports bring the registry, the helper cn for joining class names, pattern_spec for building child patterns, and Value from orbital_core.

## Reading options and building buttons
Lines: 14-68
The impl of DioxusPatternRenderer returns the pattern name and a render method. Inside render, the options come from the props array when present. filter_map with a closure that uses the question mark returns None for any item missing a label or value, which drops it. When no options are given, a fixed array of four pairs is turned into owned strings with map and to_string.

The selected value defaults to month, and the onSelect name is an optional action. The class joins a fixed layout string with an optional className. Each option becomes a button spec through pattern_spec, with the primary variant for the selected one and ghost for the rest. When an action exists, the button also carries an action and an actionPayload with the value, so a click emits the value to the program.

## Rendering and use
Lines: 69-75
The result is a div built with rsx. A for loop inside rsx walks the specs and asks the registry to render each one with the same view. This file keeps no state: the selected value comes from the props, so the program decides what is highlighted.

The registry registers this renderer by name, and it relies on the button pattern and the cn helper from the renderer module.

```mermaid
flowchart LR
A[props options] --> B[pattern_spec button]
B --> C[registry render_spec]
C --> D[div of buttons]
```
