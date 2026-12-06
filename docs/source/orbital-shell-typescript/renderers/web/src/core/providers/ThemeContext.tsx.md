## What this file is for
Lines: 1-67
This file is the unified theme provider. It combines the design theme, such as glass or wireframe, with the color mode, light or dark, into a single data-theme attribute value like glass-light. It uses React context and a logger from @almadar/logger.

The types come first. ColorMode is light, dark or system. ResolvedMode is only light or dark. UIThemeDefinition is an interface with a name, an optional display name and two optional flags saying whether the theme has light and dark styles. BUILT_IN_THEMES is imported from builtInThemes and also re-exported with export. ThemeContextValue holds the current theme, mode, resolved mode, three setter functions, the available themes and the applied theme string. The context itself is created with undefined as default, which lets the useTheme hook detect a missing provider.

```mermaid
flowchart LR
A[BUILT_IN_THEMES] --> B[ThemeProvider]
B --> C[ThemeContext]
C --> D[useTheme]
```

## Theme scope and registry keys
Lines: 69-141
ThemeScope is an interface describing the theme at a point of the tree: a theme key, a mode, token variables and an explicit override from a host picker. ThemeScopeContext defaults to an empty object, and useThemeScope reads it. Portaled UI reads it so a modal takes the theme of where it opened.

registryKeyTheme loops over declared themes and matches a key of the form name-light or name-dark when that theme has the mode, returning the theme and mode or undefined. registryKeyMode returns just the mode using optional chaining. keyInViewerMode rebuilds a key so the viewer's mode wins when the theme supports it. themeHasMode treats a missing flag as true by comparing with not equal to false. useScopedMode returns the scope mode or the document mode.

## Resolving mode
Lines: 143-165
Two storage keys name the saved theme and mode. getSystemMode returns light on the server and otherwise queries the prefers-color-scheme media query. resolveMode turns system into a concrete mode.

## The provider
Lines: 167-357
ThemeProviderProps has children, custom themes, default theme and mode, and an optional targetRef for scoped embedding. ThemeProvider merges built in and custom themes into a Map so a custom theme with the same name overrides, and uses useMemo. When a targetRef is given, the provider is scoped and never touches local storage or the document root.

Theme and mode state are initialised with lazy functions that validate stored values. An effect keeps the resolved mode in step with the mode and listens to the system media query only when the mode is system, cleaning up its listener. Another effect applies the data-theme attribute, the light or dark class and the color-scheme style, either to the target element or to the document root. setTheme validates the name and persists it, warning through the logger when unknown. setMode and toggleMode follow. The context value and scope are memoised, and the output nests two providers.

## The hook and legacy names
Lines: 359-404
useTheme returns the context, or a harmless default object when no provider exists, which suits storybook and tests. The file ends with legacy type aliases and a default export of the context.

```mermaid
sequenceDiagram
participant U as User
participant P as ThemeProvider
participant D as Document root
U->>P: setMode
P->>D: data-theme and class
```

The theme toggle atom and portaled components, defined elsewhere, use these hooks, and the core index re-exports the module.
