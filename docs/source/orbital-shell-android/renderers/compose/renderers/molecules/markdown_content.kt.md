## What this file is for
Lines: 1-47
This file defines MarkdownContentRenderer, which draws markdown text as native Compose elements. It is a molecule in the Android shell and has the usual signature of props, modifier and onEvent.

The function parses the content string into blocks with almadarParseMarkdown, defined elsewhere, and reads annotations and two optional event names, askEvent and noteEvent. selected is remembered state holding the index of a tapped paragraph, typed as a nullable Int. annotate is a lambda that sends the annotationEvent with the annotation id. headingSize is a lambda from level to a size token, a when expression where branches share a line with semicolons. The text direction becomes a LayoutDirection, and CompositionLocalProvider applies it to everything below, which makes right to left text work with one line.

```mermaid
flowchart LR
A[content] --> B[almadarParseMarkdown]
B --> C[blocks]
C --> D[Column]
```

## Headings and paragraphs
Lines: 48-86
Each block is handled by a when on block.kind. Headings use AlmadarInlineText with a bold weight. A paragraph is selectable when an ask or note event exists: it gets a highlighted background when selected and a tap handler toggling the selection. When selected, a Row shows Ask and Note buttons that send their events with the paragraph text as selectedText. The null passed as onTap otherwise shows how Kotlin function types can be nullable.

## Other block kinds
Lines: 87-130
A code block calls AlmadarFence with the text and its language, the first item. A quote is a Row with a colored bar and inline text. A list maps each entry to a bullet or number depending on block.ordered. A rule draws a divider. An image splits the markdown text at the last closing bracket and opening parenthesis to get the alt text and source, then draws ImageRenderer. A table is a horizontally scrolling Column whose first row has a muted background and bold text, and whose cells have a hairline border.

```mermaid
flowchart LR
A[block kind] --> B[heading]
A --> C[paragraph]
A --> D[list or quote]
A --> E[code or image]
A --> F[table]
```

The shell's renderer registry maps the markdown content pattern to this function.
