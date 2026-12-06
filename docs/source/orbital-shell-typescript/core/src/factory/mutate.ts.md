## What this file is for
Lines: 1-33

This file defines the state and the edit vocabulary for a factory call plan, plus a reducer that applies one edit to a plan. A call plan is the list of per-orbital inputs that the agent emits and the studio edits through forms. The imports are type-only: EntityField, TraitReference, EntityPersistence, RuleOverlay, RuleOverlayEntry and FactoryParamValue.

OrbitalCallInput is an interface for one slot per orbital. It is slim and agent-facing, with the orbital name required and everything else optional: organism, orbital, entityName, entityFields, persistence, collection, pagePaths as a readonly record of page name to path, a traitOverlay record keyed by trait name, and extraTraits. The comment says the studio renders forms over this and a projector turns it into a call site.

## The mutation union
Lines: 34-72

FactoryCallPlanMutation is a discriminated union with a kind tag. There are ten variants: set-orbital-entity-fields, set-orbital-entity-name, set-orbital-persistence, set-orbital-collection, set-orbital-page-path, set-trait-override-config, add-extra-trait, remove-extra-trait, set-rule and remove-rule. Each carries only the payload that changes. A discriminated union lets a switch on the tag narrow the value to the matching variant.

FactoryCallPlanState holds the readonly array of orbital inputs and an optional rule overlay.

```mermaid
classDiagram
class FactoryCallPlanMutation
FactoryCallPlanMutation <|-- set_orbital_entity_name
FactoryCallPlanMutation <|-- set_trait_override_config
FactoryCallPlanMutation <|-- add_extra_trait
FactoryCallPlanMutation <|-- set_rule
```

## The reducer
Lines: 73-162

applyFactoryCallPlanMutation takes a state and a mutation and returns a new state, never changing the input. It is a switch on the mutation kind with no default branch. Because the switch covers every variant, the compiler knows the function is total, and adding a new variant without a case would raise a compile error.

Most cases call patchOrbital with a small arrow function that returns a copy of the orbital with one field replaced through spread syntax. Setting a page path copies the pagePaths record and sets one key, using a computed property name. Setting a trait override config copies the overlay, the trait's entry and its config, and replaces one key. Adding an extra trait returns the orbital unchanged when a trait with the same ref is already present, and otherwise appends. Removing filters by ref.

The rule cases work on the rule overlay. set-rule looks for an existing rule by id, replaces it when found, and appends otherwise. remove-rule filters by id. Both rebuild the overlay with a default of an empty rules list.

## The helper
Lines: 163-175

patchOrbital takes the state, an orbital name and a patch function, and returns a new state whose orbitals array is mapped: the orbital with that name goes through the patch and others are kept. Passing a function as a parameter is a higher-order pattern that lets each case say only what changes.

The factory index re-exports the reducer and these types. The studio and the questions module, which produce mutation templates, use them. Their code is defined elsewhere.
