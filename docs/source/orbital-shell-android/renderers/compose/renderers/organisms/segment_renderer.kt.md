## What this file is for
Lines: 1-30
This file defines SegmentRendererRenderer, an organism-tier Compose renderer for lesson content made of typed segments: markdown, code, quiz, activate, connect, reflect and bloom. Each segment is delegated to a dedicated renderer defined in sibling files. It has the usual props, Modifier and onEvent signature.

The segments array is read and converted with remember keyed on the declared array, so the filtered list is only rebuilt when the prop changes. The userProgress object and the annotations are read. A mutable map from segment index to a list of annotations is filled by finding, for each annotation, the first markdown segment whose content contains its text, using indexOfFirst and getOrPut. This attaches each annotation to its owning segment.

```mermaid
flowchart LR
A[annotations] --> B[find markdown segment]
B --> C[owners map]
C --> D[MarkdownContentRenderer]
```

## Building child props
Lines: 31-43
A local function named node takes vararg pairs of a key and an optional JSON value. It collects the non-null entries into a mutable map and adds the sourceTrait from almadarTrait when it exists, then returns a JsonObject. A second local function, carried, copies a string prop to a target key only when it is not empty, using takeIf and let. Two counters, reflectIndex and bloomIndex, number the reflect and bloom segments as they appear. The palette and geometry come from composition locals.

## Dispatch on segment type
Lines: 44-90
When segments exist, a bounded Box and a bordered Column space them. The code uses forEachIndexed with a when on the segment type. Markdown goes to MarkdownContentRenderer with its content, owned annotations and carried event names and labels. Code is runnable only when the segment says so and a runCodeEvent exists, in which case CodeRunnerPanelRenderer receives the code, language, run and reset events, a runId from the index, the output found in codeOutputs under that id and whether that id is currently running; otherwise AlmadarFence draws the code. Quiz, activate and connect map to QuizBlockRenderer, ActivationBlockRenderer, which also gets the saved response from userProgress, and ConnectionBlockRenderer.

```mermaid
stateDiagram-v2
Segment --> Markdown : markdown
Segment --> Code : code
Segment --> Quiz : quiz
Segment --> Reflect : reflect
```

## Reflect, bloom and the rest
Lines: 91-123
Reflect segments take the next reflectIndex with the postfix increment, then ReflectionBlockRenderer receives the prompt, the index, the saved note at that index from reflectionNotes and the save event. Bloom segments work the same way with BloomQuizBlockRenderer, receiving the level, question, answer, whether it was answered, and the answer event. Unknown types do nothing, expressed as Unit in the else branch.

Every call passes the shared onEvent, so the block renderers send their own events to the runtime. The shell resolves this renderer by pattern name.
