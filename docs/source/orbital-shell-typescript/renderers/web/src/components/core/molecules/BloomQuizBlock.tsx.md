## What this file is for
Lines: 1-33
BloomQuizBlock is a molecule for practice questions in learning content. Each block shows a question with a badge for its level in Bloom's Taxonomy, a reveal button and the answer. The header states its event contract: it emits UI:ANSWER_BLOOM with index and level, and is not entity aware.

The imports are A11yProps, React hooks, the CheckCircle icon, MarkdownContent and CodeBlock siblings, parseMarkdownWithCodeBlocks from lib/lessonSegmentUtils, three core helpers and a CodeLanguage type. BloomLevel is a union of six names: remember, understand, apply, analyze, evaluate and create. BLOOM_CONFIG is a Record from level to an object with colour classes, a background class and a translation key. Because it is keyed by the union, every level must be styled.

```mermaid
flowchart LR
A[BloomLevel] --> B[BLOOM_CONFIG]
B --> C[BloomQuizBlock]
D[parseMarkdownWithCodeBlocks] --> C
```

## The props
Lines: 35-47
BloomQuizBlockProps extends A11yProps with a required level, question and answer. Optional fields are index, a zero-based number used in the event payload, isAnswered, answerEvent defaulting to ANSWER_BLOOM, and className. The answerEvent prop lets a caller rename the emitted event, and the emit call builds the bus name with a UI: prefix.

## State and parsing
Lines: 49-72
The component holds one piece of state, revealed, from useState. It looks up the config for its level and gets emit and t from hooks. Two useMemo calls split the question and the answer into segments using parseMarkdownWithCodeBlocks, so the split is recomputed only when the text changes. The function itself is defined elsewhere.

handleReveal emits the event only when the answer is currently hidden, with index defaulting to 0 through the nullish operator, and then flips revealed. So the event fires on the first reveal and on each later reveal after a hide, but not when hiding.

## Rendering segments
Lines: 74-141
The root div spreads domPassthrough of the extra props and uses the level background. The header shows an optional question number, from index plus one, a level pill with the translated label, and a green check icon once isAnswered is true.

The question is rendered by mapping the segments. A segment has a type: markdown segments go to MarkdownContent and others go to CodeBlock, with the language cast to CodeLanguage and defaulting to text. The cast is a promise to the compiler that the string is a valid language. The reveal button shows a hide or reveal label. When revealed, an answer box repeats the same segment mapping with different keys.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Revealed : click, emit ANSWER_BLOOM
Revealed --> Hidden : click
```

## How the rest of the crate uses it
Lines: 143-143
displayName is set at the end. A lesson trait listens for ANSWER_BLOOM to record progress. The markdown pipeline, the translation keys and the event bus are defined elsewhere.
