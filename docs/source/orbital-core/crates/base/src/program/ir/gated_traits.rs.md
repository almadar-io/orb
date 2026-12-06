## What this file is for
Lines: 1-12
This file finds which traits only gated pages render. The header explains the setting: the web PageAccessHost mounts the circuit of an authenticated page only once the viewer is authenticated. A native host mirrors that by starting these traits when the page first composes for an authenticated viewer, not at app start. The file uses OirModule from the ir types, PageAccess from the schema types, and BTreeMap and BTreeSet from the standard library, which keep keys sorted for stable output.

## Gated page traits
Lines: 12-37
gated_page_traits returns a map from page path to the list of traits that page binds and no public page binds. A trait bound by any public page, or by no page at all, stays eager.

It defines a closure, gated, that takes a reference to an Option of PageAccess and compares it to Some Authenticated; comparison works because PageAccess implements PartialEq. It builds a set of trait names used by public pages with filter and flat_map over the pages and their trait bindings, collecting borrowed string slices into a BTreeSet. Then it walks the gated pages, builds the list of trait names for each, skipping names that are public or already listed, and filters out pages with an empty list. Collecting an iterator of pairs into a BTreeMap gives the result. Using borrowed str in the set avoids copying the names while the module is borrowed.

```mermaid
flowchart LR
A[module pages] --> B[public traits set]
A --> C[gated pages]
B --> D[gated_page_traits]
C --> D
D --> E[gated_only_traits]
```

## All gated-only traits
Lines: 39-42
gated_only_traits calls gated_page_traits and flattens the values into one BTreeSet of owned strings. into_values consumes the map and gives its values, and flatten walks each list.

## Tests and how the crate uses it
Lines: 44-99
The tests build a module with helper functions bind and page. The first test shows that a trait only a gated page binds is gated under that page, while a shared Layout trait that a public page also binds stays eager. A control test shows that a trait a public page also binds gives an empty map, and another that an app without a gated page gates nothing.

The native shells, defined in other crates, call these functions when they decide which traits to initialize at start and which to delay until a gated page appears.
