## What this file is for
Lines: 1-26
This file draws the activation block on iOS: a prompt box that asks a question before a lesson and lets the learner write a short answer. It sits in the molecules folder of the SwiftUI renderers; the comment says a molecule is a grouped container styled by tokens only. The props are an AnyCodable value, defined elsewhere, and onEvent sends events to the kernel.

ActivationBlockMoleculeView is a struct that conforms to View. It has two State properties, the response text and an expanded flag. The init sets both through the underscore wrapper names, because State cannot be assigned like a plain property. The editor starts expanded only when there is no saved response. The computed saveEvent reads the event name from the props and defaults to SAVE_ACTIVATION.

The private save method sends the save event with an envelope that carries the response text, then collapses the editor. eventEnvelope is a helper defined elsewhere that wraps a payload with context from the props.

```mermaid
stateDiagram-v2
[*] --> Expanded
[*] --> Collapsed
Expanded --> Collapsed : save or skip
Collapsed --> Expanded : edit response
```

## The body
Lines: 27-77
The body is an HStack with a lightbulb icon and a VStack. It shows a fixed heading, the question from the props, and then one of two branches. When expanded, a TextareaRenderer holds the response. Its onChange is a local event so the text is kept in this view only: the onEvent closure passed to it reads the value out of the action payload and updates the State. Below it sit two ButtonRenderer children, one that continues and saves the text and one that skips and saves an empty string. Their closures ignore the arguments with underscores.

When collapsed, a single ghost button reopens the editor by setting expanded to true. Each child is built from node props with AtomKit.child, so the molecule reuses the textarea and button renderers instead of drawing controls itself. The outer container uses a tinted primary background, a clip to the container shape and a heavy primary border from the theme geometry.

```mermaid
flowchart LR
A[Question] --> B[Textarea]
B --> C[Continue button]
B --> D[Skip button]
C --> E[save]
D --> E
```

## The renderer entry point
Lines: 79-86
ActivationBlockRenderer is a ViewBuilder function that wraps the molecule in AnyView and ignores the modifier. It has the same signature as every renderer in this folder, so a registry elsewhere can look it up by pattern name.
