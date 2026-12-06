## What this file is for
Lines: 1-45
This file is the native Dioxus body of the auth-layout pattern, ported from AuthLayout.tsx according to its doc comment. It sits in the templates folder of the core components in the Dioxus renderer of the Rust shell. The layout draws a sign-in page: a branding panel on the left on large screens and the page content on the right.

It imports box_class, slot and stack_class from the sibling dashboard_layout module, which shows that the templates share helpers. The rest of the imports bring in the registry, shared_root_attrs, pattern_spec, the renderer trait and view, the Dioxus prelude, helpers and Value. AuthLayoutRenderer is a unit struct with an associated NAME constant.

The helper text builds a typography spec. home_link builds an anchor to the root path. Its onclick closure prevents the browser default and calls the navigation sink when one exists, so navigation goes through the app instead of a page load. The navigation sink is an optional handle that is Copy, so the closure can capture it by move.

```mermaid
flowchart LR
A[AuthLayoutRenderer] --> B[home_link]
A --> C[text]
A --> D[dashboard_layout helpers]
```

## Reading props and building the branding panel
Lines: 47-133
The render method reads the app name, defaulting to My App, and derives an initial letter. It takes the first character with chars and next, uppercases it, and uses unwrap_or_default for an empty name. This works for any Unicode letter, since it takes a character and not a byte.

show_branding.then builds the left panel only when branding is on. The panel class comes from stack_class, and an optional background image becomes an inline style. The logo mark is either the logo slot node rendered through the view, or a letter box. The title is a typography spec, and the brand block is a home link wrapping both. The copy is the brandingContent slot or a default welcome heading and subtitle. The finished panel adds a gradient and two decorative circles, all absolutely positioned.

The bool then call returns an Option of Element, so the later rsx can use it with if let.

## The mobile mark and final layout
Lines: 135-173
A second logo mark and name are built for small screens, where the branding panel is hidden. The main rsx makes a full-height flex div and spreads shared_root_attrs. It places the optional branding panel, then a content column with the mobile brand shown only below the large breakpoint, then each slot child rendered through render_child with its source.

The DioxusPatternRenderer trait impl is the same block: pattern_name returns NAME and render builds the whole tree. The crate's register.rs registers this renderer in the templates group, and the typography patterns it uses are defined elsewhere.

```mermaid
flowchart LR
A[show_branding] --> B[left panel]
C[mobile brand] --> D[content column]
E[child_patterns] --> D
```
