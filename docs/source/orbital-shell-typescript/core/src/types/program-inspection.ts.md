## What this file is for
Lines: 1-26
This file defines Zod schemas and derived types for program inspection, the record that tells where each piece of a lowered program came from in its source. It imports Zod, JsonValueSchema, the program schema OrbitalSchemaSchema and SourceDeclarationMetadataSchema.

A comment on line 6 sets the coordinate rules: lines and columns are 1-based, columns count Unicode scalar values, the end is exclusive, and length counts the original UTF-8 bytes. ProgramSourceLocationSchema is a z.object with a path, positive integers for line and column, a non-negative length, an end line and column, an exact flag and optional scope end fields. Chained validators like int and positive narrow a number.

ProgramSourceAnchorSchema calls .extend on the location schema. Extending adds fields without repeating the base ones, here a JSON pointer, nullable orbital and trait ids and an origin trait id.

## The inspection record
Lines: 27-50
ProgramInspectionSchema holds the lowered program and the authored program (both OrbitalSchemaSchema), a list of definitions with trait ids and fingerprints, a composition list with a kind enum of trait-declaration or orbital-reference, a sourceMap of anchors, the imports with their authored programs, a lazy list, the path, an optional version, and four literal fields: columnEncoding, lengthEncoding, lineBase and columnBase. Literal fields let a reader of the data check that it uses the expected coordinate conventions.

The last three lines derive ProgramSourceLocation, ProgramSourceAnchor and ProgramInspection with z.infer, so one schema supplies both the validator and the type.

```mermaid
flowchart LR
A[ProgramInspection] --> B[Definitions]
A --> C[Composition]
A --> D[Source map]
D --> E[Source anchor]
E --> F[Source location]
```

The barrel file index.ts re-exports this module with export star. The definitions of OrbitalSchemaSchema and SourceDeclarationMetadataSchema live in schema.ts and trait.ts.

```mermaid
classDiagram
ProgramSourceLocationSchema <|-- ProgramSourceAnchorSchema
ProgramInspectionSchema --> ProgramSourceAnchorSchema : sourceMap
```
