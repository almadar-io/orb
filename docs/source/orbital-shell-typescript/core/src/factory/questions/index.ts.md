## What this file is for
Lines: 1-9

This is the index of the questions folder in the TypeScript core package. It has no logic. Its header says it is the typed questionnaire surface: it derives open questions from a call site plan and a factory signature catalog, and reduces answers back into typed mutations. It adds that the code was relocated from the agent package's analysis folder, because the functions are pure transforms over core's factory types and belong beside them.

## Re-exports
Lines: 10-20

The first block uses export type to pass through DomainQuestion, DomainQuestionAnswer, DomainQuestionAnswers, DomainQuestionInputType, FactoryCallPlanMutationTemplate and FactoryParamValue from the sibling types file. A type-only export is erased when compiled, so it adds nothing to the output.

The second block exports the functions deriveInputType, factoryCallPlanOrbitalName, generateQuestions and humanizeKey from the generate file. The third exports answerToMutations and answersToMutations from the reducer file.

```mermaid
flowchart LR
A[questions index] --> B[types]
A --> C[generate]
A --> D[reducer]
```

The factory index re-exports these names once more, so a consumer can import everything from the factory folder. The studio that renders the questions uses them. The definitions live in the three sibling files.
