## What this file is for
Lines: 1-11
This utility splits lesson text into alternating markdown and code segments. The header says it is exported so SegmentRenderer and BloomQuizBlock can reuse it without circular imports. It imports the LessonSegment type from the SegmentRenderer organism. Three aliases derive narrower types with Extract, a conditional type that picks the members of a union matching a shape: MarkdownSegment, CodeSegment and their union MixedSegment. Deriving them means the shapes cannot drift from the original union.

```mermaid
flowchart LR
A[LessonSegment] --> B[MarkdownSegment]
A --> C[CodeSegment]
B --> D[MixedSegment]
C --> D
```

## The fence regular expression
Lines: 13-23
parseMarkdownWithCodeBlocks takes a string and returns a list of MixedSegment values. Its comments say the regular expression follows CommonMark-like fences: three backticks, a whole info line, a line break that may be CRLF, then lazily matched code up to the closing fence. Capturing the full line tolerates attributes after the language name and CRLF endings. The g flag makes the regex stateful, so each exec call continues from lastIndex.

## Walking the matches
Lines: 25-39
A while loop calls exec until it returns null. The text between the previous match and this one becomes a markdown segment when it holds more than whitespace. The info line is trimmed and split into tokens. The first token is the language, defaulting to text. A language ending in -runnable, or a run token anywhere in the line, marks the block runnable, and the suffix is removed to get the base language. The code segment carries language, trimmed content and the runnable flag.

```mermaid
stateDiagram-v2
[*] --> Scan
Scan --> Markdown : text before fence
Markdown --> Code : fence found
Scan --> Code : fence found
Code --> Scan : next match
Scan --> [*] : no more matches
```

## Trailing text and the crate
Lines: 41-47
After the loop, any remaining text becomes a final markdown segment, and the array is returned. Components that render lessons import this function, with SegmentRenderer and BloomQuizBlock named in the header. A separate function with the same name exists in parseContentSegments.ts, which also detects orbital schemas.
