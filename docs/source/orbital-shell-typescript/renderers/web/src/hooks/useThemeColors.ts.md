## What this file is for
Lines: 1-10
This file defines useThemeColors, a hook that turns theme color expressions into concrete sRGB values. Its comment says it is for three.js and canvas surfaces only, because SVG and DOM can use the expressions directly, and that it returns null until the scope element is mounted. The imports are React hooks, useTheme and useThemeScope from the renderer core module, and resolveThemeColor and a ResolvedColor type from lib/theme-color, where the actual color conversion is defined.

## Signature and generics
Lines: 11-18
The function is generic over K extends string. It takes a readonly record from K to string, the expressions, and a ref to an element or null. It returns a readonly record from the same K to ResolvedColor or null, or null as a whole. Because the key type K is carried through, the caller's names are the result's names, with no loss of type information.

The hook reads appliedTheme from useTheme and serializes the theme scope with JSON.stringify to get a string key. It keeps the resolved colors in state, starting null, and serializes the values too.

## Resolving after layout
Lines: 20-30
The effect is a useLayoutEffect, which runs synchronously after the DOM updates and before paint, so a canvas does not flash the wrong colors. If the scope element is missing it returns. Otherwise it builds an empty object cast to the record type, loops over the keys of values with Object.keys, cast to K[] because that function returns plain strings, resolves each with resolveThemeColor against the scope element, and sets the state.

A comment says values is captured by its serialized key, so the dependencies are the applied theme, the scope key, the values key and the ref. Passing a fresh object each render therefore does not loop. The hook returns the resolved state. Canvas components elsewhere call it to get colors that follow the theme.

```mermaid
flowchart LR
A[useTheme] --> D[useThemeColors]
B[useThemeScope] --> D
C[resolveThemeColor] --> D
D --> E[ResolvedColor record]
```
