## What this file is for
Lines: 1-60
This file is the Dioxus renderer for the dock-layout pattern, an application frame with a rail, a sidebar, a main area, a secondary sidebar, a bottom panel, a status bar and top bar actions. It sits in the organisms folder of the Dioxus renderer crate in the Rust shell.

The imports bring in registry and renderer helpers such as cn, emit_event, layout_box_spec and pattern_spec, plus DockCommand and DockContext, which are defined in the renderer module and not here. The file also imports Cell and Rc from the standard library. DockLayoutRenderer is a unit struct. BOX is a constant class string that strips background, rounding and shadow.

OpenDrawer is a plain enum with Left, Secondary and Bottom variants. It derives Clone, Copy and PartialEq. Because it is Copy, it can be passed around and compared with equality like a number, and a signal can hold an optional one cheaply.

The helper is_compact decides whether the compact mode is active. An explicit compact prop wins, and otherwise a viewport narrower than 1024 is compact. region_text, region_icon and region_tooltip are match expressions on a tuple of region name and collapsed flag, returning static strings. Matching on a tuple lets one match test two values at once.

```mermaid
flowchart LR
A[is_compact] --> B[DockLayoutComponent]
C[region_icon] --> D[toggle_spec]
D --> B
E[drawer_spec] --> B
```

## Layout helpers and specs
Lines: 61-158
node_children turns a value into a Vec of Values: an array is cloned item by item, and anything else becomes a one-element vector. stack builds a flex row or column div with the cn class joiner, and region builds a div with a class and a style string. Both take an Element for children and return an Element built with the rsx macro.

split_pane wraps a SplitFrame component from the sibling split_pane module, passing direction, ratio, minimum size, class names, the two sides and an on_ratio callback. toggle_spec and top_button build icon-button pattern specs, with label, tooltip position, aria-expanded and a test id. drawer_spec builds a drawer pattern spec with a close event of dock:close and optionally a close button label. Each uses pattern_spec to produce a Value tree rather than elements, and the registry renders that tree.

DockLayoutProps derives Props, Clone and PartialEq so Dioxus can diff it. It carries the props, an optional entity, an owned view and the registry.

## State and the event sink
Lines: 160-243
DockLayoutComponent is the component. It creates signals with use_signal for the open drawer, the left panel flag, three local collapsed flags and three size ratios seeded from props. use_hook creates a shared Rc around a Cell once, so the closures can read whether a rail exists. Rc is a reference-counted pointer and Cell allows mutation through a shared reference.

When the layout is not compact it clears the open drawer and the left panel using peek, which reads a signal without subscribing the component to it. The present closure returns an Option of a prop that is neither null nor empty, and it is used to look up rail, sidebar, main, bottomPanel, secondarySidebar, statusBar and topBarActions.

The sink is a use_callback closure that matches on the event name. dock:close, dock:back, dock:open and dock:toggle events change local signals, and any other event is forwarded to the outer sink. Matching on string slices of a String via as_str is a common way to dispatch. A second callback handles DockCommand values. The view is then cloned, given a DockContext, and bound to the new sink with for_source.

```mermaid
sequenceDiagram
participant B as Button
participant S as sink
participant D as Signals
participant O as Outer sink
B->>S: dock:open:left
S->>D: open set to Left
B->>S: other event
S->>O: forward
```

## The compact layout
Lines: 244-389
In compact mode the frame is a column of a top bar, the main region and the status bar, with drawers for the side regions. The top bar exists only when something needs it, built with bool then and a closure that returns rsx. Its buttons dispatch dock:open events. The left drawer holds the rail, or the sidebar with a back button when the panel is showing. The secondary and bottom drawers open only when their OpenDrawer variant is selected, so they render empty children while closed. The function returns early with an rsx root that spreads shared_root_attrs onto the div.

## The wide layout
Lines: 391-559
The wide layout computes collapsed flags, preferring a prop through get_bool and falling back to the local signal with unwrap_or. A gutter closure builds a toggle strip for each side. The centre row is either a split pane of main and secondary sidebar, or a plain stack with a closed gutter. The sidebar is wrapped around that in the same way, then the rail, and last the bottom panel is split vertically from the body.

Each resizable region has an on_ratio Callback built with the move keyword that updates the ratio signal and calls emit_event with a width or height object, using an event name read from props. The final rsx places the body and the status node inside a root div. Here the values are shared into nested closures by cloning small handles rather than by borrowing.

## Renderer impl and tests
Lines: 561-690
The DioxusPatternRenderer trait impl names the pattern dock-layout and mounts DockLayoutComponent with cloned props, entity and registry, and an owned view. The trait is defined in the renderer module.

Two test modules follow. The first checks is_compact with parsed JSON. The second is compiled only with the native feature and off wasm, using cfg with all and not. It builds a Blitz document, loads stylesheets, finds the split handle, simulates a mouse drag of 128 pixels and collects the SIDEBAR_RESIZED events. A thread_local with RefCell holds the events and props so the test app function can read them. One test expects a width near thirty percent, and another expects no events when the event name is not declared. The crate registry looks this renderer up through the default registry.
