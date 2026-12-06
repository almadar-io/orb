## What this file is for
Lines: 1-12

This is a barrel file: a module that only re-exports names from sibling modules so that other code can import them from one place. It belongs to the avl atoms folder of the web renderer and holds no logic of its own.

The first comment says the shared drawing contract and classification live in lib/avl-theme and that the kinds come from the core and std packages. The first export uses export type, which re-exports only types and is erased at compile time: AvlBaseProps, StateRole and EffectCategory. The next block re-exports values from the same theme module: color tables named STATE_COLORS, EFFECT_CATEGORY_COLORS, OPERATOR_CATEGORY_COLORS and CONNECTION_COLORS, and two functions, getStateRole and effectCategoryOf. The relative path with three dot-dot steps points up out of the atoms folder to the lib folder. FIELD_TYPE_SHAPES is exported from the AvlFieldType file, together with an inline type modifier for FieldTypeShape.

## The tiers of atoms
Lines: 13-38

The rest of the file lists the atom components in four tiers, each introduced by a comment. Tier 1 is structural: AvlOrbital, AvlEntity, AvlTrait, AvlPage and AvlApplication. Tier 2 is behavioral: AvlState, AvlTransition, AvlEvent, AvlGuard and AvlEffect. Tier 3 is data: AvlField, AvlFieldType, AvlBinding and AvlPersistence. Tier 4 is expression: AvlOperator, AvlSExpr, AvlLiteral and AvlBindingRef.

Each line pairs a component with its props type using the form export { Name, type NameProps } from a path. The inline type keyword inside braces marks the props name as type only, so a bundler can drop it. The definitions of all these components are in their own files, not here.

```mermaid
flowchart LR
A[atoms index] --> B[Structural]
A --> C[Behavioral]
A --> D[Data]
A --> E[Expression]
A --> F[avl-theme]
```

## How the crate uses it
Lines: 38-38

Code in the molecules and organisms folders can import any atom and the theme tables from this one file instead of naming each source file. This file only shows the exports; who imports them is defined elsewhere.
