## What this file is for
Lines: 1-15

This is the barrel file of the debug folder. A barrel is a module that does nothing but re-export names from other modules, so that callers can import from one path. The header calls the folder the debug organism components, tools for runtime debugging and verification.

It has no logic. Each line is an export-from statement. The inline type keyword inside the braces, as in type RuntimeDebuggerProps, re-exports a type that disappears at compile time, while the names without it are real values.

```mermaid
flowchart LR
A[index.ts] --> B[RuntimeDebugger]
A --> C[MachinePanel]
A --> D[useDebugData]
A --> E[4 more exports]
```

## What it exports
Lines: 9-15

The first line exports RuntimeDebugger and its props type. The second exports MachinePanel with its props and the DescribeTrait function type. The third exports the useDebugData hook and the DebugData type from the hooks folder. The last four export the VerificationTab, TransitionTimeline, ServerBridgeTab and EventDispatcherTab components from the tabs folder.

Not every tab is listed: TraitsTab, TicksTab, EntitiesTab, EventFlowTab and GuardsPanel are not re-exported here, so only RuntimeDebugger, which imports them directly by path, uses those.

How the crate uses it: code elsewhere in the renderer that wants the debugger or its pieces imports from this index and not from the individual files, which keeps file paths inside the folder free to change.
