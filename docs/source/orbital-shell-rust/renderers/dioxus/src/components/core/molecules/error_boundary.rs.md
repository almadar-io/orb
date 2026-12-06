## What this file is for
Lines: 1-19
This file renders the error-boundary pattern for the Dioxus renderer: a wrapper that shows its children, and shows a fallback instead when a child fails while rendering. ErrorBoundaryRenderer is a unit struct. BoundaryChild is a component declared with the component attribute macro, which turns a function with named parameters into a Dioxus component with a generated props struct.

BoundaryChild takes a child spec, an optional source trait name, an owned view and the registry, and renders the child through render_child. It exists so that each child is its own component, which lets Dioxus catch an error raised inside it.

## The render method and the fallback
Lines: 21-66
render reads the child patterns with child_patterns, the optional fallback prop and a merged class. It makes owned copies of the view and registry, because the error handler closure must own what it uses.

The rsx output uses the Dioxus ErrorBoundary component with a handle_error closure. The closure receives an ErrorContext. When the program supplies a fallback, it renders that node. Otherwise it shows a default alert with a warning mark, a translated title, the error message when there is one and a Retry button whose click handler calls clear_errors, which makes Dioxus render the children again.

Children are rendered with a for loop, each with a key from its index.

```mermaid
stateDiagram-v2
[*] --> Healthy
Healthy --> Failed : child error
Failed --> Healthy : clear_errors
```

## The tests
Lines: 68-224
The test module builds a small registry with ErrorBoundaryRenderer, a RiskyRenderer whose child fails when a static AtomicBool flag is set, and an AuthoredFallbackRenderer. A static atomic is a global flag that tests can flip safely across threads, and bail! raises the error from the component.

boundary_app builds a DioxusView by hand, parses a spec from JSON and renders it through the registry. Helpers read the text nodes out of the Mutations a VirtualDom produces. The single test checks three cases: healthy children show, a failing child shows the authored fallback, and with no fallback the default message shows, and a click on Retry after the fault clears brings the child back. A lock guards the global event converter, so tests do not run over each other.

The registry registers ErrorBoundaryRenderer under error-boundary, and programs wrap risky patterns in it.

```mermaid
flowchart LR
A[ErrorBoundaryRenderer] --> B[BoundaryChild]
A --> C[fallback spec]
B --> D[render_child]
```
