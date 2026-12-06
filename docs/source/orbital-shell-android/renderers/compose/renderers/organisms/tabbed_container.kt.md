## What this file is for
Lines: 1-19
This file defines TabbedContainerRenderer, an organism-tier Compose renderer that is a thin adapter over TabsRenderer, defined in the molecules folder of the same package. It has the usual props, Modifier and onEvent signature. It draws nothing itself: it translates the props of a tabbed container into the props of the tabs molecule.

## Translating props
Lines: 20-32
TabsRenderer is called with a JSON object built by almadarJson. The tabs are passed through as they are, read with a safe cast from the props object, which gives null if the props are not an object. The defaultTab prop becomes defaultActiveTab and activeTab is passed along. The position prop maps to orientation: left becomes vertical and anything else, including the default top, becomes horizontal, with an if expression used as a value. The aria-label and the sourceTrait from almadarTrait are copied.

The same modifier and onEvent go through, so tab change events leave the molecule as they would from any tabs.

```mermaid
flowchart LR
A[tabbed container props] --> B[almadarJson]
B --> C[TabsRenderer]
```

```mermaid
sequenceDiagram
Shell->>TabbedContainerRenderer: props
TabbedContainerRenderer->>TabsRenderer: tabs props
TabsRenderer->>onEvent: tab change
```

The shell resolves this renderer by pattern name. Adapters like this let one molecule serve several organism names without copying code.
