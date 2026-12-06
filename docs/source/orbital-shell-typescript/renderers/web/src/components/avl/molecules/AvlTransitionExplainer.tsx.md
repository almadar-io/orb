## What this file is for
Lines: 1-27

This file defines AvlTransitionExplainer, which its header calls the render-ui face of AvlTransitionDetail. It explains one transition: from, event, to, the guard that must hold and each effect in order, with optional author notes. Playing a transition is a host capability that stays on AvlTransitionDetail. The file sits in the avl molecules folder of the web renderer.

The imports are React, the A11yProps and SExpr types from the core package, Box and domPassthrough from the renderer core, the AvlTransitionDetail sibling, the SerializedEffect and TraitTransitionInfo types from avl-schema-parser and the AvlAnnotations type. All types are imported with the type keyword.

ExplainedTransition describes a transition as data from a .lolo program hands it over: from, to, event, an optional guard that is omitted when there is none, a list of effects and an index. The optional guard is a plain optional field, in contrast to the detail component which expects null.

## The props
Lines: 28-48

AvlTransitionExplainerProps extends A11yProps and carries a capabilities tag in its doc comment. Fields are orbitalName, traitName, the transition with a JSON example, optional annotations with an example and a className. The names differ from those of the detail component, which uses orbital and trait.

## The component
Lines: 50-60

The component destructures the named props and collects the rest. It builds a TraitTransitionInfo by spreading the transition and setting guard to the transition's guard or null, using the nullish operator. That is the adapter between the two shapes: object spread copies fields and the later key overrides the guard.

It returns a Box with the DOM safe rest passed through domPassthrough and the className, which contains an AvlTransitionDetail with orbital, trait, transition and annotations. No schema, scene, playback or step event is passed, so the output is the static explanation. The last line sets displayName.

```mermaid
flowchart LR
A[ExplainedTransition] --> B[Add null guard]
B --> C[AvlTransitionDetail]
D[domPassthrough] --> E[Box]
E --> C
```

## How the crate uses it
Lines: 59-59

The file exports ExplainedTransition, the props type and the component. Which renderer registry exposes it for render-ui is defined elsewhere.
