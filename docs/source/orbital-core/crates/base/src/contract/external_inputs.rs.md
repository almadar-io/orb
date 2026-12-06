## What this file is for
Lines: 1-29
This file lists the declared external inputs of a program: the events that a client outside the program, such as an API caller, an agent acting as the user or an MCP client, may send to a trait. The header says they are authored as a listens entry with an input block and lowered to an input true flag on the trait's own event entry. Hosts gate their input channel with this list and clients build tool lists from it. It mirrors a TypeScript file in the core package.

The imports are EventDefinition, PayloadField, TraitReference and OrbitalSchema from the schema types, and serde's derive traits. ExternalInput is a struct with the orbital name, the trait name, the event key, the payload schema as a Vec of PayloadField, and optional description, synonyms and tier. A serde attribute renames trait_name to trait on the wire, because trait is a keyword in Rust, and the rest uses camelCase. The optional fields are skipped when None.

```mermaid
classDiagram
ExternalInput --> PayloadField : payload schema
ExternalInput --> EventDefinition : built from
```

## Building and finding inputs
Lines: 30-79
external_input_of takes an orbital name, a trait name and an EventDefinition and returns Option<ExternalInput>. It returns None unless the event's input field is Some(true), comparing an Option of bool directly. The doc comment calls it the single constructor every consumer uses. The payload schema is read through as_deref, which turns an optional boxed or owned list into an optional slice, and cloned and unwrap_or_default give an owned Vec, empty when absent.

external_inputs_of loops over every orbital and its traits. A let else with the pattern TraitReference::Inline skips reference-form traits with continue, because only inline traits carry events here. Then it extends the output with the trait's events, flattened because the events list is optional, through filter_map that calls external_input_of. find_external_input builds the whole list and takes the first whose orbital, trait and event all match, using into_iter and find.

```mermaid
flowchart LR
A[external inputs of] --> B[external input of]
C[find external input] --> A
```

## Readable entities
Lines: 80-94
readable_entities_of returns the entity names a call-service provider acting as the caller may read. The comment says each persisted entity that declares who reads it, through a read policy or a read waiver with a reason, counts once, in schema order. An entity that states neither is not offered, and rows stay filtered by the read policy at read time.

It uses inline_entity_defs from the policy module, defined elsewhere, and a flag declares_read built with is_some and is_some_and. A single condition with or skips runtime entities, entities with no read declaration and names already in the list. The comparison with Some of Persistence::Runtime uses an enum, so the compiler checks the variant name. out.contains makes it unique, which is simple and fine for a short list.

## Tests and how the crate uses the file
Lines: 95-230
The tests build a schema from JSON with a persistent Task entity and a trait with three events, one marked as an input with a description and a payload schema. They check that the listed input matches an exact JSON shape, that events without the marker are not inputs, that find needs the orbital, trait and event to match, that readable entities are persisted ones, once, in schema order, with runtime entities skipped, and that only an entity declaring who reads it is readable. The last test includes entities with a read policy, a read waiver, nothing, a write-only waiver and a server-only waiver, and only the first two appear.

The rest of the crate uses these functions as the one list that hosts and clients consult. Which hosts call them is defined elsewhere.
