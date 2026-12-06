## What this file is for
Lines: 1-30
ConnectionBlock is a small display-only molecule in learning content. It shows what the learner already knows before new material starts, as markdown. The header states that it emits no events and is not entity aware.

The imports are the A11yProps type, React, the Link2 icon from lucide-react, MarkdownContent from the markdown folder, cn, Box, HStack, Typography, useTranslate and domPassthrough. ConnectionBlockProps extends A11yProps with a required content string of markdown and an optional className.

```mermaid
classDiagram
ConnectionBlockProps --|> A11yProps
ConnectionBlock --> ConnectionBlockProps
ConnectionBlock --> MarkdownContent : renders
```

## The component
Lines: 31-46
ConnectionBlock is an arrow function typed React.FC<ConnectionBlockProps>. It destructures content and className and gathers the rest, which domPassthrough later filters to valid DOM attributes. useTranslate gives the t function for the title.

The root Box merges a success tinted background, a heavy border on the start side, rounded corners on the end side and padding through cn, with the caller's className last so it can override. The logical classes with s and e for start and end flip automatically in right to left layouts. Inside, an HStack places a link icon beside a column that holds a heading rendered as h4 with the h6 look, from the translation key connection.title, and the markdown content at a small text size.

```mermaid
flowchart LR
A[content string] --> B[MarkdownContent]
C[connection.title] --> D[Heading]
B --> E[ConnectionBlock Box]
D --> E
```

## How the rest of the crate uses it
Lines: 48-48
displayName is set at the end. Lesson layouts place this block before content, next to ActivationBlock, which asks a question and emits an event. MarkdownContent and the translation resources are defined elsewhere.
