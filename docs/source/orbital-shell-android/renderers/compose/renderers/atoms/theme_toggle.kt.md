## What this file is for
Lines: 1-18
theme_toggle.kt defines ThemeToggleRenderer, the Compose function for the theme-toggle pattern, a small button that switches the app between light and dark mode. It is in generated.patterns.core under atoms. Imports add clickable, clip, FontWeight and Role. The signature is the shared one with props, modifier and onEvent.

## Reading the mode
Lines: 19-30
The function reads the palette and then LocalAlmadarThemeMode.current, a composition local defined in another file. The code uses it as an object with an isDark property and a toggle function. dark is its isDark value. showLabel is a prop flag. The accessible description defaults to a sentence that names the action, switching to the light theme when dark and to the dark theme otherwise. The extent is the default icon size times a factor from a when on size.

The toggle never sends an event through onEvent. It changes the theme through the mode object directly, so the change is local to the host, and the renderer does not need an action or an envelope.

```mermaid
flowchart LR
A[LocalAlmadarThemeMode] --> B[isDark]
B --> C[Icon and label]
A --> D[toggle]
```

## The button
Lines: 31-44
A Box with propagateMinConstraints holds a Row. The Row is clipped to the interactive shape, made clickable with the Button role and an onClickLabel set to the description, and padded with the sm token. The click calls mode.toggle. The content is an icon, a sun while dark and a moon while light, tinted in the foreground color with the description as its accessibility label, and an optional text that says Light or Dark, in a medium weight, when showLabel is true.

The icon shows the mode you would switch to, not the current one.

```mermaid
stateDiagram-v2
[*] --> Light
Light --> Dark : tap
Dark --> Light : tap
```

The registry maps theme-toggle here, and the theme state itself is provided by the app shell, since this file only reads and flips it.
