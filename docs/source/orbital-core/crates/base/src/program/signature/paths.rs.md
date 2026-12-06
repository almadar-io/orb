## What this file is for
Lines: 1-18
paths.rs is part of the signature module. It answers two questions about types: what is the type at a dot path inside a type, and what is the type of the children of a node type. The signature checker uses both when it reads fields of records and when it types tree walks. The glob import of super brings in OirType, OirField and the checker's helpers, all defined in other files.

Path is a private enum with four outcomes of a walk. Found carries the type reached. Opaque means the type hides its shape. Missing means a record field, union member or tuple slot that the type does not declare, where a default value may stand in. Impossible means a segment no value of the type can have, such as an empty segment, a name on a list or anything past a scalar; a default never excuses it.

walk_path is a one-line wrapper that calls walk_path_in with no map misses and a resolver that answers None for every name. The resolver is a trait object reference, dyn Fn from a name to an optional type, so the caller can give any lookup without making the function generic.

```mermaid
stateDiagram-v2
[*] --> Segment
Segment --> Found : all segments typed
Segment --> Missing : not declared
Segment --> Impossible : no value can have it
Segment --> Opaque : shape hidden
```

## Walking a path
Lines: 19-137
walk_path_in clones the starting type and then loops over the path segments, which come from crate::value::split_path, with a special case for a whole path that is the empty string. It keeps a flag, may_be_absent, which turns on when any step may be missing: an optional type, a field that is not required, or a map key when maps_may_miss is set.

For each segment it first unwraps optional types and resolves named types: a while let loop with an or pattern matches both TypeRef and Reference, asks the resolver or a sealed record table, and follows the chain up to sixteen hops so a cyclic alias cannot loop forever. A file type is expanded to its struct of fields.

The main match handles each shape of the current type. A struct finds the field by name, or falls back to its additional properties value, which may be absent. A map yields its value type. An array accepts a numeric segment, checked with parse of usize. A tuple parses an index and returns Missing when it is out of range and Impossible when the segment is not a number. A union reads the field from every variant that declares it: if all declared types agree it is one type, otherwise the union of the distinct types, and when not every variant declares it the result is optional. Opaque types such as Row, an unresolved TypeRef, Orbital, Behavior and Reference return Opaque. Scalars and enums return Impossible, and anything else Missing. The listing of scalar variants in one or pattern is deliberate, so a new type variant has to be classified.

At the end, if the path may be absent and the type is not yet optional, it wraps the result with OirType::optional.

## Public path helper and children types
Lines: 138-263
type_at_path is a public function that joins segments with dots, walks them, and returns Some only for Found.

children_of implements the operator type children-of. Given a node type, the name of a shape, and a result type, it returns the type that replaces the shape wherever it appears: as a field, as a list of it, or as a map to it. It takes a CallBindings value, whose named types resolve aliases. It is built from closures. identity follows alias chains with a BTreeSet to detect cycles, and reports whether any link was optional. variant_names sorts union variant names. shape_variants handles the case where the types section expands a recursive alias one level, so a field can arrive as the shape's own union written out. is_shape tests whether a type is the shape by name or by variant set. nullable_child, element and slot compute the replacement, keeping optional wrapping.

The final match applies slot to each field of a struct, keeping only fields that contain the shape, and marks a field not required if it was nullable. For a union it recurses into each variant with the question mark inside a closure, collected into Option of Vec so one failure gives None. For arrays and maps of the shape it maps the element. Other types give an empty struct.

## Projecting children
Lines: 264-294
project_children_type narrows a children type to match a refined node type. When both node and children are unions, it requires the same number of variants, then zips them, keeps the results whose node variant is selected by the refined type, and returns one type for a single survivor, a union for several, and None for none. A non-union pair is kept only when the node equals the refined type. The pattern with let-else on a tuple of two union matches bails out early to the simple case.

The rest of the module uses this file: mod.rs imports its items with a glob, re-exports project_children_type and type_at_path publicly, and bind.rs and resolve.rs, defined elsewhere in the module, call walk_path_in and children_of when they bind operator signatures.
