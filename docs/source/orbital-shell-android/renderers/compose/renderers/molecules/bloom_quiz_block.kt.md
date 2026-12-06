## What this file is for
Lines: 1-35

This file renders a quiz block on Android, one question tagged with a level from Bloom's taxonomy and an answer that can be revealed. It is a molecule renderer in the Compose shell with the usual props, Modifier and onEvent arguments.

BloomQuizBlockRenderer reads the level (default remember), the theme palette, a container shape, a border width and the answer event name, which defaults to ANSWER_BLOOM. A reveal flag is kept in remembered state. A when expression over the level builds a Pair of colors, a background and its readable foreground, from the palette: info for understand, success for apply, warning for analyze, accent for evaluate, primary for create and secondary otherwise. The Pair type with the to operator is a light way to return two values. The tint of the card is muted for the base level or an unknown level, and a 10 percent copy of the pill color otherwise.

## The card and header
Lines: 36-57

A Column draws the card with background, border, padding and an accessibility label. The header Row shows a question number when the props carry an index, adding one to make it one-based. The level name is drawn as a pill: CompositionLocalProvider sets the content color to the pill's foreground, and the text uses the inherit color so it reads that value. A flexible Spacer pushes a success glyph to the right when the question is answered.

## Question and answer
Lines: 58-81

The question text is shown through MarkdownContentRenderer, called with props built as JSON. A small button toggles the answer. Its label changes between Reveal Answer and Hide Answer, and its handler sends the answer event only on the first reveal, with the index and level in the envelope, then flips the flag. So the kernel is told once that the learner looked, and hiding again sends nothing. When revealed, a bordered Column shows an ANSWER label and the answer as markdown.

```mermaid
stateDiagram-v2
Hidden --> Revealed : Reveal Answer sends event
Revealed --> Hidden : Hide Answer
Hidden --> Revealed : Reveal again no event
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
