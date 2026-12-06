## What this file is for
Lines: 1-23

This is the index of the factory folder in the TypeScript core package. It has no logic of its own. It re-exports the public surface of the folder's modules so other code imports from one place. Types and values are exported separately with export type and export, so type-only names are erased when compiled.

The first block, from the types file, exports the factory signature types: FactoryConfigParam, FactoryConfigTier, the entity, event, trait and page signature shapes, FactorySignature, FactoryExposure, FactoryProvenance, FactorySignatureCatalog, FactoryCallSite and its params, FactoryParamValue, and JSON schema types. These describe what a factory looks like to callers. The file with the actual definitions is defined elsewhere.

The next lines export the function rehydrateKnobDefs from the knob-defs file.

```mermaid
flowchart LR
A[factory index] --> B[types]
A --> C[knob-defs]
A --> D[questions]
A --> E[mutate]
A --> F[params-schema]
```

## Questions, overlays and mutation
Lines: 23-57

The questions folder contributes the types DomainQuestion, DomainQuestionAnswer, DomainQuestionAnswers, DomainQuestionInputType and FactoryCallPlanMutationTemplate, and the functions deriveInputType, factoryCallPlanOrbitalName, generateQuestions, humanizeKey, answerToMutations and answersToMutations. These turn a factory's signature into questions for a user and answers into plan edits.

The overlays file contributes types for presentation, trait and rule overlays, and ownership entries. The mutate file contributes the reducer applyFactoryCallPlanMutation and the types FactoryCallPlanMutation, FactoryCallPlanState and OrbitalCallInput.

## Parameter schema
Lines: 58-63

The params-schema file contributes ENTITY_FIELD_SCHEMA, signatureToParamsSchema and assertNoUnsatisfiableEnum. These build a JSON schema for a factory's parameters and check it for enums with no possible value.

Outside code, such as the studio and agent tools that fill in factory call plans, imports from this index. Their definitions are in the sibling files.
