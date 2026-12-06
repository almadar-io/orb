## What this file is for
Lines: 1-18

This ESLint rule enforces a naming convention for events emitted on the UI event bus: the name must be the UI prefix, a colon, then a screaming snake case word, as in UI:SAVE or UI:CONFIRM_DELETE. A regular expression constant, UI_EVENT_PATTERN, anchors the whole string: a capital letter first, then capitals, digits and underscores.

The module exports an object with meta and create. meta has type suggestion, which marks a style hint, not a bug, a description, a message with a name placeholder, and an empty schema.

## Finding emit calls
Lines: 19-39

create returns a visitor object with one function for CallExpression nodes. It reads the callee and sets a flag. A bare call named emit matches when the callee is an Identifier, and a method call such as eventBus.emit matches when the callee is a MemberExpression whose property is an identifier named emit. If it is not an emit call or has no arguments, the visitor returns early.

## Checking the first argument
Lines: 41-65

The first argument is examined. For a string literal, the rule checks only names that start with the UI prefix, so internal system events with other prefixes are skipped. If such a name fails the pattern, it is reported with the name as message data. For a template literal, the code does nothing: a comment says that when the static part starts with the UI prefix the dynamic part is trusted, since atoms emit names built from an action prop validated elsewhere. The empty branch documents a deliberate non-decision.

```mermaid
flowchart LR
A[CallExpression] --> B[is emit call]
B --> C[first argument]
C --> D[UI_EVENT_PATTERN]
D --> E[report]
```

## How the tooling uses it
Lines: 65-66

index.js registers it as event-naming-convention, and the recommended config sets it to warn, not error, since it is a convention.
