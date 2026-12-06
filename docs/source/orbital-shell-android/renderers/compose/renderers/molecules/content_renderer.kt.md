## What this file is for
Lines: 1-27

This file renders rich content on Android. Given a text with markdown, fenced code and quiz tags, or a declared list of segments, it splits the text into typed parts and draws each with the right renderer. It is a molecule renderer in the Compose shell.

A private class ContentSegment holds a type, content, language, question and answer. Two private values hold regular expressions: contentQuizTag matches a question tag followed by an answer tag, ignoring case, and contentFence matches a fenced block with an optional language name. Defining regular expressions once at file level means they are compiled once.

contentIsOrbital decides if a block of JSON code is an orbital program. It tries to parse the code with Json.parseToJsonElement inside try and catch for SerializationException, giving null on failure. The result is an orbital when it is an object with states and transitions or an orbitals array. Using a safe cast and null makes failure a normal value.

## Splitting text
Lines: 28-62

contentFenced walks the matches of the fence expression with findAll. Text before a match that is not blank becomes a markdown segment. The match becomes a code segment, or an orbital segment when the language is json or orb and contentIsOrbital agrees. A running index last remembers where the previous match ended, and trailing text becomes another markdown segment.

contentSegments does the same job one level up, for quiz tags: text before each tag is passed to contentFenced, and the tag becomes a quiz segment with its trimmed question and answer. contentDeclared handles the other source of segments: a JSON array of objects whose fields are copied into segments, with mapNotNull and a labeled return to skip items that are not objects.

```mermaid
flowchart LR
A[content text] --> B[contentSegments]
B --> C[contentFenced]
C --> D[ContentSegment list]
E[segments array] --> F[contentDeclared]
F --> D
```

## The renderer
Lines: 63-98

ContentRendererRenderer reads an optional declared segments array and the content string. The segment list is computed inside remember keyed on both, so the text is only re-split when the input changes. A loading flag draws a skeleton and an error object draws an error text. Otherwise a Column draws each segment with a when on its type: markdown goes to MarkdownContentRenderer, code and orbital both go to CodeBlockRenderer, quiz goes to QuizBlockRenderer, and any other type does nothing, written as Unit.

Each call builds its props as JSON with the source trait so events keep their origin. CodeBlockRenderer is in code_block.kt; the others are defined elsewhere. The pattern registry, defined elsewhere, maps the pattern name to this function.

```mermaid
sequenceDiagram
Props->>ContentRendererRenderer: content
ContentRendererRenderer->>ContentRendererRenderer: split into segments
ContentRendererRenderer->>CodeBlockRenderer: code segment
```
