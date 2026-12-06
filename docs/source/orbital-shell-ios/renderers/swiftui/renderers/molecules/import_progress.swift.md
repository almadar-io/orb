## What this file is for
Lines: 1-25
This file renders the import progress molecule, a row of pipeline steps with count badges. It is in the iOS shell's SwiftUI renderers under molecules.

ImportProgressMoleculeView is a struct conforming to View, with props, onEvent and the theme. Two static constants live on the type: pipeline, an ordered array of fetching, mapping, reviewing and committing, and defaults, a dictionary from step key to a display label that also includes done and failed. Static members belong to the type, not to instances.

The label function takes a custom label from props when present, otherwise the default, otherwise the key itself. The rule function draws a short border colored line between steps. The count function reads an integer from the counts dictionary.

## The step row
Lines: 27-57
The body reads the current step. When it is done or failed, the finished flag is true and the current index is set past the end of the pipeline. Otherwise it is the index of the step, found with firstIndex, or minus one if unknown.

A horizontal ScrollView holds an HStack. For each pipeline index, complete means the index is before the current one and active means it equals it. A rule is drawn between steps. Each step shows a check icon when complete, a loader when active and a circle otherwise, with matching colors and a caption that never wraps. Accessibility children are combined and the active step carries the selected trait. If finished, a closing rule and a done or failed marker follow.

```mermaid
stateDiagram-v2
[*] --> Fetching
Fetching --> Mapping : next
Mapping --> Reviewing : next
Reviewing --> Committing : next
Committing --> Done : finish
```

## Counts and the renderer
Lines: 58-78
When a counts dictionary exists, a row of badges follows: Staged in the default style, Committed in success and Failed in danger, each shown only if its count is present, using if let. The whole view stretches to the full width as an accessibility container.

ImportProgressRenderer is the ViewBuilder entry returning AnyView. The shell's registry, defined elsewhere, calls it for the import progress pattern.

```mermaid
flowchart LR
A[Step prop] --> B[Pipeline row]
C[Counts prop] --> D[Badges]
B --> E[Result]
D --> E
```
