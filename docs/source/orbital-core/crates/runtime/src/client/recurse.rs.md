## What this file is for
Lines: 1-14

This module holds the shared recursion logic that every client renderer uses when it walks a pattern tree. The desktop renderer (egui) and the terminal renderer (ratatui) both need to answer the same question: which child patterns come next? Putting that answer here means the two backends cannot drift apart.

The comment at the top draws the boundary. This file decides what to render next. How to render a single pattern stays in each backend, because the backends use different ui types, and that step reaches this code through the child_render callback on RenderContext.

The imports are small. A cfg attribute pulls in the std prelude when the std feature is off, which is how the crate supports no-std style builds. The rest come from orbital_core_base: Value, ValueMap and the binding types OirBinding and OirBindingRoot.

## child_patterns
Lines: 15-54

child_patterns takes a borrowed props Value and a borrowed ValueMap called trait_content. It returns an owned Vec of pairs, each a Value and an Option of String. Borrowing the inputs and returning owned data means the caller keeps its tree untouched while the function clones only the children it hands back.

The function uses let-else to leave early. It looks up the children key on the props object and checks that it is an array. If any step fails, the else branch returns an empty Vec. Option combinators such as and_then chain those steps without nested matches.

The loop then sorts each child into one of three cases. A null child is skipped, because a config binding whose default is null means no content. A string child that parses as an at-trait reference is looked up in trait_content. When found, the stored content is cloned and paired with Some of the trait name, so the renderer can switch its event source for that subtree. When the trait has not rendered yet, the leaf is dropped for this frame. Any other child is cloned and paired with None, so it inherits its parent's source.

```mermaid
flowchart LR
A[child_patterns] --> B[children array]
B --> C[null skipped]
B --> D[trait leaf]
B --> E[inline child]
D --> F[trait_content]
```

## trait_ref_name
Lines: 56-64

trait_ref_name extracts the trait name from a string such as an at-trait reference with an optional slot. It does not parse the string by hand. It calls OirBinding::parse, which returns an Option, and uses the question mark operator to return None when the string is not a binding at all.

The result is matched on its root field, an enum of type OirBindingRoot. Only the Trait variant yields a name; the wildcard arm returns None for every other root. The comment says orbital-core owns the binding grammar, so the client never re-parses these strings itself. Parsing lives in one place and every caller reads the same result.

## The tests
Lines: 66-262

The test module checks the behaviour with a small helper called obj, which builds an object Value from a list of key and value pairs. Several tests cover the simple cases: children are extracted in order, an inline child reports None as its source, and a missing children key gives an empty list, including when the props are Null.

resolves_trait_ref fills a ValueMap with one trait and then mixes a resolvable reference, an unknown reference and an inline child. It asserts that the unknown one is dropped and that the resolved one carries its trait name. A second test shows that an overlay-only peer, once present in the index, resolves like any other. This works because the index is a flat map from trait name to content.

The last two tests exercise RenderContext::render_children, which lives in the client helpers module and is defined elsewhere. The first passes a closure that counts calls and checks that it runs once per child. The second uses a RefCell to record the source_trait seen in each call. It checks that a trait child sees its own name, that an inline sibling sees the parent's name, and that the original source is restored after the loop. The closures show how Rust captures local state by reference, and the Cell and RefCell types allow mutation through a shared borrow.

```mermaid
sequenceDiagram
participant T as Test
participant C as RenderContext
participant B as Callback
T->>C: render_children
C->>B: child with source
B-->>C: done
C-->>T: source restored
```

## How the crate uses it
Lines: 262-262

The functions here are public, and the helpers module calls child_patterns from RenderContext::render_children, as the tests show. Both the egui and ratatui backends then supply the per-pattern callback. The trait_ref_name function is available to any code in the client that needs to recognize a trait reference, so no one re-implements that parsing.
