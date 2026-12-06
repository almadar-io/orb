## What this file is for
Lines: 1-17
This generated file renders the bloom-quiz-block pattern, a quiz card tagged with a level of Bloom's taxonomy, in the terminal. The header names the generator script. It is a molecule in the core components of the tui renderer.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. BloomQuizBlockRenderer is a unit struct with an associated constant NAME.

## The trait impl
Lines: 19-34
The impl block provides pattern_name and render for PatternRenderer, a trait defined elsewhere. Entity and context are unused.

```mermaid
classDiagram
PatternRenderer <|-- BloomQuizBlockRenderer
BloomQuizBlockRenderer --> Frame : draws on
BloomQuizBlockRenderer --> Value : reads props
```

## Level and color
Lines: 35-45
Three string props are read: level, which defaults to remember, question and answer. A match on the level string picks a Color: blue for understand, green for apply, yellow for analyze, light red for evaluate, magenta for create, and gray for anything else. The wildcard arm covers remember and unknown levels, which keeps the match exhaustive.

## Building the lines
Lines: 46-61
The vec! macro builds a vector with a bold colored level tag and the question. If the answer is not empty, an Answer: label and the answer line are pushed. The vector is declared mut because of the push. The Line::from calls consume the owned strings, moving them rather than copying.

## Drawing the card
Lines: 62-68
A Paragraph of the text gets a Block with all borders and the title Quiz, and is rendered into the area.

```mermaid
flowchart LR
A[level] --> B[color match]
C[question and answer] --> D[Line list]
B --> E[Paragraph]
D --> E
E --> F[Frame]
```

## How the crate uses it
Lines: 68-68
The core register module, declared elsewhere, registers the renderer by its pattern name.
