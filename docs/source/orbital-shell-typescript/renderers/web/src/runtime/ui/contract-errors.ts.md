## What this file is for
Lines: 1-6

This file holds the two error shapes of the renderer contract, and its header says it enforces the runtime contract for renderer implementations. It has no imports. A renderer is any UI library that implements the slot manager contract defined in the slots file.

## The error class
Lines: 7-17

RendererContractViolationError extends the built-in Error class. The doc comment says it is thrown when a renderer violates the runtime UI contract, for example a slot manager missing required methods. Its constructor takes a message, passes it to super, and sets this.name to the class name, so printed errors and logs show a specific name instead of plain Error. Extending Error and setting name is the usual way to make a typed error that callers can detect with instanceof.

```mermaid
classDiagram
Error <|-- RendererContractViolationError
```

## The validation error shape
Lines: 19-28

SlotContentValidationError is an interface with two readonly fields: a human-readable message and a dotted path to the offending field, with a single dot for the root value. The readonly modifier means the fields cannot be reassigned after creation. It is a plain data shape, not an exception, which suits validators that return a list of problems instead of throwing.

The slots file imports both: assertIsSlotManager and assertIsMultiSourceSlotManager throw the error class, and validateSlotContent returns an array of the interface. The ui index re-exports both names.

```mermaid
flowchart LR
A[slots] --> B[RendererContractViolationError]
A --> C[SlotContentValidationError]
```
