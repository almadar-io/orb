## What this file is for
Lines: 1-11
This file is a deprecated compatibility layer. Its header says to use the unified ThemeProvider from ThemeContext instead, with a deprecated JSDoc tag that editors show as a strikethrough. It imports useTheme, ThemeProvider, BUILT_IN_THEMES and the UIThemeDefinition type from the renderer's core module, though only useTheme and ThemeProvider are used in the code that follows.

## Aliases
Lines: 13-19
DesignTheme is a type alias for string, kept so old code compiles. DesignThemeProvider is a constant assigned the value of ThemeProvider, so it is the same component under the old name. An alias like this keeps one implementation while the name stays valid.

```mermaid
flowchart LR
A[DesignThemeProvider] --> B[ThemeProvider]
C[useDesignTheme] --> D[useTheme]
```

## useDesignTheme
Lines: 21-34
useDesignTheme calls useTheme and destructures the current theme, the setter and the available themes. It returns an object with the old names: designTheme, setDesignTheme, and availableThemes as a list of names, made by mapping each theme definition to its name. This wrapper adapts the new hook to the old shape so existing callers need not change. Its return type is inferred from the object.

## Default export and how the crate uses it
Lines: 36-36
The default export is an object holding DesignThemeProvider and useDesignTheme. New code uses the theme context in the core module, and the comment points to it. Old components that still import from this path are defined elsewhere.

```mermaid
flowchart LR
A[old callers] --> B[DesignThemeContext]
B --> C[core ThemeContext]
```
