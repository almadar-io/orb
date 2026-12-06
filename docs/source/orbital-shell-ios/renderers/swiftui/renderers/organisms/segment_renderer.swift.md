## What this file is for
Lines: 1-27
This file draws the segment renderer organism for the iOS shell's SwiftUI renderers: it takes a list of lesson segments, such as markdown, code, quiz and reflection, and turns each into the right child pattern node. The tier comment says organisms are List, Form or ScrollView fragments.

SegmentRendererOrganismView is a View struct with props, onEvent and the theme from the environment. A State value, width, stores the measured width as a CGFloat. segments reads the segments array by optional chaining with an empty default.

The helper event turns an event prop into a one-entry dictionary, or an empty dictionary when the prop is empty. fallbackKey renames some prop keys through a switch: the activation and reflection save events become saveEvent, and bloomAnswerEvent becomes answerEvent. So the same host props feed child patterns that use different key names.

```mermaid
flowchart LR
A[segments] --> B[nodes]
B --> C[RenderChild]
```

## Turning segments into nodes
Lines: 29-94
nodes builds the child nodes. First it matches annotations to markdown segments: for each annotation it finds the first markdown segment whose content contains the annotation text with firstIndex(where:), and groups the annotation by that index in a dictionary with a default of an empty array through the subscript form with default.

Then a for loop over enumerated segments runs a switch on the segment type. A markdown segment gets its content, its owned annotations and four optional event and label props, using a where clause on the loop. A code segment becomes a code runner panel when it is runnable and a runCodeEvent exists, with a run id taken from the index, a running flag, an optional reset event and any stored output; otherwise it becomes a plain code block. A quiz, activate and connect segment each become a block node. Reflect and bloom segments keep running counters, reflectIndex and bloomIndex, so saved notes and answers are looked up by their own order. The merge method with a closure that keeps the current value makes caller-provided keys win. An unknown type uses continue to skip. AtomKit.node builds the node, and is defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Markdown
[*] --> Code
[*] --> Quiz
[*] --> Reflect
Markdown --> Node : annotated
Code --> Node : runner or block
```

## Drawing the nodes
Lines: 96-123
The method segment is a ViewBuilder. A code block in the mermaid language is drawn by AtomKit.mermaid, which returns an optional view; the if with commas unwraps it in the same condition. Every other node goes through RenderChild, defined elsewhere.

body builds the node list and, when not empty, shows a VStack with a large gap. Padding depends on the measured width against the md breakpoint, and a background GeometryReader updates width on appear and on change. A border overlay and an accessibility container finish the view.

## How the rest of the crate uses it
Lines: 125-132
SegmentRendererRenderer is a ViewBuilder function returning AnyView. The name looks doubled because the pattern is called segment renderer and every pattern gets a function ending in Renderer. A registry defined elsewhere maps the pattern name to this function.
