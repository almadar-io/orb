## What this file is for
Lines: 1-30
This file explains one state machine transition in a card on iOS. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. AvlTransitionExplainerMoleculeView is a struct that conforms to View, with the props as an AnyCodable value, an onEvent closure and the theme from the environment, all supplied or defined elsewhere.

The body reads the transition, its event, the guard and the effects, with fallbacks for missing data. It stacks a caption with the orbital and trait names, a row with a from badge, the event, an arrow icon and a to badge, an optional note, an optional guard and an optional effects list. The note is looked up in an annotations dictionary by event name, with optional chaining through several levels.

When the guard exists and is not null, a Guard heading and a monospaced s-expression are shown. AtomMonoText and AtomKit.sexpr are helpers defined elsewhere. The if let with a condition after the comma shows how Swift combines binding and testing in one statement.

```mermaid
flowchart LR
A[transition] --> B[from event to]
A --> C[note]
A --> D[guard]
A --> E[effects]
```

## Effects accordion and helpers
Lines: 31-68
For effects the view builds an AccordionRenderer through child props. The items array is made with map over the effect indices: each item gets an id, a header with the effect type and content with the effect type and arguments formatted as an s-expression. The closure uses an explicit return because it has several statements. The accordion is set to allow multiple open items, and defaultOpenItems lists every effect except render-ui, so the visual effects stay collapsed. This reuses the accordion molecule from the same folder and passes it the ids it expects.

The container is padded as a surface and treated as an accessibility container. isNull uses if case to test for the null case. The note method is a ViewBuilder that draws nothing when the note is missing or has an empty body, and otherwise shows an optional title and the body text.

```mermaid
classDiagram
class AvlTransitionExplainer
class Accordion
AvlTransitionExplainer --> Accordion : effects
```

## The renderer entry point
Lines: 70-77
AvlTransitionExplainerRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.
