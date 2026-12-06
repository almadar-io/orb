## What this file is for
Lines: 1-56
This module handles page references during the inline phase of the compiler. When an orbital says it uses a page from another behavior, the inliner has to fetch that page definition, apply the caller's overrides, and hand back a finished page. The file sits in the inline phase directory of orbital-compiler, next to sibling modules for contexts, traits and rewriting.

The imports show the neighbours: parse_reference and InlineContext come from the context module, rewrite_identifiers and stale_entity_rebind_subs from the rewrite module, and the schema types such as PageDefinition, PageRef and PageRefObject from orbital_core_base.

The first function is apply_page_modifiers, marked pub(crate) so the rest of the crate can call it but outside crates cannot. It takes a mutable reference to a PageDefinition and a shared reference to a PageModifiers. A mutable borrow means the function edits the caller's value in place, and the shared borrows of the modifiers guarantee it cannot change them. Every modifier that is Some replaces the page's field, and a None leaves the upstream value in place. One rule is enforced: making a page public when upstream marked it authenticated returns the PageAccessWeakened error.

```mermaid
flowchart LR
A[PageModifiers] --> B[apply_page_modifiers]
C[PageDefinition] --> B
B --> D[Updated page]
B -->|weakened access| E[PageAccessWeakened]
```

## Applying call-site overrides
Lines: 57-180
apply_overrides_to_page takes a PageRefObject, the object form of a page reference with override fields, and applies it to a resolved page. It first builds a PageModifiers from the object by copying fields; the Option fields that are Copy are copied and the strings are cloned. Then it computes the effective path, using unwrap_or_else with a closure so the fallback clone only happens when needed.

Next comes a protocol check. The page's protocol must equal the one the reference names, defaulting to the ROUTE constant from orbital_core_base::protocols. A mismatch returns the PageProtocolMismatch error. The function returns Result, so each failure is a typed InlineError, and the question mark operator forwards errors from apply_page_modifiers.

When a linked entity is given, the page's primary entity is rebound. If the old entity differs, a one-entry substitution map is built in an IndexMap, which keeps insertion order. The function then walks every inline trait on the page. Inline traits are held in an Arc, so Arc::make_mut gives mutable access by cloning only if the Arc is shared, a copy-on-write idiom. For each trait it adds substitutions from stale_entity_rebind_subs, rebinds the linked entity, and calls rewrite_identifiers on propositions, guards, effects and tick guards and effects. Trait references that are not inline are left alone, since the orbital-level pass handles them. Finally a traits override replaces the page's trait list.

```mermaid
flowchart LR
A[PageRefObject] --> B[Protocol check]
B --> C[Modifiers]
C --> D[Entity rebind]
D --> E[Traits override]
```

## Inlining page references
Lines: 181-253
inline_pages takes an Option of a Vec of PageRef and an InlineContext and returns a Result holding a new Option of Vec. PageRef is an enum with three variants, and a match handles each. An Inline page is cloned as is. An Object reference is parsed with parse_reference into a ParsedReference; only the Page variant is valid, and any other returns InvalidReference through the wildcard arm.

For the Page variant the code prefers the refId when present, using Option combinators as_deref and and_then to look up the page by id, and falls back to get_page by alias and name. If the result is an inline page, it records source_page with take and or_else, applies the overrides and pushes it. If the loader returned a still-unresolved form, the original reference passes through for a later pass. A plain string Reference is resolved with get_page and pushed directly.

```mermaid
stateDiagram-v2
[*] --> Reference
Reference --> Parsed : parse_reference
Parsed --> Resolved : get_page
Resolved --> Overridden : apply overrides
Overridden --> [*]
```

## Page addresses and tests
Lines: 254-321
resolve_page_addresses folds every config read inside a page address into the value that config supplies. It takes a mutable Option of pages and two optional config maps, one from the orbital and one from the schema. For each inline page with an address, it chains the two maps' keys through iterator adapters, builds a token like config.key, and records it in address_forwarded_from when the address references it and it is not already there. This remembers which knobs were read before they fold. It then calls forwarded_expression from the trait module, defined elsewhere, and stores the folded address if one results.

The test module address_reads_tests is compiled only under cfg(test). Helpers build a config from JSON and an http page. One test checks that a page address records both knobs it read; a control test checks that a literal address records none.

How the crate uses it: inline_pages and resolve_page_addresses are called by the orbital-level inline pass, and apply_page_modifiers is shared with whole-orbital page remap entries, as its doc comment says.

```mermaid
flowchart LR
A[Page address] --> B[Config keys]
B --> C[Forwarded tokens]
A --> D[forwarded_expression]
D --> E[Folded address]
```
