## What this file is for
Lines: 1-12
This file holds field accessors for puzzle-object data in the Event-Handler puzzle. Its header says the objects the kid configures arrive as entity.objects, an array of EntityRow, and these helpers narrow the weakly typed fields the panel reads. It imports the EntityWith type from core.

## DTO types and the row type
Lines: 14-35
RuleDefinition is a type alias for an object with whenEvent and thenAction strings, one rule of the form when an event then an action. RuleOption is an interface with a value and a label, one choice in a rule. The comments call both plain value DTOs, meaning data carriers with no behavior. PuzzleObjectRow is EntityWith applied to an object type listing optional name, icon, states, currentState, availableEvents, availableActions, rules and maxRules. EntityWith is defined in core, and it adds those fields to an entity row.

```mermaid
classDiagram
PuzzleObjectRow --> RuleOption : events and actions
PuzzleObjectRow --> RuleDefinition : rules
```

## String and list accessors
Lines: 37-67
objId, objName, objIcon and objCurrentState test the field with a loose comparison to null, which is true for both null and undefined, and return an empty string or the String conversion of the value. objStates, objAvailableEvents, objAvailableActions and objRules use Array.isArray and return the array or an empty one. Each function replaces a possibly missing or wrongly typed field with a safe default of the declared return type.

## objMaxRules and how the crate uses it
Lines: 69-72
objMaxRules converts the field with Number, and returns it when Number.isFinite is true and the value is positive, otherwise three. Number of undefined is NaN, which fails the finite check, so the default applies. The puzzle panel component elsewhere calls these helpers rather than reading fields directly. That component is defined elsewhere.

```mermaid
flowchart LR
A[PuzzleObjectRow] --> B[objName and objIcon]
A --> C[objRules]
A --> D[objMaxRules]
```
