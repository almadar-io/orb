## What this file is for
Lines: 1-5
This small file provides the path of the page currently on screen as a React context. The first line marks it as client code, and the context is created with a default of undefined, meaning no page path is known. It carries no comment, but OrbPreview uses it, as its own comments say, because the router's location never changes for in-preview navigation.

## Context and provider
Lines: 7-21
CurrentPagePathProviderProps has a value that is a string or undefined and children. CurrentPagePathProvider is typed as a React.FC, a function component type, and destructures value and children in its parameters. It returns the context's Provider around the children, passing value down. Its displayName is set, which improves names in React's developer tools.

```mermaid
flowchart LR
A[CurrentPagePathProvider] --> B[CurrentPagePathContext]
B --> C[useCurrentPagePath]
```

## Hook and exports
Lines: 23-25
useCurrentPagePath is an arrow function that calls useContext and returns a string or undefined. The context object itself is exported too, in a separate export statement, so tests or other providers can use it directly. A consumer outside any provider simply receives undefined.

## How the crate uses it
Lines: 25-26
OrbPreview wraps its tree in CurrentPagePathProvider with the resolved path of the page on screen, and layout components such as DashboardLayout, according to the comment in OrbPreview, prefer this value over the router's location to highlight the active sidebar entry. Those components are defined elsewhere.

```mermaid
sequenceDiagram
participant Preview as OrbPreview
participant Provider as CurrentPagePathProvider
participant Layout
Preview->>Provider: value path
Layout->>Provider: useCurrentPagePath
Provider-->>Layout: path or undefined
```
