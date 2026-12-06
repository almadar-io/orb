## What this file is for
Lines: 1-29
This file is the Dioxus renderer for the theme-toggle pattern, a button that switches between light and dark mode. It lives in the core atoms folder of the Dioxus renderer crate. It imports shared_root_attrs_with_defaults, a variant of the common attribute helper that accepts default attributes, and ThemeMode from orbital_core.

ThemeToggleRenderer is a unit struct with a NAME constant, and the DioxusPatternRenderer impl gives it pattern_name and render.

## Class, icon and labels
Lines: 30-69
The size prop picks a padding class with match on a string slice. Match arms are tried in order, and the underscore arm is the default, so unknown sizes get medium padding. The class is built with format! and merged with caller classes.

Dark mode is read from view.theme_mode, an Option, by comparing it with Some(ThemeMode::Dark). That comparison works because ThemeMode implements PartialEq. The icon name is sun in dark mode and moon otherwise, and the icon spec is a JSON value built with the json! macro and converted with from_json, so it can be rendered later through the registry like any other pattern.

The switch label is read from switchToLightLabel or switchToDarkLabel depending on mode. Option chaining with or and unwrap_or_default makes the title fall back to aria-label and then an empty string. The label Option is mapped into a default aria-label attribute pair, so the accessible name follows the mode unless the caller sets one.

```mermaid
flowchart LR
A[theme mode] --> B[icon name]
A --> C[switch label]
C --> D[title and aria label]
B --> E[icon spec]
```

## Toggle and markup
Lines: 66-87
The view carries an optional toggle_theme callback. When it is absent the button is disabled; when present, the click handler calls it with unit. Optional callbacks like this let the same renderer run in hosts that cannot change the theme.

The rsx button spreads the shared attributes after its own, renders the icon through registry.render_spec, and shows a text label only when showLabel is true. The registry, defined elsewhere, finds this renderer by name, and the host fills the view fields.

```mermaid
sequenceDiagram
participant U as User
participant B as Button
participant H as Host callback
U->>B: click
B->>H: toggle theme
H-->>B: new theme mode in view
```
