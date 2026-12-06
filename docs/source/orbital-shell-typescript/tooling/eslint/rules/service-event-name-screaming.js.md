## What this file is for
Lines: 1-18

This ESLint rule requires that event names passed to an EventBus emit call use SCREAMING_SNAKE_CASE, to match the .orb schema convention. If the names differ, listeners never fire. The file defines one constant, SCREAMING_SNAKE, a regular expression: a capital letter, then capitals or digits, then groups of an underscore followed by capitals or digits.

The meta declares a problem rule in the Almadar Services category with one message, badEventName, that includes an example name.

## Recognising an event bus call
Lines: 20-48

The CallExpression visitor first exits unless the callee is a member expression whose property is the identifier emit, and the call has at least one argument. This skips generic calls that are not on a bus.

Then it decides whether the object looks like an event bus using three shapes joined by the or operator. The first is an identifier whose name matches eventBus in either case. The second is a call to a function with such a name, like a getter. The third is a member expression such as this.eventBus or this.bus. This is name matching, so it is a heuristic over syntax, with no type information.

```mermaid
flowchart LR
A[emit call] --> B[identifier bus]
A --> C[getter call]
A --> D[this dot bus]
B --> E[is event bus]
C --> E
D --> E
```

## Checking the name
Lines: 50-73

The first argument must be a string Literal, otherwise the rule returns. It skips names starting with UI:, which another rule handles, and the wildcard star. If the name does not satisfy SCREAMING_SNAKE it reports on the argument with the name as data. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[first argument] --> B[string literal]
B --> C[not UI: or star]
C --> D[SCREAMING_SNAKE test]
D -->|fails| E[badEventName]
```
