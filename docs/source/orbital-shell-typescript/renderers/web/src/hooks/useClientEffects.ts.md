## What this file is for
Lines: 1-60
This file defines hooks for executing client effects that come from a server response. It tracks which effects were run so none runs twice, and calls the effect executor from the client-effect-executor library, defined elsewhere. The header says both the builder preview and compiled shell trait hooks use it. It begins with use client and imports React hooks, the executor, two types from renderer-types and a logger.

UseClientEffectsOptions extends ClientEffectExecutorConfig with an enabled flag and a debug flag. UseClientEffectsResult is an interface of the executed count, an executing flag and a manual execute function. Extending an interface adds members to an existing config type without repeating it.

## The hook
Lines: 62-155
useClientEffects takes an optional effects array and options. It separates enabled, debug and onComplete from the rest with object rest destructuring, so the remaining fields are the executor config. Three refs hold a Set of executed keys, an executing flag and the last count. The key of an effect is its JSON string, which is simple but costs time for large effects.

execute returns early when already executing or when the list is empty. It sets the executing flag, filters out effects whose key is already in the set, logging skips at debug with a lazy message function, and releases the flag if nothing is new. It then adds the keys, and calls executeClientEffects with the config plus an onComplete that stores the count, clears the flag and calls the caller's onComplete with optional chaining.

## Effects on change
Lines: 157-182
One useEffect runs execute whenever the effects array changes while enabled. A second effect tracks the previous array reference, although, as its comment admits, it keeps the executed set and only records the new reference. The hook returns the count and the flag, read from refs at render time, so they reflect the last render and not live values, together with execute.

```mermaid
flowchart LR
A[effects] --> B[filter executed keys]
B --> C[executeClientEffects]
C --> D[onComplete]
```

## Configuration context
Lines: 184-240
The last part creates a context holding an executor config or null. ClientEffectConfigProvider is the context's Provider re-exported under a clearer name. useClientEffectConfig reads the context and throws an Error with a helpful message when it is missing, and useClientEffectConfigOptional returns null instead. The context is exported for direct use. The createContext import appears in the middle of the file, which ES modules allow because imports are hoisted.

```mermaid
sequenceDiagram
participant A as App root
participant P as ClientEffectConfigProvider
participant H as useClientEffectConfig
A->>P: config
H->>P: read context
P-->>H: config or error
```

Trait hooks in builder previews and compiled shells call these hooks, and the OrbitalProvider mentioned in the comments supplies the config. Both are defined elsewhere.
