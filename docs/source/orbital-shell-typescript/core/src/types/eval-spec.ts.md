## What this file is for
Lines: 1-13
This file describes a generator eval as data: the turns a user types, the structural checks each turn's built program must pass, and what the build must adopt. The header says orb eval runs it and that orbital-core's eval_spec module mirrors it. It imports zod, the JsonValue type and the JsonValueSchema.

EvalPattern is an interface carrying a regular expression as data: a pattern string and optional flags. Storing a regex as two strings keeps the spec serializable.

## Predicates
Lines: 15-45
EvalPredicate is a discriminated union on the kind field, with fifteen variants. Each variant has a comment: entity, field, enumValue, roleGated, ownerScoped, feeds, notifies, input, agent, route, rendered, absentText, absentEntity, orbital and knob. A discriminated union gives each variant its own fields, and a switch on kind narrows to the right one. For example, the route variant has a path and the knob variant has a key and a JSON value. The predicates are checked against the built program using the nouns of the request.

## Checks, tiers and the spec
Lines: 47-84
EvalCheck has an id, the turn from which it must hold, the nouns as an EvalPattern, a list of required predicates, and optional frame routes and declines. EVAL_TIERS is a constant tuple of six tier names, with EvalTier derived from it. EvalExpectations lists the tiers the build may take, behaviors it must adopt, orbitals it must declare and whether the built program passes validation. EvalClass is a union of plain, specific and complex.

EvalSpec holds an id, class, optional description, turns, checks, expectations and forbidden sources. Its turns field is typed as a tuple of one string followed by a rest of strings, which means a non-empty array.

```mermaid
classDiagram
EvalSpec --> EvalCheck : checks
EvalSpec --> EvalExpectations : expect
EvalCheck --> EvalPredicate : require
EvalCheck --> EvalPattern : nouns
```

## Schemas and parsing
Lines: 86-165
validPattern tries new RegExp in a try and catch and returns whether it constructed. EvalPatternSchema is strict and refined with that check. EvalPredicateSchema is a z.discriminatedUnion mirroring the type, each variant strict. EvalCheckSchema and EvalSpecSchema follow, with the turns tuple built as z.tuple of one string with rest. superRefine adds a cross-field rule: a check's introducedTurn must be less than the number of turns, and an issue with a path is added to the context otherwise.

parseEvalSpec runs safeParse and, on failure, throws one error joining every issue as path and message, using root when the path is empty. evalPatternMatches builds a RegExp from the data and tests the text.

## How the crate uses it
Lines: 165-165
The orb eval command reads specs through parseEvalSpec, and the Rust eval_spec module is the twin. The evaluation code that checks the predicates is defined elsewhere.
