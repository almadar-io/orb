## What this file is for
Lines: 1-34
This file treats behaviors as first-class values. A trait value names a trait of an installed behavior package and carries the call-site overrides of the trait reference form. An orbital value names an orbital and carries the orbital import body. The header gives their literal spellings, such as std/std-kanban.traits.KanbanBoard, and says orbital-core's schema::behavior_value is the Rust twin of this file. It lives in the types folder of the TypeScript shell's core package.

The imports bring in zod, schemas and types from the trait, orbital, field, entity, domain and state-machine modules, and a few type-only imports. TraitOverrides is the utility type Pick applied to TraitReference, keeping six keys. TraitValue intersects those overrides with a readonly behavior specifier and a trait name.

## Literal parsing and formatting
Lines: 36-98
Three constants hold the segments and patterns: the traits and orbitals separators, a PASCAL regular expression for names, and SPECIFIER, a regular expression for a behavior specifier in one of three spellings. splitLiteral looks for the last occurrence of a separator, takes the text before it as the behavior and the text after it as the name, and returns undefined unless both patterns match.

parseTraitValueLiteral and parseOrbitalValueLiteral build a value or return undefined. parseBehaviorValueLiteral tries one and falls back to the other with the nullish coalescing operator. The three format functions are the inverse and drop overrides, which have no literal form. They take Pick of the value type, so they accept any value carrying those two fields.

TraitOverridesSchema picks six keys from the trait reference object schema and calls strict, which rejects unknown keys. TraitValueSchema extends it with the behavior and trait fields checked by the regular expressions.

```mermaid
flowchart LR
A[Literal string] --> B[splitLiteral]
B --> C[TraitValue]
B --> D[OrbitalValue]
C --> E[format literal]
D --> E
```

## Orbital values and applying overrides
Lines: 100-244
OrbitalOverrides is built with Omit from OrbitalRefObject, removing four keys, and intersected with readonly members: a name, app-level knobs, config, per-trait overrides, uses and siblings. OrbitalValue adds the behavior and orbital names. BehaviorValue is the union of TraitValue and OrbitalValue. OrbitalValueUseSchema and OrbitalValueSiblingSchema are strict zod objects with types derived by z.infer, and OrbitalOverridesSchema, OrbitalValueSchema and BehaviorValueSchema compose them with omit, extend and strict.

Mutable is a mapped type that strips readonly, written with a minus sign before the modifier. mergeTraitOverrides copies the base and then merges config, events and fields key by key, while listens, emitsScope and linkedEntity replace. applyTraitOverrides is pure and returns a new value with the identity fields kept.

mergeFieldsByName replaces a field with the same name or appends a new one. applyOrbitalOverrides follows the merge table in its comment: maps merge with the later value winning, traits merge per trait, extend and retype merge by field name, and everything else replaces. For uses it builds a Map keyed by alias, and for siblings a Map keyed by name, merging config on a collision. applyBehaviorOverrides picks the orbital or trait path using a shape check and validates the overrides with the matching schema, so bad input throws a zod error.

```mermaid
flowchart LR
A[applyBehaviorOverrides] --> B[applyTraitOverrides]
A --> C[applyOrbitalOverrides]
B --> D[mergeTraitOverrides]
C --> D
C --> E[mergeFieldsByName]
```

## Guards and behavior references
Lines: 246-295
isTraitValue and isOrbitalValue are type predicates over RuntimeValue. They exclude null, non-objects and arrays, test for the two key names with the in operator, and check each string against the patterns. behaviorRef builds a bare reference object and throws an Error when the specifier does not match. isBehaviorRefValue uses safeParse on the schema and reads success. The internal isOrbitalValueShape tells the two value kinds apart by whether the key orbital exists.

EXPOSURES is a constant tuple ended with as const satisfies readonly FactoryExposure[]. CatalogScopeSchema describes a behavior catalog scope, and BehaviorRefSchema a bare specifier.

## Catalog, description and mounted types
Lines: 297-449
CatalogEntrySchema describes one behavior in the catalog: its specifier, package, topic, level, optional exposure and pattern, description, capabilities, optional traits, a value, embedding vectors and a model name. TraitKnob, TraitEvents, TraitMachine, TraitSource and TraitDescription are TypeScript types, each paired with a schema annotated with z.ZodType of that type. For two of them the annotation has a second parameter naming the input type, which lets a schema with defaults or transforms still match the declared output type. TraitDescription is what behavior describe returns for a trait value.

MountedTransition, MountedState, MountedListen, MountedTrait, MountedWire and MountedOrbital are plain types describing a mounted orbital's trait tree for a view, with depth, parent, states, transitions, emits, listens and running instances. DescribeTargetSchema is a union of the two value schemas and BehaviorRefSchema.

```mermaid
classDiagram
TraitDescription --> TraitValue : value
TraitDescription --> TraitKnob : knobs
TraitDescription --> TraitEvents : events
TraitDescription --> TraitMachine : machine
TraitDescription --> TraitSource : source
```

## Knob fields, descriptions and use in the crate
Lines: 451-545
KnobField is a recursive interface describing a knob as a payload field, with nested properties. Its schema is wrapped in z.lazy so it can refer to itself. OrbitalDescriptionSchema describes one orbital of a described behavior: its value, declared config, knobs, an optional entity, borrowed entities, expectations, traits with rebindable flags and capabilities, pages and forwarded events. BehaviorDescriptionSchema wraps the orbitals with imports and an optional header holding theme and locales. Both types come from z.infer.

EvaluatedProgram is a readonly interface with the written program's specifier, its traits and a behavior reference. ProgramValidationIssue is a type alias and not an interface, and the comment explains why: a type alias is an EventPayload member, while an interface lacks the index signature. The rest of the crate and the orb behavior operators use these types, and the Rust schema module named in the header carries the twin definitions. Those are defined elsewhere.
