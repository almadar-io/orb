## What this file is for
Lines: 1-28
This file renders the page-header pattern, the top of a page with a title, optional breadcrumbs, a back button, an icon, a status badge, action buttons and tabs. The comment says it was ported from PageHeader.tsx. PageHeaderRenderer is a unit struct with a NAME constant, and MAX_VISIBLE_ACTIONS is 2.

text_of converts a Value to Option<String>. A match on the Value enum handles string, int and number and returns None for the rest, which is the way Rust deals with a value that has several possible shapes.

```mermaid
flowchart LR
A[props] --> B[header parts]
A --> C[action row]
A --> D[tab bar]
C --> E[overflow_menu]
```

## Menu items and the overflow menu
Lines: 29-95
menu_items maps the action list to menu item objects. Each gets a label, an optional icon, a disabled flag that is true while loading, a danger or default variant, an optional event and an optional href from navigatesTo. It returns Value::array of the items.

overflow_menu takes the registry, the view and an action slice, and builds a menu spec with a ghost button trigger showing a more icon, then renders it. Taking &[Value] lets callers pass any slice, such as the tail of a Vec.

## Status, breadcrumbs, back and icon
Lines: 96-196
render starts by reading classes through box_class, which comes from the dashboard layout template. The title comes from props.get and text_of with unwrap_or_default. The status is a match with a guard: a non empty string gives a default variant, an object gives its label and variant, and anything else gives None. The binding object at Value::Object(_) names the whole matched value.

Several parts are Options built with the bool then method: the breadcrumb exists only if there are crumbs, and the back button only if showBack is true. Each builds a spec and renders it with the registry right away, so the variables hold Elements. The icon uses filter and map on an Option.

## Heading, badge and the action row
Lines: 197-294
The heading is an h1 typography spec. The status badge and subtitle are rendered by mapping the Options. For actions, take(MAX_VISIBLE_ACTIONS), enumerate and map build up to two buttons. The first is primary, the others secondary, and those after the first are hidden on small screens. Fields are a Vec of key and Value pairs, with optional event, href and icon pushed on.

Two overflow menus handle the rest: a compact one for small screens with everything after the first action, and a wide one with the actions after the second. Both use slices such as actions[1..]. The results are wrapped in rsx with visibility classes.

```mermaid
sequenceDiagram
participant R as render
participant G as registry
R->>G: button specs
R->>G: overflow_menu
G-->>R: Element
```

## Tabs, children and the tree
Lines: 295-350
The tab bar maps the tabs array to items, using value as id and count as badge, and adds activeTab and tabChangeEvent when present. It is rendered as an underline tabs pattern.

children come from child_patterns and are drawn with view.render_child. The final rsx lays out the breadcrumb, a flex row with back, icon, heading, badge and subtitle, the action row, the tab bar and the children. Optional pieces are drawn with if let Some.

## How the crate uses it
Lines: 351-351
The registry maps page-header to this renderer. It composes other renderers by name: button, menu, breadcrumb, tabs, badge, icon and typography, all defined in other files.
