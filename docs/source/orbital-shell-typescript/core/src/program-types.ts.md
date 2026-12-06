## What this file is for
Lines: 1-43
This file turns the zod schemas that define the language's program values into the field-definition shape that the Rust side reads. The header says tsup writes the result into a JSON file and that orb reads it to type a field read out of values such as an orbital, a trait, a behavior or the Viewer. Nothing is copied by hand. Each member is its schema's own type, and a schema that cannot be expressed fails the build with its path.

It imports zod and a set of schemas from sibling modules. ProgramTypeField is an interface for one member or type, with a type name and optional required, nullable, additionalProperties, values, items and properties. The last three nest ProgramTypeField again, so the interface is recursive. ProgramTypes is a record of those fields by name.

ProgramTypeError extends Error and builds its message from a path and a reason. Subclassing Error and setting the name field lets callers recognise the failure and see which schema path broke the projection.

## Data schemas and unwrapping
Lines: 44-96
PROGRAM_DATA is a readonly array of schemas that the language holds as an opaque SExpr: expressions, config values, field declarations, page metadata, JSON values, event payloads, trace paths and nested played effects. Membership is tested with includes, so it matches by schema identity, never by name.

sameShape compares two fields by JSON.stringify. literalOf reads a single string out of a literal or a one-option enum. classic checks with instanceof that a value is a classic zod schema and throws a ProgramTypeError otherwise. unwrap loops with a bare for(;;) to peel optional, nullable, default and pipe wrappers, stopping early at a PROGRAM_DATA schema. The instanceof checks narrow the type, so unwrap can be called on each wrapper class.

project calls projectBase and adds nullable true when the original schema accepts null and is not program data.

## Projecting each schema kind
Lines: 98-134
projectBase maps each zod class to a field. Program data becomes SEXPR. A lazy schema is followed by calling its getter, and a trail array of getters detects recursion, throwing when a getter repeats. String, number and boolean map to their names. A string literal becomes a one-value enum, and any other literal type throws.

Arrays recurse into the element, tuples become an object keyed by index, records become an object with items, and objects walk Object.entries of the shape, marking a member required unless its schema is optional. A catchall that is not never becomes additionalProperties. The spread of a conditional empty object adds that key only when needed. Unions go to projectUnion, and anything else throws naming its constructor.

```mermaid
flowchart LR
A[project] --> B[projectBase]
B --> C[unwrap]
B --> D[projectUnion]
B -->|recursion| E[ProgramTypeError]
```

## Unions and tags
Lines: 136-168
projectUnion drops null members, projects the rest and returns the first shape when all are identical. If every member is a single string literal the union becomes an enum. Otherwise taggedBy looks for one key that every object member declares as a distinct literal. When found, the result is a union type whose values are the tag names and whose properties map each name to its variant. If none fits, it throws that the union has no tag to tell its members apart.

The type predicate in the every callback, written n is string, narrows the array from string or undefined to string. That is how the later code can use names without casts. Discriminated unions are the usual way to model variants, and this function recovers that discriminator from the schema.

## The exports
Lines: 170-185
projectProgramType is exported for the build and tests. It starts a projection with an empty trail. buildProgramTypes returns six named entries: BehaviorRef, OrbitalValue, TraitValue, Viewer, MachineRow and PlayedStep.

```mermaid
flowchart LR
A[buildProgramTypes] --> B[projectProgramType]
B --> C[project]
A --> D[6 schemas]
```

## How the crate uses it
Lines: 185-185
The comments name the consumers: the tsup build writes the output to a language JSON file, and orb reads it. The schemas themselves are defined in the types modules this file imports from.
