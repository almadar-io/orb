## What this file is for
Lines: 1-45
This file defines Badge, a core atom for a small label such as a status, a count or a removable tag. It imports React, an X icon from lucide-react, INLINE_TEXT_ATTR from lib/inlineText, cn, Icon, the AtlasImage atom, useTranslate and core types.

BadgeVariant is a union of nine names and BadgeSize a union of three. BadgeProps extends the span attributes minus the A11yProps keys, plus A11yProps. Its fields are className, variant, size, amount, label (a string or number, since counts and codes are common), icon, iconAsset (which wins over icon), onRemove with a doc tag offByDefault, and removeLabel. The comments say a label can replace children for schema-driven rendering, and that onRemove turns the badge into a removable chip, used by TagInput.

```mermaid
flowchart LR
A[BadgeProps] --> B[Badge]
C[variantStyles] --> B
D[sizeStyles] --> B
E[AtlasImage] --> B
```

## Style tables
Lines: 47-86
variantStyles is a Record from the variant union to class strings built with array join, so each style is a list of Tailwind classes. The colours come from theme variables such as border-width and the tone classes, so they follow the active theme. sizeStyles maps sizes to padding and text size. Typing both as Record over their unions forces every variant and size to be defined.

## The component, deciding what to show
Lines: 88-121
Badge is built with forwardRef over a span. It gets translation, an icon size table, and a pixel size that is 20 for large and 16 otherwise. The resolved icon is an AtlasImage when an asset URL exists, else an Icon by name when icon is a string, else an Icon with an icon object, else null.

A comment explains an important rule: a badge bound to an absent value must render nothing, not an empty coloured pill. hasText is true if there are children, an amount, or a label that is not undefined, null or empty. If there is no text, no icon and no remove handler, the component returns null early. This early return comes after the hook call, so hook order is stable.

The text string is computed from children, or the amount with an optional label prefix, or the label. It is used for the remove button's accessible name, which defaults to a translated Remove followed by the text. The body is a fragment with the icon and either the children, the amount text or the label wrapped in a span carrying an inline-text attribute, whose purpose is defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Resolved
Resolved --> Text : label given
Resolved --> Children : no label
```

## Rendering
Lines: 122-166
The outer span has the base classes, the variant and size, and extra right padding when removable. When an onClick exists, the body is wrapped in a real button with focus styles, otherwise it is plain. When onRemove exists a second button shows the X icon. Its handler calls stopPropagation so the click does not trigger the badge's own click, then calls onRemove. Its size follows the badge size. The file ends with a displayName.

## How the crate uses it
Lines: 166-166
Other components compose it, such as the TagInput molecule named in the comments, which is defined elsewhere.
