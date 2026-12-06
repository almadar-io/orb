## What this file is for
Lines: 1-16
This file renders the select pattern, a drop down choice with single or multiple selection and optional groups. It is in the atoms tier of the iOS SwiftUI renderers. SelectAtomView holds props and onEvent, reads the theme and keeps a State array of strings called chosen. An explicit init sets it from the value prop through the static values function.

## The body
Lines: 18-51
The body reads the incoming values, the multiple flag, a flat list of all options, the error and the disabled flag. A summary text comes from an immediately called closure: it finds the label of each chosen value in the flat list with first(where:), and joins them with commas, or shows the placeholder when nothing is chosen.

The field is wrapped in AtomFieldFrame from AtomKit.swift. Inside is a SwiftUI Menu. Its content has an optional Clear button, shown when clearable is true and something is chosen, then the menu items. Its label is an HStack with the summary text, a spacer and a chevron icon, in the shared field box style. The menu is disabled when the disabled prop is set, and the accessibility value is the summary. atomId uses the name, or the first of the action, onChange and onValueChange events, for the verification id. onChange of the incoming values copies prop changes into chosen.

```mermaid
flowchart LR
A[SelectAtomView] --> B[AtomFieldFrame]
B --> C[Menu]
C --> D[Clear]
C --> E[menuItems]
```

## Items and options
Lines: 53-88
The function menuItems is marked ViewBuilder. When there are no groups it loops over AtomKit.options of the options prop with ForEach and id keyed by the value. With groups it makes a Section per group with its label and options. The function item shows a check icon label when the option is chosen, else plain text, and calls toggle. The function flatOptions joins the loose options and the options of all groups with flatMap, which flattens arrays of arrays.

## Choosing and committing
Lines: 90-117
The function toggle adds or removes a value in multiple mode, by filtering or appending, and replaces the selection in single mode. The function commit stores the new list and builds a payload: an array of strings for multiple or the first string for single. It then loops over the three event props, action, onChange and onValueChange, and sends the event once for each distinct name, tracked with a Set so an event named twice is not sent twice.

The static function values reads the value prop as a list of strings or one non-empty string. SelectRenderer wraps the view in AnyView for the registry, which stores it under select.

```mermaid
sequenceDiagram
participant User
participant Menu
participant Select as SelectAtomView
participant Host as onEvent
User->>Menu: tap item
Menu->>Select: toggle
Select->>Host: event with value
```
