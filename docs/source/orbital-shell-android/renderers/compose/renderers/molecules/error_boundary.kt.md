## What this file is for
Lines: 1-23

This file renders the error boundary pattern on Android. In the web shell an error boundary catches a render failure in its children. Here the renderer only lays out its children in a Column and adds no catching. It is one of the smallest molecule renderers in the Compose shell, with props as JSON, a Modifier and an onEvent callback.

## The renderer
Lines: 14-23

ErrorBoundaryRenderer draws a Column with the given Modifier. For each child from props.children, a helper defined elsewhere, it calls RenderChild, also defined elsewhere, with a Modifier that fills the width and the same onEvent. So the pattern name is accepted and its children appear, which keeps a program that uses the pattern from failing on Android. The file itself does not say what happens when a child fails; error handling for a failed child, if any, is in code defined elsewhere.

```mermaid
flowchart LR
A[ErrorBoundaryRenderer] --> B[Column]
B --> C[RenderChild per child]
```

The pattern registry, defined elsewhere, maps the pattern name to this function. Renderers that show errors from data, such as ErrorStateRenderer in error_state.kt, are separate and are chosen by the author's props, not by catching failures.
