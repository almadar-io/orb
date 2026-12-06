## What this file is for
Lines: 1-19

This ESLint rule forbids array iteration in template files. Iteration creates loop variables that cannot survive the flattener, so templates should use a list or table pattern or an organism instead. It belongs to the Almadar Templates category and imports isTemplateFile from the helpers module, defined elsewhere.

ITERATION_METHODS is a Set of five method names: map, filter, reduce, forEach and flatMap. The meta declares a problem rule with one message, noIteration, that includes the method name.

## Scoping
Lines: 21-24

create reads the filename and returns an empty visitor unless the file is a template.

```mermaid
flowchart LR
A[ITERATION_METHODS] --> B[CallExpression]
C[ForInStatement] --> D[report]
E[ForOfStatement] --> D
B --> D
```

## The visitors
Lines: 25-58

The CallExpression visitor checks that the callee is a member expression with an Identifier property whose name is in the set, and reports with that method name. The two statement visitors, ForInStatement and ForOfStatement, report unconditionally, passing the strings for...in and for...of as the method data. All three use the same message id, so the message text is shaped by the data: it reads dot method for calls and the loop keyword for statements.

The visitors do not distinguish the receiver, so any call to a method named map is caught, even on a non-array. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[loop construct] --> B[noIteration]
```
