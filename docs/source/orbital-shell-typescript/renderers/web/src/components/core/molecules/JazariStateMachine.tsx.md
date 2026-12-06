## What this file is for
Lines: 1-40

JazariStateMachine is a React molecule in the web renderer of the TypeScript shell. It draws a state machine diagram of a trait, using the AVL state machine component with gear shaped states, and its name refers to the Al-Jazari theme. It can take a whole orbital schema, in which case it uses a trait picked by index, or a single trait.

The imports include LoadingState and ErrorState, AvlStateMachine from the avl molecules folder, a function named traitLevelFromTrait from the lib folder, and types and a type guard from the core package. JazariStateMachineProps extends A11yProps with a className, loading and error props, a schema, a trait, a trait index, optional entity field labels and a direction of ltr or rtl.

```mermaid
classDiagram
JazariStateMachineProps --> OrbitalSchema : schema
JazariStateMachineProps --> Trait : trait
```

## Extracting the data
Lines: 41-60

extractTrait returns the trait prop when given. Otherwise, if the schema has orbitals, it loops over them and picks the trait at the given index from the first orbital that has enough traits. The loop uses a for of statement. A trait reference may be a name or an inline trait, so the code calls isInlineTrait, a type guard from the core package, and returns null for a reference that is not inline, since only an inline trait has its states in hand.

firstEntity reads the first orbital's entity with optional chaining, checks it is an object with fields and a string name, and returns the name and the list of field names, filtered by a type predicate to non empty strings. Both helpers return null when the data is missing, which keeps the later code simple.

## The component
Lines: 61-112

The component destructures its props with defaults for the trait index, the direction and the flags. Three useMemo calls compute the entity, the field list, which prefers the prop, and the trait data. traitLevelFromTrait, defined elsewhere, converts a trait into the level shape the AVL diagram expects, using the entity name.

Three early returns follow. Loading shows LoadingState. An error shows ErrorState, with the message taken from an Error object or converted by String. No states shows a centered muted message. Otherwise it renders AvlStateMachine with the trait data, a gear node shape, the direction, the entity fields and a class name that joins a fixed class with the caller's.

The file sets displayName. The AVL diagram code lives in another folder of the renderer, and this molecule adapts program data to it. Documentation pages and builder views use it to show how a trait behaves.

```mermaid
flowchart LR
A[Schema or trait] --> B[extractTrait]
B --> C[traitLevelFromTrait]
C --> D[AvlStateMachine gear shape]
```
