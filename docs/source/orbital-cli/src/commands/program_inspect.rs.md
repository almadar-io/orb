## What this file is for
Lines: 1-16
This module answers the program/read inspect request. Given the text of a .lolo file, even unsaved text, it returns the lowered program together with a source map that ties pieces of the resolved program back to lines and columns in the original files. An editor can use this to show where a state or transition came from.

The imports show the dependencies: the compiler crate for resolving programs, the core crate for schema types and the SubstrateFailure error type, the lolo crate for parsing and source maps, and serde_json for building JSON values. The failure helper comes from the sibling program_host module. A private Document struct bundles a path, a schema, a LoloSourceMap and the source text for one file.

## The inspect function
Lines: 17-113
inspect is pub(crate), so only the crate sees it. It takes the source text and an options JSON value, and returns Result<Value, SubstrateFailure>. It reads the path option with a chain of Option methods: get, and_then, filter and ok_or_else. This chain turns a missing or relative path into an error without nested if statements. It also checks that version is null or a nonnegative integer.

It lowers the text with parse_and_lower_str_with_map, which gives a schema and a map. map_err converts the parse error. It then registers the source lowerer, builds CompilerOptions from the environment, and attaches an InlineSession. The session is cloned, which for a shared handle gives a second reference to the same state, so the code can read it after resolving. The schema is cloned twice to keep the original and authored copies, because resolve_program_with_path takes ownership of the one it is given.

The root document goes into a BTreeMap keyed by path. The session then visits every schema it loaded through a closure passed to each_loaded_schema. The closure pushes JSON and a clone into two vectors. The loop afterward re-parses each imported .lolo file from disk, compares its JSON with the loaded schema, and fails if the file changed during inspection. It stores each as another Document.

```mermaid
flowchart LR
A[source text] --> B[lower with map]
B --> C[resolve program]
C --> D[imported files]
D --> E[Document map]
```

## Anchors, definitions and the reply
Lines: 114-178
The function gathers trait origins from the session, finds the root document, and computes composition bindings and anchors. A nested function collect_lazy is defined inside inspect. It recurses over ResolvedLazy items, collecting anchors for each lazily resolved program, and shows that functions can be declared in another function's body and take their data as arguments rather than capturing it.

Next it builds definitions. For each orbital and each trait reference it uses if let to pick the Inline variant, a pattern match on an enum. It computes a fingerprint with trait_execution_fingerprint and finds the source paths from the anchors, collecting them in a BTreeSet so they are sorted and unique. If exactly one path exists it is reported, otherwise the path is null.

The function then asks the compiler's effect validation phase for expression types, expected types, narrowings and models, and resolves the program to the IR to get boxed fields. The final json! macro assembles one large object that includes encoding facts such as unicode-scalar columns, UTF-8 byte lengths and one-based lines and columns. sort_anchors orders anchors by pointer and then path with sort_by and then_with, a comparator chain.

```mermaid
flowchart LR
A[inspect] --> B[collect_anchors]
A --> C[composition_bindings]
A --> D[sort_anchors]
A --> E[JSON reply]
```

## Composition bindings and source locations
Lines: 180-236
composition_bindings walks the resolved program. For each trait it takes the declaration id with a let-else, which leaves the loop with continue when the value is missing. It looks up the origin by a (path, id) key. If the origin has a root callsite, the trait came from an orbital reference, and the function emits a binding of kind orbital-reference with the override key. Otherwise it searches the authored orbitals for a trait with the same id and emits a trait-declaration binding. Both cases ask the document's source map for a span through lookup_detailed.

source_location turns a span into a JSON location with path, line, column, byte length and end position, plus an exact flag. It uses the question mark on an Option inside a function returning Option, so a missing range yields None. When a scope range exists it adds scope end and length, which lets a client highlight the whole block rather than only its head.

## collect_anchors
Lines: 238-315
collect_anchors is the core of the source map. For each trait in the resolved program it finds the original trait id and, using the origins table, the file where that trait was declared. It then scans the loaded documents, skipping those that are not the origin file, and for each source trait with the same id it walks every entry in the document map. Each entry is a pointer string, like a JSON pointer, with a span.

The function strips the source trait's base pointer from the entry and prefixes the target pointer, so a pointer in the authored file becomes one in the resolved program. A pointer is marked exact only for the trait itself or for a numbered state or transition, checked with strip_prefix and strip_suffix and a parse into usize. Everything else, such as effects, stays approximate because expressions are rewritten during resolution. Each anchor is a JSON object added to the output vector passed as a mutable reference, which is borrowing used to let a callee append to a caller's vector.

## The tests and how the crate uses this
Lines: 317-580
The tests module uses a shared lolo ATOM string. The first test writes an invalid file to disk and inspects different text, proving that inspect uses the unsaved original. It checks the version echo, matching fingerprints, a changed fingerprint after an edit, that a source line begins with NEXT at the reported column in Unicode scalars, that effect anchors are not exact, and that reordering states moves the anchor.

The second test builds several files in a temp directory: a plain atom, a twin copy, a middle module, a wrapper, and a duplicate in a nested folder. It checks that identical trait ids from different files are told apart by path, that composition bindings report the override key and authored pointer, and that imports are listed. The third test checks that a missing or relative path is rejected. The inspect function is called by the program/read handler elsewhere in the crate, which this file does not show.
