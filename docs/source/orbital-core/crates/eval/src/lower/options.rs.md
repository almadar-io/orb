## What this file is for
Lines: 1-5
This file holds small helpers that the effect lowerings share, mostly for reading the options object that can trail an effect. It is part of the lower module in the eval crate. The helpers are added to NodeLowerer in an impl block, and use super::* brings in the parent module's names. They are all pub(super), so only the lower module can use them.

## Reading the emit config
Lines: 6-53
extract_emit_config takes a borrowed SObject, the object type of the S-expression tree defined in orbital_core_base, and returns Result<Option<OirEmitConfig>, LowerError>. The double wrapper has a clear meaning: the outer Result says whether the input was well formed, and the inner Option says whether an emit config was present at all.

A match on obj.get of the emit key returns early with Ok(None) for a missing or null value, binds the inner object for an object value, and errors for anything else. Matching with a binding like Some(SExpression::Object(inner)) takes apart nested enums in a single pattern.

A local closure named read_str reads one key from that inner object. It returns Ok(None) when the key is absent, a cloned String when it is a string, and an error that names the key when it is anything else. The closure borrows emit_entry from the enclosing function, which is how closures capture state. It is called for success, failure, onMessage and cancelled. If every field is empty, the function returns None so the serialized IR skips the field.

```mermaid
flowchart LR
A[options object] --> B[emit entry]
B --> C[read str]
C --> D[OirEmitConfig]
D -->|empty| E[None]
```

## Watch and keyed option helpers
Lines: 55-119
split_watch_trailing handles the trailing arguments of the os/watch effects. A match on tail.len covers three cases. With none, both parts are empty. With one, an object holding emit is the emit config and anything else is the watcher's own options. With two, the first is the positional options and the second the emit object. The return type is a tuple of two Options, and the doc comment lists every case.

resolve_keyed_options uses a let-else on Option<&SExpression>: if the value is not an object it returns a pair of Nones. Otherwise it resolves the key and extracts the emit config. extract_watch_only_emit reads the emit config from the first trailing item and ignores anything else. A stray doc comment above resolve_keyed_options belongs to the helper that follows it, extract_watch_only_emit.

## Error messages for string arguments
Lines: 121-146
sexpr_as_str returns an owned String for a string node. For any other node it names the shape found, such as an object, a list, a number, a boolean or null, and builds an error that includes the caller's description of the argument. The unreachable! call in the inner match marks a case that the outer match has already handled. The comment mentions the code T-RESOLVE-OPAQUE as the reason: errors should say which operator and slot failed.

## How the rest of the crate uses it
Lines: 146-146
Every effect lowering in the sibling files calls extract_emit_config or sexpr_as_str. The helpers keep emit handling in one place, so the options object means the same thing for every operator. The validator, defined elsewhere, enforces which of the four emit keys each operator accepts.
