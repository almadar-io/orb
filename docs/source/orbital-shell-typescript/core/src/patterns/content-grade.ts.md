## What this file is for
Lines: 1-29

This module classifies render-ui patterns by content grade. Its header says it is the single owner of the question whether a pattern is a content body, so the wiring lint, the slot layer and future consumers never grow private lists. The answer is registry-derived and not a name list. A pattern type is a content body when its registry entry declares a data inlet, which means a props schema entry stamped with kind entity by the pattern-sync tool from the prop's record or collection type identity. A pattern instance is a content body when it is a bound body tree, a composite with children, or of a content-body type. Chrome such as icons, buttons, navigation and inputs declares no inlet and needs no list.

The header also names a boundary of declared coverage: visualization patterns whose data props are not entity-typed, such as chart and stats grid, carry no entity inlet today, so a bare one with no children counts as chrome. Dashboards usually compose them under a parent with children, which the composite branch catches, and stamping those props is a decision for the pattern-sync tool and core, not a consumer list.

The imports are getPatternRuntimeDefinition from the runtime contract file, AnyPatternConfig from the pattern types, and RenderBinding. RenderUiPayload is a union type of a pattern config, a binding string, or null, the third element of a render-ui effect tuple.

## The classification functions
Lines: 30-52

isContentBodyPatternType takes a pattern type name, looks up its runtime definition, returns false when there is no entry or no props schema, and otherwise checks with some whether any prop definition has the kind entity. The optional chaining operator makes a missing entry safe.

isContentBodyPattern takes a payload. Null is not a body. A string, which is a binding, is a body. For an object with a children property it checks whether children is a non-empty array or a non-null object, and returns true. Otherwise it falls back to the type check. The in operator narrows the type so children can be read safely.

isMainSlotRenderUi is a type guard whose predicate says the effect is a tuple of the literal render-ui, the literal main and a payload. Its body checks Array.isArray and the first two elements. The parameter is typed unknown, so the guard lets callers narrow arbitrary effects.

```mermaid
flowchart LR
A[isContentBodyPattern] --> B[isContentBodyPatternType]
B --> C[getPatternRuntimeDefinition]
D[isMainSlotRenderUi] --> E[RenderUiPayload]
```

## How the crate uses it
Lines: 52-52

The wiring lint and the slot layer use these functions, as the header says. They read the slim runtime contract of the pattern registry, which is defined elsewhere, so running clients do not need the full registry.
