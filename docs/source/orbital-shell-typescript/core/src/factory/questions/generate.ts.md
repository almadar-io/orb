## What this file is for
Lines: 1-67

This module holds generateQuestions, which turns a durable factory call plan into a list of open questions for a user. Its header says it is deterministic and makes no LLM call. It walks each call site in the plan against the matching signature in the catalog and emits one question per advertised knob the user has not already filled. There are two families, both derived from source: config-key questions, one for each overridable config knob that came from the config block of a lolo file, and capability-driven questions, one for each capability tag not already covered by a rule.

The imports are type-only: the factory types FactoryCallSite, FactoryConfigParam, FactoryParamValue, FactorySignature, FactorySignatureEntityField and FactoryTraitSignature, the RuleOverlay type, EntityField, and the question types DomainQuestion and DomainQuestionInputType from the sibling types file.

generateQuestions takes a readonly array of call sites, a readonly array of signatures, an optional rule overlay, and an optional user prompt that is unused and starts with an underscore. It builds the set of rule capabilities, then loops over the plan. For each call it finds the signature, skips the call when there is none, and appends the results of three helpers with push and spread: config-key questions, entity-field questions and capability questions.

```mermaid
flowchart LR
A[generateQuestions] --> B[configKeyQuestions]
A --> C[entityFieldQuestions]
A --> D[capabilityQuestions]
A --> E[findSignature]
```

## Config-key questions
Lines: 68-209

Two Sets name what is left out. TIER_D_NAMED_PRIMITIVES lists knob names such as layoutMode and contentTrait, and TIER_D_TYPES lists the types trait, slot, pattern and event. configKeyQuestions loops over each trait and each overridable knob, skipping a knob whose tier is internal, whose type is in the second set, or whose key is in the first.

buildConfigKeyQuestion makes one DomainQuestion. The prompt is the knob's label, or a humanized version of its key. A call-site override, found by callSiteOverrideValue, takes precedence over the author's default. The authored description becomes helpText, and a synthetic reason is only set when there is no description. The question gets an id built from the orbital, trait and key, an input type from deriveInputType, and a mutation template of kind set-trait-override-config. Optional fields are added by if statements so absent values never appear as undefined: default value, suggested answers from enumValues, item and object schemas, the tier, an advanced flag, and a weight and priority.

tierWeight is a switch that returns three for domain and policy, two for infra, zero for internal and one for everything else. isPrimaryTier is true only for domain and policy. callSiteOverrideValue reads the call's traitOverrides and uses hasOwnProperty so only a key that is really present counts.

## Input types and prompts
Lines: 210-293

deriveInputType picks a widget from the knob's type and structure. A list type with item properties gives listOfObjects, with enum values gives multiselect and otherwise tagList. A Map type or an object with properties gives objectForm. Numbers, booleans and enums map to their own widgets, a string with enum values becomes enum and anything else becomes text. The function returns a DomainQuestionInputType, a union of string literals defined in the sibling types file.

humanizeKey turns a camel case or kebab case key into a readable prompt. It uses chained regular expression replacements to split words, filters empty parts and capitalizes each, leaving all-caps runs alone. stringifyDefault writes a default for a reason string: JSON text for strings, a plain value for numbers and booleans, a count for arrays and the word object otherwise.

## Entity-field questions
Lines: 294-439

entityFieldQuestions emits one multiselect question per call site that has an entity. The comment explains the data flow: the selected field names go through the user interface's lookup, then answersToMutations produces a set-orbital-entity-fields mutation, applied by a translator defined elsewhere. The suggested answers and default value are the field names, fieldCandidates maps names to EntityField values, and fieldDescriptions maps names to descriptions, added only when there are any.

signatureFieldToEntityField maps a signature field to an EntityField without unsafe casts. The base object is declared with as const. A switch on the type returns the right variant: scalar and semantic string domains pass through, an enum without values or a relation without relation data falls back to string, and node and event keep their tag. The default branch assigns the type to a variable of type never. That is an exhaustiveness check: if a new type is added and not handled, the assignment stops compiling.

```mermaid
flowchart LR
A[FactorySignatureEntityField] --> B[signatureFieldToEntityField]
B --> C[EntityField]
A --> D[never check]
```

## Capability questions and helpers
Lines: 440-537

capabilityQuestions emits one yes or no question per unique capability not covered by the rule overlay. A seen Set avoids repeats across traits, and a capability whose name matches a policy-tier knob on the same trait is skipped, because that knob already offers a direct toggle. Each question is boolean, has a plain prompt made by capabilityPrompt and help text from capabilityHelp, a set-rule mutation template scoped to the entity, and a weight of three, since capabilities encode governance decisions.

findSignature uses Array.find on the organism and orbital. collectRuleCapabilities gathers the capabilities of the overlay's rules into a Set. factoryCallPlanOrbitalName returns the call's orbitalName or falls back to its orbital.

The questions index re-exports deriveInputType, factoryCallPlanOrbitalName, generateQuestions and humanizeKey, and the factory index re-exports them again. The studio uses the questions, and the reducer in the mutate file applies the mutations their templates describe.
