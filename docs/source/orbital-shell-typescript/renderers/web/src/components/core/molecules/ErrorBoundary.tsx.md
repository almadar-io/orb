## What this file is for
Lines: 1-37

ErrorBoundary is a React class component in the web renderer of the TypeScript shell. It catches errors thrown while rendering its children and shows a fallback instead of letting the whole tree unmount. It sits in the molecules folder next to ErrorState, which it uses for its default fallback.

DefaultFallback is a small function component that reads the translate function and renders ErrorState with a translated title, the error message and an onRetry handler. ErrorBoundaryProps has children, an optional fallback that is either a ReactNode or a function from an error and a reset function to a node, a className, and an onError callback for logging. A union with a function type lets callers choose a static fallback or a computed one.

ErrorBoundaryState is a private interface with one field, error, which is an Error or null.

## Why a class
Lines: 38-87

The doc comment gives three usage examples: a static fallback, a render function fallback with reset, and the default. The component is a class because React only supports the error boundary lifecycle methods on classes. A function component cannot catch render errors.

The class extends React.Component with two type parameters, the props and the state, which gives this.props and this.state their types. The constructor calls super and sets the initial state to no error. getDerivedStateFromError is a static method that React calls when a descendant throws, and it returns the new state, so the next render already knows an error happened. componentDidCatch runs after that and calls the optional onError callback with the error and React's ErrorInfo, which is the place for logging.

reset is declared as a private arrow function property. An arrow function property captures this, so it can be handed to a child as a callback without being bound by hand. It clears the error and React renders the children again.

```mermaid
stateDiagram-v2
Healthy --> Failed : child throws
Failed --> Healthy : reset
```

## Rendering the fallback
Lines: 88-104

render reads the error from state and the props. With an error it builds the fallback node. If fallback is a function it is called with the error and reset, otherwise the static fallback is used, and if there is none it renders DefaultFallback. The expression uses typeof to tell the function case from a node, which narrows the union for the compiler.

If a className was given the fallback is wrapped in a div with that class, otherwise it is returned bare. Without an error the component returns its children unchanged. The file has both a named export and a default export.

```mermaid
flowchart LR
A[Render error] --> B[getDerivedStateFromError]
B --> C[componentDidCatch]
B --> D[Fallback shown]
D --> E[Reset button]
```

The rest of the crate wraps risky subtrees with this class. Who does the wrapping, and how errors are reported by onError, is defined elsewhere.
