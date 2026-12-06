## What this file is for
Lines: 1-19

This ESLint rule forbids React hooks in template files, since templates must be pure functions of their entity props. It is in the Almadar Templates category. It imports isTemplateFile, BANNED_TEMPLATE_HOOKS and WARNED_TEMPLATE_HOOKS from the helpers module, defined elsewhere; the last two are sets of hook names.

The meta declares a problem rule with two messages: bannedHook, which tells the author to move stateful logic to an organism, and warnedHook, a softer message that discourages the hook and prefers declarative event props.

## Scoping
Lines: 21-24

create reads the filename and returns an empty visitor unless the file is a template.

```mermaid
flowchart LR
A[BANNED_TEMPLATE_HOOKS] --> C[CallExpression]
B[WARNED_TEMPLATE_HOOKS] --> C
```

## The call visitor
Lines: 25-57

The CallExpression visitor starts with a hookName of null. If the callee is an Identifier it takes the name. If the callee is a member expression with an Identifier property, as in React.useState, it takes the property name. With no name it returns.

It then checks the banned set first, reporting bannedHook, and only otherwise the warned set, reporting warnedHook. The else if ordering means a name in both sets is reported as banned. Both reports are anchored on the call and carry the hook name. Because the match is by name, any function called with a hook-like name from the set is caught regardless of origin. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[hookName] --> B[banned set]
B -->|yes| C[bannedHook]
B -->|no| D[warned set]
D -->|yes| E[warnedHook]
```
