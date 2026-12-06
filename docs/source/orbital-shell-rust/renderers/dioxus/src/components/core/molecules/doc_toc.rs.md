## What this file is for
Lines: 1-22
This file renders the doc-toc pattern, a table of contents for a documentation page, for the Dioxus renderer. It mirrors the web DocTOC component. DocTOCRenderer is a unit struct, and an impl block gives it an associated constant NAME. The trait implementation starts by returning that name from pattern_name.

The imports are helpers from the renderer module: array_value, cn, layout_box_spec, nav_landmark, pattern_spec and the constant DOC_NAV_RULE_HOVER, plus Value from orbital_core.

## Building the rows
Lines: 24-76
render reads the items array and the activeId string. It maps each item to a button spec with iter, map and collect into a Vec of Value. For each item it reads an id and compares it to the active id with as_deref, which turns an Option of String into an Option of a string slice so it can be compared without moving.

Level three or deeper items get extra indent, checked with is_some_and on an Option of a number. The class string joins fixed classes, the indent and either an accent border for the active row or a transparent one. A caption typography span is the label, medium weight when active. The button is a ghost link whose href is a hash plus the id, so a click jumps to that heading. The active row also gets aria-current set to location.

```mermaid
flowchart LR
A[items] --> B[id and level]
B --> C[class string]
B --> D[label span]
C --> E[button spec]
D --> E
```

## Wrapping and use
Lines: 77-93
The rows go into a vstack with no gap. layout_box_spec wraps the column with a class and a navigation landmark made by nav_landmark, with a translated label from the i18n module. The registry renders the final spec.

The registry registers this renderer under the pattern name doc-toc. It depends on the button, typography and vstack patterns, and nothing is kept in state, so the active heading comes entirely from the props.
