## What this file is for
Lines: 1-22

This file holds the shapes of the typed questionnaire: what the studio renders and what the user's answer looks like. Its header says each DomainQuestion is one open slot derived deterministically from a call site and its signature. The studio picks a widget from inputType, and the answer flows through answersToMutations into a typed mutation. The code was relocated from the agent package and sits beside the core factory types.

The imports are type-only: EntityField, EntityPersistence, TraitReference, and FactoryConfigTier and FactoryParamValue from the factory types. There is no runtime code in this file.

## The DomainQuestion interface
Lines: 23-125

DomainQuestion has a unique id that keys the answer, the prompt text, an optional reason, the orbital name, an optional capability tag, the inputType, and the mutationTemplate that will receive the answer. Optional fields cover the default value, suggested answers, help text, an itemSchema for lists of objects, an objectSchema for structured objects, the tier, an advanced flag, a weight, a priority, and for entity-field questions fieldCandidates and fieldDescriptions.

The comments separate two kinds of text: help text is a how-to-answer caption, and the reason says why the question is asked, and the two are never the same string. The advanced flag is true for any tier other than domain or policy, and the interface collapses such questions in the interface. The weight and priority drive a confidence score and an ordering of the wizard.

Readonly modifiers on the record and array fields mean that consumers cannot change those collections through this type.

```mermaid
classDiagram
class DomainQuestion
class DomainQuestionInputType
class FactoryCallPlanMutationTemplate
DomainQuestion --> DomainQuestionInputType : inputType
DomainQuestion --> FactoryCallPlanMutationTemplate : mutationTemplate
```

## Input types and templates
Lines: 126-176

DomainQuestionInputType is a union of twelve string literals: text, number, boolean, enum, persistence, capability, multiselect, tagList, fieldList, urlPath, listOfObjects and objectForm. Trailing comments say what each structured one carries. The derivation in the generate file reads structural metadata on top of the type tag so a list of structs can have a per-element form instead of a JSON text area.

FactoryCallPlanMutationTemplate is a discriminated union with one variant for each mutation kind the questionnaire supports: entity name, entity fields, persistence, collection, page path, trait override config, add and remove extra trait, set-rule and remove-rule. A template carries the pieces known when the question is generated, such as the orbital name, and the answer supplies the rest. A discriminated union lets a switch on kind narrow to the matching variant.

## Answers
Lines: 177-205

DomainQuestionAnswer is a union of a string, an EntityPersistence, a readonly array of EntityField, a TraitReference, a FactoryParamValue, or null. Null means the answer was skipped. DomainQuestionAnswers is a readonly record keyed by question id; the comment says a skipped question may be omitted or carry null, and both behave the same.

The last line re-exports FactoryParamValue with export type so consumers need no separate import path.

The generate file produces DomainQuestion values, the reducer file consumes the answers and templates, and the questions index re-exports these types. The studio is the renderer.
