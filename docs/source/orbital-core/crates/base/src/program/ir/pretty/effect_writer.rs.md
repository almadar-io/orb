## What this file is for
Lines: 1-29

This file adds one method, write_effect, to the PrettyPrinter type that lives in the parent pretty module. It turns an OirEffect, the intermediate representation of a transition's side effect, into text. It is one slice of the printer, next to the declarations file and the expressions file, and it uses a glob import of the parent so it sees the same types.

write_effect is a single large match over the OirEffect enum. The idea on show is exhaustive pattern matching: the compiler requires one arm for every variant, so adding a new effect to the enum breaks the build here until the printer learns to print it. Each arm destructures the variant's fields by name, and uses two dots to ignore the fields it does not print, which is Rust's rest pattern.

The first arms cover the common effects. Set prints set with a binding and a value. SetDynamic prints both target and value as expressions. Emit prints the event name in quotes and an optional payload, using if let Some to add the payload only when it exists.

```mermaid
flowchart LR
A[write_effect] --> B[write_binding]
A --> C[write_expr]
A --> D[write_exprs]
C --> E[write_effect]
```

## Data and navigation effects
Lines: 30-95

Fetch prints the entity type and then adds nearest, id and filter parts only when present. Persist prints its operation with the Debug format specifier, written as a colon question mark, which uses the derived Debug trait instead of a hand written display. PersistBatch, Navigate, NavigateBack, RenderUi, CallService and CancelCall follow the same shape: write a name, a parenthesis, the argument expressions, and a closing parenthesis.

The recursion between this file and the expression writer is the key structure. Effects hold expressions, and an expression can itself be an effect, so write_effect and write_expr call each other.

```mermaid
sequenceDiagram
write_effect->>write_expr: print value
write_expr->>write_effect: Effect variant
```

## Host, credential and access effects
Lines: 96-159

Os prints the operation name through op.name(), so one arm covers a whole family of operating system operations whose names are defined elsewhere. RandomBytes, CredentialStatus, CredentialForget, CredentialConnect and CredentialAdmin print a keyword followed by one request expression. The binding in the pattern renames a field, as in credential: expr, which shows that a field can be bound to a different local name inside a pattern. AccessCheck, Spawn, Despawn, Log and Custom follow. Custom loops over its args, a collection of key and expression pairs, and prints each as name colon value.

## Watchers, streams and browser effects
Lines: 160-292

The Os watch effects cover files, processes, ports, cron, signals and environment variables. Each prints a function-like name and its required expression, with an optional second argument added by if let Some. FetchStream and SendServer print named arguments with an equals sign.

The browser effects come last: file picker, clipboard read and write, geolocation, push subscribe, page facts, prompt, embed and tab. BrowserPageFacts builds a Vec of borrowed string slices from its fields with an iterator map and joins them. BrowserTab reuses op.name() like the Os arm.

How the crate uses it: write_expr in the expressions file calls write_effect for the Effect variant, and write_transition in the declarations file prints each effect through write_expr. The tests file checks the credential-connect output, which is printed by an arm here.
