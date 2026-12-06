## What this file is for
Lines: 1-13
This small file answers one question for the validator: which sigils each binding context allows. A sigil is an at-prefixed root such as entity or payload, and a binding context is a place in a program where a binding may appear. The rules are data owned by the installed core package, and this file only reads them. It is a child module of the registry module, loaded as a private module there, and its public items are re-exported from the parent.

The imports are the crate's from_json_str and a glob import of the parent module, use super::*, which brings the parent's names, such as HashMap, HashSet and OnceLock, into scope without repeating them. BindingContextRule is a public struct deriving serde::Deserialize with one field, allowed, a vector of strings. The field is marked pub(super), so only the parent module can read it, which keeps the shape of the JSON private while the public functions give the answers.

```mermaid
flowchart LR
A[binding rules JSON] --> B[BindingContextRule]
B --> C[binding_context_rules]
C --> D[allowed_sigils_for_context]
C --> E[known_contexts]
```

## Reading the rules
Lines: 15-36
binding_context_rules returns a static reference to a map from a context name to its allowed sigil roots. A function-local static OnceLock holds the result. The first call parses the binding rules text from the language data, after its preflight check, into a map of name to BindingContextRule, and flattens each rule to its allowed vector with into_iter, map and collect. A corrupt installed file panics with a message telling the user to reinstall the core package, since preflight should already have caught it.

allowed_sigils_for_context looks a context up and returns an optional slice, using Option::map with Vec::as_slice so callers see a borrowed slice and not a reference to a vector. known_contexts returns the set of context names by mapping keys with String::as_str and collecting into a HashSet of static string slices.

## How the crate uses this file
Lines: 36-36
The registry module re-exports binding_context_rules, allowed_sigils_for_context, known_contexts and BindingContextRule. The validator calls them to check that a sigil is used in a context that allows it. The rules themselves are defined in the installed core package, not here.
