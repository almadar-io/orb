## What this file is for
Lines: 1-16
This file is the one resolver for declared display fields. It accepts several spellings of a field and picks badge colors only from a declared color map, so display components do not guess. It imports BadgeVariant, BadgeColor and DisplayField from the sibling core module.

LegacyFieldSpelling is an interface with optional key, header, name and label, the old column spelling. DisplayFieldInput is a union of a string, a DisplayField and the legacy shape, so callers can pass any of them.

## Normalizing fields
Lines: 17-33
isDisplayField is a type predicate function: it returns a boolean and tells the compiler the input is a DisplayField when true. It checks that name is a string and that neither key nor header is present, using the in operator.

normalizeDisplayField returns a DisplayField or null. A string becomes an object with that name, an empty string becomes null, a real DisplayField passes through if its name is non-empty, and legacy input maps key to name and header to label. normalizeDisplayFields maps a possibly missing array and filters out null values with a type predicate.

```mermaid
flowchart LR
A[string] --> D[normalizeDisplayField]
B[DisplayField] --> D
C[Legacy spelling] --> D
D --> E[DisplayField or null]
```

## Colors and labels
Lines: 34-45
badgeVariantFor looks the value up in the declared colorMap. With no entry, the result is default; the declared color destructive is renamed to danger; others pass through. There is no guessing from the value text. valueLabelFor returns the declared label or the stored value.

## Title heading
Lines: 46-61
TitleHeading is a union of h3 to h6. isTitleHeading is another type predicate over a field's variant. titleFieldOf uses find to get the first field with a heading variant, and titleHeadingOf returns that variant, or h4 when none is declared. A guard in titleHeadingOf narrows through the predicate.

Table, card and list components in the renderer, defined elsewhere, call these functions to read declared fields.

```mermaid
stateDiagram-v2
[*] --> Fields
Fields --> Title : heading variant
Fields --> Plain : no heading
Plain --> Default : h4
```
