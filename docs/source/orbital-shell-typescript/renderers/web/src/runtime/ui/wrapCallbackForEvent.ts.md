## What this file is for
Lines: 1-16

This file has one exported function that turns a string-typed callback prop into a real function a component can call. A pattern may declare a prop such as onTabChange with the string value TAB_CHANGED. The doc comment says the wrapper reads the component's positional callback arguments by name and dispatches an object payload of names and values, so the bus carries the trait's declared event payload and not a raw positional spread. It mirrors the codegen wrapper in the TypeScript shell's Rust code generator for the compiled path. The comment adds that the two paths share a shape, not code, since codegen emits source text, and that this keeps their payload shapes from drifting.

The imports are types only: PatternCallbackArg from the core patterns subpath, and EventPayload and EventPayloadValue from the core package.

## The wrapper
Lines: 17-25

wrapCallbackForEvent takes a qualified event key, an optional array of PatternCallbackArg, and an emit function that takes a key and an optional payload. It returns a function that accepts any number of EventPayloadValue arguments, written with a rest parameter, and returns nothing. It maps the declared arguments to their names, treating an undefined list as empty with the nullish operator. With no names it returns an arrow function that emits the event key with no payload.

## Building the payload
Lines: 26-33

Otherwise it returns a function that builds an empty EventPayload, loops over the names by index, assigns each positional argument to its name, and emits the key with the payload. The returned function is a closure over the names and emit, computed once when the wrapper is built and not at every call.

```mermaid
sequenceDiagram
participant Component
participant Wrapper
participant Bus
Component->>Wrapper: positional args
Wrapper->>Wrapper: name each arg
Wrapper->>Bus: emit key with payload
```

The ui index re-exports the function, and the pattern renderer uses it to bind string callback props to bus events.
