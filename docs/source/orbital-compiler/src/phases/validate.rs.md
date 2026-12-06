## What this file is for
Lines: 1-12
This is the structural validation phase of the compiler. It checks a parsed and resolved schema for basic correctness: names present, references that point at something that exists, no duplicate definitions and a sane state machine. It is the light check that runs inside compile_schema_with_path. The deeper rules live in the separate validation module, which this file only calls for a path helper.

The imports bring in schema types from the base crate, the HashSet collection and thiserror's Error derive.

## The error type and its constructors
Lines: 13-70
ValidationError is an enum with five struct-like variants for a schema error, a missing field, an invalid reference, a duplicate definition and a state machine error, plus a Multiple variant that holds a Vec of the same enum. Each variant has an error attribute with a message template. A recursive enum like this works because Vec stores its items on the heap, so the type has a finite size.

The impl block has small private constructor functions. They take generic arguments of the type impl Into of String, so a caller can pass a string slice, a String or a reference to one, and the function converts it. This keeps call sites short.

## The validation context
Lines: 71-119
ValidationContext is a private struct that collects errors and two HashSets of known entity names and trait names. Collecting errors in a list instead of returning at the first one lets a schema report all its problems together. into_result consumes self, which is why it takes it by value. It returns Ok for no errors, the single error itself for one, and the Multiple variant for several.

validate_schema is the public entry. It makes a context, checks schema-level fields, runs a first pass that collects names, then validates every orbital by index in a second pass. The two passes matter because a reference may point at a declaration that appears later in the file.

```mermaid
flowchart LR
A[validate_schema] --> B[validate_schema_fields]
A --> C[collect_names]
A --> D[validate_orbital]
D --> E[into_result]
```

## Collecting names
Lines: 120-212
validate_schema_fields requires a non-empty name and, when a version is present, forbids an empty one. collect_names has three passes. The first adds each inline entity name and flags duplicates, using the fact that HashSet::insert returns false for an existing value, and adds auxiliary entities without flagging duplicates because the inline phase already dedups them. The second adds inline trait names and flags duplicates.

The third pass adds names from expects declarations. The long comment explains why it must come last. The set is used both for resolution and for uniqueness, so seeding expectations early made a real declaration look like a duplicate, depending only on orbital order. The match on ExpectDeclaration handles Entity and Identity with a name, and ignores the rest. A test named after the earlier bug covers this.

## Orbitals, entities, traits and state machines
Lines: 213-406
validate_orbital builds a path like orbitals[0] for error messages, requires a name, returns early for a spec orbital, validates an inline entity, requires at least one trait and validates trait references and inline pages. validate_entity checks the entity name, duplicate field names and that relation targets exist in the entity name set.

validate_trait_reference matches on the TraitReference enum. An Inline trait is validated directly. A Reference has its referenced name and linked entity checked against the name sets, with Option::or choosing the reference before the name. validate_trait checks the name, the linked entity and the state machine.

validate_state_machine requires at least one state, using an early return, and collects state names into a HashSet of borrowed str slices. It flags duplicate states, more than one initial state, transitions whose from or to states are unknown, and tick appliesTo names that are not declared states.

```mermaid
stateDiagram-v2
[*] --> HasStates : at least one state
HasStates --> NamesChecked : duplicates and initial
NamesChecked --> TransitionsChecked : from and to
TransitionsChecked --> TicksChecked : appliesTo
TicksChecked --> [*]
```

## Modal rules and pages
Lines: 407-565
is_modal_render_effect and is_modal_clear_effect inspect an SExpression effect. They look for a render-ui operator whose slot is modal or drawer, and they decide by whether the content argument is null. The chain of nested if-let statements mirrors the optional lookups of operator and arguments.

validate_modal_transitions finds every state that some transition enters while opening a modal, then requires that a transition from that state clears the modal. It does not require an event name, so renamed CLOSE events still pass. The error message tells the author what to add. validate_transition_from accepts a star as a wildcard for any state, and handles both variants of StringOrArray.

validate_page requires a name, requires a path only for a route page, and checks the trait names and the primary entity of the page against the name sets.

## Tests and use
Lines: 566-1062
The tests build large literal schemas, entities, orbitals and traits by hand, which explains the many None fields. They check the expects ordering bug in both orbital orders, that two real declarations are still duplicates, minimal schema validation, modal detection and the missing close transition error, CANCEL as an accepted exit, tick state names, route and protocol pages, and spec orbitals.

The phases module re-exports validate_schema, and renames ValidationError to SchemaValidationError, as a variant of CompilerError. compile_schema_with_path calls it after resolving, unless validation is skipped.
