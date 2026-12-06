## What this file is for
Lines: 1-33
This file renders the content-renderer pattern, which takes a block of text with fenced code and quiz tags and shows each part with the right pattern: markdown, a code block, a state machine view or a quiz block. It mirrors the web ContentRenderer molecule and its content parsing library, and sits in the core molecules folder of the Dioxus renderer crate.

ContentRendererRenderer is a unit struct with a NAME constant. Segment is an enum with four variants that carry different data: Markdown holds text, Code holds a language and content, Orbital adds a parsed schema Value, and Quiz holds a question and an answer. A match on a Segment must handle all four.

## Parsing fences
Lines: 34-105
orbital_schema tries to parse code as JSON and returns the value only if it looks like an orbital program: an object with both states and transitions, or with an orbitals array. serde_json::from_str with ok and the question mark gives None on bad JSON. bool::then_some turns the check into an Option.

parse_markdown_with_code_blocks scans for three backticks. After the fence it reads word characters for the language, using take_while and summing char::len_utf8 so the offset counts bytes. A fence that is not followed by a newline is skipped by moving the search position and continuing. It finds the closing fence, pushes the text before the fence as Markdown if it is not blank, and builds a Code segment. For json or orb blocks that parse as an orbital schema, it builds an Orbital segment instead. The loop keeps two positions: last, the start of the text not yet pushed, and search, where to look next.

```mermaid
stateDiagram-v2
[*] --> Scan
Scan --> Fence : three backticks
Fence --> Code : closing fence found
Fence --> Scan : bad fence
Code --> Orbital : json that parses as program
Code --> Scan : push segment
```

## Quiz tags
Lines: 106-155
find_quiz searches a lowercase copy for a question tag followed by an answer tag. It uses a closure called at once, an immediately invoked closure, so the question mark operator can return None from the closure and not from the whole function. If one attempt fails the search moves on by one character. The function returns the positions of the pieces as a tuple of five numbers.

parse_content_segments uses find_quiz in a loop. The text before a quiz goes through the markdown and fence parser. Positions found in the lowercase copy are used on the original text, which is safe because ASCII lowercase keeps the same byte offsets.

## From authored segments
Lines: 156-214
from_segment_value reads a segment that was authored as data with a type field and returns an Option, so unknown types are dropped. For orbital segments the question mark on the schema field returns None if the schema is missing. to_code_language lowercases a language, or uses text for an empty one. full_schema wraps a bare state machine in a minimal program with one orbital and one trait, so the state machine view always receives a full program. It uses a small closure inline to make the string inline each time.

## Rendering
Lines: 215-303
The render method takes segments from the segments prop, if present, or parses the content string. If there are none, it returns an empty element. A with_direction closure takes a mutable field list, adds the direction if set, and returns it. A closure named code builds a code-block spec.

A map over the segments with a match builds one Element per segment. Markdown segments become markdown-content specs. Code segments become code-block specs. Orbital segments show the code block and a jazari-state-machine spec side by side in a column. Quiz segments become quiz-block specs. All of them are drawn through the registry. The elements are placed in a flex column div with the shared root attributes. The registry, defined elsewhere, uses this renderer for content-renderer specs.

```mermaid
sequenceDiagram
participant R as Renderer
participant P as Parser
participant G as Registry
R->>P: content string
P-->>R: Segments
R->>G: spec per segment
G-->>R: Elements
```
