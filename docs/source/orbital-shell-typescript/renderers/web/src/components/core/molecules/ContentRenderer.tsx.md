## What this file is for
Lines: 1-38
ContentRenderer shows rich content as a sequence of typed segments: markdown, code, orbital diagrams drawn by JazariStateMachine, and quiz blocks. The header calls it an organism and says it accepts either a raw content string, which is parsed automatically, or segments that were already parsed. It delegates events to its children, so a CodeBlock sends UI:COPY_CODE, and it is not entity aware.

The imports include useMemo, VStack, MarkdownContent, CodeBlock with toCodeLanguage, QuizBlock, JazariStateMachine, parseContentSegments with the ContentSegment type from lib, translation and class helpers, DisplayStateProps from the organisms types, and the core types OrbitalSchema, StateMachine, Trait and A11yProps.

OrbitalOrMachine is a union alias of OrbitalSchema and StateMachine. ContentRendererProps extends Omit<DisplayStateProps, keyof A11yProps> and A11yProps, which removes the keys that A11yProps defines from the inherited type, so the two do not conflict. It adds content, segments, which win over content, and a direction of rtl or ltr.

```mermaid
classDiagram
ContentRendererProps --|> DisplayStateProps
ContentRendererProps --|> A11yProps
ContentRendererProps --> ContentSegment : segments
```

## Getting the segments
Lines: 40-54
ContentRenderer destructures its props. It calls useTranslate and keeps only t renamed to _t, an unused name with an underscore to show the call is intentional. useMemo chooses the given segments or parses the content with parseContentSegments, recomputing only when either changes. parseContentSegments is defined in lib, so how the text is split is not visible here. With no segments, the component returns null.

## Rendering each segment type
Lines: 56-114
The output is a VStack that maps segments to elements. Each element gets a key from its position. A switch on segment.type picks the renderer, which works because ContentSegment is a discriminated union, so each case sees the fields that belong to its type. A markdown segment becomes MarkdownContent with the direction. A code segment becomes CodeBlock, with the language normalised by toCodeLanguage.

The orbital case is the longest. The parsed schema can be a bare state machine or a full schema. A local type guard function, isFullSchema, checks whether the value has an orbitals array, and its return type is v is OrbitalSchema. A bare machine is wrapped into a Trait named inline, and then into a one-orbital schema with an empty entity and no pages. The goal, per the comment, is that JazariStateMachine always receives the same prop shape. The case renders the source in a CodeBlock above the diagram. The cast parsed as StateMachine is a promise to the compiler, safe only after the guard has ruled out the full schema.

## Quiz segments and the default
Lines: 116-134
A quiz segment becomes a QuizBlock with its question and answer. The default branch returns null, so an unknown segment type renders nothing instead of throwing. displayName is set at the end.

```mermaid
flowchart LR
A[content] --> B[parseContentSegments]
B --> C[segment list]
C --> D[MarkdownContent]
C --> E[CodeBlock]
C --> F[JazariStateMachine]
C --> G[QuizBlock]
```

## How the rest of the crate uses it
Lines: 133-133
Lesson and documentation views mount ContentRenderer with text from a trait, and it composes the markdown, code and quiz molecules in this folder. The parser and the state machine drawing are defined elsewhere.
