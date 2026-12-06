## What this file is for
Lines: 1-55
This file draws the detail panel organism for the iOS shell's SwiftUI renderers: a read-only view of one record with a header, key figures, grouped fields, prose fields, totals and a footer. The tier comment says organisms are List, Form or ScrollView fragments.

DetailPanelOrganismView is a View struct with props, onEvent and the theme from the environment. Computed properties read the data. fields uses the declared field definitions, or builds them from a list of field names with map. record reads the entity or initialData prop, takes the first row when it is an array, and falls back to initialData when the entity is null, using the pattern if case .null on an enum value. relations reads the relationsData prop.

body picks a state: a skeleton when loading, an ErrorStateRenderer on error, an EmptyStateRenderer when fields exist but no record does, and otherwise a bounded scroll view holding header, figures, sections, prose, totals and an optional footer. Each section is its own computed ViewBuilder property.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Loading --> NotFound : no record
Loading --> Loaded : record present
```

## Classifying fields
Lines: 57-93
slot maps a field to a bucket by its variant and format: badge, progress, body, date, metric or other. This is an explicit rule from declared props, not a guess from names. titleField finds the first field with an h3 or h4 variant, and title uses the declared title or the formatted title field. label, present and shownActions are small helpers, and closeAction finds the action whose event matches closeEvent.

## The header
Lines: 95-156
header lays out an AtomFlowLayout with a left cluster and an action cluster. The left cluster has an optional back button, an optional avatar for the avatarField or the profile look, the title in h2 style, field badges, a status badge and a subtitle. The right cluster shows up to maxInlineActions buttons, using prefix and enumerated, and puts the rest into a Menu with an ellipsis icon. A Close button is added when closeEvent matches an action, with the row payload.

actionButton turns an action into button props: AtomKit.route resolves the event and payload for the current row, and the optional payload falls back to null with the nil-coalescing operator.

```mermaid
flowchart LR
A[actions] --> B[Inline buttons]
A --> C[Overflow Menu]
A --> D[Close button]
```

## Figures, sections, prose and totals
Lines: 158-275
figures shows metric and progress fields that have a value, each in a small card with a progress bar when the value is a number. A nested private struct Entry holds a label, an icon and a value of type AnyView, a type-erased view. entries builds them from fields.

groups returns an array of tuples with a title and entries. Declared sections map each item to an entry, using compactMap and a closure that returns either a named field entry or a literal one. Without declared sections it makes two default groups, Overview and Timeline, and drops the empty ones.

sections draws each group in an AtomGridLayout with an icon, a caption label and the value. prose draws body fields as paragraphs. totals shows a right aligned list, with the last row emphasised, using AtomKit.normalizedField on each total.

```mermaid
flowchart LR
A[fields] --> B[slot]
B --> C[figures]
B --> D[sections]
B --> E[prose]
```

## Value rendering and entry point
Lines: 277-326
valueView returns an AnyView for one field. A dash is shown for a missing value, and a set format uses AtomKit.fieldText. Otherwise a switch on the type string chooses an image, a link button for URL, email or phone (the URL case uses a where clause to require an http prefix), formatted dates and money, a boolean, a file button, or badges for arrays and relations. The default case shows a badge when the value is one of the declared values, otherwise plain text. Helpers such as AtomKit.display and AtomKit.relationLabel are defined elsewhere.

DetailPanelRenderer is a ViewBuilder function returning AnyView, which lets a registry defined elsewhere hold every renderer under one signature.
