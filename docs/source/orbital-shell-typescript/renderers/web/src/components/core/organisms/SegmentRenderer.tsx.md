## What this file is for
Lines: 1-62

SegmentRenderer takes a lesson already parsed into segments and renders each one with the matching block: markdown, code, quiz, activation prompt, connection, reflection, Bloom question, or a visualization. The header comment lists its event contract. It does not emit most events itself; it passes event names to child molecules, and it emits events only for text selection and highlight clicks.

The imports pull in those child molecules, the CodeRunnerPanel from this folder, and the cn class helper. The file re-exports CodeSimulationOutput with export type, so callers can name that type from here.

LessonSegment is a discriminated union: each member has a type field with a literal string, and the compiler uses that field to narrow which other fields exist. For example, the code member has language, content and runnable, while the bloom member has level, question and answer. InteractiveOrbitalType is a union of string literals naming visualization subjects. LessonUserProgress is declared in this file on purpose; the comment explains that a scanner only indexes types under the components folder.

```mermaid
flowchart LR
A[LessonSegment] --> B[SegmentRenderer]
C[LessonUserProgress] --> B
B --> D[MarkdownContent]
B --> E[CodeRunnerPanel]
B --> F[5 more blocks]
```

## Props
Lines: 64-112

SegmentRendererProps extends the aria attributes with Omit and A11yProps in the same way as other organisms. The props are mostly event names typed as EventEmit with a payload shape, such as activationSaveEvent carrying a response string and bloomAnswerEvent carrying an index and level. EventEmit is a type from core that ties an event name to its payload, so a mismatch between a program's event and the component is caught by the type checker.

Other props are annotations (passages to highlight), className and containerClassName, userProgress, runCodeEvent and resetCodeEvent for runnable code, codeOutputs keyed by run id, runningCode, and an optional onRenderVisualization function that returns a React node. That last prop is a render prop: the caller passes a function and the component calls it to fill a slot.

## Annotation ownership
Lines: 114-149

The component destructures its props and keeps the remainder in rest. segments is memoized from the prop with a fallback of an empty array, using useMemo so the array identity is stable.

annotationOwner is another useMemo that builds a Map from a segment index to the annotations belonging to it. For each annotation it finds the first markdown segment whose content includes the annotation text, using findIndex, and appends the annotation to that segment's list. This is how the highlight rule in the prop comment is implemented: the first matching segment owns it.

If there are no segments the component returns null. Then two plain let counters, reflectIndex and bloomIndex, are created; they number reflections and Bloom questions in order, separately from the overall segment index.

## Rendering each segment
Lines: 151-265

The root is a SelectionAnnotator that supplies Ask and Note actions on selected text, wrapping a div that spreads domPassthrough(rest) and combines classes with cn. Inside, segments.map walks the list and uses a chain of if checks on segment.type. Because LessonSegment is a discriminated union, inside each branch TypeScript knows the exact fields.

Markdown goes to MarkdownContent with its annotations. A code segment with language mermaid goes to MermaidDiagram. A runnable code segment, when a run event was provided, becomes a CodeRunnerPanel with the segment index turned into a string runId, looking up its output and a running flag by that id. Other code goes to CodeBlock. Quiz, activate and connect map to QuizBlock, ActivationBlock and ConnectionBlock, with saved responses read through optional chaining from userProgress.

Reflect and bloom segments take the next number from their counter with post-increment. A visualization segment calls onRenderVisualization if present, and otherwise renders nothing. The final return null covers any unknown type. The file ends by setting displayName.

How the crate uses it: it is the organism used for lesson content, and its props line up with a std lesson atom in the language packages that parses text into segments. That parsing is defined elsewhere.
