## What this file is for
Lines: 1-24

This is the root of the unlower module, the path from a lowered orb program back to lolo text. The doc comment says it rebuilds the surface AST from a lowered OrbitalSchema and prints it with the formatter. It also states the contract: lowering loses sugar, ids and derived data, so the promise is IR identity, meaning that lowering the printed text gives back the same schema apart from identity fields, rather than source fidelity.

The module declares four private submodules, orbital, theme, trait_ and types, and imports JSON helpers and AST types. UnlowerError is a tuple struct around a String. It derives Debug, Clone, PartialEq and Eq, and uses the thiserror crate's Error derive with an error attribute that builds the message, so the display text starts with the words cannot print as lolo. Its constructor new is pub(crate), visible only inside the crate, and takes impl Into<String>, so callers can pass a str or a String.

```mermaid
flowchart LR
A[OrbitalSchema] --> B[unlower]
B --> C[Program]
C --> D[format_program]
D --> E[Lolo text]
```

## Undoing what lowering baked in
Lines: 25-159

Several small functions walk a serde_json Value and reverse something the lowerer did. Each has the same shape: a match on the Value, a branch for Array that handles the special forms and then recurses into every item, a branch for Object that recurses into each value, and an empty arm for everything else.

strip_namespace removes the program name prefix from the key of a translate call, so a qualified message key becomes the bare key that the source had. It uses a slice pattern, matching two strings at the head of the array, which is a handy way to test an array's shape. strip_baked_list_paths truncates an xml/parse call with four items to three and a tree/fold call with five items to four, since the source only spells the shape. restore_local_annotations finds let bindings whose type annotation was replaced by shape text and puts back a TypeExpr by calling a helper in the types module. It returns a Result, and the question mark operator passes an error up.

baked_fold_definitions collects each tree/fold definition into an output Vec, parsing it from JSON text. without_namespace clones the schema, unqualifies config message keys, serializes to a Value, runs three of the passes above, and turns the Value back into an OrbitalSchema. Going through serde_json is the way the code edits a deeply nested structure without writing a custom visitor for each type.

## Printing one trait
Lines: 160-200

TransitionLines and PrintedTrait are public, serializable structs. TransitionLines records the index of an IR transition and the start and end lines it occupies. PrintedTrait holds the printed text and a list of those entries.

print_trait takes a TraitDefinition from the core schema. It calls trait_::trait_definition to build the AST trait and trait_::transition_print_order to learn the order in which transitions print. It then calls the formatter's format_node_with_transition_lines and checks that the number of printed transitions equals the number expected; if not it returns an UnlowerError with a formatted message. Finally it zips the order with the line ranges, using into_iter and zip and map, to build the list. The check guards against the formatter and the unlowerer disagreeing about order.

## The unlower function
Lines: 201-308

unlower is the main entry point. It begins with a guard value from types::PrintTypeContract::enter, which sets the type contract version for the duration of the call; a guard that does its work in its own drop is the Rust idiom called RAII. It collects the baked fold definitions, rebuilds the schema without namespaces, and builds an AppHeader from the schema fields. Optional values use Option methods: map and transpose turn an Option of a Result into a Result of an Option, and unwrap_or_default gives empty lists.

Then it builds an AliasShapes value called global. It adds the known struct names from the types sections, collects field shapes from fold definitions, config shapes, trait hints from inline traits, and entity names, looping over orbitals. A second loop calls orbital::alias_shapes for each orbital and merges the results. A third converts each orbital with orbital::orbital and collects into a Result of a Vec, which stops at the first error.

After that the function hoists uses and type aliases that every orbital shares, adds the root aliases that are not already present, and removes from each orbital any alias whose copy equals the file scoped one, comparing through JSON values. It returns a Program with an empty comment list, because lowering did not keep comments.

```mermaid
sequenceDiagram
participant C as Caller
participant U as unlower
participant O as orbital
participant H as hoist helpers
C->>U: schema
U->>O: each orbital
O-->>U: AST orbitals
U->>H: hoist uses and aliases
H-->>U: file scope lists
U-->>C: Program
```

## Hoisting shared uses
Lines: 309-404

hoist_common_uses handles the fact that file scoped uses were copied into every orbital when the program was lowered. It computes a canonical JSON key for every use of every orbital, with ids stripped, then finds the length of the longest common prefix across all orbitals using min, take_while and count. If there is a reference orbital, or more than one orbital, it moves that prefix to file scope by taking the uses from the first orbital and draining the prefix from each. If a reference orbital has extra imports it calls hoist_shadowed_uses.

hoist_shadowed_uses covers the case where an orbital re-imports an alias of the file scoped list. It keeps the file scoped list from the reference orbital, checks that every other reference orbital has the same keys, and for the rest it walks their keys against the file list in order, tracking which positions were taken or skipped. It returns an error through a closure named unshared when the imports cannot be explained. The closure is created once and called in several places, a small example of avoiding repetition.

schema_to_lolo at the end of this range is the one line public function that joins unlower and format_program.

## Hoisting shared aliases and the ID helper
Lines: 405-485

hoist_common_aliases does the same job for type aliases. When there is more than one orbital or the app has config, it looks at the first non-reference orbital's aliases and hoists each alias that is file scoped and present in every non-reference orbital, then removes the hoisted names from every orbital. The next part handles names used by the app config that no orbital declares. It keeps a BTreeSet of pending names and loops with pop_first. For each name it skips what is already hoisted, an entity name or a primitive, and otherwise builds a struct or an enum body from the shapes recorded in global, adding any further names it finds to the pending set. If the IR records nothing for a name, it returns an error that names the type.

strip_ids is a recursive function that takes a Value by value and rebuilds it without keys named id or ending in Id or Ids, using into_iter, filter, map and collect. It is used by hoist_common_uses to compare uses without identity fields.

The rest of the crate calls schema_to_lolo to turn a lowered schema back into text and print_trait to show one trait with its transition lines. The submodules orbital, theme, trait_ and types do the real work of rebuilding each part of the AST, and this file wires them together.
