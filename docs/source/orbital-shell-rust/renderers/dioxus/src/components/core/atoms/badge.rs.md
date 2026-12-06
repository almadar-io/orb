## What this file is for
Lines: 1-29
This file renders the badge pattern: a small pill that shows a label, a number, an icon or child content, and can be clickable or removable. BadgeRenderer is a unit struct with an associated constant NAME, and it implements DioxusPatternRenderer. Besides the usual imports it uses emit_empty_event and passthrough_attrs from the renderer module, defined elsewhere.

## Variant and size classes
Lines: 30-53
render reads the variant, default, and the size, default sm. Two match expressions on string slices select the Tailwind class strings. The variant arm for danger also matches error, using the pipe alternative pattern in a match arm. A wildcard arm gives the default look.

The onRemove and onClick props are event names, read with get_string and filtered to drop empty strings. A format string builds the base class, adding right padding when a remove button exists, and merge_class_name merges in the className prop.

## Text, label and amount
Lines: 54-90
The code works out what text to show. The children prop is used if it is a non empty string or a number. Otherwise the label and amount props combine, with a match on a tuple of two Options: children text wins, then label plus amount, then amount alone, then label. Matching on a tuple lets one match cover several combinations.

A child that is not plain text is kept as a node for render_node, using Option filter with a matches macro to exclude the scalar cases.

## The icon spec
Lines: 91-128
icon_spec builds a Value object by hand using orbital_core::ValueMap. If an iconAsset exists, it describes an atlas-image pattern with a size of twenty for large badges and sixteen otherwise. Otherwise, if an icon name exists, it describes an icon pattern, and the question mark operator inside the closure returns None when the name is missing. A pattern spec is just data, and registry.render_spec renders it later, so the badge reuses other renderers without importing them.

An entirely empty badge returns an empty rsx. The remove label defaults to Remove, or Remove followed by the text.

## Remove button and the element
Lines: 129-172
A second spec describes the x icon for the remove button, and the size class is chosen by match. The body holds the icon, the text and the child node. If onClick exists, the body is wrapped in a button whose onclick closure calls emit_empty_event with the sink and the event name. The outer span carries passthrough attributes, and the remove button stops propagation of the click before emitting its event so the badge's own click does not also fire.

```mermaid
flowchart LR
A[props] --> B[class strings]
A --> C[text and icon]
B --> D[span]
C --> D
D --> E[remove button]
```

The registry, defined elsewhere, holds this renderer under the name badge.
