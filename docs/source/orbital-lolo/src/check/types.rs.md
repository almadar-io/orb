## What this file is for
Lines: 1-33
This file is the type-system resolver for lolo. Given a parsed Program, it collects every type alias into a registry with a file scope and an orbital scope, where the orbital scope shadows the file scope. It checks the alias graph for cycles, resolves a named type with arguments into a concrete body with the parameter substituted and compositions merged, and checks the double-colon annotations against the declaration they are attached to.

The header says types are a lolo-level idea only. After checking, the lowerer strips them, so the emitted orb is identical to what the same program would produce with no type declarations. It also says this stage is deliberately conservative: it catches unknown types, cycles, kind mismatches, composition conflicts and annotation mismatches, without structural subtyping. The imports bring in AST types, the TypeError and TypeKindName types from the error module, and SExpression from the base crate. All of those are defined elsewhere.

## The registry and resolve context
Lines: 35-120
TypeRegistry is a struct around a BTreeMap from alias name to TypeAlias. A BTreeMap keeps keys sorted, and the comment says this is so diagnostic output is deterministic. It derives Default, so new simply calls the default. It offers insert, get and names, and names returns impl Iterator over borrowed strs.

ResolveCtx has a lifetime parameter and holds a reference to the file registry and an optional reference to the orbital registry. Its private lookup method tries the orbital scope first and then the file scope, which is the shadowing rule, and known_names collects both name sets into a BTreeSet to deduplicate.

resolve_named takes a name, string arguments, the context and a span, and returns a TypeBody or a TypeError. It looks the alias up and, on failure, builds UnknownType with a suggestion from closest_name. It checks that the argument count equals one when the alias has a type parameter and zero otherwise. It binds the parameter to the argument in a HashMap, substitutes through the body, and flattens any composition. The question mark operator passes errors upward at each step.

```mermaid
flowchart LR
A[resolve_named] --> B[lookup alias]
B --> C[check arg count]
C --> D[substitute_body]
D --> E[flatten_composition]
```

## Entity compositions and substitution
Lines: 122-262
composed_entity_fields builds registries from two alias slices and returns, for each alias that is an entity composition without parameters, the merged field list as name, type and required triples. It chains the two slices with iterator chain, skips any alias that is not a composition, and uses if let Ok with a pattern on TypeBody::Entity to keep only entity results.

substitute_body walks a TypeBody with a match covering every variant: Enum, Struct, Alias, Entity, Trait, Page, Orbital, Event and Composition. For most it rewrites the type expressions inside, and for Composition it recurses into each part. substitute_expr rewrites a TypeExpr: a Named type whose name is a binding key is replaced, and arrays, optionals, field references, unions, open objects and objects recurse, while the last arm clones everything else. Boxed inner types need Box::new when rebuilt, because recursive enum variants must hold their children behind a pointer.

## Flattening compositions
Lines: 264-517
flatten_composition takes a body by value. If it is a Composition, flatten_parts recursively flattens nested compositions into one list, and expand_leaf_aliases replaces each leaf Alias of a Named type with the concrete body of the type it names, so that kind checks see real Entity, Trait or Page bodies. An empty list is an AnnotationMismatch. The first part's kind is the leader, and any part of another kind gives KindMismatch. Entities are merged, and the other kinds take the first part.

merge_entity_composition collects fields in order. A map from field name to owner labels tracks collisions. A field whose name already exists must have the same type, compared through the text from format_type_expr, or it becomes CompositionConflict. The let-else with an unreachable macro documents that earlier code already checked the kind.

format_type_expr is a long match giving a canonical string for every TypeExpr variant, sorting object fields and union members so order does not matter. TypeKindIndex is a private Copy enum with a variant per kind, kind_of maps a body to its kind, and kind_label maps it to the public TypeKindName.

## Cycle detection
Lines: 519-726
detect_cycles runs a depth-first search over the alias graph. It keeps two BTreeSets, visiting for the current path and visited for finished nodes, and a path vector. dfs_cycle returns early for finished nodes. If a node is already in visiting, it builds the cycle from the path tail plus the name and returns CircularType. Otherwise it marks the node, visits each referenced name from collect_refs, then removes it from visiting and adds it to visited. This is the standard three-state DFS.

visit_refs collects only the names an alias body reaches without passing through a constructor. The doc comment states the rule: a cycle is legal only through a constructor such as a list, a Map or a struct field, so only bare edges count, and a bare-name union stays a bare edge. visit_bare_expr_refs handles aliases and returns nothing for arrays, maps and objects. visit_expr_refs handles field types and walks everything, and it skips the sigil types that reference no named type. Its match lists every TypeExpr variant explicitly with no wildcard, so adding a variant forces an update here.

```mermaid
stateDiagram-v2
[*] --> Unseen
Unseen --> Visiting : enter alias
Visiting --> Visited : all references done
Visiting --> Cycle : reached again
```

## Program types and field type references
Lines: 728-877
is_program_type says a name is a language program type, or a sealed type, using functions from the base crate. is_primitive asks the lowerer's primitive_field_type, so the checker and the lowerer agree on what a primitive is, which the comment ties to a gap about silent fallback.

check_field_type_refs gathers the type names a field type references, and each must be a known alias, an entity name, a trait type parameter or a program type, or else UnknownType with a nearest-name suggestion. This stops a typo from silently becoming a string. visit_type_refs reads each union through the one lowering predicate is_type_union_with, so a vocabulary union like h3 or avatar names words, not types. check_alias_body_refs applies the same check to every position in an alias body, with the alias's own type parameter in scope, using try_for_each on iterators.

closest_name returns the candidate with the smallest edit distance if it is at most 3. levenshtein computes edit distance with two rows of a table and std::mem::swap between rows, which uses linear memory.

## Emit payload checks begin
Lines: 879-900
check_emit_payload_types walks the inline fields of an emit payload. A spread field, written with three dots, names a struct or a type parameter, and only an unknown name is an error here, caught by resolve_named. The next field check continues below, where a field of a Named type is handed to check_named_payload_ref.

## Payload references and annotations
Lines: 901-1109
The rest of check_emit_payload_types calls check_named_payload_ref for a field whose type is a bare name. That function accepts the orbital's own entity names, trait type parameters and program types, and otherwise resolves the name and accepts only Entity and Struct bodies, a named Map, a type union and an enum that reads as a type union. The comments explain each case, for example that a vocabulary like up or down is not a type union and keeps its enum reading, so it is rejected. Anything else is KindMismatch.

check_entity_annotation resolves the double-colon type on an entity, requires an Entity body, and checks that each required field is present in the entity, giving AnnotationMismatch for the first missing one. check_trait_annotation has a long comment about a subtlety: on a trait reference, a name that is not a known alias might be a call-site type parameter, so the check defers to the compiler instead of raising UnknownType. When it is a real Trait alias, it checks that the upstream reference and linked entity agree. check_page_annotation and check_orbital_annotation verify only the kind with the matches macro.

```mermaid
flowchart LR
A[check_program] --> B[check_entity_annotation]
A --> C[check_trait_annotation]
A --> D[check_page_annotation]
A --> E[check_orbital_annotation]
B --> F[resolve_named]
C --> F
```

## Expected names and generic type rejection
Lines: 1111-1244
expected_entity_names lists entity names an orbital promises through expects entity or expects identity, plus alias entity references. A chain of two iterators and filter_map with a match on ExpectsKind yields names, and the other kinds give None. The function is pub(crate), visible inside the crate only.

reject_generic_types implements Gate C's lolo half. The compiled path rejects generic types, but the lowerer erased a scalar json or any entity field to string before that gate could see it. So the spelling is rejected here, for json, any, object, array, scalar and relation, in every position, by recursing through arrays, optionals, maps, objects, open objects, unions and match arms. peel removes wrappers before the match. reject_generic_alias_body applies it to alias bodies with a position label. check_payload_sibling_refs checks that an at-payload sibling member names a field of the same struct that is typed event.

## Sibling payload literals and event positions
Lines: 1246-1413
collect_event_payload_fields builds a map from event name to its declared payload field names, from every emits block, where the first declaration wins, matching a rule the compiler uses on the resolved schema. payload_sibling_member finds the member and sibling pair of a struct. struct_alias_fields peels list and optional wrappers and resolves a named struct alias to its fields. sexpr_as_object turns an SExpression into an object reference when it is one.

check_payload_sibling_literals validates the literal default of a struct-typed config knob. For each literal instance it reads the sibling's event name, looks up that event's declared payload fields, and rejects a payload key not declared there. Instances whose sibling value is not a literal are deferred.

type_at_trail finds the declared type at a path like an index and a field, such as [0].event, by recursion over arrays, objects and named structs, using split_once, strip_prefix and split_at on the trail text. check_event_ref_positions requires every dotted event atom in a declared config default to sit at an event-typed position.

## check_program
Lines: 1415-1663
check_program is the public entry point. It builds the file registry from all file-level aliases, rejecting generic types and bad sibling references as it inserts. It builds a payload index and the set of all entity names, including expected names and entity rebinds, and checks the file aliases and the app config.

Then it loops over orbitals. For each it builds an orbital registry, runs detect_cycles with both scopes, checks alias bodies, the orbital annotation, config knobs, entities with their annotations and fields, and traits. For a trait it takes the type parameter names, checks their defaults resolve, and checks config, emit payloads, listen payloads, sibling literals and event positions. It also checks emit payload types against the orbital's own entity names, pages' annotations and the fields of expects contracts. If the program has no orbitals, the cycle check runs once on the file scope. Every failure is returned with the question mark operator, so the first error wins. kind_from_alias is a small helper that reads an alias's kind for error messages.

## Tests: shape and generic type rejection
Lines: 1665-1800
The test module defines check, which parses a source string and runs check_program. The first tests check that a valid entity shape alias passes, that an unknown type fails, and that a typo in a field type is rejected rather than lowered to string. A test loops over positions to show json, any and a bare object member are all rejected with GenericTypeForbidden. Another shows a bare relation is rejected in four positions with a hint, and that spelling the relation by its entity name, as in the control, is accepted. The sources are raw string templates with doubled braces to escape format placeholders.

## Tests: scalar, config, arrays and removed types
Lines: 1801-2047
Further tests show scalar is rejected in five positions, and that an app or orbital config naming an undeclared type is UnknownType while declared or entity names pass. They check that generic types are rejected in config and emit payloads, that a bare array is rejected in four authoring positions while the typed array in brackets still passes, and that shaped types and typed maps pass. A long test shows that the removed type opaque is now an unknown type in every position, never silently lowered to string.

## Tests: expects, composition and cycles
Lines: 2049-2380
These tests cover expects entity names as legal field types, an unknown field type that is neither declared nor expected, and expects contracts naming undeclared types, built with a helper that fills in a shape, payload and knob. They also cover documented string primitives like email and url, a named alias field, a missing required field, a kind mismatch in a composition, and type union aliases in payload position: a union of string and a float list, a tagged union of struct aliases at file and orbital scope, and a vocabulary alias that is still rejected. Composition merging, an unknown name with a suggestion of the nearest alias, a parenthesized kinded parameter, and a two-alias cycle are all checked.

## Tests: recursion, undefined names and scope
Lines: 2382-2646
The last tests check recursion rules. Recursion through a list, a map, a struct field and a tagged union of struct variants is allowed, while bare cycles such as a self alias, two mutual aliases, a union of names, an optional, and a tuple slot are CircularType errors. A helper builds a source with types, an entity field, an emit field and a listen field, and tests check an undefined name is UnknownType in every position, while defined and builtin names pass in every position. Language program types such as Viewer and BehaviorRef and the sealed type Verified are accepted, a misspelling stays unknown, and a local type shadows a program type, with the local definition being the one checked.

Vocabulary unions pass in every type position, but an unknown name inside a type union is still a reference. Types are per file, so a type declared only by an imported behavior is unknown, with a control showing the file's own copy works.

The rest of the crate uses this file through check_program, which the lowerer calls after parsing, and through resolve_named, closest_name and the helper functions that other check modules reuse. The AST and error types are defined in the ast and error modules.
