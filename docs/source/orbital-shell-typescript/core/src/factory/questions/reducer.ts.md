## What this file is for
Lines: 1-28

This module turns the answers a user gave to the questionnaire into typed plan mutations. The header describes answersToMutations: it takes a record of answers and the questions, and returns a list of FactoryCallPlanMutation values. Each question's mutation template matches one variant of the mutation union, and the answer fills in the value. A null or omitted answer produces no mutation.

The imports are type-only: EntityField, EntityPersistence, TraitReference, FactoryParamValue, RuleOverlayEntry, FactoryCallPlanMutation, and from the sibling types file DomainQuestion, DomainQuestionAnswer, DomainQuestionAnswers and FactoryCallPlanMutationTemplate. PERSISTENCE_VALUES is a readonly array of the two persistence modes, persistent and runtime, typed with ReadonlyArray of EntityPersistence.

## Answers to mutations
Lines: 29-47

answersToMutations loops over the questions. It looks up each answer by the question's id, skips the answer when it is undefined or null, and appends the result of answerToMutations with a spread. Returning a list, rather than one mutation, lets a single answer produce none or several mutations.

answerToMutations takes a template, an answer and the question, which is unused and carries an underscore. Its body is a switch on the template's kind.

```mermaid
flowchart LR
A[answers record] --> B[answersToMutations]
C[questions] --> B
B --> D[answerToMutations]
D --> E[FactoryCallPlanMutation list]
```

## One case per template
Lines: 48-147

Each case checks that the answer has the right shape and returns an empty list when it does not, which makes a bad answer a silent no-op instead of an error. For entity name, collection, page path and remove-extra-trait, the answer must be a non-empty string. For entity fields it must pass isEntityFieldArray and be non-empty. For persistence it must pass isPersistence. For a trait override config it must pass isFactoryParamValue, and the new mutation takes the key from the template's configKey. For an extra trait it must pass isTraitReference.

The set-rule case only produces a mutation when the answer is the string yes. It builds a RuleOverlayEntry with an id made from the capability and the entities, a description saying the user accepted it, and the appliesTo list. The remove-rule case needs no answer value and returns a remove-rule mutation with the rule id from the template.

The switch covers every template kind and has no default branch, so the compiler checks that the function returns on every path.

## Type guards
Lines: 148-181

isEntityFieldArray checks that the answer is an array of objects each having string name and type properties, using Array.isArray, typeof and the in operator. isPersistence checks the string against PERSISTENCE_VALUES, cast to a readonly string array so includes accepts a plain string. isFactoryParamValue returns true for strings, numbers, booleans, arrays and objects but not null. isTraitReference requires a non-array object with a string ref.

Each guard has a return type of the form a is T. That is a type predicate: when it returns true, the compiler narrows the answer to T inside the branch, so the cases can pass the answer on without casts.

The questions index re-exports both exported functions, and the studio calls answersToMutations before applying the mutations with the reducer in the mutate file.
