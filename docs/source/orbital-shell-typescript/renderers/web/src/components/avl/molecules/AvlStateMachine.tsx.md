## What this file is for
Lines: 1-29

This file defines AvlStateMachine, which the header calls the one state-machine renderer. It draws a trait's states and transitions left to right using the ELK layout engine, takes its colors from theme tokens, and can show an execution position: the active state, the transition that just fired and the states visited. It sits in the avl molecules folder of the web renderer.

The imports include formatSExpr and the types A11yProps and EventEmit from the core package, a logger, UI primitives, hooks for the event bus, translation, media queries and container width, gearTeethPath from a drawing helper, computeTraitLayout and roundedEdgePath from lib/avl-elk-layout, theme values, the TraitLevelData and AvlAnnotations types and two sibling components, AvlEffectChip and AvlExplain. A logger is created with the name almadar:ui:avl:state-machine.

## Props
Lines: 30-67

AvlStateMachineProps extends A11yProps and documents each field. The trait is a TraitLevelData, and its doc gives a long JSON example. The execution fields are activeState, activeTransition and visitedStates. followActive scrolls to keep the active state centered. stateClickEvent and transitionClickEvent are EventEmit typed names that emit UI events with typed payloads. onTransitionClick is a direct callback for React hosts. Other fields are selectedState and pendingSourceState for an editor, nodeShape which is a union of pill and gear, entityFields, direction as ltr or rtl, showHeader and annotations with author notes.

## Metrics helpers
Lines: 68-109

Exported constants hold character widths and sizes, among them MONO_CHAR, BODY_CHAR, PILL_H, MARGIN, MIN_SCALE and MAX_SCALE. Several are exported so AvlOrbitalMachine can reuse them. Transition is a type alias made by indexing: TraitLevelData transitions, then the element type by number. This derives the type from the source type, so the two cannot drift.

effectText returns undefined when an effect has no arguments, otherwise formats the effect type and arguments as an S-expression. guardText returns null when there is no guard, handling both undefined and null. pillWidth sums a base width, extra for a guard glyph, the event text length times the monospace width and room for each effect chip. gearDiameter has a minimum of 96. metricsFor returns an object of type TraitLayoutMetrics with a nodeSize function, a labelSize function, spacing, orthogonal routing and direction. Closures here capture the shape and direction passed in.

```mermaid
flowchart LR
A[Transition] --> B[pillWidth]
B --> C[metricsFor]
D[nodeShape] --> C
C --> E[computeTraitLayout]
```

## Layout and derived state
Lines: 110-195

The component destructures its props and keeps the rest for domPassthrough. It holds state for the layout, a failure flag and an attempt counter, and uses a ref and the container width. traitKey serializes the trait for use in an effect dependency list.

The first effect runs the layout, which returns a promise. A live flag cleared in the cleanup stops a stale result from being stored, and errors go to the logger. The second effect, when followActive is set, finds the active state element by a data attribute, computes how far to scroll to center it and calls scrollTo, smooth unless the user prefers reduced motion. Two memos make a map from visited state to its order, and a set of the transition indexes leaving the active state. The header is built as a variable: the trait name, a caption with entity, state and transition counts, an entity fields line, and a Rail for each listened and emitted event. A Rail is a small component defined near the end of the file.

## Empty case and sizing
Lines: 196-211

If the trait has no states, the component returns the header and a dashed empty box. Otherwise it computes the canvas size from the layout plus margins, a fit ratio from the host width, and a scale clamped to the allowed range.

## The drawing layers
Lines: 212-418

The canvas is scaled with a CSS transform. An svg underneath draws two arrow markers, an initial state dot with a short arrow, one rounded path per edge, and a pulsing ring around the active state. A fired edge is drawn solid in the focus color, animated unless motion is reduced, while backward and self edges are dashed.

Above the svg, HTML labels sit at positions that the layout computed. Each label finds its transition by index, and if it is missing it returns null. When a click handler exists, it gets role button, a tab index and a click handler that builds a payload, calls the direct callback with the optional call operator, and emits a UI event. The label pill shows a guard glyph with an AvlExplain popover, the event name with an optional annotation, and one AvlEffectChip per effect.

States are drawn next. Each finds its layout node, and flags are computed for active, selected, pending, visited and idle. The box carries test attributes, accessibility attributes only when clickable, a border that depends on emphasis and a box shadow that depends on a chain of conditions, with a double ring for terminal states. A visit number badge, a now badge, an optional gear svg built with gearTeethPath and the state name, optionally in an annotation popover, complete it.

```mermaid
flowchart LR
A[svg layer] --> B[Edges]
C[Label pills] --> D[Guard glyph]
C --> E[AvlEffectChip]
F[State boxes] --> G[Badges]
```

## Fallbacks and the Rail
Lines: 420-449

When there is no layout yet, a failure shows an alert with a retry button that bumps the attempt counter, and otherwise a computing message shows. Rail is a small component placed after the main one: a rounded span with a kind word and a bold event name. It can be used above its definition because the reference is resolved when the main component runs, not when the module loads. The last line sets displayName.

## How the crate uses it
Lines: 448-448

AvlOrbitalMachine imports several constants and metricsFor from this file, as its own imports show. Other users are defined elsewhere.
