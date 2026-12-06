## What this file is for
Lines: 1-37

This file parses the reference form of an orbital: orbital Name = Alias.orbitals.Y { ... }. This is the .lolo surface of orbital import, where one orbital pulls in another from an aliased spec and then adjusts it at the call site. It mirrors the trait reference parser one level up, at orbital scope. It is part of the parser module of orbital-lolo and adds methods to Parser through use super::star.

OrbitalRefBody is a private struct that derives Debug, Clone and Default. It collects everything the body may contain: an entity rebind, remaps for entities, fields, roles, pages and events, page modifiers, mounts, omit and only lists, config overrides, extended and retyped fields, mock overrides, trait overrides, imported listens, expects declarations, and sibling traits. Deriving Default lets the parser start with an empty body and fill fields as it reads them. Many fields are vectors of tuples that carry a Span so later errors can point at the source.

## Building the Orbital node
Lines: 38-108

parse_orbital_reference is crate-visible. The caller has already read the name, span and type annotation, so it starts at the equals sign. It reads the dotted reference with parse_dotted_ident, parses the body, and builds an Orbital value.

Sibling traits are combined with any inline trait references hoisted while parsing, using std::mem::take, which swaps a vector out and leaves an empty one in its place. The producer tracking vector is cleared to stay aligned. The struct literal then moves each field out of body, which shows partial moves of a struct by value. A reference-form orbital has no entity, pages or knobs of its own, so those fields are empty or None.

```mermaid
flowchart LR
A[parse_orbital_reference] --> B[parse_orbital_ref_body]
B --> C[OrbitalRefBody]
A --> D[Orbital]
C --> D
```

## The body loop
Lines: 109-234

parse_orbital_ref_body requires an opening brace, which may be followed by an empty body. In a loop it checks for the closing brace and for end of file, returning UnclosedDelimiter in the second case. It then dispatches on the next identifier with a long if-else chain of check_ident calls: entity, entities, fields, roles, events, pages, expects, omit, only, config, extend, mock, retype, traits, listens and trait.

The entity rebind accepts a name and an optional tag bracket that goes through parse_persistence_tag; a store tag is refused. Expects declarations are checked for duplicates with a function from the parent module. A listens entry must route into an imported trait, so one without a target trait is an error. A sibling trait uses the ordinary parse_trait. Any other word fails with an error that lists the accepted words.

## Maps and lists
Lines: 235-394

parse_orbital_ref_name_map reads a brace block of OLD: NEW pairs of identifiers, shared by fields, entities and events. The key span is kept for diagnostics. It skips an optional colon after the keyword and an optional trailing newline.

parse_orbital_ref_mock_map reads a field name followed by one string of comma-separated samples; the let-else on the string token returns an error otherwise, and a field named twice is an error.

parse_orbital_ref_roles_map reads an upstream role name that maps to one name or a bracketed list. Each branch of the if-else gives a Vec of strings, so both forms have the same type.

## Pages and lists of names
Lines: 395-520

parse_orbital_ref_pages_map returns a tuple of three vectors: the remaps, the mounts and the page modifiers. The long return type needs an allow attribute for the clippy type complexity lint. Each entry is a quoted source path, a colon, a quoted local path, an optional arrow with sibling trait names to mount, and an optional modifier bracket parsed by parse_modifier_bracket with a closure. The closure captures a mutable PageModifiers and fills it through parse_head_modifier.

parse_orbital_ref_name_list reads a list for omit and only. An entry is either an identifier or, for a page, a quoted path. Both lists accept commas and newlines.

## Extend blocks and trait overrides
Lines: 521-630

parse_orbital_ref_extend_block reuses parse_field_decl, so the extend and retype blocks have the same syntax as an entity body. This is reuse by calling an existing method, so there is a single field grammar.

parse_orbital_ref_traits_block reads overrides keyed by the upstream trait name. Each has an optional arrow with an entity, an optional header bracket parsed by parse_trait_header_words that holds a dispatch mode, and an optional body parsed by parse_trait_ref_body. The result is a TraitOverride with a scoped span. A repeated trait name is an error. A name override is refused, because an imported trait is renamed by the import prefix. The logic of when to parse a body or use TraitRefBody::default() is a three-way if-else.

## How the crate uses it
Lines: 631-647

expect_string_literal is a small private helper that returns the string of a String token or an UnexpectedToken error with a caller-supplied description. It is used by the pages map.

The only crate-visible method is parse_orbital_reference. The parse_orbital function in mod.rs, defined elsewhere, calls it when an orbital header is followed by an equals sign; everything else here is a private helper of that one entry point.
