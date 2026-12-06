## What this file is for
Lines: 1-92
This file collects the parse-time correctness checks that the lowering stage of orbital-lolo runs over a lolo program. Lowering turns the parsed tree into the core orbital schema, and these checks catch mistakes while the author is still in the file instead of waiting for the compiler's validator. Every check returns a Result whose error is a LowerError variant, so the first problem found stops lowering and is reported.

The file opens with use super::*, which imports the parent lower module's names, and an IndexMap import. The first function, check_shared_entity_has_persistence_mode, enforces an owner ruling: a shared entity must say which persistence mode it wants. It is a plain if on two fields of the borrowed Entity. The second, check_entity_fields_have_setters, makes sure every at-entity field a trait reads is set somewhere by an explicit set effect. It is skipped for a shared entity, because sibling traits may own the setter.

The setter check builds a HashMap of referenced fields and a HashSet of set fields. It walks every state, transition, tick, guard and effect, calling collect_entity_field_refs on each expression. Fields come out sorted so errors are deterministic, and fields marked intrinsic are exempt. The error is wrapped in LowerError At with a span when first_read_span can find where the field was first read.

```mermaid
flowchart LR
A[check_entity_fields_have_setters] --> B[collect_entity_field_refs]
A --> C[first_read_span]
C --> D[node_at]
C --> E[reads_field]
A --> F[LowerError]
```

## Finding the source span of a read
Lines: 94-181
node_at follows a trail such as bracket index or dot name through an SExpression and returns a reference into it. Its signature uses a named lifetime a so the returned reference is tied to the input expression. It loops with strip_prefix, uses the question mark operator on Option, and matches on the SExpression enum to step into arrays and objects.

reads_field checks whether a string node is an at-entity path whose first segment equals the field. A type alias, Spanned, names the pair of an optional expression and its recorded spans. first_read_span defines a closure called earliest that flat-maps over expressions and their spans, keeps the ones whose node reads the field, and picks the minimum by line and column. It then tries every transition of every state, after expand_term_match, and then every tick. A closure is a function value that captures its environment, here the field name.

## Typing set values
Lines: 183-313
check_set_value_types is the L1.4 check: every set of an at-entity field must receive a value whose type fits the field's declared type. It returns early when the trait has no linked entity or the entity is not known. It then builds four lookup maps: payloads of events the trait listens to, payloads of events it emits, config field types, and the linked entity's field types. These maps hold borrowed slices and references, so they are cheap to build and carry lifetimes.

For each transition, term-match sugar is expanded and an optional arm refinement is computed, then check_set_in_expr is called on each effect. The same runs for ticks with the event name TICK. Operator calls are deferred to the compiler because the lolo crate does not embed operator metadata.

## Walking expressions for set calls
Lines: 315-449
check_set_in_expr is a recursive walk over SExpression, an enum with array, object, string, number, bool and null shapes. It has an allow attribute for clippy's too-many-arguments lint, since it threads many lookup maps. A let form with three items records its bound names in a cloned HashSet so a later set of such a name is not mistaken for a string literal. Any array with three or more items whose first item is set and whose target starts with at-entity is cut down to a field name and checked by check_one_set_value. The function then recurses into every array item and object value.

## Checking one value
Lines: 451-645
check_one_set_value first rejects a string literal that is not a member of the field's declared enum, using enum_members_of and the shared predicate enum_value_is_member from orbital_core_base. It then computes the value's type in a match on the SExpression: numbers and booleans are literals, objects are classed as trait, behavior or plain object, arrays and nulls defer. For strings the order is flow refinement, then at-payload, at-config, at-entity, other sigils, a let-bound name, and finally a plain string literal.

The result is an Option of a type name and a value source. A none means defer to the compiler. A record literal against a record slot is checked with record_literal_fits. Otherwise set_value_type_compatible decides, and a union of types accepts a value fitting any member. A mismatch returns SetValueTypeMismatch.

```mermaid
flowchart LR
A[check_set_value_types] --> B[check_set_in_expr]
B --> C[check_one_set_value]
C --> D[enum_members_of]
C --> E[record_slot]
C --> F[type_union_member_strs]
```

## Type helpers and enums
Lines: 647-724
record_slot returns the named record type behind a field, looking through an Optional wrapper and checking the alias table or program types. type_union_member_strs returns the member types of a union field as strings, and enum_members_of returns the declared string members of an enum. These use match on the TypeExpr enum with guards. The long comment on enum_members_of explains a past bug: a union of primitive and struct types was lowered as a union but read here as a vocabulary, so one predicate, is_type_union, now governs both readings.

## Type-level match checks
Lines: 726-900
check_match_types runs per trait and examines every payload field of emits and local listens. check_one_match_field handles a TypeExpr Match: the knob must be a declared config field, each arm goes through check_arm_pattern_reachable, each arm type through check_match_arm_type, and a wildcard arm is required.

check_arm_pattern_reachable takes the seen spellings and the wildcard flag as mutable references so callers can layer more checks. It rejects an arm after the wildcard, a duplicate spelling, and a spelling outside the closed vocabulary. check_match_arm_type limits arm types to a primitive or an array of one. closed_vocabulary_of treats a boolean as the two spellings true and false and defers other types to enum_members_of.

## Tagged unions and arm refinement
Lines: 901-1044
tagged_struct_union_variants returns the variants of a union whose members are all named struct aliases, as pairs of name and field list borrowed from the alias map. union_discriminant_literals checks that every variant has the discriminating member as a single-valued string literal type and that no two variants share a literal. It returns a Result with a String error, which callers wrap.

ArmRefinement is a struct holding the owner sigil, arm spelling, scrutinee, variant and a borrowed field list, so it has a lifetime parameter. term_match_arm_refinements builds one optional refinement per arm using Option chains and let-else, and quietly degrades to none when anything does not resolve, because earlier checks already reported those errors.

## Term-level match
Lines: 1046-1267
check_term_match_types handles a match used as a transition. It builds the same payload maps and calls check_one_term_match for every transition with a term_match. resolve_term_scrutinee_type finds the declared type of an entity or payload scrutinee, returning MatchScrutineeUndeclared errors with detail text. check_one_term_match works out the closed vocabulary, either the discriminant literals for a dotted scrutinee or the field's own vocabulary, runs the shared reachability check per arm, and then applies exhaustiveness: a wildcard is always fine, a closed vocabulary must be fully covered or MatchInexhaustive is returned, and an open type needs a wildcard.

```mermaid
stateDiagram-v2
[*] --> Resolved : resolve_term_scrutinee_type
Resolved --> Vocabulary : closed_vocabulary_of
Vocabulary --> ArmsChecked : check_arm_pattern_reachable
ArmsChecked --> Exhaustive : wildcard or all covered
ArmsChecked --> MatchInexhaustive : missing members
```

## Expression-level match
Lines: 1269-1535
ExprMatchCtx bundles the lookup maps once so the recursive walk does not rebuild them. check_expr_match_types walks every guard, effect, config default and listen guard or mapping hunting for the match array shape. check_expr_matches_in recurses through arrays and objects, and check_one_expr_match validates one occurrence with the same reachability and exhaustiveness rules.

pattern_from_literal_sexpr is the inverse of an encoder in the match pattern type, and uses unreachable! for cases that cannot occur. expr_match_scrutinee_label and resolve_expr_match_vocabulary produce the label and vocabulary, returning none whenever the scrutinee is open. resolve_top_segment is a public-in-crate helper that returns the first path segment and refuses deeper paths, so L1 defers those to L2.

## Cross-orbital listens
Lines: 1537-1656
check_listens_integrity takes the slice of lowered core orbitals and verifies that every listen with a named source trait is backed by an emit of that event on that trait. It indexes emits in a HashMap keyed by the pair of orbital and trait names, a tuple key. Reference traits and imported orbitals are tracked in HashSets because their emits only exist after inline, and sources outside the file are skipped. The listen source is an enum with Trait, Orbital and Any variants, matched with destructuring patterns. A failure returns ListenSourceUnresolved.

## Button actions and embedding
Lines: 1658-1800
collect_render_ui_button_actions finds the pattern argument of a render-ui effect, and collect_button_actions_recursive walks it, collecting strings stored under keys that the patterns registry marks as event carriers, obtained through event_prop_names. The comment stresses the contract is read from the registry, not from a hardcoded name list.

embeds_transitively performs a depth-first search with an explicit stack and a seen set, answering whether a host embeds a child directly or through other traits. check_button_transitions begins here by indexing transitions, reference traits and embed children per trait.

## Button transition reachability
Lines: 1801-1907
The rest of check_button_transitions indexes each trait's listens as triples, then scans each inline trait for button actions. If a sibling inline trait handles the action but neither embeds the source nor declares a listen for it, the click would never arrive, so ButtonTransitionUnreachable is returned. Reference traits are skipped as targets. A comment block afterwards records that a navigate target check was removed from L1 and now lives in the compiler. The last statement discards found_target with let underscore, to show it is unused on purpose.

## Emit payload literals
Lines: 1917-2154
check_emit_payload_literals is the L1.3 check that a literal emit payload fits the declared emits block. It zips orbitals with their entity name sets, builds an event to schema map per trait, and defines a closure trait_emits_walk over effects. check_emit_literal_recursive finds emit calls and calls check_one_emit_literal.

check_one_emit_literal reports a missing required field, an extra field, or a primitive mismatch, using literal_value_type from orbital_core_eval, program records through record_literal_fits, union members, and point-in-time literals. Computed payloads are skipped. Bindings are left to the compiler.

## Behavior contracts and message keys
Lines: 2156-2436
type_call_site_message_keys gives call-site config knobs the MessageKey type their atom declares, through type_message_key_knobs. It takes a mutable slice of orbitals and the loaded LoloContracts. Pattern matching on slices, as in the let-else with the array pattern alias, traits, member, destructures a split string.

check_behavior_contracts verifies references written as alias dot traits dot member against the behavior contract ladder. It reports UnknownTraitRef, RebindMissingFields for row constraints, ConfigTypeMismatch for clear scalar contradictions, UnknownPageRef, and UnknownOrbitalRef for an orbital level reference. Failures to read contracts are mapped through contract_error. The comment notes that unknown config keys were deliberately left to the validate phase.

## Config wiring and compatibility
Lines: 2438-2536
type_config_wiring gives a wired config entry of the form key colon at-config dot source the declared type of its source knob, looking first at the orbital's own config, then sibling inline traits, then the app config. A missing source returns UndeclaredConfigWiring. It copies each type-related field from the declared knob onto the wiring entry.

config_type_compatible is a lenient comparison of a value's type with a declared type: only clear scalar contradictions return false, and everything else, such as pattern or unknown, is accepted so the check never reports a false positive.

## Tests
Lines: 2538-2802
The cfg(test) modules show how the checks are exercised. The first pins that a recursive struct alias never reads as an enum and that a plain string enum still does. The second lowers a real program using the installed almadar-std package and checks that an unknown orbital member errors while a known one passes. The third checks config_type_compatible directly. The fourth, button_transition_embed_tests, builds JSON traits and runs check_button_transitions, covering unembedded, embedded and transitively embedded hosts. Test code uses the serde_json json macro and from_json_value to build orbitals.

```mermaid
flowchart LR
A[test modules] --> B[enum_members_of]
A --> C[config_type_compatible]
A --> D[check_button_transitions]
A --> E[lower_to_orb]
```

## Program type literal tests
Lines: 2804-3054
emit_program_type_literal_tests lowers small programs through parse_str and lower_to_orb, using format! with doubled braces to build source text. They show that a record literal can fill a program type slot like Viewer, that missing or wrongly typed fields do not, that a local entity shadows a program type, that scalars are refused, and that date, datetime, instant and timestamp slots accept only ISO literals of the right shape. set_program_type_literal_tests repeats the idea for set effects, including a rebindable trait. Each test unwraps the innermost error and matches on the LowerError variant.

## How the crate uses it
Lines: 3056-3064
contract_error is a private helper that turns a registry ContractError, either Ambiguous or Unreadable, into the matching LowerError. The pub(crate) checks in this file are called by the lowering driver in the lower module for each trait or orbital, and by sibling modules in the crate. The driver itself is defined elsewhere.
