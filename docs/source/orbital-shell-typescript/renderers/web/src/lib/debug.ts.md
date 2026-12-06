## What this file is for
Lines: 1-31
This file keeps the legacy debug helpers alive while routing them through the shared logger package. The header says the variadic debug call shape stays for existing callers, but the on or off decision now follows the same priority and namespace gate as the rest of the codebase, so setting the log level to WARN silences these helpers.

It imports createLogger, isLogLevelEnabled and the LogLevel type. NAMESPACE is almadar:ui:debug, with one root logger and four area loggers for input, collision, physics and game state, each in its own namespace so one area can be quieted alone. gateEnabled wraps isLogLevelEnabled with a default parameter for the namespace, and isDebugLogEnabled is the exported check for DEBUG.

## The variadic helpers
Lines: 32-87
debug takes rest parameters typed unknown, a deliberate loosening marked by an eslint-disable comment, since legacy callers pass anything. It returns early when the gate is closed, splits the first argument as the message with a destructuring pattern, and logs the rest as args. debugWarn and debugError do the same for their levels.

debugGroup, debugGroupEnd, debugTable, debugTime and debugTimeEnd have no logger equivalent, so they call the console directly, but only after the gate check.

```mermaid
flowchart LR
A[debug call] --> B[gateEnabled]
B -->|open| C[createLogger log]
B -->|closed| D[return]
```

## Game debug helpers
Lines: 88-120
debugInput, debugCollision, debugPhysics and debugGameState each use their own namespaced logger. debugCollision passes a closure to log.debug, so the field object is only built when DEBUG is on, which saves work on a hot path. Entity descriptions use the nullish operator to prefer type, then id, then null.

## Packing values safely
Lines: 121-157
LogMetaPrimitive and LogMetaValue are type aliases, the latter a recursive union of primitives, nested records and readonly arrays. formatArgs returns one converted value for a single argument or a mapped array for several. toLogMetaValue handles null, Errors, primitives, arrays and plain objects recursively, and falls back to String for functions, symbols and bigints, so that logging never throws. The casts in this function are claims the code does not check at runtime.

Components such as forms and game helpers call these functions; the logger package itself is defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Value
Value --> Primitive : string number boolean
Value --> Nested : array or object
Value --> Text : function or symbol
```
