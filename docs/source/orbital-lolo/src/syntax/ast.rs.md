## What this file is for
Lines: 1-107

This file defines the abstract syntax tree of the .lolo language. The module comment says it is the parser's output and the lowering pass's input, and that its shape follows a v3 language spec document. The file contains almost only data definitions: structs and enums with derived traits, plus a few small impl blocks. It imports SExpression from orbital_core_base, which is the kernel's expression type, and serde's Serialize and Deserialize for the types that must be written to JSON.

Span records where a node sits in the source: a line, a column, a length as u16, and an optional scope_end pair. It derives Copy, so it can be passed around freely, and Default, which Span::dummy uses to make a placeholder. Comment stores trivia captured by the lexer so a formatter can write it back.

Program is the top node: one .lolo file is one Program, with an app header, type aliases, file level uses, orbitals and comments. AppHeader holds the app name and a long list of optional modifiers: theme, themes, locales, store, egress, inbound, OS grants, deployment units, a public folder, site metadata, a legacy flag and an app level config. Most fields are Option, which is the Rust way to say a value may be absent, and Vec where a list may be empty.

```mermaid
classDiagram
Program --> AppHeader : app
Program --> Orbital : orbitals
Program --> TypeAlias : type_aliases
Program --> UseDecl : uses
Program --> Comment : comments
```

## Themes
Lines: 109-277

ThemeDecl is an enum with two variants, a Reference holding a registry key and an Inline holding an InlineTheme. InlineTheme has a name, an optional display name, token maps and named variants. ThemeTokenMaps keeps every token category as a vector of key and value string pairs, not a hash map, so source order is kept, and it derives Default so an empty set is cheap to make.

THEME_TYPED_AXIS_KEYS is a constant array of seven pairs, each a name and a slice of allowed key names, for typed axes such as typeScale, geometry, elevation, surface, diagram, scene and motion. THEME_TYPED_AXIS_VALUES is a second constant that lists closed sets of allowed values for a few diagram keys. The array lengths are part of the type, so the compiler checks the counts seven and six. These tables let the parser reject a misspelled value at parse time.

## Type aliases and bodies
Lines: 279-402

TypeAlias holds a name, an optional type parameter and kind, a body and a span. TypeBody is an enum describing what an alias can be. The variants are Enum, Struct with a tuple of name, type and required flag, Alias, Entity, Trait, Page, Orbital, Event and Composition, which holds a vector of other TypeBody values. Because TypeBody contains itself inside a Vec, no Box is needed, since a Vec already stores its items on the heap.

EventScopeAst has Internal and External. TypeKind is a tag derived from a TypeBody and is not parsed from source. TypeAnnotation stores a dotted type name, a list of type arguments and a span for the double colon form.

## Orbitals and uses
Lines: 404-650

Orbital is the largest struct here. It has the name, optional annotation, uses, expects declarations, aliases, a primary entity and extra entities, traits, pages, a theme and free body expressions. Then come many fields for the orbital import feature: a reference path, an entity rebind with tags, field and page remaps with the spans of their keys, modifiers, omit and only lists, config overrides, event, role and entity remaps, mounts, extension fields, mock overrides, retyped fields, trait overrides, import listens, alias entity references and OS grants. Rust has no inheritance, so one reference form and one inline form share a single struct, and the doc comments say which fields must be empty in which form.

EntityRebindTags and TraitOverride are small helper structs. UseDecl is a uses line with an alias, a path, a lazy flag and optional config. ExpectedAccess holds the four read, create, update and delete policies and the waivers, and has_any answers whether any was stated by chaining boolean checks. ExpectsDecl wraps an ExpectsKind enum whose variants Identity, Entity, Event, Page, State, Transition and Config each carry the data of one form of an expects declaration.

```mermaid
classDiagram
Orbital --> Entity : entity
Orbital --> Trait : traits
Orbital --> Page : pages
Orbital --> UseDecl : uses
Orbital --> ExpectsDecl : expects
Orbital --> ConfigField : config
```

## Entities and fields
Lines: 652-768

Entity has a name, an annotation, persistence, collection and several header flags: shared, identity and browser. It also holds retired words, a store driver, written-out instances, instances per locale in a BTreeMap, the four access policies, waivers, invariants, indexes, fields and a span. The policies are optional SExpression values that the kernel evaluates later. Persistence is a two-variant enum, Persistent and Runtime.

EntityField carries a name, a type, flags for required, nullable, key, unique and intrinsic, optional description, synonyms and mock text, an optional default and derived expression, an optional update rule and a display field. PayloadOfTarget is a serde enabled enum with a ConfigKnob and a SiblingMember variant, kept as an enum so consumers match on a closed shape and do not parse strings.

## The TypeExpr enum
Lines: 770-900

TypeExpr is the central type grammar. It derives Serialize and Deserialize so that it can be stored and rebuilt. Its variants include Primitive, Named, StringLiteral, Array and Tuple, Map, Object, OpenObject, Union, and the sigil forms BoundEntityRow, EventPayloadOf, NamedEntityRow, FieldRef and ExpectedIdentityRow. They continue with Optional, FieldOf, the relation variants, and a series of config-only variants: Trait, Orbital, Behavior, EntityRef, EventRef, EventAddress, Slot, Pattern, Secret and SExpr, followed by Match.

Several variants hold a Box of TypeExpr, since a type cannot contain itself directly without a pointer. The long doc comments record why each form exists and where it is legal.

## Helper methods and match patterns
Lines: 901-1016

The impl block for TypeExpr has record_fields, which is pub(crate) and returns a reference to the field list of an object type, looking through Optional. peel follows a resolved FieldOf chain recursively and returns a reference to the real type. payload_projection and projection compute a FieldProjection, a type from orbital_core_base, for a named or dotted type.

MatchArm joins a pattern, a type and a span. MatchPattern has Str, Word, Bool, Int and Wildcard. spelling returns the canonical text of a pattern for comparison, and literal_sexpr turns a pattern into an SExpression, so one converter serves both term level and expression level match.

## Traits
Lines: 1018-1152

TraitTypeParam holds a name, a kind and an optional default. RetiredWord records a header word the language no longer accepts, with its span, so lowering can report it. TraitDispatch is a Client, Optimistic or Server enum.

Trait is the declaration node. It holds the type parameters, annotation, linked entity and span, rebindable flag, binding description and synonyms, dispatch, retired words, initial state, states, emits, listens, ticks, config, span, an optional reference and an is_inline_synthetic flag that the formatter uses to restore the inline sugar. The Option reference field turns one struct into either an inline definition or a reference. TraitRefBody and TraitRefData hold the parsed override body and the reference data, and both derive Default, which gives empty lists and None for every field.

## States, transitions and term match
Lines: 1154-1273

State has a name, an optional time bound in milliseconds, transitions and an optional holds proposition. Transition has the event, target, guard, ensures list, effects and a span, plus guard_spans and effect_spans, which hold the L2 source map paths for each expression, and an optional term_match. The comments state that term_match excludes the guard and effects, which the parser enforces.

TermMatch holds a scrutinee, arms and a span. MatchScrutinee is an enum with Entity and Payload variants, each with a field and an optional member. Its impl block provides field and member, which use match with an or pattern to bind the same names in two variants, plus owner_sigil and sigil, which build text with the format macro. TermMatchArm has a pattern and effects.

```mermaid
stateDiagram-v2
[*] --> State
State --> Transition : transitions
Transition --> Guard : guard
Transition --> Effects : effects
Transition --> TermMatch : term_match
```

## Events, listens, ticks and config
Lines: 1275-1449

Emit has an event, an optional scope, a payload of EventField values, and annotations. Listen has an event, optional triggers, guard and per key, payload mapping, payload, annotations, an optional target trait, an input flag, a retired external word, an optional InboundListen and a span. is_routed returns true when triggers is Some. InboundListen and InboundVerifies hold the hook name, the answering event and the header and credential check.

Tick has a name, a TickInterval, guard, effects, applies_to states, background and visible flags and spans. TickInterval is an enum with Millis, Cron and At. ConfigField covers a knob with its type, default, label, description, synonyms, tier, required flag, event references and span. EventField is one payload field with a spread flag for the three dot form.

## Pages and helpers
Lines: 1451-1510

Page has many optional parts: a protocol word and address, a path, annotation, trait names, a view, a primary entity, flags for initial and not-found pages, a reference, an explicit name, an icon, a label, roles, access, indexing, title, description, translation group and image. Several types come from orbital_core_base. Ast is a type alias for Program, the name the compiler facing code uses.

binding_annotation_type is a pub(crate) function that reads the type of a let binding from an SExpression. It uses let-else to require an array, a slice pattern with an or pattern to require a third element that is an object or a string, and then converts that element through serde_json back to a TypeExpr. The question mark on Option makes any mismatch return None.

Across the crate, the parser builds these nodes, the lowering stage reads them, and the formatter and source map tools use the spans and comments. Those modules are defined in other files.
