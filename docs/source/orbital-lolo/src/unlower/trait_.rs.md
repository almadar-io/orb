## What this file is for
Lines: 1-93

This file turns lowered trait definitions and trait references back into trait nodes of the lolo syntax tree. It is one of four helper modules of the unlower module in orbital-lolo. The orbital.rs file calls trait_reference for each trait of an orbital, and mod.rs calls trait_definition and transition_print_order to print a single trait.

The imports bring the surface AST types from crate::ast and the lowered IR types from orbital_core_base::schema, along with the helpers config_fields, event_fields and spread_event_fields from the types sibling module, and the HashMap and HashSet collections.

scope_name turns an EventScope enum into the words internal or external with a match. empty_trait builds a Trait with every field empty, so each caller sets only what it needs. sorted_pairs copies an ordered map into a sorted Vec. cross_listen converts a ListenDefinition into a Listen node: it sorts the payload mapping by key, because a map has no source order, and joins the event name with its source using join_event_address from core. unlower_dispatch is a one-to-one match from the IR's DispatchMode to the AST's TraitDispatch. EventAlias is a struct visible only to the parent module and its children, written pub(super), which records an event, a payload type and an optional description that must print as an orbital-level alias.

```mermaid
flowchart LR
A[TraitReference] --> B[trait_reference]
B --> C[trait_definition]
B --> D[empty_trait]
C --> E[Trait and aliases]
```

## Trait references
Lines: 94-149

trait_reference takes a TraitReference and returns a Result of a pair: the Trait and a list of event aliases. An Inline reference holds a full definition, so it calls trait_definition. A Reference variant is a declaration that points at another trait. The match arm destructures many fields and ignores the rest with two dots.

The reference path and the name must both exist, so the code uses ok_or_else on each Option to turn None into an UnlowerError with a message. It then fills the new trait with the linked entity, the dispatch mode and the listens. Type arguments are an ordered map, so the function sorts them, flattens the keys and values into one list of strings, takes the first as the type name with an iterator's next, and collects the rest as the arguments. Finally it records a TraitRefData with the reference, sorted events and fields, converted config knobs and the emit scope. A reference trait has no aliases, so it returns an empty Vec.

## Emits and ticks
Lines: 150-236

emit_of converts an EmitDefinition. Its second parameter is a reference to an Option of an Option of a String, the description recorded on the event definition itself. A match on the pair of descriptions decides whether the emit's description differs and so needs an alias; a guard with an if checks the inner option. The function sets empty_payload when the schema is present but empty and there is no spread. An alias is needed when the payload names an entity, the description differs, or the payload is empty. The alias payload is the entity as a Named type or an Object built from the event fields, and a missing schema in that case is an error. When no alias exists the payload is written inline through spread_event_fields. The function returns the Emit and an optional EventAlias, the way a tuple lets one function return two results.

tick_of converts a TickDefinition. A match on the pair of interval and at picks At, Millis or Cron, and a tick with neither is an error. The number is cast to u64 with as. single_from returns the one from state of a transition and refuses the multi-state form, because lowering never produces it.

## Declaration order of states
Lines: 237-301

The lowerer sorts the initial state first and emits transitions in declaration order, so unlowering has to pick an order of states that reproduces the IR. declaration_order finds the initial state, then builds a HashMap from a state name to the index of the first transition that leaves it, using the entry API with or_insert. The remaining states are collected into a Vec of references. The function walks them and inserts the initial state before the first state whose group index is later, tracking a flag called placed. If the initial state was never placed, it goes last. It also returns an initial_state value only when the initial state is not already first, since then it must be written out as initial.

state_transitions returns the IR indexes of the transitions that start at a given state, with an early return through the question mark on errors. transition_print_order concatenates those lists in the order declaration_order gives. The caller in mod.rs compares this order with the printed line ranges, so the two have to agree.

```mermaid
stateDiagram-v2
[*] --> FindInitial
FindInitial --> GroupByFrom : group index per state
GroupByFrom --> PlaceInitial : walk other states
PlaceInitial --> Order : initial before later group
Order --> [*]
```

## Building a trait definition
Lines: 302-472

trait_definition builds the full Trait. It sets the linked entity, rebindable flag, dispatch and type parameters. It gets the declaration order and the initial state, then, for each state in order, finds the state definition with find and ok_or_else, builds each of its transitions from the IR, and pushes a State with its time bound and holds. A format string with braces around name inserts the state name into an error message.

Next come the emits. The function slices the optional Vec with as_deref and map, falling back to an empty slice. If any state has a time bound, the lowerer added a standard timeout emit, so a matching emit is skipped by comparing event, tier, description, payload and scope. Each remaining emit goes through emit_of, and the aliases are collected with extend, which accepts an Option because an Option is an iterator of zero or one items. The trait's own listens come from cross_listen.

The long loop over state machine events decides which events need an explicit listen entry or an alias. It computes whether the payload differs from the emit's payload, whether annotations differ, and whether the event is only an alias. It pushes an alias for an event used in transitions that has a payload and nothing else, and pushes a Listen with input, inbound and payload data for an event that is listened to, is input, has an inbound declaration, has no other source, or differs. A final loop adds ticks, skipping those with afterEntryMs, since a state's for clause already writes them, and the config knobs. The function returns the trait and the alias list.
