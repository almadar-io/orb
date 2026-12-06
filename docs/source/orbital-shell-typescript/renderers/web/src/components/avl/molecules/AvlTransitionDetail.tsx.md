## What this file is for
Lines: 1-30

This file defines AvlTransitionDetail, which the header calls cosmic level four: one transition shown as circuits. The guard is a board of its own and each effect is a board inside an accordion. When given a played step, the boards show the values of that run, and with a step event the component adds a payload editor and a Step button that asks the host to play the transition. It lives in the avl molecules folder of the web renderer.

The imports come from the core package, which supplies isJsonObject, JsonValueSchema and the types EventEmit, EventPayload, OrbitalSchema and SExpr. They also come from the renderer core UI primitives, an Accordion, a JsonTreeEditor, an EmptyState, the sibling AvlCircuit, AvlEffectChip and AvlExplain, and helpers from avl-theme, avl-schema-parser, avl-play and avl-annotations. Those helpers are defined elsewhere.

## Props
Lines: 31-63

AvlTransitionDetailProps has a doc comment with a capabilities tag. Its fields are the orbital and trait names, then two ways to name the transition: either a ready transition value of type TraitTransitionInfo, or a schema, given as an object or as JSON text, with a transition index. A union type of OrbitalSchema or string allows both. Other fields are the played scene steps, a cursor, annotations, a playback result, a stepEvent of type EventEmit of AvlStepRequest and a className. The EventEmit generic ties the event name to the payload type it carries.

## Resolving the input
Lines: 65-89

EffectHeader is a small typed function component that shows an effect chip, a badge with the type and, if failed, a danger badge.

ResolvedDetailProps is a type made with Omit, removing the five input fields, and an intersection that adds a required transition. This gives the inner component a precise type: after resolution, a transition always exists.

AvlTransitionDetail is the outer component. A useMemo returns a resolved object or null. If a transition was given, it is used as is. If the schema or index is missing, the result is null. Otherwise the schema is parsed from JSON text if needed, parseTraitLevel finds the trait, the transition is found by index and the playback is computed with transitionPlayback for the cursor, which defaults to the last step. If nothing resolves, an EmptyState explains the transition is missing. If something does, the inner TransitionDetailBody renders. The spread of a conditional object adds playback only when it exists, which keeps an undefined key out of the props.

```mermaid
flowchart LR
A[transition prop] --> C[resolved]
B[schema and index] --> C
C --> D[TransitionDetailBody]
```

## The body
Lines: 91-117

TransitionDetailBody holds a payload in state, typed EventPayload and starting as an empty object. It reads the guard, defaulting to null, and the guard run from the playback by optional chaining. The step request is an object of type AvlStepRequest built from the orbital, trait, from state, event and payload.

effectItems is a memo of AccordionItem values. For each effect, an S-expression is built by putting the type first and the arguments after it, using spread in an array. The effect's played run is looked up by index. Each item has an id, a header with the failed flag and the matching note, and as its content an AvlCircuit with the effect's expression and eval trace.

openEffects lists the ids of effects that open by default. It maps each effect to its id or to null when its zone is screen, then filters nulls with a type guard function whose return type is id is string, which narrows the array type to strings.

## The card layout
Lines: 118-199

The rendered Card has a header row with the from state, the event and the to state. The event is wrapped in an AvlExplain popover when an annotation exists. A verdict badge shows when a playback exists: fired in success color, or blocked if the guard failed, or not reached.

When stepEvent is given, a payload editor shows a JsonTreeEditor. Its onChange runs the new value through JsonValueSchema.safeParse, a zod style check that returns a success flag and data, and accepts it only if isJsonObject says it is an object, else it uses an empty object. The Step button is wired with action and actionPayload, which emit the event with the request. If there is no playback yet, a hint says nothing was played.

If there is a guard, a section shows its caption, a pass or fail badge and an AvlCircuit with the trace. If effects exist, a count heading and an Accordion with multiple open items follow. The final line sets displayName for the outer component.

## How the crate uses it
Lines: 199-199

AvlTransitionExplainer in the same folder wraps this component for render-ui. Other users are defined elsewhere.
