## A box that makes recursive Codable types possible
Lines: 1-17
Indirect is a tiny generic class that wraps one value. Swift struct types cannot contain themselves directly, because the compiler could not work out their size. Putting the value inside a class, which is stored by reference, breaks the cycle: a struct can hold an Indirect of its own kind. The shell uses it where a generated type refers to itself, though this file does not show where.

The class is declared final, so it cannot be subclassed and calls are resolved directly. It has a generic parameter Value with the constraint Codable, written after a colon; a constraint limits which types may be used. The stored property value is a let constant, so a box never changes after creation, which is safe for shared references.

init(_ value:) stores the value. The underscore means the caller writes no argument label. The decoding initializer is marked required, a Swift rule for initializers that a protocol demands from a class, and it simply decodes Value from the same decoder. encode(to:) writes the value through the same encoder. Neither adds a wrapper object, so the box is invisible in the JSON: the wire form is the plain value.

```mermaid
flowchart LR
A[Struct] --> B[Indirect]
B --> C[Value]
C -->|recursive| A
```
