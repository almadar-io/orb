## What this file is for
Lines: 1-54

This file defines the renderer-agnostic slot contract. The header says any UI library, whether React, Web Components or Vue, must supply a SlotManager to render an orbital schema, and that the runtime knows only UI slots and pattern configs from the core package. The imports are types only: UISlot, AnyPatternConfig, ResolvedPatternProps, EventSource, SExpr and RuntimeValue.

SlotSource extends EventSource and adds the trait that emitted a render-ui effect, the state it was in, the transition or tick that carried it, and the effects executed. SlotContent is the unit the runtime hands a renderer: a slot, a pattern that may be null, which means clear the slot, optional resolved props, and optional source metadata. A union with null in a field is how the contract says one write can clear or set.

## The manager interfaces
Lines: 56-108

SlotManager lists five methods: getContent, setContent, clearSlot, getAllSlots, which returns a ReadonlyMap, and subscribe, which takes a listener and returns an unsubscribe function. The runtime's client effect handlers call setContent and clearSlot, while the renderer owns the actual update and merging.

MultiSourceSlotManager extends SlotManager with getTraitContent, subscribeTrait and updateTraitContent. The last takes content typed with the Omit utility type, which removes the source key. Its comment explains embed-aware routing: a trait embedded by a sibling layout updates its sidecar without writing to a slot. Interface extension means an implementation of the multi-source form must also satisfy the base form.

```mermaid
classDiagram
SlotManager <|-- MultiSourceSlotManager
SlotManager --> SlotContent : getContent
SlotContent --> SlotSource : source
```

## Aggregating sources
Lines: 110-141

aggregateSlotContent takes a slot and a ReadonlyMap of per-source content and returns one SlotContent or undefined. It copies the values into an array. No entries give undefined, and one entry is returned unchanged. With two or more, it builds children from each entry's pattern type, defaulting to box with the nullish operator, spread together with that entry's props. The result is a vertical stack pattern with a large gap whose props repeat the direction, gap and children, and whose source is the first entry's. The comment says this mirrors the React useUISlots behavior so all renderers share the multi-source rule.

## Runtime validators
Lines: 143-241

An internal interface ReflectedObject has a string index signature to RuntimeValue, and the comment calls it the one place an open key and value type is unavoidable and says it is not public. isNonNullObject is a type guard. assertHasFunctionMethods loops over method names and throws RendererContractViolationError when a property is not a function.

assertIsSlotManager is an assertion function, whose return type asserts value is SlotManager. When it returns normally the compiler treats the value as a SlotManager afterward. It requires a non-null object and the five methods. assertIsMultiSourceSlotManager checks the base methods and then the three extra ones. validateSlotContent returns an array of SlotContentValidationError and collects problems instead of throwing: a missing slot, or a missing pattern key tested with the in operator.

```mermaid
flowchart LR
A[unknown value] --> B[isNonNullObject]
B --> C[assertHasFunctionMethods]
C -->|ok| D[SlotManager]
C -->|missing| E[RendererContractViolationError]
```

## The slot setter adapter
Lines: 243-266

createSlotSetter takes a SlotManager and returns an object with addPattern and clearSlot. addPattern casts the slot string to UISlot and calls setContent with the pattern and props. clearSlot casts and calls the manager's clearSlot. The comment says it keeps the older slot setter surface working for the client effect handlers while pushing new renderers toward the fuller contract.

The ui index re-exports the types and functions, and renderers implement SlotManager and use the assertions to check their own implementations.
