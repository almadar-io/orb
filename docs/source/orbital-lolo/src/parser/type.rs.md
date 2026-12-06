## What this file is for
Lines: 1-50

This file adds type parsing to the .lolo parser. It does not define the Parser struct; it brings it in with use super star and adds more methods to it in impl blocks. Rust allows several impl blocks for one type, even in different files of the same module tree, which is how this crate splits the parser by topic.

Three module level items come first. VALID_TYPE_PARAM_KINDS is a constant array of six kind names for type parameters: Type, Entity, Trait, Page, Orbital and Event. The comment says only Type and Entity are acted on today. RESERVED_TYPE_WORDS is a slice of words that parse_type_atom reads as built-in types before it looks for a declared alias. type_param_name_error checks that a type parameter name starts with a lowercase letter, so that PascalCase names always mean concrete types, and returns an Option of ParseError. The constants are marked pub(crate) or private, which controls visibility: pub(crate) is visible anywhere inside this crate but not outside.

## Shapes and aliases
Lines: 51-213

parse_shape_fields reads a brace delimited field list. It returns Result of TypeExpr or ParseError, with the question mark passing failures up. The loop skips newlines, stops at a closing brace, and handles three cases. A three-dot entry declares one typed catchall, and a second catchall or a bang on it gives an error with an ELOLO code. A string token names a quoted field, which must not be empty or repeated. Otherwise an identifier names the field. After a colon it parses a type and an optional bang that marks the field required. The result is TypeExpr::OpenObject if a catchall exists and TypeExpr::Object otherwise, built with a match on an Option. The catchall is held in a Box, which gives a recursive type a fixed size by placing the inner value on the heap.

parse_type_alias reads a declaration like type Name = body. It rejects reserved names, accepts an optional type parameter in a bare or a parenthesized kinded form, expects an equals sign, parses the body, and rejects any body that contains a match, with a message naming the reason. The helper type_body_contains_match is defined elsewhere. It returns a TypeAlias struct. Errors are values of the ParseError enum, and each carries a span, so reports can point at the source.

```mermaid
flowchart LR
A[parse_type_alias] --> B[parse_type_body]
B --> C[parse_type_body_atom]
C --> D[parse_type_expr]
D --> E[parse_shape_fields]
```

## Type bodies
Lines: 215-532

parse_type_body parses one atom and, if ampersand tokens follow, gathers the atoms into TypeBody::Composition. parse_type_body_atom dispatches on a leading word with check_ident: Entity, Trait, Page, Orbital and Event each call their own body parser. A brace starts a struct, which parse_type_expr turns into TypeBody::Struct or an alias. Anything else is parsed as a type expression, and a union whose members are all bare names is kept as TypeBody::Enum, because only the assembled alias map can tell a vocabulary from a union of types. The comment names reclassify_struct_unions, defined elsewhere, as the later step that fixes this up.

parse_type_entity_body reads optional persistence tags, using the EntityTags struct and destructuring it with a rest pattern, and then fields. It refuses a store tag. parse_type_trait_body reads an optional dotted upstream and an optional arrow with a linked entity. parse_type_page_body reads an optional path string and a comma list of traits. parse_type_orbital_body reads entity, traits and page slots in any order and uses canon_any to canonicalize slot words. parse_type_event_body reads a payload type, an optional scope in brackets and an optional description string. try_parse_type_annotation reads a double colon, a dotted name and identifier arguments, and returns Ok(None) when there is no annotation.

## Type expressions
Lines: 534-846

parse_type_expr parses an atom and, when pipes follow, builds TypeExpr::Union. parse_config_ref_knob_arg consumes a sigil of the form config.knob and returns the knob name, or None so the caller can decide. parse_type_atom wraps the base atom and turns a question mark written directly after it into TypeExpr::Optional. The adjacency check compares spans of consecutive tokens with checked_sub, which returns None instead of underflowing.

parse_type_atom_base is the longest function. It handles a parenthesized group, an array or tuple in brackets, a string literal, an inline object, and sigil constructors: entity, payload and user, each with its own arity rules and error text. It then reads a name, canonicalizes it with canon_type, and handles the field form, Map with two atoms, and the config-only words trait, orbital, behavior, entity, event, EventAddress, slot, pattern, secret and SExpr. Remaining names become Primitive or Named, with a dotted field access giving FieldOf and star or plus giving relation variants. Each branch returns early with a TypeExpr variant, which is how a large enum is constructed step by step.

```mermaid
flowchart LR
A[parse_type_expr] --> B[parse_type_atom]
B --> C[parse_type_atom_base]
C --> D[parse_shape_fields]
C --> E[parse_match_type]
```

## Match types
Lines: 841-900

parse_match_type reads a type level match: a scrutinee of the form config.knob, then arms of a pattern, an arrow and a type. It requires the scrutinee with ok_or_else, forbids a bang on an arm, and returns TypeExpr::Match with a vector of MatchArm structs. The final section starts a few lines before the part boundary and continues below.

## Match patterns
Lines: 901-950

parse_match_pattern is marked pub(crate) because term level match in another module reuses it. It matches on a cloned token and returns a MatchPattern variant: Str, Bool, Int, Wildcard or Word. A float is rejected. The arms use guards: native true and false are identifiers, so canon_literal decides whether a word is a boolean. Cloning the token lets the code advance the parser inside the arm without holding a borrow.

## Dotted names and use
Lines: 952-963

parse_dotted_ident reads an identifier followed by dot and identifier pairs and joins them into one String with push and push_str. It is used for trait and page reference paths such as Modal.traits.ModalRecordModal.

## How the crate uses it
Lines: 964-964

The rest of the parser calls these methods for entity fields, config blocks and traits, since every declared type goes through parse_type_expr. The lowering stage that consumes TypeAlias and TypeExpr is defined elsewhere in the crate.
