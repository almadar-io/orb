## What this file is for
Lines: 1-37

This file belongs to the unlower module of orbital-lolo, which turns a lowered orb program back into the lolo syntax tree. The doc comment names its share of the work: orbitals, entities, pages, uses and expects. The parent module in unlower/mod.rs calls it once per orbital, while the sibling files theme.rs, trait_.rs and types.rs handle themes, traits and type expressions.

The imports show the two worlds it bridges. From the crate's ast module come the surface tree types such as Entity, Orbital, Page, UseDecl and TypeExpr. From orbital_core_base::schema come the lowered IR types, many of them renamed on import, for example Orbital as CoreOrbital and Persistence as CorePersistence, so the two same-named types can live side by side. Renaming on import with as is a plain way to avoid a name clash.

sorted_pairs and sorted_str_pairs copy an IndexMap of strings into a Vec and sort it by key, so that printed overrides come out in a stable order. entity_fields maps the helper entity_field from the types module over a slice and collects into a Result, so one bad field fails the whole list. Collecting an iterator of Results into a Result of a Vec is the usual way to carry an error out of a map.

```mermaid
flowchart LR
A[CoreOrbital] --> B[orbital]
B --> C[Orbital AST]
D[types module] --> B
E[trait_ module] --> B
F[theme module] --> B
```

## Recovering alias names and building entities
Lines: 38-159

payload_named solves a loss of information. An entity field typed by a named alias keeps only the expansion in its definition, but the payload of an event that carries the entity records the alias name in its type string. The function reads that raw string from the AliasShapes hints, parses it with parse_type_string, and accepts it only if the name is a user alias, not a primitive or an entity, and the shapes agree: an object with properties and a known struct, or a union with more than one value. It returns an Option of a tuple whose last element borrows from the input, which is why the function carries the lifetime a. The question mark operator on Option returns None early.

named_by_payload wraps it and, for a union, pushes the alias name and its values onto a list the caller owns. waiver_pairs turns the optional waiver record into pairs of operation and reason, using an array of tuples, into_iter and filter_map.

The public entity function builds an Entity AST from an EntityDefinition. Nearly every field is a clone of the IR field. The persistence match maps the core enum to the AST enum, and the fields are mapped through entity_field and then, when a payload names a type, the type expression is replaced. The closure inside map returns a Result, and the collect has a turbofish that says the error type. inline_entity accepts only EntityRef::Inline and refuses a reference, with an error that explains only inline entities come from lowering.

## Uses, expects and pages
Lines: 160-342

use_decl copies the alias and the from path, treats lazy as true only when it is Some(true), and converts config knobs. expects_decl has a local closure called shape that maps an optional list of fields with transpose, which flips an Option of a Result into a Result of an Option. Then it matches on every variant of ExpectDeclaration: Identity, Entity, Event, Page, State, Transition and Config. Each arm destructures the fields it needs, uses .. to ignore the rest, and builds the matching ExpectsKind. Exhaustive match is the point: adding a variant to the IR enum breaks this function at compile time until it is handled.

trait_names takes the optional list of trait references of a page and requires that each be a bare reference, returning an error otherwise. The page function matches on PageRef. For an inline page it derives the default name from the path with page_name_from_path, and prints a name only when the page has a protocol or the name differs from the derived one, using bool::then to make an Option. For an object reference it builds a Page that carries the reference, linked entity and modifiers, and demands a path unless a protocol is present. A bare string reference is an error. These choices keep the round trip lossless.

## Empty shells and alias shapes
Lines: 343-429

empty_orbital builds an Orbital AST with every field empty, so the real function can fill in only what applies. type_alias builds a TypeAlias with a dummy span from a name and a body. Span::dummy is a placeholder position, because nothing here comes from a source file.

alias_shapes is public to the module and gathers the shapes of named types for one orbital. It starts from a default AliasShapes, records the known struct names, and loops over the main entity chained with the auxiliary entities using std::iter::once and chain. For each inline entity field it collects field shapes, and when a payload names the alias it stores the struct members in the shapes map. Then it gathers every config map from the orbital and from its inline traits into a Vec of references, and collects config shapes from each knob. Nothing is returned but the filled value, so callers get one object that knows every shape.

## The orbital function
Lines: 430-651

orbital is the main function. It creates an empty orbital, copies grants, uses and expects, and then splits into three cases.

For a reference orbital, which was written as one orbital that imports another, it copies the reference path and every override block: entity rebind, field, page and entity remaps, omit and only lists, config overrides, events, roles, mounts, extend, mock, retype and page modifiers. Maps are collected into Vecs and sorted, since a map has no source order. Entity tags are set only when some tag is present. Trait overrides are sorted by name and rebuilt with a TraitRefBody, using cross_listen for listens and a match for the emits scope. Import listens get a target trait. Sibling traits come from trait_reference, and the function returns early with Ok(out).

For a spec orbital, found by is_spec, only type aliases are emitted. For a normal orbital it sets the theme, builds the main and auxiliary entities, then walks the traits. A trait called __Composition is special: its transitions' effects become the orbital's body. Other traits go through trait_reference, which returns the AST trait and any event aliases. Pages and config follow.

The last part adds type aliases. It merges union hints and enum aliases, but only when a name is not already declared. It then promotes event payloads that other types refer to into event aliases, moving the payload out with std::mem::take, which swaps in an empty Vec and returns the old value. Finally every event alias becomes a TypeBody::Event alias.

```mermaid
flowchart LR
A[CoreOrbital] -->|has reference| B[Reference orbital]
A -->|is spec| C[Spec orbital]
A -->|otherwise| D[Inline orbital]
D --> E[Type aliases]
```

## Record names and declared aliases
Lines: 652-735

definition_record_names collects the names that a field with a record type refers to, walking properties and items recursively. It uses extend with iterators, chaining the optional item through as_deref. field_record_names applies this to the entity fields and to trait config knobs, returning a BTreeSet. A BTreeSet keeps names sorted and unique, which makes the later steps deterministic.

declared_type_aliases adds the orbital's recorded types as source aliases, and the public declared_type_aliases_from does the work for any map of types. A type with a single member whose name is empty stands for a dictionary, list or union alias, so it becomes a plain alias to that value. For other types it looks up a richer shape in the global hints and merges each member's type with merge_member, then builds a struct. If printed_nullable says so it wraps the struct as an optional alias. The slice pattern with a single name binding, if let [only], matches exactly one element.

## Merging member types
Lines: 736-808

merge_member combines two views of one type. The payload form keeps authored names but erases literal unions, while the definition form keeps the literals but inlines every name. The function takes the payload by value and the richer form by reference, and a big match on the pair picks which side wins. A named payload with a richer union or literal is recorded as an enum alias and stays named. A string primitive with literals takes the richer type. Arrays, maps and objects recurse, and the object arm looks members up by name with find. A richer named type, or a field reference, wins over the payload type.

The binding r @ pattern captures a matched reference while still checking its shape, which is a neat feature of Rust patterns. The inner closure literals returns an Option of a Vec, using iterator collect into Option, which gives None if any element fails.

collect_named is a public to the module recursive walker that adds every Named type it finds, through arrays, optionals, maps, tuples, unions, objects, open objects, match arms and resolved field types, into a set. The parent module uses it to find type names that the app config needs.

How the rest of the crate uses this file: unlower in mod.rs calls alias_shapes and orbital for every core orbital, declared_type_aliases_from for the root types, and collect_named when it hoists aliases. The use_decl and entity functions are also reachable from sibling modules.
