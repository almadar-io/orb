## What this file is for
Lines: 1-7
This is a types-only module for the completion feature of an editable CodeBlock. The header says it holds only types, and that it sits in the lib folder so that component props naming these types resolve, because the pattern-sync tool reads lib for prop types. The completions themselves come from the language's own tables, for example the orb complete command for .lolo code.

## The completion types
Lines: 8-20
CodeCompletion is an interface with a required label and an optional detail. CodeCompletionResult has a prefix, the text before the caret that a candidate replaces, and a readonly array of candidates.

CodeCompletionProvider is a function type: it takes the code and an offset and returns a Promise of a result or null. The comment says the offset is a UTF-16 code unit index, which is how JavaScript strings are indexed. Returning a Promise lets a provider call out to a tool or service, and null means no answer.

```mermaid
classDiagram
CodeCompletionProvider --> CodeCompletionResult : returns
CodeCompletionResult --> CodeCompletion : candidates
```

## How the crate uses it
Lines: 20-20
The CodeBlock component, defined elsewhere in the renderer, accepts a CodeCompletionProvider as a prop. Because this file holds only types, the compiler erases it and no code from it runs in the browser.
