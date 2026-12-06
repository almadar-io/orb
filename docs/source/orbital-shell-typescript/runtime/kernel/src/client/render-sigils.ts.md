## What this file is for
Lines: 1-10

This file builds the values of two render sigils, at-pages and at-currentTheme, one way for every effect stage, both the server's and the index runner's. The header says it mirrors the compiler's resolver. The imports from the core package are the guards isPageReference and isRoutePage, themeDataKey, and the types NavItem, OrbitalDefinition, Page and PageRef.

DEFAULT_THEME_KEY is an exported constant with the value minimalist-light. Its comment says it is the baseline theme that at-currentTheme falls back to when no orbital or app theme is declared, and that it mirrors the compiler's constant of the same name. Keeping both in step is what keeps compile-time and run-time output identical.

## Navigation items for one orbital
Lines: 12-30

inlineNavItems takes a readonly array of PageRef and returns NavItem objects. It produces one entry per root page that declares a label, with the href set to the page path and the optional icon and roles copied. References, which are resolved before any stage runs, and pages whose path contains a colon, meaning a route parameter, are skipped, which the comment calls the Rust resolver's filter.

The loop skips page references with the guard. It assigns the page to a variable typed Page, which narrows the union. It continues unless the page is a route page, its label is a string and its path has no colon. It builds the item with href and label, adds the icon when it is a string, and copies roles with an array spread so the item does not share the page's array. A type guard such as isRoutePage narrows a union so that field reads are safe.

## App-wide navigation and the theme key
Lines: 32-49

appNavItems takes an iterable of objects that have pages, written with Pick of OrbitalDefinition for the key pages, and returns the items of every orbital in orbital order. A Set of seen hrefs removes duplicates by path, so the first page with a path wins. The pages default to an empty array when missing.

sigilThemeKey takes the orbital's declared theme and an optional app theme key and returns a string. It uses the logical or operator twice, so the first non-empty value wins: the orbital's theme data key, else the app's theme key, else the default. Logical or, unlike the nullish operator, also skips an empty string, which suits keys.

```mermaid
flowchart LR
A[orbital theme] --> D[sigilThemeKey]
B[app theme key] --> D
C[DEFAULT_THEME_KEY] --> D
```

Both the server's effect stage and the index runner call these functions when they resolve the two sigils. The page and theme types are defined in the core package.
