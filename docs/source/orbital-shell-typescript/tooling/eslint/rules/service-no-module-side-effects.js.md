## What this file is for
Lines: 1-3

This ESLint rule forbids top-level function calls in service files. A call at module scope runs at import time, which bypasses the .orb runtime's control over when services start. It imports isServiceFile from the helpers module, defined elsewhere.

## Allowed calls
Lines: 5-29

SAFE_CALLS is a Set of full call names that are fine at module scope: require, Object.freeze, defineProperty, assign and create, Symbol and Symbol.for, Array.from and Array.of, createLazyService, registerIntegration and dotenv.config. Comments explain the last few: route definitions and environment loading are standard.

SAFE_MEMBER_PREFIXES is an array of two prefixes, router. and program., which cover Express routers and Commander programs. Prefix matching lets all their methods pass without listing each one.

## Rule metadata and visitor
Lines: 31-63

The meta declares a problem rule with one message, moduleSideEffect, that names the call and tells the author to move it into a factory or a getter. The schema is empty.

create returns an empty visitor for files that are not service files. The visitor key is a selector, Program > ExpressionStatement > CallExpression, which matches only calls that are the whole statement and sit directly at the top level of the file. A call inside a function, or one whose value is assigned, is not matched. The handler gets the call name from getCallName and reports unless the name is in SAFE_CALLS or begins with one of the safe prefixes, using some and startsWith.

```mermaid
flowchart LR
A[top level call] --> B[getCallName]
B --> C[SAFE_CALLS]
B --> D[SAFE_MEMBER_PREFIXES]
C --> E[moduleSideEffect]
D --> E
```

## The helper
Lines: 65-81

getCallName is declared after module.exports. It works because function declarations are hoisted, so the visitor can call it. It returns the identifier name for a plain callee, or object dot property for a member expression made of two identifiers, and null otherwise, which means deeper chains are not reported. The rule is exported through module.exports, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[Identifier callee] --> C[name]
B[a dot b callee] --> C
D[other callee] --> E[null]
```
