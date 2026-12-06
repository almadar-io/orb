## What this file is for
Lines: 1-30
This file renders the bloom-quiz-block pattern, a question card tagged with a Bloom learning level and a button that reveals the answer. It mirrors the web BloomQuizBlock molecule and sits in the core molecules folder of the Dioxus renderer crate.

BloomQuizBlockRenderer is a unit struct with a NAME constant. BloomProps carries the props, an owned view and a registry clone. Segment is an enum with two variants: Markdown holding a String, and Code holding a language and content as named fields. An enum variant can carry data, and a match later has to cover both.

## Splitting text into segments
Lines: 31-77
parse_segments takes text and returns a Vec of Segment. It looks for fenced blocks marked by three backticks. The loop uses while let with find on a slice of the text starting from the search position. For each fence it finds the end of the info line, accepting a newline or a carriage return as the end, and skips fences that are not followed by a line break. It then finds the closing fence.

Text before the block becomes a Markdown segment if it is not blank. The first word of the info line gives the language. strip_suffix removes a runnable suffix, and a match on the Option handles the empty case. The code between the fences is trimmed into a Code segment. After the loop, the remaining text is added as Markdown. The code slices a str by byte offsets, which is safe here because the fence characters are ASCII.

```mermaid
stateDiagram-v2
[*] --> Text
Text --> Fence : three backticks found
Fence --> Code : info line and body
Code --> Text : closing fence
Text --> [*] : end of content
```

## Turning segments into elements
Lines: 78-134
segment_elements converts each Segment to a spec with a match: markdown-content for text and code-block for code. The registry renders each spec, and collect gathers the Elements into a Vec.

level_config maps a Bloom level name to a tuple of three static strings: badge classes, a background class and a label. It returns an Option, with None for unknown names.

## The Bloom component
Lines: 135-229
Bloom is a function component. It creates a revealed signal and looks up the level. A let-else logs an error with tracing::error and returns an empty element when the level is not a Bloom level. The question, answer, answerEvent name, index and answered flag are read from the props.

The question label is made from the index plus one, shown as an integer when it has no fraction. The check icon is built with bool::then, so it exists only when the question is answered. The question and answer texts are split and rendered up front.

The button's onclick closure sends the answer event with the index and level the first time the answer is revealed, then flips the signal. The answer panel shows only when revealed.

```mermaid
sequenceDiagram
participant U as Learner
participant B as Button
participant K as EventSink
U->>B: click reveal
B->>K: answerEvent with index and level
B->>B: show answer
```

## Registration
Lines: 230-245
The DioxusPatternRenderer impl mounts Bloom with cloned props, an owned view and a registry clone. The registry, defined elsewhere, uses it for bloom-quiz-block specs.
