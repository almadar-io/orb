## What this file is for
Lines: 1-23
Unlike its generated siblings, this file is written by hand. Its doc comment says it is the terminal body for the dashboard-layout pattern, following the Dioxus port. It sits in the templates folder of the TUI renderer's core components in the Rust shell.

It imports PatternRenderer and TuiChildTarget from the crate root, the client helpers, child_patterns from the recurse module of orbital_core, Value and ValueMap, and several ratatui layout, style, text and widget types. Four constants fix sizes: a sidebar width of 26, a top bar height of 3, a header actions width of 28, and a theme toggle width of 6, each typed u16, the unsigned 16 bit integer ratatui uses for cell counts. DashboardLayoutRenderer is a unit struct with an associated constant NAME of dashboard-layout.

## Small helper functions
Lines: 25-68
The function slot has a lifetime parameter a. It takes a borrowed Value and a key and returns an Option of a borrowed Value with the same lifetime. The lifetime tells the compiler that the returned reference points into props, so it cannot outlive it. It filters the lookup with a match: null, false, and empty strings count as absent, and anything else counts as present.

The function draw_node builds a TuiChildTarget holding the frame and area, and asks ctx.render_one to draw a node into it. The target is cast to a raw pointer and then to a void style pointer, so the context can pass it through an interface that does not know the frame type. That is a type erased handoff, and RenderContext is defined elsewhere.

The function active_href finds which nav item matches the current path. It returns None for an empty path, and scans each item and its children. An exact match returns at once; otherwise a prefix match with a trailing slash is kept when it is longer than the best so far, using is_none_or on the Option. The function theme_toggle_spec builds a Value object with type theme-toggle and size md, using a ValueMap insert for each key.

```mermaid
flowchart LR
A[slot] --> D[render]
B[draw_node] --> D
C[active_href] --> D
E[theme_toggle_spec] --> D
```

## The sidebar
Lines: 70-133
The PatternRenderer impl returns NAME from pattern_name, then render takes a mutable Frame, an area, props, an unused entity, and the context, which is used here, so it has no leading underscore. It reads appName, navItems, currentPath and showThemeToggle, and computes the active href.

A horizontal Layout splits the area into a fixed sidebar column and a flexible remainder. Constraint::Length is a fixed size and Constraint::Min is a lower bound. The sidebar is a bordered Block with a dark gray border and the app name as the title. The inner area is taken before the block is rendered, since render_widget consumes the block. A vertical layout splits the inner area into nav rows, a flexible middle, and an optional footer row. Nav items become styled Lines, with the active one reversed. If sidebarContent or sidebarFooter slots exist, draw_node renders them.

```mermaid
stateDiagram-v2
[*] --> Columns
Columns --> Sidebar : left column
Sidebar --> Nav : nav lines
Nav --> Slots : content and footer
Slots --> [*]
```

## The top bar and main area
Lines: 135-178
A vertical layout splits the right column into a top bar and the main area. The bar cells start with a flexible cell, then add the header actions width when that slot exists, and the theme toggle width when enabled. The index cell starts at one, so the header actions and toggle are drawn into the later cells, and the first flexible cell stays empty.

The children come from child_patterns on props and the trait content. If there are none, render returns early. Otherwise the main column is split into equal rows, each with a minimum height of 3, built with the vec macro and a repeat form. The loop zips children with their areas. For each child, the context's source trait is saved, replaced when the child has its own source, used to draw the child, and then restored. Saving and restoring a field around a call is how the code scopes a temporary change on a value that is borrowed mutably.

```mermaid
sequenceDiagram
participant L as DashboardLayoutRenderer
participant C as RenderContext
participant K as Child
L->>C: save source trait
L->>C: render_one child
C->>K: draw in area
L->>C: restore source trait
```

## How the crate uses it
Lines: 178-178
The registry in register.rs imports DashboardLayoutRenderer and registers it last among the templates. The context, the child target and the pattern trait are defined elsewhere in the crate and in orbital_core.
