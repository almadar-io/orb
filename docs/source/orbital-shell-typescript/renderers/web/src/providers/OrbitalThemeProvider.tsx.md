## What this file is for
Lines: 1-52

OrbitalThemeProvider applies the theme declared on an orbital at runtime. The header explains that it wraps the orbital's rendered subtree in a Box that sets CSS variables derived from the theme tokens, adding the dark variant when the resolved color mode is dark. Inline custom properties beat any data-theme selector for the same variable inside the subtree, while unset ones cascade from the parent.

The mapping is done by themeTokensToCssVars, which the comment says mirrors the Rust compiler's generate_tokens_css, so compile time and runtime give the same variables. A registry key such as gazette-light scopes a preset through a data-theme attribute. The provider does nothing when no theme is declared or when a legacy Alias.theme form was not inlined.

OrbitalThemeProviderProps has theme of type ThemeRef, an optional override string for a host's explicit pick, and children.

## Surface class and font import
Lines: 54-72

SURFACE is a constant string of utility classes that paint the orbital's own background and text color, so a themed orbital never shows the host page behind it.

useFontImport is a custom hook, a function whose name starts with use and which calls other hooks. It runs a useEffect keyed on the href. If there is no href or no document, as in server rendering, it returns. Otherwise it looks for an existing link element with a data-almadar-font attribute and the same href, and appends a new stylesheet link to the head only when none exists. That makes the font load once per document, the runtime twin of the compiled CSS import.

## The provider function
Lines: 74-101

The function reads the parent scope with useThemeScope. The host override is the local override, else the parent's, else undefined. The theme used is the override or the declared theme, and resolveThemeForRuntime turns it into a resolved definition. useTheme supplies resolvedMode and availableThemes. The dark type scale is chosen with optional chaining, which stops at undefined instead of throwing, and feeds useFontImport.

When isThemeRegistryKey says the theme is a registry key, three sources of key and mode are combined with the nullish operator: an inherited override, a host's pick, or keyInViewerMode for a declared theme. The result is provided through ThemeScopeContext and rendered in a Box carrying data-theme and the mode class.

```mermaid
flowchart LR
A[theme or override] --> B[resolveThemeForRuntime]
B --> C{registry key}
C -->|yes| D[data-theme Box]
C -->|no| E[CSS vars Box]
```

## Inline themes and use in the crate
Lines: 103-121

If nothing resolved, the function returns the children untouched through a fragment. Otherwise it computes vars with themeTokensToCssVars and provides a merged scope whose vars combine the parent's and the new ones using object spread. The Box gets data-orbital-theme and the vars as its style, with a cast to CSSProperties because TypeScript's style type has no keys for custom properties. The comment notes it is a plain as cast, following the project's no-unknown-cast rule.

The orbital renderer wraps each orbital's slot renderer with this provider. ThemeScopeContext, useTheme and the token helpers are defined in other files.

```mermaid
sequenceDiagram
participant Host
participant OrbitalThemeProvider
participant ThemeScopeContext
Host->>OrbitalThemeProvider: theme and override
OrbitalThemeProvider->>ThemeScopeContext: scope with key or vars
```
