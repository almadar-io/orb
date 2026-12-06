## What this file is for
Lines: 1-21
This file renders the option constraint group molecule, a set of choices with a rule on how many may be picked, such as exactly one topping or between two and four. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

OptionConstraintGroupMoleculeView is a struct conforming to View. A State array of strings named chosen holds the selected option ids, seeded by a custom init from the selected prop with AtomKit.strings. Computed properties read the constraint dictionary, defaulting to type single. They expose single, a boolean, and the optional integers low and high from min and max.

## Hint and problem text
Lines: 23-42
The hint property describes the rule in words. For a single choice it says whether it is required. Otherwise it switches on the tuple of low and high. The case patterns use optional binding inside tuples with a where clause, so one case matches both bounds present and positive, giving exactly N or N to M, and others match only a minimum or only a maximum, with a default of Optional.

The problem property returns an optional string. It is nil when the selection is valid, and a message such as Pick at least 2 more or Remove 1 options when it is not. Returning an optional makes the error a value, not a thrown exception.

```mermaid
flowchart LR
A[Constraint] --> B[Hint text]
A --> C[Problem text]
D[Chosen ids] --> C
```

## Toggling
Lines: 44-52
The toggle function handles a tap. For a single choice, tapping the chosen id clears it and any other id replaces the selection. For a multiple choice it removes the id with filter or appends it. If a changeEvent exists it sends the event with a selected array payload.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Chosen : tap option
Chosen --> Empty : tap again
Chosen --> Chosen : tap other in single
```

## The body and labels
Lines: 54-98
The body draws a title row with the hint, colored as error only for a required single choice, then an optional description, then one ChoiceButtonRenderer per option. Each button shows a circle or check circle for a single choice and a square or check square for multiple. It is disabled when the option is disabled or out of stock, and its closure calls toggle with the option id. The problem, when present, is drawn in error color below.

The container sets an accessibility label and an id from groupId, and an onChange handler that resets chosen when the selected prop changes. The label function appends a price delta, with a plus or minus sign and two decimals from String(format:), and an out of stock note.

## The public renderer
Lines: 101-108
OptionConstraintGroupRenderer is the ViewBuilder entry returning AnyView. The shell's renderer registry, defined elsewhere, calls it.
