## What this file is for
Lines: 1-35

This ESLint rule forbids the JSON stringify then parse round trip. JSON.parse returns any, so parsing the stringified form of a value launders its type past the checker. The rule also flags parse of a variable that is bound only to a stringify call.

Two helper functions come first. isJsonCall tests whether a node is a call of the form JSON.method, checking that the node is a CallExpression, that the callee is a non-computed MemberExpression, and that the object is the identifier JSON and the property has the wanted name. It is parameterised by method name, so one function serves both parse and stringify.

unwrap peels away wrapper nodes: TSAsExpression, TSNonNullExpression, TSSatisfiesExpression and ChainExpression. It loops while the current node is one of these and steps to its inner expression. This matters because a TypeScript cast would otherwise hide the call from the rule.

```mermaid
flowchart LR
A[isJsonCall] --> C[CallExpression visitor]
B[unwrap] --> C
```

## Rule metadata
Lines: 37-50

The exported rule has meta with type problem, a description and a single message, noJsonRoundtrip, which suggests structuredClone or a typed conversion. The schema is an empty array, so no options.

## Following a variable to its binding
Lines: 52-70

create gets the source code object, using sourceCode when present and falling back to the older getSourceCode for older ESLint versions. boundOnlyToStringify takes an identifier and finds its scope, then walks up the scope chain through the upper links until a variable of that name is found. Scope analysis is ESLint's model of where names are declared.

It then requires exactly one definition, of type Variable, with a plain identifier on the left, whose initializer unwraps to a stringify call. Finally it filters the variable's references to writes and requires there to be exactly one. That single write is the initializer, so the variable is never reassigned.

```mermaid
flowchart LR
A[identifier] --> B[scope lookup]
B --> C[one definition]
C --> D[init is stringify]
D --> E[one write only]
```

## The visitor and how the crate uses it
Lines: 72-85

The CallExpression visitor returns early unless the node is a JSON.parse call with at least one argument. It unwraps the first argument and reports when that is a direct stringify call, or an identifier that boundOnlyToStringify accepts. The report uses the message id only. The tooling plugin index, defined elsewhere, registers this rule.
