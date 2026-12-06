## What this file is for
Lines: 1-44
This file does two jobs around relation fields. It hydrates relations for a fetch with an include list, and it injects relation options into render-ui patterns. Both read the related entity's rows through the kernel's entity source, so on the server role they are answered by the host like any other read. The doc comment names JavaScript twins for both.

MAX_DEPTH is a constant of 2, the deepest include nesting hydrated. EntityDefinitions is a type alias for a HashMap from name to Arc<EntityDefinition>. The helpers named_fields, ids_of and id_of are small. named_fields returns impl Iterator with a lifetime tied to the definition, ids_of matches a value into a Vec of ids, whether one string or an array of strings, and id_of reads the id path. Value::String(id) matches a shared string and into_inner takes the text.

## populate_relations setup
Lines: 46-113
populate_relations is a public function with seven parameters. It takes the entity source as &dyn EntitySource, a trait object, the definitions, a mutable slice of rows, the entity type, an include list, a depth and a mutable HashSet of visited types. It stops at the depth limit or a visited type, so a cycle between entity types cannot loop forever.

For each name in include it finds the matching relation field: the name may be the field itself, with an Id suffix, or without one. It reads the relation, resolves the related type from an id or a name, and decides whether the relation is to-one with a matches! on the Cardinality enum. It collects the wanted ids from the rows, lists the related entity through source.list, which may fail and is then skipped, and builds a ValueMap of all rows by id and one of the related rows wanted. let else is used repeatedly for early continue.

```mermaid
flowchart LR
A[rows] --> B[wanted ids]
B --> C[source list]
C --> D[related map]
D --> E[attach to rows]
```

## Self-referential trees and attaching
Lines: 114-197
When a to-many relation points at its own entity, the code first expands a frontier in a loop, adding rows breadth first until no new ids appear. A nested function clone_of then builds a tree of clones. It carries a set of ancestors, and a child is attached only if its id is not already in the lineage, so the output has no cycles and no shared references. A nested function inside a closure shows that Rust items can be declared inside other bodies, here to allow recursion that a closure cannot do.

Then for each row it attaches either one hydrated row, for to-one, or an array of hydrated rows under the relation's name with a trailing Id removed. The if let with a tuple pattern updates the row only when it is an object.

## Relation options for render-ui
Lines: 199-307
RelationTarget holds the entity a relation field points at and the optional display field. relation_targets builds a map by field name, and relation_target_entities returns the target entity names; the page circuit code uses it to find the entities a page needs. inject_relation_options walks a render-ui pattern and, for each node whose fields or columns list relation-typed fields, adds relationsData with an array of value and label pairs read from the target entity. The label is the display field when there is one, else the id. Authored relationsData is kept. The helper walk_fields_nodes is defined in orbital_core_base and takes a mutable closure called on each node, and field_name finds a name from a string or an object under field, name or key.

## owes_relation_options
Lines: 309-338
owes_relation_options answers whether a tree lists a relation field whose options nobody authored and whose target entity is stored by the host, so only the host can supply the options. It takes host_stored as &dyn Fn(&str) -> bool. It clones the pattern, walks it with a closure that updates a captured owed flag, and uses an iterator chain of filter_map and any. The kernel's fetch and render code, defined elsewhere, calls these functions.
