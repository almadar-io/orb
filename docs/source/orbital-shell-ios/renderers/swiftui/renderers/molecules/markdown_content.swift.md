## What this file is for
Lines: 1-28
This file renders the markdown content molecule, turning markdown text into native SwiftUI blocks with optional annotation actions. It lives in the iOS shell's SwiftUI renderers under molecules.

MarkdownContentMoleculeView is a struct conforming to View, with props, onEvent, the theme and a State property named selected, an optional integer holding the block the user tapped. The body parses the content with AtomMarkdown.parse, defined elsewhere, into blocks, reads the annotations array, and draws a VStack with one block view per index. The layout direction is set from the direction prop, so right to left text flows correctly. The annotate function sends the annotationEvent with an annotation id.

```mermaid
flowchart LR
A[Content text] --> B[AtomMarkdown parse]
B --> C[Blocks]
C --> D[Block views]
```

## Prose and headings
Lines: 30-43
The prose function wraps AtomInlineText, defined elsewhere, which draws inline markup and calls back when an annotation is tapped. It has default parameter values for size and weight. The headingSize function maps heading levels one through five to size keys from 4xl down to lg, with a default of base, using a switch that must be exhaustive and so has a default case.

## The block switch
Lines: 45-84
The block function is a ViewBuilder with a switch over block.kind, an enum. Headings are bold and carry the header accessibility trait. Paragraphs are wrapped by annotatable. Code blocks check for a first item of mermaid and, if AtomKit.mermaid can build a diagram, draw it, otherwise they use CodeBlockRenderer with the code and language. Quotes show a primary colored bar next to the text. Lists show a bullet or a number marker plus the item text. Rules use DividerRenderer, images use ImageRenderer, and tables call the table function.

```mermaid
stateDiagram-v2
[*] --> Heading
[*] --> Paragraph
[*] --> Code
[*] --> List
[*] --> Table
```

## Images and tables
Lines: 86-109
The imageSource and imageAlt functions pull the url and alt text out of a markdown image string by searching backwards for the closing bracket and opening parenthesis, using String ranges and slices. The table function builds a VStack of HStack rows, with a bold, muted header row and hairline bordered cells.

## Annotatable paragraphs
Lines: 111-154
The generic annotatable function takes a ViewBuilder closure. When neither askEvent nor noteEvent is set it returns the content unchanged. Otherwise the content is padded, highlighted when selected equals its index, and a tap toggles the selection. A selected block shows Ask and Note buttons that send their events with the selected text as payload.

MarkdownContentRenderer at the end is the ViewBuilder entry returning AnyView, called by the registry defined elsewhere.

```mermaid
sequenceDiagram
participant U as User
participant B as Paragraph
participant R as Runtime
U->>B: tap
B->>U: show Ask and Note
U->>R: askEvent with selectedText
```
