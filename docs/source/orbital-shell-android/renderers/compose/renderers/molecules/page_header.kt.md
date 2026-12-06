## What this file is for
Lines: 1-33
This file defines PageHeaderRenderer, the header at the top of a page with breadcrumbs, back button, title, status badge, actions and tabs. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The function reads actions and tabs as JSON objects. The status may be a plain string or an object with a label and variant, so statusLabel is computed with an if expression that checks the type with the is operator and otherwise safe-casts to JsonPrimitive. activeTab is state keyed on the activeTab prop, starting from the first tab's value if none is given.

shown is a local function that builds a normalized action object from an index and a source action. It copies label, icon, event and navigation target, disables the action while the page is loading, and picks a default variant: the first action is primary and the others secondary. A local function can capture loading from the enclosing scope.

```mermaid
flowchart LR
A[action] --> B[shown]
C[isLoading] --> B
B --> D[AlmadarRowActions]
```

## Title area and actions
Lines: 34-60
A Column spaces the parts. Breadcrumbs, when present, go to BreadcrumbRenderer, defined elsewhere. The top Row has a left group and the actions. The left group has an optional back button that sends the backEvent, defaulting to BACK, then a column with the icon, the title with weight non-filling so a badge can sit beside it, the status badge and an optional subtitle. Actions are split by take and drop: the first two are passed as visible actions and the rest as an overflow list to AlmadarRowActions, defined elsewhere.

## Tabs, error and children
Lines: 61-76
Tabs are local buttons in a Row. Each shows its label with an optional count in parentheses, switches activeTab on tap, and uses the secondary variant when active. Tab selection is local state, so the header highlights the choice without a kernel round trip. An error object shows AlmadarErrorText, and any child nodes are drawn through RenderChild at full width.

```mermaid
flowchart LR
A[breadcrumbs] --> E[Column]
B[title row] --> E
C[tabs] --> E
D[children] --> E
```

The renderer registry of the shell maps the page header pattern to this function.
