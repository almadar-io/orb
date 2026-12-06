## What this file is for
Lines: 1-31
This file draws mixed lesson content on iOS: markdown text, code blocks and quiz blocks in one vertical stack. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. ContentRendererMoleculeView is a struct that conforms to View with the props as an AnyCodable value, defined elsewhere, and an onEvent closure.

The computed segments property returns an array of AtomContentSegment values, a type defined elsewhere. If the props carry a segments array, each declared item becomes a segment with its type, language, text and answer. The text comes from the content field, falling back to the question field through nested defaults. Otherwise AtomKit.contentSegments parses the content string into segments. The body draws nothing when the list is empty. Otherwise it builds a StackRenderer with a vertical direction, a medium gap and stretch alignment, and maps each segment to a child node.

```mermaid
flowchart LR
A[props segments] --> C[segments]
B[props content] --> D[contentSegments parse]
D --> C
C --> E[StackRenderer]
```

## Turning a segment into a node
Lines: 33-52
The private node method uses a switch on the segment kind. A quiz becomes a quiz-block node with the question and the answer, markdown becomes a markdown-content node with the text and a text direction, and every other kind becomes a code-block node with the code and a language that defaults to text. AtomKit.node builds a node dictionary with a type name and values. So this molecule draws nothing by itself: it describes children and lets the registry choose the renderer for each type.

ContentRendererRenderer is a ViewBuilder function that wraps the view in AnyView and has the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name. The code block molecule in the same folder is one of the renderers that the node for code ends up in.

```mermaid
stateDiagram-v2
[*] --> Segment
Segment --> QuizBlock : quiz
Segment --> MarkdownContent : markdown
Segment --> CodeBlock : other kinds
```
