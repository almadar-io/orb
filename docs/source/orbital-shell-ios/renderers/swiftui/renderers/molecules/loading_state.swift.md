## What this file is for
Lines: 1-10
This file renders the loading state molecule, a spinner with an optional title and a message. It lives in the iOS shell's SwiftUI renderers under molecules, the tier of token styled grouped containers.

LoadingStateMoleculeView is a struct conforming to View, with props, onEvent and the theme from the environment.

## The body
Lines: 11-26
The body reads a title, a message that defaults to Loading..., and a fullPage flag. A VStack holds a large SpinnerRenderer, a centered h3 title only when one is given, and a muted small message.

The container stretches to full width, and to full height only when fullPage is true; passing nil as the maximum height leaves it unconstrained, since the frame parameter is optional. Vertical padding comes from a spacing token. A full page state gets a background at eighty percent opacity, otherwise a clear color is used. For accessibility the children are combined into one element and the updatesFrequently trait tells assistive tools the content may change.

```mermaid
flowchart LR
A[Spinner] --> B[Title]
B --> C[Message]
C --> D[Full page background]
```

## The public renderer
Lines: 28-35
LoadingStateRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, maps the loading state pattern to it, and SpinnerRenderer is a shared atom renderer defined elsewhere.

```mermaid
sequenceDiagram
participant R as LoadingStateRenderer
participant V as LoadingState view
participant S as SpinnerRenderer
R->>V: props
V->>S: size lg
```
