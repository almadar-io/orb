## What this file is for
Lines: 1-35
This file is the type system for the living orbital schema. The header says an OrbitalSchema can be seen as an attributed graph whose vertices (orbital, entity, trait, state, transition, page, field, event, effect, knob) each carry a natural-language annotation and an embedding vector. The file only holds type definitions and one tiny function. The numeric work lives outside this package, in other implementations.

Every import is a type import. The comment at line 32 explains that the import from the factory folder is erased at build time, so no runtime cycle exists. A type-only import is a TypeScript feature that tells the compiler to drop the import from the emitted JavaScript.

## Annotation and scalar types
Lines: 36-91
AnnotationTier is a string literal union of seven tiers. It is a superset of FactoryConfigTier, and widenTier simply returns its argument: because every factory tier is a member of the wider union, the compiler accepts the identity function as a widening.

SemanticAnnotation is an interface with description, synonyms, label and tier. It bundles text that was scattered across other types. SemanticVector is Float32Array, Probability is number, and GateState is the union open, closed or ambiguous.

## Vertices and edges
Lines: 92-206
VertexType and EdgeType are string unions naming the vertex kinds and the edge kinds such as has_trait, from_state and effect_seq. VertexId is a string alias for a stable structural path.

EffectPayload and KnobPayload are interfaces for the two payloads that have no existing core type. VertexPayload is a union of existing structural types plus those two.

LivingVertex is a generic interface with a type parameter P that extends VertexPayload and defaults to the full union. The bound restricts what P can be. The aliases LivingOrbital through LivingValue fix P to one payload each. LivingEdge has an edge type, source, destination and optional via and seq fields.

```mermaid
classDiagram
LivingVertex --> SemanticAnnotation : annotation
LivingVertex --> VertexPayload : payload
LivingEdge --> VertexId : src
LivingEdge --> VertexId : dst
```

## Evolution, simulation and the schema contract
Lines: 207-304
EvolutionDelta lists added and removed vertex ids and a list of SchemaChange values reused from changeset.ts. LineageEntry records one step of history. EffectResult holds the simulated result, side effects and emitted events.

LivingOrbitalSchema is an interface that works as a contract. It lists orbital management, annotation and embedding maps, embed, compile, validate, similarity search, prediction methods, evolve, compose and repair, wiring methods, effect simulation, gates and lineage with checkout and diff. Methods that return LivingOrbitalSchema allow chaining. No class implements it here, and the header says masar and rabit do. The types are re-exported by the barrel file index.ts.

```mermaid
flowchart LR
A[LivingOrbitalSchema] --> B[embed]
A --> C[compile]
A --> D[evolve]
A --> E[simulateEffect]
```
