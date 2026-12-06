## What this file is for
Lines: 1-12
This file finds embedded traits, shared by every shell. A trait in Orbital is a state machine attached to an orbital. The header says that a trait referenced through an at-trait dot name string by a sibling render-ui effect only paints inside the sibling frame, so it never owns a page slot on its own. The file mirrors a function named collectEmbeddedTraits in the TypeScript runtime package. It imports the effect, expression and module types from the ir module, and a HashSet from the standard library, which stores unique values.

## Finding render-ui patterns
Lines: 14-41
render_ui_patterns takes a slice of expressions, which are a transition effects, and returns a vector of references to the patterns used by every render-ui effect. It defines a nested recursive function, walk, with a lifetime a on the expression and the output vector, so the references live as long as the input. walk matches on OirExpr: an Effect variant holds a boxed effect, and as_ref turns the Box into a reference; if let checks for RenderUi and pushes its pattern. A Conditional recurses into the then and else branches. All others do nothing. The doc comment says a top-level scan would miss patterns inside an if.

## Parsing the embed token
Lines: 43-59
parse_trait_embed_token takes a string and returns an Option of a slice of it. It strips the prefix with the question mark operator, which returns None if the prefix is missing. It then rejects an empty name and any name containing a dot, since multi-segment forms intentionally do not match. It takes the first character, requires an ascii uppercase letter, and checks that the rest are ascii alphanumeric with all on the remaining chars iterator. The returned slice borrows from the input, with no allocation.

```mermaid
flowchart LR
A[token string] --> B[strip prefix]
B --> C[no dot]
C --> D[uppercase first]
D --> E[alphanumeric rest]
E --> F[trait name]
```

## Collecting trait references
Lines: 61-117
collect_trait_refs_from_pattern, collect_trait_refs_from_config and collect_trait_refs_from_value are three mutually recursive functions. They walk a pattern configuration tree, a map of OirValue values. A string is passed to resolve, a closure given as a trait object reference, dyn Fn. A trait object is a value of unknown concrete type that is called through a table of functions, which lets callers pass their own closure without making every function generic. If resolve returns a name, it goes into the output set. Arrays recurse into each item and objects recurse into their map.

build_embedded_trait_set walks every trait, every transition and every render-ui pattern in a module, resolves each string with parse_trait_embed_token, mapped to an owned String with map and str to_string, and returns the set. A trait in the set renders only at the at-trait site of its host.

## Tests and how the crate uses it
Lines: 119-196
The tests build host traits with a helper that makes a stack pattern whose children are at-trait strings, optionally wrapped in a conditional. They check that a referenced trait is embedded and unreferenced peers are not, that a reference inside a conditional counts, that no references give an empty set, and that malformed tokens such as a lowercase name, a dotted name, an empty name and a name starting with a digit are rejected.

Every shell, defined in other crates, calls build_embedded_trait_set so that all of them decide the same way which traits own a page slot.
