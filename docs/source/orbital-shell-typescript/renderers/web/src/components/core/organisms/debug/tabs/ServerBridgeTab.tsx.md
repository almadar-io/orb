## What this file is for
Lines: 1-24

ServerBridgeTab is a debugger tab that shows the health of the server bridge, the link between the browser and the server side of a program. The header lists what it shows: connected or not, the count of events forwarded from client to server, the count received from server to client, the last error and the last heartbeat time.

The imports are the BridgeHealth type from the verification registry in lib, Badge, Typography, Stack and Card from the core module, EmptyState and the translation hook. ServerBridgeTabProps has a single field, a BridgeHealth or null.

## A small helper component
Lines: 26-45

StatRow is a function component with an inline props type: a label, a value that is a string or number, and an optional variant that is a union of four badge variants. It draws a row with the label on one side. If a variant was given, the value appears in a Badge, converted with String, and otherwise in monospaced text. The conditional expression chooses between two elements. An optional prop is a field marked with a question mark, which the compiler treats as possibly undefined, so the truthiness check is the way to test it.

## The tab
Lines: 47-129

ServerBridgeTab takes the translation function and the locale. When the bridge value is null it returns an EmptyState explaining that the bridge has not been initialized. This is a check against the null half of the union, and after it the compiler knows the value exists.

formatTime treats a timestamp of zero as never, and otherwise formats a time of day with toLocaleTimeString in the current locale.

The main output is a Stack of up to three parts. The first is a Card with a colored dot, pulsing when connected, a heading, and four StatRow lines: status as a success or danger badge, the number of events forwarded, the number received, and the last heartbeat. The second appears only when lastError is set and shows it in an error-colored card with a monospaced font. The third appears only when connected and shows the total of forwarded and received events. displayName is set at the end.

```mermaid
flowchart LR
A[BridgeHealth] --> B[ServerBridgeTab]
B --> C[StatRow]
B --> D[Error card]
```

How the crate uses it: the debug index re-exports it, and RuntimeDebugger places it in the bridge tab. It receives the bridge value that useDebugData reads from the verification registry.
