## What this file is for
Lines: 1-11
This module answers the questions a running client asks of the pattern registry: is a pattern entity-aware, which of its props are event outlets, whether it is drawable, whether it hosts a canvas, what field contract it has and how wide it must be. It lives in the patterns folder of the TypeScript shell's core package.

It imports a slim JSON file with an import attribute of type json, and imports two types, PatternEntry from the index module and PropKind from the types module. The doc comment says the contract is built over any table of entries, and that the shipped build binds it to the slim runtime contract so the full registry never rides in a client bundle.

## The factory and its first queries
Lines: 12-72
createPatternContract is a factory function. It takes a readonly record of entries and returns an object of query functions. Each inner function closes over the entries parameter. A closure is a function that keeps access to the variables of the scope where it was written, so no class or global state is needed.

The private lookup returns the entry or null, using the nullish coalescing operator. isEntityAwarePattern first honours an explicit entityAware flag and otherwise tests whether the props schema has an entity key, using the in operator.

EVENT_OUTLET_KINDS is a ReadonlySet of PropKind built from event, event-ref and callback. The comment explains that event-listen is left out on purpose, because it subscribes to an event rather than firing one. Two Map caches memoise results per pattern, which is safe because the registry is a frozen JSON import. eventKeyPropsOf walks Object.entries of the props schema and collects the props whose kind is an outlet kind.

## Value inputs and event lists
Lines: 74-109
isValueInputPattern returns true when the props schema has a value prop and eventKeyPropsOf is non-empty. The comment says the wiring lint needs this to tell a labelless button, which renders nothing, from a labelless slider, which still renders a control.

eventListPropsOf builds a map from each prop of kind event-list to the field in each item that holds the event key, defaulting to the string event. The default comes from the nullish coalescing operator applied to eventField, which is declared on PatternPropDef elsewhere.

```mermaid
flowchart LR
A[lookup] --> B[isEntityAwarePattern]
A --> C[eventKeyPropsOf]
C --> D[isValueInputPattern]
A --> E[eventListPropsOf]
```

## Contracts, widths and drawables
Lines: 111-182
getPatternFieldsContract returns the declared fields contract, either form or display, or undefined. The comment names its consumers as the slot renderer, the server runtime and the Rust code generator. getPatternMinUsableWidths builds a Map of every pattern with a numeric minUsableWidth, using a typeof check to narrow the value.

isDrawablePattern prefers an explicit drawable flag and then falls back to a structural walk. The local interface ScenePosProbe describes just the fields the walk needs, and propGroundsDrawable is a recursive function over items, mapValue and properties. Declaring a small interface inside the function and relying on structural typing lets two different public types be passed without conversion. One detail worth noting: a doc comment about drawables sits directly above the doc comment for getPatternFieldsContract, so the first one documents no function.

## Draw hosts and the exported bindings
Lines: 184-251
isDrawHostPattern follows the same shape, using the drawHost flag first and then a recursive propHostsDrawables over a DrawableSlotProbe interface. The renderer uses it to route a host's children into its drawables prop instead of wrapping them in DOM.

The factory returns nine functions in one object. Below it, RUNTIME_ENTRIES casts the JSON patterns field to the entry record type, and the module calls the factory once. Object destructuring in a const export then publishes each function as a named export, renaming lookup to getPatternRuntimeDefinition.

## How the crate uses it
Lines: 251-251
The comments name the consumers: the wiring lint, the UI slot renderer, the server runtime's relation-option injection and the Rust compiler's code generation through the baked registry. The index module and the JSON file are defined elsewhere.
