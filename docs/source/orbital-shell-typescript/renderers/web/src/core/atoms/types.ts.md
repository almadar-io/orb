## What this file is for
Lines: 1-38
This file holds prop shapes that many atoms and molecules share. It has no components. It imports the AssetUrl and EntityFieldName types from the core package, and IconInput and BadgeVariant from sibling files, all with import type so nothing is loaded at runtime.

ColorToken is a union of six semantic color names. The comment says to prefer it over a bare string for any color or variant prop. COLOR_TOKEN_VARS is a Record from each token to a CSS variable string, so the compiler checks that every token has a value.

isColorToken is a type guard. Its return type, value is ColorToken, tells the compiler that when the function returns true the string is a ColorToken. It uses Object.prototype.hasOwnProperty.call, which checks for an own key without being fooled by inherited ones. resolveColorToken takes a token or a string and returns the variable for a token, or passes any other string through as a raw CSS color.

```mermaid
flowchart LR
A[ColorToken] --> B[COLOR_TOKEN_VARS]
C[isColorToken] --> D[resolveColorToken]
B --> D
```

## Shared small types
Lines: 40-80
UiError is a type with a message and optional name, code and stack. The comment says it is structurally assignable from the global Error, which means an Error object passes where a UiError is expected, since structural typing only compares shape. LinkAction is a label and href for calls to action. ImageSource pairs an AssetUrl with required alt text. Point has x and y, and Rect has x, y, w and h.

## Display field types
Lines: 82-113
BadgeColor is a union of BadgeVariant and the string destructive, an alias. DisplayFieldVariant and DisplayFieldFormat are unions that say how a field is drawn and formatted. DisplayField is an interface for one field of a record shown in data displays such as grids and lists. It has a required name typed EntityFieldName, then optional label, icon, variant, format, a colorMap and a labels map. Both maps are Readonly Record types keyed by exact value, and the comments say nothing is inferred from a name or value; every slot is declared.

## How the crate uses it
Lines: 113-113
Icon re-exports ColorToken from here, and ProgressBar imports it. Data display molecules elsewhere in the crate take DisplayField arrays.
