## What this file is for
Lines: 1-50

This module builds an app's dependency graph from what its program records. The header says it starts from each orbital's uses imports, then follows every behavior they reach through that behavior's own imports, and places each in a layer. It imports zod for a runtime schema and the OrbitalSchema type.

BehaviorTier is a union of std, io and unknown, saying which package owns a behavior: the public substrate, its realization, or neither registry. DependencyLayer adds primitive, a std UI primitive created by a registry pattern factory. BehaviorImport is an interface with the alias, the source path, the resolved behavior name, the tier and a readonly array of trait names and refs. DependencyGraph holds two records: for each orbital the names of its direct imports, and for each reached behavior its layer and imports.

DependencyGraphSchema is a zod object that mirrors DependencyGraph. It ends with satisfies z.ZodType of DependencyGraph, which makes the compiler check that the schema produces the declared type without changing the schema's own type.

DependencyGraphDeps is an interface of three function-typed fields: tierOf, orbOf and patternOf. This is dependency injection by an interface of functions, so the graph code does not read the installed behaviors itself.

```mermaid
classDiagram
class DependencyGraph
class BehaviorImport
class DependencyGraphDeps
DependencyGraph --> DependencyLayer : layer
BehaviorImport --> BehaviorTier : tier
DependencyGraphDeps --> BehaviorTier : tierOf
```

## Reading imports
Lines: 51-69

importsOf takes a schema and a tierOf function and returns an array of BehaviorImport. It uses flatMap over the orbitals and map over each orbital's uses. The behavior name is the part of the from path after the last slash, which the comment says is the compiler's loader rule. The prefix is the alias followed by the text traits and a dot. The traits are found by flatMap over the orbital's traits: an object trait with a ref that starts with the prefix gives one entry, whose name is its name or the ref with the prefix removed, and any other trait gives an empty array. Returning an empty array from a flatMap callback is the idiom for filtering and mapping at once.

## Walking the graph
Lines: 70-90

dependencyGraphOf first defines a local arrow function, unique, that turns a schema's imports into a list of distinct behavior names through a Set. It builds the orbitals record with Object.fromEntries, giving each orbital a one-orbital copy of the schema. Then it fills the behaviors record with a breadth-first walk. The queue starts with every direct import. Each step takes the first name with shift, skips it when undefined or already recorded, asks deps.orbOf for the behavior's program, collects that program's unique imports, and records the layer. A behavior that is the factory of a UI pattern is primitive, otherwise the layer is its tier. The new imports are pushed back onto the queue.

Tracking visited names in the record means every behavior is read once even when many orbitals reach it and even if imports form a cycle.

```mermaid
flowchart LR
A[importsOf] --> B[dependencyGraphOf]
C[DependencyGraphDeps] --> B
B --> D[DependencyGraph]
```

## How the crate uses it
Lines: 90-90

The graph is plain data, checkable with DependencyGraphSchema, so other tools can show or verify what an app depends on and which layer each dependency sits in. Which callers provide the three functions is defined elsewhere.
