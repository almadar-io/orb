## What this file is for
Lines: 1-33
This file renders the form-section-header pattern for the Dioxus renderer: the header row of a form section, with an icon, a title, a subtitle, a badge and a collapse arrow. FormSectionHeaderRenderer is a unit struct with an associated constant NAME.

Two helpers build values. text takes anything that implements AsRef of str, which is a trait bound that lets the function accept both String and string slices, and makes a Value string. list wraps a Vec in a Value array.

## Reading state
Lines: 35-59
render reads the title, subtitle, collapsed flag, toggle event, badge, badge variant, icon, error flag and complete flag. Empty strings become None through filter. The section is clickable only when an onToggle event is declared.

The badge variant becomes danger on errors and success when complete, and the status icon becomes an alert or a check circle. if else chains evaluate to values, so each of these is one expression.

```mermaid
flowchart LR
A[hasErrors] --> C[badge variant]
B[isComplete] --> C
A --> D[status icon]
B --> D
```

## Building the leading and trailing parts
Lines: 61-144
The leading part is a Vec of specs: the optional icon, the optional status icon, and a box with a subheading title and an optional muted subtitle. Each is a pattern_spec call with a Vec of key and value pairs, and no drawing happens in this file.

The trailing part holds the optional badge and, when the section can be toggled, a chevron that turns by minus 90 degrees when collapsed. The class is picked with an if expression inside the call to text.

## The row, root and use
Lines: 146-214
Two hstacks sit inside a row that spreads them apart. The root box gets a left border in the primary color and a hover style when clickable. A fixed list of accessibility keys, such as id, aria-label, lang and dir, is copied from the props with a for loop over an array and an if let on get.

When a toggle event exists, the box gets the button role, a tab index, aria-expanded set from the collapsed flag and the action. Otherwise the role and aria-expanded from the props are copied. The registry renders the final box spec.

The registry module registers this renderer under form-section-header, and form layouts use it to head each section.

```mermaid
stateDiagram-v2
[*] --> Expanded
Expanded --> Collapsed : onToggle
Collapsed --> Expanded : onToggle
```
