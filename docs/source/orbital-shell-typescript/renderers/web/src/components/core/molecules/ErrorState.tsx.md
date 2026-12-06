## What this file is for
Lines: 1-24

ErrorState is a small React molecule in the web renderer of the TypeScript shell. It shows a centered error message with an alert icon and an optional retry button. Other molecules use it when a load fails, and ErrorBoundary uses it as its default fallback.

The imports bring in EventEmit and A11yProps from the core package, plus layout and text primitives, the Icon atom, and the event bus and translation hooks. ErrorStateProps extends A11yProps with a title, a message, a description that is documented as an alias for message, an onRetry callback, a className, and a retryEvent. The retryEvent type, EventEmit of an empty record, declares that the event carries no data.

## The component
Lines: 25-72

ErrorState is typed as React.FC of its props and destructures them, keeping the rest for the DOM. handleRetry emits UI followed by the retry event when one is set, and then calls onRetry with the optional call operator. So a caller may use a callback, an event, or both.

Two resolved values are computed with the nullish coalescing operator. The title falls back to a translated generic string. The message uses a chain: message, then description, then a translated fallback. This is how the alias is handled, with no extra logic.

The returned tree is a VStack with classes for centered text, an error tinted round Box holding the alert-circle icon, a heading, a muted message, and a secondary retry Button. The button is rendered only when there is a way to retry, checked with logical or and the logical and operator. domPassthrough filters leftover props so only valid DOM attributes land on the stack.

```mermaid
flowchart LR
A[Props] --> B[Resolve title]
A --> C[Resolve message]
B --> D[VStack]
C --> D
D --> E[Retry button]
```

## How the crate uses it
Lines: 72-72

The file ends by setting displayName. DocumentViewer and the other data components import ErrorState for their error branch, and ErrorBoundary imports it for the default fallback. What triggers the retryEvent, and which program handles it, is defined elsewhere.
