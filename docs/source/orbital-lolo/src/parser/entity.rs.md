## What this file is for
Lines: 1-17

This file adds the entity-related parsing methods to the .lolo Parser. It covers the entity declaration, its field lines, the header tags such as persistent or runtime, access directives, index directives and instance rows. It is one part of the parser module of orbital-lolo; the Parser type itself and its token helpers are defined in the parent module and reached through use super::star.

EntityTags is a small struct that carries the header bracket's tags. It derives Debug and Default, so a missing bracket can be represented by EntityTags::default(). Its fields are crate-visible. The Option fields hold things that may be absent, such as a persistence mode, a collection name, and a store name, while the plain booleans are flags.

## Parsing an entity
Lines: 18-175

parse_entity is a method on Parser that takes a mutable self and returns Result of Entity or ParseError. It records the span, expects the keyword entity, reads the name, and tries an optional type annotation. The tags are read with a destructuring let: the pattern pulls named fields out of an EntityTags and ignores the rest with two dots, and the right side is an if-else expression that picks the parsed tags or the default.

The body loop accepts either a brace form or a bare form. In each iteration it tries, in order: an instances block, an access directive, an invariant sigil, an index sigil, or a field. If none starts, the loop breaks. A duplicate instances block, per locale, is an error, and the locale rows are kept in a BTreeMap keyed by locale name. Early errors are returned with the question mark or an explicit Err.

After the loop, fields of types reserved for config blocks are rejected, except the types a runtime entity is allowed. Then each nearest index is checked to name a number array field. The finished Entity is built with every parsed part.

```mermaid
flowchart LR
A[parse_entity] --> B[parse_persistence_tag]
A --> C[parse_access_directive]
A --> D[parse_index_directive]
A --> E[parse_field_decl]
A --> F[parse_instance_rows]
```

## Index directives
Lines: 176-261

parse_index_directive reads one @index record: fields, an optional orderBy, and an optional nearest with a field and a dimension. It defines a closure called invalid that captures the directive span and builds an InvalidType error from a code and detail, and two more closures that build fixed errors. Closures that capture by reference let the code build errors consistently.

The record must be an object, found by let-else. Unknown keys are rejected using find on the keys. The nearest spec is validated: its field must be a non-empty string and its dimension a whole number from one up to u32 max. The fields list is collected from an iterator of Options into one Option, then filtered and turned into a Result with ok_or_else. A nearest path may have empty fields; an ordinary one may not. Finally an EntityIndex from core is returned.

## Access directives
Lines: 262-373

at_access_directive checks whether the cursor is on a sigil whose canonical name is read, create, update or delete, using then_some on a boolean to produce an Option.

parse_access_directive is the single parser of these directives, shared by entity bodies and expects entity shapes. It handles three forms. The first is read server or create server, which needs a reason string. The second is the none waiver, which also needs a non-empty reason. The third is a boolean expression parsed with parse_boolean_slot. A closure, duplicate_of, decides whether the same directive was already given, taking into account that create server may sit beside a create predicate. The policy is stored through a mutable reference chosen by a match on the name, and the write is done with a dereference assignment. A waiver is recorded as a pair of name and reason on ExpectedAccess.

## Header tags
Lines: 374-483

is_entity_field_start is true when an identifier is followed by a colon, which lets words such as to, from or type be field names.

parse_persistence_tag calls parse_tag_list with self marks off. parse_tag_list reads a bracketed, comma-separated list. Each word is made canonical through the language pack with canon_tag, then matched: shared, identity, browser, self (only when allowed), the retired words local and mock, store with a colon, and persistent or runtime with an optional collection name that may be an identifier or a string. Setting two different persistence modes returns InvalidPersistenceMode. Any other word is the same error. The loop continues on a comma and ends on the closing bracket. The function demonstrates matching on a string slice with several patterns per arm.

## Instances and field lines
Lines: 484-662

at_instances_block returns an Option of an Option: Some(None) for the default rows, Some(Some(lang)) for a locale, and None if the line is not an instances block. Matching on a tuple of two lookahead tokens makes this short. parse_instance_rows parses a value, requires an array, and requires every row to be an object, collecting a Result of Vec.

parse_field_decl reads a name, a colon, a type, and an optional bang that marks the field required. A while-let loop then reads trailing sigils: key, unique, intrinsic, derived, update, display, description, synonyms and mock. An update is either server with a reason or a policy expression, and it may appear only once. An equals sign gives a default, which conflicts with derived. The newline check ends the line and an EntityField is built.

## How the crate uses it
Lines: 662-662

The impl block adds these methods to Parser, so the orbital and expects parsers call them: parse_access_directive and parse_tag_list are crate-visible because expects entity shapes reuse them. The parser entry point in mod.rs, defined elsewhere, calls parse_entity when it meets the entity keyword.
