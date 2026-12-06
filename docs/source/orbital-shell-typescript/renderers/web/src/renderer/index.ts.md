## What this file is for
Lines: 1-43

This is the barrel of the shared renderer module. The header says it provides unified rendering logic for both the Builder preview and compiled shells, and lists its key parts: shared types, a pattern resolver, a client effect executor, a React hook for effects, a data resolver and slot definitions.

The first export is a type-only list from types/renderer-types: ClientEffect, ClientEffectExecutorConfig, PatternConfig, MappedPattern, UISlot, SlotType, SlotDefinition, DataContext and DataResolution. A comment then notes that the server's answer to an event is the generated kernel wire type, EventResponse, re-exported from the core package so there is one copy.

```mermaid
flowchart LR
A[renderer index] --> B[renderer-types]
A --> C[core EventResponse]
A --> D[pattern-resolver]
A --> E[3 more modules]
```

## Pattern resolution and effects
Lines: 44-86

The pattern resolution exports come from lib/pattern-resolver: resolvePattern, isKnownPattern, getKnownPatterns, getPatternsByCategory, getPatternMapping, getPatternDefinition, initializePatternResolver, setComponentMapping and setPatternRegistry. They turn a pattern name into a component.

The client effect exports come from lib/client-effect-executor: executeClientEffects, parseClientEffect, parseClientEffects and getRenderUIEffects. They run the client effects a server returns.

The React exports come from hooks/useClientEffects: useClientEffects, useClientEffectConfig, useClientEffectConfigOptional, ClientEffectConfigProvider and ClientEffectConfigContext, plus the options and result types through export type. Separating value and type exports keeps the type ones erasable.

## Slots and initialization
Lines: 88-111

Slot definitions come from lib/slot-definitions: SLOT_DEFINITIONS, getSlotDefinition, isPortalSlot, getInlineSlots and ALL_SLOTS. They configure which slots render inline and which render in a portal. Empty comment sections mark where schema-driven navigation exports used to be. The file ends by exporting initializePatterns from lib/init.

Builder previews and compiled shells import from this one module, so both run the same rendering code. All the named functions are defined in the files they are exported from.

```mermaid
flowchart LR
A[Builder preview] --> C[renderer index]
B[Compiled shell] --> C
C --> D[resolvePattern]
C --> E[executeClientEffects]
```
