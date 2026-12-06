## What this file is for
Lines: 1-23
This file renders the pull-to-refresh pattern, a wrapper that holds an indicator above its content. BOX is a constant class string with no background, rounding or shadow. PullToRefreshRenderer is a unit struct implementing DioxusPatternRenderer, with the name pull-to-refresh.

In this Dioxus version the file draws only the static structure. It has no touch handlers, so the indicator stays hidden.

## Classes and the indicator
Lines: 24-46
The threshold is read with get_number_or and defaults to 60. cn joins class strings and drops empty ones. The root is clipped with overflow-hidden and relative positioning. The indicator is an absolutely positioned bar above the content, with opacity zero. Its style uses the threshold as both its height and its upward offset, built with format. A spinner spec is made with pattern_spec so the registry draws the spinner.

```mermaid
flowchart LR
A[root div] --> B[indicator]
A --> C[content]
B --> D[spinner]
```

## The tree and its use
Lines: 47-63
child_patterns returns the nested specs from the props, and the content div draws each one with view.render_child, passing the optional source name through as_deref. The rsx spreads shared_root_attrs on the root with the dot dot syntax. The registry registers the renderer by name, and the spinner renderer is defined in another file.
